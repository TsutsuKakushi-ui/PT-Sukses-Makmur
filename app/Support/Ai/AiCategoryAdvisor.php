<?php

namespace App\Support\Ai;

use App\Models\Product;
use App\Support\MultilingualLexicon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Throwable;

class AiCategoryAdvisor
{
    public function __construct(private readonly AiProviderPool $pool) {}

    /**
     * @param  array<int, string>  $localTerms
     * @return array<string, mixed>|null
     */
    public function consult(
        string $name,
        string $description,
        string $localCategory,
        string $localGroup,
        float $localConfidence,
        array $localTerms = []
    ): ?array {
        try {
            if (! config('ai.enabled', false) || ! $this->pool->hasAnyProvider()) {
                return null;
            }

            $cacheKey = 'ai:category:'.config('ai.prompt_version', 'v1').':'.hash('sha256', implode('|', [
                Str::lower(trim($name)),
                Str::lower(trim($description)),
                $localCategory,
                $localGroup,
                (string) round($localConfidence, 2),
            ]));

            $cached = Cache::get($cacheKey);
            if (is_array($cached) && isset($cached['category'])) {
                $cached['cached'] = true;

                return $cached;
            }

            $response = $this->pool->ask(
                $this->systemPrompt(),
                $this->userPrompt($name, $description, $localCategory, $localGroup, $localConfidence, $localTerms)
            );

            if ($response === null) {
                return null;
            }

            $data = $this->decodeJson($response['text']);
            if ($data === null) {
                return null;
            }

            $result = $this->normalizeResult($data, $response);
            if ($result === null) {
                return null;
            }

            $ttl = (int) config('ai.cache_ttl', 2592000);
            if ($ttl > 0) {
                Cache::put($cacheKey, $result, now()->addSeconds($ttl));
            }

            return $result;
        } catch (Throwable $exception) {
            $this->logSkipped($exception);

            return null;
        }
    }

    /**
     * @param  array<string, int|float>  $categoryScores
     * @param  array<string, int|float>  $groupScores
     */
    public function shouldConsult(
        string $name,
        string $category,
        float $confidence,
        array $categoryScores,
        ?string $description = null,
        array $groupScores = []
    ): bool {
        try {
            if (! config('ai.enabled', false) || ! $this->pool->hasAnyProvider()) {
                return false;
            }

            if (mb_strlen(trim($name)) < 3) {
                return false;
            }

            if ($category === 'Lainnya') {
                return true;
            }

            $text = MultilingualLexicon::normalizeText($name.' '.((string) $description));
            if ($this->hasContextConflict($text, $category)) {
                return true;
            }

            if ($confidence < (float) config('ai.fallback_confidence', 0.72)) {
                return true;
            }

            if ($this->marginIsLow($categoryScores) || $this->marginIsLow($groupScores)) {
                return true;
            }

            return false;
        } catch (Throwable $exception) {
            $this->logSkipped($exception);

            return false;
        }
    }

    /**
     * Konflik yang membuat kategori lokal berisiko salah: negasi, material
     * bertentangan, atau kata isi bercampur kata kemasan. Bentuk wadah tanpa
     * petunjuk material tidak termasuk karena AI masih bisa memilih Lainnya
     * dengan yakin; kasus itu ditangani oleh ambang confidence di merge.
     */
    public function hasHardContextConflict(string $name, ?string $description, string $category): bool
    {
        try {
            $text = MultilingualLexicon::normalizeText($name.' '.((string) $description));

            return $this->hasContextConflict($text, $category, false);
        } catch (Throwable $exception) {
            $this->logSkipped($exception);

            return false;
        }
    }

    private function hasContextConflict(string $text, string $category, bool $includeShapeOnly = true): bool
    {
        $negations = ['anti', 'non', 'tanpa', 'bebas', 'bukan'];
        $packaging = [
            'dus', 'box', 'kantong', 'kemasan', 'cup', 'bowl', 'tray', 'pouch',
            'paper', 'plastik', 'kertas', 'karton', 'foil', 'cling wrap',
            'food container', 'container', 'thinwall', 'standing pouch', 'ziplock',
        ];
        $ingredients = [
            'cokelat', 'margarin', 'mentega', 'tepung', 'gula', 'keju', 'ragi',
            'vanili', 'ovalet', 'kismis', 'almond', 'bread improver',
        ];
        $plasticWords = ['plastik', 'plastic', 'mika', 'styrofoam', 'sterofoam', 'thinwall', 'hdpe', 'ldpe'];
        $paperWords = ['kertas', 'paper', 'kraft', 'ivory', 'duplex', 'art paper', 'karton'];

        $hasNegation = $this->containsAny($text, $negations);
        $hasPackaging = $this->containsAny($text, $packaging);
        $hasIngredient = $this->containsAny($text, $ingredients);
        $hasPlastic = $this->containsAny($text, $plasticWords);
        $hasPaper = $this->containsAny($text, $paperWords);

        if ($hasNegation && ($hasPlastic || $hasPaper)) {
            return true;
        }

        // Material eksplisit bertentangan dengan kategori lokal.
        if ($hasPlastic && ! $hasPaper && $category === 'Kemasan Kertas') {
            return true;
        }
        if ($hasPaper && ! $hasPlastic && $category === 'Kemasan Plastik') {
            return true;
        }

        // Kata isi tidak boleh mengalahkan kata kemasan.
        if ($category === 'Bahan Roti' && $hasPackaging) {
            return true;
        }
        if (in_array($category, ['Kemasan Plastik', 'Kemasan Kertas'], true) && $hasIngredient) {
            return true;
        }

        // Bentuk wadah tanpa petunjuk material: jangan menebak material.
        // Saat dipanggil sebagai hard conflict, bagian ini dilewati agar
        // kategori lokal yang masih masuk akal tidak langsung dibuang.
        if (
            $includeShapeOnly
            && in_array($category, ['Kemasan Plastik', 'Kemasan Kertas'], true)
            && $hasPackaging
            && ! $hasPlastic
            && ! $hasPaper
        ) {
            return true;
        }

        return false;
    }

    /**
     * @param  array<int, string>  $terms
     */
    private function containsAny(string $text, array $terms): bool
    {
        foreach ($terms as $term) {
            if ($this->mentions($text, $term)) {
                return true;
            }
        }

        return false;
    }

    private function mentions(string $text, string $term): bool
    {
        $term = MultilingualLexicon::normalizeText($term);
        if ($term === '') {
            return false;
        }

        $pattern = '/(?<![a-z0-9])'.preg_quote($term, '/').'(?:nya|an|kan|lah|kah|pun)?(?![a-z0-9])/';

        return preg_match($pattern, $text) === 1;
    }

    /**
     * @param  array<string, int|float>  $scores
     */
    private function marginIsLow(array $scores): bool
    {
        $values = array_map('floatval', array_values($scores));
        if (count($values) < 2) {
            return false;
        }

        rsort($values);
        $top = max(0.0, (float) $values[0]);
        if ($top <= 0.0) {
            return false;
        }

        return (($top - (float) $values[1]) / $top) < (float) config('ai.review_margin', 0.12);
    }

    private function logSkipped(Throwable $exception): void
    {
        if (! config('ai.log_failures', false)) {
            return;
        }

        Log::warning('AI kategori dilewati karena error internal.', [
            'error' => class_basename($exception).': '.mb_substr($exception->getMessage(), 0, 300),
        ]);
    }

    private function systemPrompt(): string
    {
        $categories = implode(', ', Product::CATEGORIES);

        $groups = [];
        foreach (Product::GROUPS_BY_CATEGORY as $category => $items) {
            $groups[] = '- '.$category.': '.implode(', ', $items);
        }
        $groupLines = implode("\n", $groups);

        return <<<PROMPT
Anda adalah mesin klasifikasi katalog "Distributor Sukses Makmur" yang menjual kemasan makanan/minuman dan bahan roti.

Tugas: tentukan kategori dan group produk yang paling tepat.

Kategori yang diizinkan: {$categories}

Group yang valid:
{$groupLines}

Aturan:
1. Material eksplisit menentukan kategori. Plastik, PP, PE, HDPE, LDPE, PET, mika, styrofoam, thinwall -> Kemasan Plastik. Kertas, paper, kraft, ivory, duplex, art paper, karton -> Kemasan Kertas.
2. Jika bentuk wadah tidak menyebut material, gunakan konvensi katalog berikut hanya untuk bentuk yang umum. Tulis asumsi material di reason dan gunakan confidence 0.65-0.75:
   - kotak makan, food container, takeaway box -> Kemasan Plastik / Wadah & Thinwall
   - cup kopi, cup minuman, gelas plastik -> Kemasan Plastik / Gelas Cup & Sedotan
   - nasi box, lunch box, dus nasi -> Kemasan Kertas / Dus & Kotak Kertas
   - paper cup, paper bowl, cup kertas -> Kemasan Kertas / Kemasan & Alas Kertas
   - dus, box kue, dus kue -> Kemasan Kertas / Dus & Kotak Kertas
   Bentuk lain yang benar-benar ambigu (mis. "box", "bowl", "salad bowl", "tray") -> Lainnya / Lainnya, confidence <= 0.5.
3. Kata isi (cokelat, margarin, tepung, gula, keju, ragi, vanili, ovalet) hanya Bahan Roti jika tidak ada kata wadah/kemasan/material.
4. Jika ada kata wadah/kemasan + kata isi, kategorikan sebagai kemasan, bukan Bahan Roti. Contoh: "Dus Margarin" adalah kemasan kertas; "Kantong Tepung" adalah kemasan (material mengikuti kata material, atau Lainnya jika tidak jelas).
5. Negasi anti, non, tanpa, bebas, bukan membatalkan material yang disebut. Contoh: "Anti Plastik" bukan Kemasan Plastik.
6. Jika ragu, jawab Lainnya dengan confidence <= 0.5. Jangan mengarang kategori atau group di luar daftar.
7. Group harus konsisten dengan kategori. "Gula Pasir" masuk Gula & Pemanis, bukan Tepung & Bahan Kering. "Vanili" dan "Ovalet" masuk Bahan Tambahan Roti.

Contoh:
- "Box Plastik Makan 500ml" -> Kemasan Plastik / Wadah & Thinwall
- "Kotak Makan" -> Kemasan Plastik / Wadah & Thinwall (asumsi umum)
- "Cup Kopi" -> Kemasan Plastik / Gelas Cup & Sedotan (asumsi umum)
- "Nasi Box" -> Kemasan Kertas / Dus & Kotak Kertas (asumsi umum)
- "Dus Kue Ivory" -> Kemasan Kertas / Dus & Kotak Kertas
- "Paper Bowl 650ml" -> Kemasan Kertas / Kemasan & Alas Kertas
- "Salad Bowl" -> Lainnya / Lainnya
- "Tepung Terigu Cakra" -> Bahan Roti / Tepung & Bahan Kering
- "Gula Pasir" -> Bahan Roti / Gula & Pemanis
- "Vanili Bubuk" -> Bahan Roti / Bahan Tambahan Roti
- "Dus Margarin" -> Kemasan Kertas / Dus & Kotak Kertas
- "Kantong Plastik Tepung" -> Kemasan Plastik / Kantong Plastik
- "Anti Plastik" -> Lainnya / Lainnya

Jawab HANYA dengan JSON valid, tanpa markdown:
{"category":"...","product_group":"...","confidence":0.0,"reason":"...","evidence":["..."]}
PROMPT;
    }

    /**
     * @param  array<int, string>  $localTerms
     */
    private function userPrompt(
        string $name,
        string $description,
        string $localCategory,
        string $localGroup,
        float $localConfidence,
        array $localTerms
    ): string {
        $terms = array_slice(array_values(array_filter(array_map('trim', $localTerms))), 0, 12);

        return implode("\n", [
            'Nama produk: '.Str::limit(trim($name), 300, ''),
            'Deskripsi: '.Str::limit(trim($description), 1000, ''),
            'Hasil lokal: kategori='.$localCategory.'; group='.$localGroup.'; confidence='.round($localConfidence, 2),
            'Istilah lokal: '.($terms !== [] ? implode(', ', $terms) : '-'),
            'Anggap hasil lokal sebagai petunjuk, bukan kebenaran. Tentukan kategori yang benar berdasarkan aturan.',
        ]);
    }

    /**
     * @return array<string, mixed>|null
     */
    private function decodeJson(string $text): ?array
    {
        $text = trim($text);
        $text = preg_replace('/^```(?:json)?\s*|\s*```$/i', '', $text) ?? $text;

        $start = strpos($text, '{');
        $end = strrpos($text, '}');
        if ($start === false || $end === false || $end <= $start) {
            return null;
        }

        $decoded = json_decode(substr($text, $start, $end - $start + 1), true);

        return is_array($decoded) ? $decoded : null;
    }

    /**
     * @param  array<string, mixed>  $data
     * @param  array{text: string, provider: string, model: string, attempts: int}  $response
     * @return array<string, mixed>|null
     */
    private function normalizeResult(array $data, array $response): ?array
    {
        $category = $this->normalizeCategory($data['category'] ?? null);
        if ($category === null) {
            return null;
        }

        $allowedGroups = Product::groupsForCategory($category);
        $group = trim((string) ($data['product_group'] ?? ''));
        $matchedGroup = null;
        foreach ($allowedGroups as $allowedGroup) {
            if (Str::lower($allowedGroup) === Str::lower($group)) {
                $matchedGroup = $allowedGroup;
                break;
            }
        }

        if ($matchedGroup === null) {
            $group = $category === 'Lainnya' ? 'Lainnya' : Product::defaultGroupForCategory($category);
        } else {
            $group = $matchedGroup;
        }

        $confidence = is_numeric($data['confidence'] ?? null)
            ? (float) $data['confidence']
            : 0.6;
        $confidence = max(0.0, min(1.0, $confidence));
        if ($category === 'Lainnya') {
            $confidence = min($confidence, 0.6);
        }

        $reason = trim((string) ($data['reason'] ?? ''));
        $evidence = $data['evidence'] ?? [];
        $evidence = is_array($evidence)
            ? array_slice(array_values(array_filter(array_map(
                static fn ($item): string => is_scalar($item) ? trim((string) $item) : '',
                $evidence
            ))), 0, 8)
            : [];

        return [
            'category' => $category,
            'product_group' => $group,
            'confidence' => round($confidence, 3),
            'reason' => Str::limit($reason, 500, ''),
            'evidence' => $evidence,
            'provider' => $response['provider'],
            'model' => $response['model'],
            'attempts' => $response['attempts'],
            'cached' => false,
        ];
    }

    private function normalizeCategory(mixed $value): ?string
    {
        if (! is_string($value)) {
            return null;
        }

        $normalized = trim(preg_replace('/[^a-z]+/', ' ', Str::lower(trim($value))) ?? '');

        foreach (Product::CATEGORIES as $category) {
            if (Str::lower($category) === $normalized) {
                return $category;
            }
        }

        return match ($normalized) {
            'plastik', 'plastic', 'kemasan plastic' => 'Kemasan Plastik',
            'kertas', 'paper', 'kemasan paper' => 'Kemasan Kertas',
            'bahan kue', 'bahan roti', 'baking', 'ingredient' => 'Bahan Roti',
            'other', 'unknown', 'lain' => 'Lainnya',
            default => null,
        };
    }
}
