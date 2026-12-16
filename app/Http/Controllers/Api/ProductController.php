<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Support\MultilingualLexicon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    /**
     * List published products with search, category filter, and sorting.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Product::query()->published();

        $search = trim((string) $request->query('search', ''));
        $category = trim((string) $request->query('category', ''));
        $hasCategoryFilter = $category !== '' && strtolower($category) !== 'semua';

        if ($search === '' && $hasCategoryFilter) {
            $query->where('category', $category);
        }

        $productGroup = trim((string) $request->query('product_group', ''));
        if ($productGroup !== '' && strtolower($productGroup) !== 'semua') {
            $query->where('product_group', $productGroup);
        }

        if ($request->boolean('featured')) {
            $query->featured();
        }

        if ($request->boolean('available')) {
            $query->where('is_available', true);
        }

        $sort = (string) $request->query('sort', 'featured');
        match ($sort) {
            'name_asc' => $query->orderBy('name', 'asc'),
            'newest' => $query->orderByDesc('created_at'),
            default => $query->orderByDesc('is_featured')->orderByDesc('created_at'),
        };

        $columns = [
            'id',
            'slug',
            'name',
            'description',
            'category',
            'normalized_term',
            'detected_language',
            'product_group',
            'search_keywords',
            'image',
            'unit',
            'min_order',
            'is_featured',
            'is_available',
            'is_published',
            'created_at',
            'updated_at',
        ];
        if ($search !== '') {
            $columns[] = 'search_text';
        }

        $products = $query->select($columns)->get();
        $searchAllCategoriesTotal = null;

        if ($search !== '') {
            $searchAnalysis = MultilingualLexicon::buildSearchTokenGroups($search);

            $scored = $products
                ->map(function (Product $product) use ($searchAnalysis, $search): ?array {
                    $score = $this->scoreProductForSearch($product, $searchAnalysis, $search);
                    if ($score <= 0) {
                        return null;
                    }

                    $product->makeHidden(['search_text']);

                    return [
                        'product' => $product,
                        'score' => $score,
                    ];
                })
                ->filter()
                ->values();

            if ($sort === 'featured') {
                $scored = $scored->sort(function (array $a, array $b): int {
                    if ($a['score'] !== $b['score']) {
                        return $b['score'] <=> $a['score'];
                    }
                    if ($a['product']->is_featured !== $b['product']->is_featured) {
                        return ($b['product']->is_featured ? 1 : 0) <=> ($a['product']->is_featured ? 1 : 0);
                    }

                    return ($b['product']->created_at?->timestamp ?? 0) <=> ($a['product']->created_at?->timestamp ?? 0);
                })->values();
            }

            $allSearchProducts = $scored->pluck('product')->values();
            $searchAllCategoriesTotal = $allSearchProducts->count();

            $products = $hasCategoryFilter
                ? $allSearchProducts->where('category', $category)->values()
                : $allSearchProducts;
        }

        $categoryCounts = Product::query()
            ->published()
            ->selectRaw('category, COUNT(*) as total')
            ->groupBy('category')
            ->pluck('total', 'category');

        $groupCounts = Product::query()
            ->published()
            ->whereNotNull('product_group')
            ->selectRaw('product_group, COUNT(*) as total')
            ->groupBy('product_group')
            ->pluck('total', 'product_group');

        $categories = ProductCategory::orderedNames();
        foreach ($categoryCounts->keys() as $usedCategory) {
            $usedCategory = trim((string) $usedCategory);
            if ($usedCategory !== '' && ! in_array($usedCategory, $categories, true)) {
                $categories[] = $usedCategory;
            }
        }

        return response()->json([
            'data' => $products,
            'meta' => [
                'total' => $products->count(),
                'published_total' => Product::query()->published()->count(),
                'search_all_categories_total' => $searchAllCategoriesTotal,
                'categories' => $categories,
                'category_counts' => $categoryCounts,
                'groups' => Product::GROUPS,
                'group_counts' => $groupCounts,
            ],
        ])->header('Cache-Control', 'no-store, private');
    }

    /**
     * Score a product against a structured search query; returns 0 when it does not match.
     *
     * @param  array{
     *     normalized: string,
     *     compact: string,
     *     phrase_synonyms: array<int, string>,
     *     groups: array<int, array{token: string, synonyms: array<int, string>}>
     * }  $analysis
     */
    private function scoreProductForSearch(Product $product, array $analysis, string $rawSearch): int
    {
        $rawName = (string) $product->name;
        $rawDesc = (string) $product->description;

        if ($analysis['normalized'] === '') {
            $trimmed = trim($rawSearch);
            if ($trimmed === '') {
                return 0;
            }

            if (mb_stripos($rawName, $trimmed) !== false) {
                return 100;
            }

            return mb_stripos($rawDesc, $trimmed) !== false ? 50 : 0;
        }

        $nameNorm = MultilingualLexicon::normalizeText($rawName);
        $descNorm = MultilingualLexicon::normalizeText($rawDesc);
        $catNorm = MultilingualLexicon::normalizeText((string) $product->category);
        $termNorm = MultilingualLexicon::normalizeText((string) $product->normalized_term);
        $groupNorm = MultilingualLexicon::normalizeText((string) $product->product_group);
        $keywordsNorm = MultilingualLexicon::normalizeText(implode(' ', is_array($product->search_keywords) ? $product->search_keywords : []));
        $searchTextNorm = MultilingualLexicon::normalizeText((string) $product->search_text);

        $metaNorm = trim(implode(' ', array_filter([$termNorm, $catNorm, $groupNorm])));
        $extraNorm = trim(implode(' ', array_filter([$descNorm, $keywordsNorm, $searchTextNorm])));
        $fullNorm = trim(implode(' ', array_filter([$nameNorm, $metaNorm, $extraNorm])));

        if ($fullNorm === '') {
            return 0;
        }

        $nameCompact = str_replace(' ', '', $nameNorm);
        $fullCompact = str_replace(' ', '', $fullNorm);
        $queryNorm = $analysis['normalized'];
        $queryCompact = $analysis['compact'];

        $score = 0;

        if ($nameNorm === $queryNorm) {
            $score += 1000;
        } elseif (str_starts_with($nameNorm, $queryNorm)) {
            $score += 500;
        } elseif (
            str_contains($nameNorm, $queryNorm)
            || (strlen($queryCompact) >= 3 && str_contains($nameCompact, $queryCompact))
        ) {
            $score += 320;
        }

        if ($metaNorm !== '' && str_contains($metaNorm, $queryNorm)) {
            $score += 140;
        }

        if ($extraNorm !== '' && str_contains($extraNorm, $queryNorm)) {
            $score += 80;
        }

        foreach ($analysis['phrase_synonyms'] as $phraseSynonym) {
            if ($this->matchCandidateInText($nameNorm, $phraseSynonym)) {
                $score += 180;
                break;
            }
            if ($this->matchCandidateInText($fullNorm, $phraseSynonym)) {
                $score += 90;
                break;
            }
        }

        $nameTokens = array_values(array_unique(array_filter(
            explode(' ', $nameNorm),
            static fn (string $token): bool => strlen($token) >= 4
        )));
        $productTokens = array_values(array_unique(array_filter(
            explode(' ', $fullNorm),
            static fn (string $token): bool => strlen($token) >= 4
        )));

        $allGroupsMatched = true;
        $tokenScoreSum = 0;

        foreach ($analysis['groups'] as $group) {
            $token = $group['token'];
            $tokenScore = 0;

            $nameScore = MultilingualLexicon::containsWord($nameNorm, $token)
                ? 80
                : (str_contains($nameNorm, $token) || (strlen($token) >= 3 && str_contains($nameCompact, $token)) ? 60 : 0);

            $metaScore = $metaNorm !== ''
                ? (MultilingualLexicon::containsWord($metaNorm, $token) ? 45 : (str_contains($metaNorm, $token) ? 35 : 0))
                : 0;

            $extraScore = $extraNorm !== ''
                ? (MultilingualLexicon::containsWord($extraNorm, $token)
                    ? 25
                    : (str_contains($extraNorm, $token) || (strlen($token) >= 3 && str_contains($fullCompact, $token)) ? 18 : 0))
                : 0;

            $tokenScore = max($nameScore, $metaScore, $extraScore);

            if ($tokenScore === 0) {
                foreach ($group['synonyms'] as $synonym) {
                    if ($this->matchCandidateInText($nameNorm, $synonym)) {
                        $tokenScore = max($tokenScore, 32);
                    } elseif ($metaNorm !== '' && $this->matchCandidateInText($metaNorm, $synonym)) {
                        $tokenScore = max($tokenScore, 22);
                    } elseif ($extraNorm !== '' && $this->matchCandidateInText($extraNorm, $synonym)) {
                        $tokenScore = max($tokenScore, 12);
                    }
                }
            }

            if ($tokenScore === 0 && strlen($token) >= 5) {
                $maxDist = strlen($token) >= 8 ? 2 : 1;

                foreach ($nameTokens as $productToken) {
                    if (
                        abs(strlen($productToken) - strlen($token)) <= $maxDist
                        && levenshtein($token, $productToken) <= $maxDist
                    ) {
                        $tokenScore = 20;
                        break;
                    }
                }

                if ($tokenScore === 0) {
                    foreach ($productTokens as $productToken) {
                        if (
                            abs(strlen($productToken) - strlen($token)) <= $maxDist
                            && levenshtein($token, $productToken) <= $maxDist
                        ) {
                            $tokenScore = 10;
                            break;
                        }
                    }
                }
            }

            if ($tokenScore === 0) {
                $allGroupsMatched = false;
                break;
            }

            $tokenScoreSum += $tokenScore;
        }

        if (! $allGroupsMatched) {
            if (strlen($queryCompact) >= 3 && str_contains($fullCompact, $queryCompact)) {
                return $score + 120;
            }

            return 0;
        }

        return $score + $tokenScoreSum;
    }

    private function matchCandidateInText(string $haystack, string $candidate): bool
    {
        if ($haystack === '' || $candidate === '') {
            return false;
        }

        if (strlen($candidate) <= 3 || ! str_contains($candidate, ' ')) {
            return MultilingualLexicon::containsWord($haystack, $candidate);
        }

        return str_contains($haystack, $candidate);
    }

    /**
     * Show a single published product by slug or ID.
     */
    public function show(string $identifier): JsonResponse
    {
        $product = Product::query()
            ->published()
            ->where(function ($query) use ($identifier): void {
                $query->where('slug', $identifier);
                if (ctype_digit($identifier)) {
                    $query->orWhere('id', (int) $identifier);
                }
            })
            ->firstOrFail([
                'id',
                'slug',
                'name',
                'description',
                'category',
                'normalized_term',
                'detected_language',
                'product_group',
                'search_keywords',
                'image',
                'unit',
                'min_order',
                'is_featured',
                'is_available',
                'is_published',
                'created_at',
                'updated_at',
            ]);

        return response()->json([
            'data' => $product,
        ]);
    }
}
