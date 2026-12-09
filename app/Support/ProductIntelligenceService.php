<?php

namespace App\Support;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;

class ProductIntelligenceService
{
    public function __construct(private readonly ProductImageAnalyzer $imageAnalyzer) {}

    /**
     * @return array<string, mixed>
     */
    public function analyze(
        string $name,
        ?string $description = null,
        UploadedFile|string|null $image = null,
        ?string $originalFilename = null,
        ?int $ignoreProductId = null
    ): array {
        $text = trim($name.' '.(string) $description);
        $normalizedText = MultilingualLexicon::normalizeText($text);
        $tokens = MultilingualLexicon::tokenize($text);
        $normalizedName = MultilingualLexicon::normalizeText($name);
        $nameTokens = MultilingualLexicon::tokenize($name);
        $entries = MultilingualLexicon::allEntries();
        $matches = $this->matchEntries($normalizedText, $tokens, $entries);
        $nameMatches = $this->matchEntries($normalizedName, $nameTokens, $entries);
        $classificationMatches = $nameMatches !== [] ? $nameMatches : $matches;
        $nameModifierMatches = [];
        $categoryScores = [];
        $groupScores = [];
        $keywords = [];

        foreach ($matches as $match) {
            $keywords[] = $match['term'];
            $keywords[] = $match['entry']['meaning'];
            array_push($keywords, ...$match['entry']['synonyms']);
        }

        foreach ($classificationMatches as $match) {
            $entry = $match['entry'];
            $weight = $entry['weight'] + min(8, strlen($match['term']) / 4);
            $categoryScores[$entry['category']] = ($categoryScores[$entry['category']] ?? 0) + $weight;
            $groupScores[$entry['group']] = ($groupScores[$entry['group']] ?? 0) + $weight;
        }

        foreach (MultilingualLexicon::modifierEntries() as $term => $modifier) {
            if (MultilingualLexicon::containsWord($normalizedText, $term)) {
                $keywords[] = $term;
                $keywords[] = $modifier['meaning'];
                array_push($keywords, ...($modifier['synonyms'] ?? []));
            }

            if (MultilingualLexicon::containsWord($normalizedName, $term)) {
                $nameModifierMatches[] = $modifier;
            }
        }

        $imageAnalysis = $this->imageAnalyzer->analyze($image, $originalFilename, $ignoreProductId);
        foreach ($imageAnalysis['filename_hints'] as $hint) {
            $keywords[] = $hint;
            if ($nameMatches === [] && isset($entries[$hint])) {
                $entry = $entries[$hint];
                $categoryScores[$entry['category']] = ($categoryScores[$entry['category']] ?? 0) + $entry['weight'];
                $groupScores[$entry['group']] = ($groupScores[$entry['group']] ?? 0) + $entry['weight'];
                $keywords[] = $entry['meaning'];
                array_push($keywords, ...$entry['synonyms']);
            }
        }

        $category = $this->highestScore($categoryScores);
        $group = $this->highestScore($groupScores);
        $detectedLanguage = $this->detectedLanguage($nameMatches, $nameModifierMatches);
        $source = 'local_lexicon';
        $confidence = $this->textConfidence($category ? ($categoryScores[$category] ?? 0) : 0);

        if ($category === null) {
            $category = ProductCategoryClassifier::classify($text);
            $source = $category === 'Lainnya' ? 'local_lexicon' : 'text_rules';
            $confidence = $category === 'Lainnya' ? 0.0 : 0.62;
        }

        if ($category === 'Lainnya' && ! $imageAnalysis['is_uniform_or_synthetic']) {
            $visualCategory = $this->highestScore($imageAnalysis['category_scores']);
            $visualScore = $visualCategory ? ($imageAnalysis['category_scores'][$visualCategory] ?? 0) : 0;
            if ($visualCategory && $visualScore >= 6.0) {
                $category = $visualCategory;
                $source = 'visual_heuristic';
                $confidence = min(0.55, $visualScore / 15);
            }
        }

        $normalizedTerm = $this->normalizedTerm($nameMatches, $nameModifierMatches, $nameTokens);
        if ($normalizedTerm === '') {
            $normalizedTerm = trim($name);
        }

        $keywords = array_merge(
            $keywords,
            [$name, $normalizedTerm, $description ?? '', $category, $group ?? ''],
            $imageAnalysis['visual_tags']
        );
        $keywords = $this->uniqueTerms($keywords);
        $searchText = MultilingualLexicon::normalizeText(implode(' ', $keywords));
        $matchedTerms = array_values(array_unique(array_column($matches, 'term')));

        return [
            'normalized_term' => Str::limit($normalizedTerm, 255, ''),
            'detected_language' => $detectedLanguage,
            'category' => $category,
            'product_group' => $group ?? 'Lainnya',
            'search_keywords' => $keywords,
            'search_text' => $searchText,
            'confidence' => round($confidence, 3),
            'suggested_description' => null,
            'analysis_source' => $source,
            'matched_terms' => $matchedTerms,
            'image_analysis' => $imageAnalysis,
            'ai_metadata' => [
                'source' => $source,
                'confidence' => round($confidence, 3),
                'matched_terms' => $matchedTerms,
                'visual_signature' => $imageAnalysis['visual_signature'],
                'dominant_tone' => $imageAnalysis['dominant_tone'],
                'visual_tags' => $imageAnalysis['visual_tags'],
                'analyzed_at' => now()->toIso8601String(),
            ],
        ];
    }

    /**
     * @param  array<string, array<string, mixed>>  $entries
     * @param  array<int, string>  $tokens
     * @return array<int, array{term: string, entry: array<string, mixed>}>
     */
    private function matchEntries(string $normalizedText, array $tokens, array $entries): array
    {
        $matches = [];
        $matchedTerms = [];

        uksort($entries, static fn (string $a, string $b): int => strlen($b) <=> strlen($a));
        foreach ($entries as $term => $entry) {
            if (MultilingualLexicon::containsWord($normalizedText, $term)) {
                $matches[] = ['term' => $term, 'entry' => $entry];
                $matchedTerms[$term] = true;
            }
        }

        foreach ($tokens as $token) {
            if (strlen($token) < 5) {
                continue;
            }

            foreach ($entries as $term => $entry) {
                if (str_contains($term, ' ') || isset($matchedTerms[$term]) || abs(strlen($term) - strlen($token)) > 1) {
                    continue;
                }

                if (levenshtein($token, $term) <= 1) {
                    $matches[] = ['term' => $term, 'entry' => $entry];
                    $matchedTerms[$term] = true;
                    break;
                }
            }
        }

        return $matches;
    }

    /**
     * @param  array<string, int|float>  $scores
     */
    private function highestScore(array $scores): ?string
    {
        if ($scores === []) {
            return null;
        }

        arsort($scores);

        return (string) array_key_first($scores);
    }

    private function textConfidence(int|float $score): float
    {
        return min(0.98, 0.55 + ($score / 100));
    }

    /**
     * @param  array<int, array{term: string, entry: array<string, mixed>}>  $matches
     */
    private function detectedLanguage(array $matches, array $modifierMatches): ?string
    {
        $languages = [];
        $languageEntries = array_merge(
            array_map(static fn (array $match): array => $match['entry'], $matches),
            $modifierMatches
        );
        foreach ($languageEntries as $entry) {
            $language = $entry['language'];
            if (in_array($language, ['jv', 'su', 'en'], true)) {
                $languages[$language] = ($languages[$language] ?? 0) + ($entry['weight'] ?? 5);
            }
        }

        if ($languages === []) {
            return null;
        }

        arsort($languages);

        return (string) array_key_first($languages);
    }

    /**
     * @param  array<int, array{term: string, entry: array<string, mixed>}>  $matches
     * @param  array<int, string>  $tokens
     */
    private function normalizedTerm(array $matches, array $modifierMatches, array $tokens): string
    {
        $meaning = '';
        if ($matches !== []) {
            usort($matches, static function (array $a, array $b): int {
                return ($b['entry']['weight'] <=> $a['entry']['weight'])
                    ?: (strlen($b['term']) <=> strlen($a['term']));
            });

            $meaning = $matches[0]['entry']['meaning'];
        } else {
            $meaning = implode(' ', array_filter($tokens, static fn (string $token): bool => ! MultilingualLexicon::isStopword($token)));
        }

        foreach ($modifierMatches as $modifier) {
            if (! str_contains(MultilingualLexicon::normalizeText($meaning), MultilingualLexicon::normalizeText($modifier['meaning']))) {
                $meaning .= ' '.$modifier['meaning'];
            }
        }

        return trim($meaning);
    }

    /**
     * @param  array<int, string>  $terms
     * @return array<int, string>
     */
    private function uniqueTerms(array $terms): array
    {
        $unique = [];
        foreach ($terms as $term) {
            $term = trim((string) $term);
            $normalized = MultilingualLexicon::normalizeText($term);
            if ($normalized !== '' && ! isset($unique[$normalized])) {
                $unique[$normalized] = Str::limit($term, 150, '');
            }
        }

        return array_values($unique);
    }
}
