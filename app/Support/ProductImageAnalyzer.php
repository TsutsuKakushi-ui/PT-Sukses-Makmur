<?php

namespace App\Support;

use App\Models\Product;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\Storage;

class ProductImageAnalyzer
{
    private const GENERIC_FILENAME_TOKENS = [
        'img', 'image', 'photo', 'pic', 'picture', 'screenshot', 'screen', 'shot',
        'capture', 'whatsapp', 'wa', 'pxl', 'dsc', 'dcim', 'blob', 'cropped',
        'edit', 'edited', 'tmp', 'temp', 'file', 'upload', 'camera', 'cam',
    ];

    /**
     * Analyze a product image from an UploadedFile, absolute path, or public storage path.
     *
     * @return array<string, mixed>
     */
    public function analyze(UploadedFile|string|null $image, ?string $originalFilename = null, ?int $ignoreProductId = null): array
    {
        $filenameHints = $this->extractFilenameHints($image, $originalFilename);

        if ($image === null) {
            return $this->emptyResult($filenameHints);
        }

        $absolutePath = $this->resolvePath($image);
        if ($absolutePath === null || ! is_file($absolutePath) || ! function_exists('imagecreatefromstring')) {
            return $this->emptyResult($filenameHints);
        }

        $raw = @file_get_contents($absolutePath);
        if ($raw === false || $raw === '') {
            return $this->emptyResult($filenameHints);
        }

        $resource = @imagecreatefromstring($raw);
        if ($resource === false) {
            return $this->emptyResult($filenameHints);
        }

        $width = imagesx($resource);
        $height = imagesy($resource);
        if ($width < 2 || $height < 2) {
            imagedestroy($resource);

            return $this->emptyResult($filenameHints);
        }

        // Downsample to a fast 40x40 analysis grid.
        $gridSize = 40;
        $sample = imagecreatetruecolor($gridSize, $gridSize);
        imagealphablending($sample, false);
        imagesavealpha($sample, true);
        imagecopyresampled($sample, $resource, 0, 0, 0, 0, $gridSize, $gridSize, $width, $height);
        imagedestroy($resource);

        $totalPixels = $gridSize * $gridSize;
        $bins = [
            'kraft_brown' => 0,
            'dark_chocolate' => 0,
            'warm_golden' => 0,
            'white_ivory' => 0,
            'cool_gray_clear' => 0,
            'blue_cyan' => 0,
            'green_fresh' => 0,
            'red_warm' => 0,
        ];
        $brightnessBuckets = [0, 0, 0, 0];
        $transparentCount = 0;
        $satSum = 0.0;
        $brightSum = 0.0;
        $lumaGrid = [];
        $lumaSquaredSum = 0.0;
        $centerBrightSum = 0.0;
        $borderBrightSum = 0.0;
        $centerCount = 0;
        $borderCount = 0;

        for ($y = 0; $y < $gridSize; $y++) {
            for ($x = 0; $x < $gridSize; $x++) {
                $rgba = imagecolorat($sample, $x, $y);
                $alpha = ($rgba >> 24) & 0x7F; // 0 = opaque, 127 = transparent
                $r = ($rgba >> 16) & 0xFF;
                $g = ($rgba >> 8) & 0xFF;
                $b = $rgba & 0xFF;

                if ($alpha > 20) {
                    $transparentCount++;
                }

                [$h, $s, $v] = $this->rgbToHsv($r, $g, $b);
                $luma = (0.299 * $r + 0.587 * $g + 0.114 * $b) / 255.0;

                $lumaGrid[$y][$x] = $luma;
                $brightSum += $luma;
                $lumaSquaredSum += $luma * $luma;
                $satSum += $s;

                $bBucket = min(3, (int) floor($luma * 4));
                $brightnessBuckets[$bBucket]++;

                if ($x >= 10 && $x <= 29 && $y >= 10 && $y <= 29) {
                    $centerBrightSum += $luma;
                    $centerCount++;
                } else {
                    $borderBrightSum += $luma;
                    $borderCount++;
                }

                // Classify pixel into semantic visual tone buckets
                if ($v < 0.22 && $r >= $b) {
                    $bins['dark_chocolate']++;
                } elseif ($s < 0.14 && $v >= 0.84) {
                    $bins['white_ivory']++;
                } elseif ($s < 0.16 && $v >= 0.30) {
                    $bins['cool_gray_clear']++;
                } elseif ($h >= 18 && $h <= 42 && $s >= 0.20 && $s <= 0.62 && $v >= 0.35 && $v <= 0.78) {
                    $bins['kraft_brown']++;
                } elseif ($h >= 34 && $h <= 58 && $s >= 0.28 && $v >= 0.65) {
                    $bins['warm_golden']++;
                } elseif ($h >= 180 && $h <= 255 && $s >= 0.20) {
                    $bins['blue_cyan']++;
                } elseif ($h >= 75 && $h < 175 && $s >= 0.20) {
                    $bins['green_fresh']++;
                } else {
                    $bins['red_warm']++;
                }
            }
        }

        imagedestroy($sample);

        // Edge density calculation
        $edgeSum = 0.0;
        $edgeSamples = 0;
        for ($y = 0; $y < $gridSize - 1; $y++) {
            for ($x = 0; $x < $gridSize - 1; $x++) {
                $dx = abs($lumaGrid[$y][$x] - $lumaGrid[$y][$x + 1]);
                $dy = abs($lumaGrid[$y][$x] - $lumaGrid[$y + 1][$x]);
                $edgeSum += ($dx + $dy) * 0.5;
                $edgeSamples++;
            }
        }

        $meanLuma = $brightSum / $totalPixels;
        $lumaVariance = max(0.0, ($lumaSquaredSum / $totalPixels) - ($meanLuma * $meanLuma));
        $lumaStdDev = sqrt($lumaVariance);
        $meanSat = $satSum / $totalPixels;
        $edgeDensity = $edgeSamples > 0 ? ($edgeSum / $edgeSamples) : 0.0;
        $transparencyRatio = $transparentCount / $totalPixels;
        $centerContrast = abs(($centerBrightSum / max(1, $centerCount)) - ($borderBrightSum / max(1, $borderCount)));
        $aspectRatio = min(2.0, max(0.5, $width / $height)) / 2.0;

        // Detect uniform / synthetic blank fake images (like UploadedFile::fake()->image())
        $isUniformOrSynthetic = $lumaStdDev < 0.025 && $edgeDensity < 0.015;

        $ratios = [];
        foreach ($bins as $key => $count) {
            $ratios[$key] = round($count / $totalPixels, 4);
        }

        $signature = [
            $ratios['kraft_brown'],
            $ratios['dark_chocolate'],
            $ratios['warm_golden'],
            $ratios['white_ivory'],
            $ratios['cool_gray_clear'],
            $ratios['blue_cyan'],
            $ratios['green_fresh'],
            $ratios['red_warm'],
            round($brightnessBuckets[0] / $totalPixels, 4),
            round($brightnessBuckets[1] / $totalPixels, 4),
            round($brightnessBuckets[2] / $totalPixels, 4),
            round($brightnessBuckets[3] / $totalPixels, 4),
            round(min(1.0, $edgeDensity * 4.0), 4),
            round($meanSat, 4),
            round($aspectRatio, 4),
            round(min(1.0, $centerContrast * 3.0), 4),
        ];

        // Dominant visual tone & category scoring (only for real non-uniform images)
        $categoryScores = [
            'Kemasan Plastik' => 0.0,
            'Kemasan Kertas' => 0.0,
            'Bahan Roti' => 0.0,
        ];
        $visualTags = [];
        $dominantTone = 'neutral-uniform';

        if (! $isUniformOrSynthetic) {
            $dominantKey = array_key_first($ratios);
            $maxRatio = -1.0;
            foreach ($ratios as $key => $ratio) {
                if ($ratio > $maxRatio) {
                    $maxRatio = $ratio;
                    $dominantKey = $key;
                }
            }

            if ($ratios['kraft_brown'] >= 0.24) {
                $dominantTone = 'kraft-brown';
                $categoryScores['Kemasan Kertas'] += 7.5;
                $visualTags[] = 'warna cokelat kraft';
                $visualTags[] = 'kemasan kertas';
            } elseif ($ratios['dark_chocolate'] >= 0.28) {
                $dominantTone = 'dark-chocolate';
                $categoryScores['Bahan Roti'] += 6.5;
                $visualTags[] = 'warna cokelat pekat';
                $visualTags[] = 'bahan cokelat roti';
            } elseif ($ratios['warm_golden'] >= 0.25) {
                $dominantTone = 'warm-golden-bakery';
                $categoryScores['Bahan Roti'] += 6.0;
                $visualTags[] = 'nuansa kuning keemasan';
                $visualTags[] = 'bahan kue atau margarin';
            } elseif ($transparencyRatio >= 0.15 || ($ratios['cool_gray_clear'] >= 0.28 && $edgeDensity >= 0.04)) {
                $dominantTone = 'clear-glossy-plastic';
                $categoryScores['Kemasan Plastik'] += 7.0;
                $visualTags[] = 'permukaan bening atau transparan';
                $visualTags[] = 'kemasan plastik';
            } elseif ($ratios['white_ivory'] >= 0.45 && $edgeDensity >= 0.03) {
                $dominantTone = 'clean-white-ivory';
                $categoryScores['Kemasan Kertas'] += 4.0;
                $categoryScores['Kemasan Plastik'] += 3.5;
                $visualTags[] = 'warna putih bersih ivory';
            } else {
                $dominantTone = match ($dominantKey) {
                    'blue_cyan' => 'cool-blue-packaging',
                    'green_fresh' => 'green-packaging',
                    'red_warm' => 'warm-retail-packaging',
                    default => 'mixed-packaging',
                };
                $visualTags[] = 'kemasan ritel berwarna';
            }

            if ($edgeDensity >= 0.08 && $ratios['white_ivory'] < 0.65) {
                $visualTags[] = 'detail kemasan atau tekstur jelas';
            }
        }

        $similarProducts = $isUniformOrSynthetic
            ? []
            : $this->findSimilarProducts($signature, $ignoreProductId);

        foreach ($similarProducts as $match) {
            if (isset($categoryScores[$match['category']])) {
                $categoryScores[$match['category']] += round($match['similarity'] * 8.0, 2);
            }
        }

        return [
            'has_image' => true,
            'is_uniform_or_synthetic' => $isUniformOrSynthetic,
            'dimensions' => ['width' => $width, 'height' => $height],
            'dominant_tone' => $dominantTone,
            'brightness' => round($meanLuma, 3),
            'saturation' => round($meanSat, 3),
            'edge_density' => round($edgeDensity, 4),
            'transparency_ratio' => round($transparencyRatio, 3),
            'color_ratios' => $ratios,
            'visual_signature' => $signature,
            'category_scores' => $categoryScores,
            'visual_tags' => array_values(array_unique($visualTags)),
            'filename_hints' => $filenameHints,
            'similar_products' => $similarProducts,
        ];
    }

    /**
     * Find visually similar products already categorized in the database using Cosine Similarity.
     *
     * @param  array<int, float>  $signature
     * @return array<int, array{id: int, name: string, category: string, product_group: ?string, similarity: float}>
     */
    public function findSimilarProducts(array $signature, ?int $ignoreProductId = null, int $limit = 3): array
    {
        try {
            if (! Schema::hasTable('products')) {
                return [];
            }
        } catch (\Throwable) {
            return [];
        }

        $candidates = Product::query()
            ->whereNotNull('ai_metadata')
            ->where('category', '!=', 'Lainnya')
            ->when($ignoreProductId, fn ($q) => $q->where('id', '!=', $ignoreProductId))
            ->get(['id', 'name', 'category', 'product_group', 'ai_metadata']);

        $matches = [];
        foreach ($candidates as $candidate) {
            $meta = $candidate->ai_metadata;
            $candidateSig = is_array($meta) ? ($meta['visual_signature'] ?? null) : null;
            if (! is_array($candidateSig) || count($candidateSig) !== count($signature)) {
                continue;
            }

            $similarity = $this->cosineSimilarity($signature, $candidateSig);
            if ($similarity >= 0.88) {
                $matches[] = [
                    'id' => $candidate->id,
                    'name' => $candidate->name,
                    'category' => $candidate->category,
                    'product_group' => $candidate->product_group,
                    'similarity' => round($similarity, 4),
                ];
            }
        }

        usort($matches, static fn (array $a, array $b): int => $b['similarity'] <=> $a['similarity']);

        return array_slice($matches, 0, $limit);
    }

    /**
     * @return array<int, string>
     */
    public function extractFilenameHints(UploadedFile|string|null $image, ?string $originalFilename = null): array
    {
        $filename = $originalFilename;
        if ($filename === null && $image instanceof UploadedFile) {
            $filename = $image->getClientOriginalName();
        } elseif ($filename === null && is_string($image)) {
            $filename = pathinfo($image, PATHINFO_FILENAME);
        }

        if (! is_string($filename) || trim($filename) === '') {
            return [];
        }

        $base = pathinfo($filename, PATHINFO_FILENAME);
        $tokens = MultilingualLexicon::tokenize($base);

        return array_values(array_filter($tokens, static function (string $token): bool {
            if (strlen($token) < 3 || is_numeric($token)) {
                return false;
            }

            return ! in_array($token, self::GENERIC_FILENAME_TOKENS, true)
                && ! MultilingualLexicon::isStopword($token);
        }));
    }

    private function resolvePath(UploadedFile|string $image): ?string
    {
        if ($image instanceof UploadedFile) {
            return $image->getRealPath() ?: null;
        }

        if (is_file($image)) {
            return $image;
        }

        $disk = Storage::disk('public');
        if (! str_starts_with($image, 'http') && $disk->exists($image)) {
            return $disk->path($image);
        }

        return null;
    }

    /**
     * @return array{0: float, 1: float, 2: float}
     */
    private function rgbToHsv(int $r, int $g, int $b): array
    {
        $rf = $r / 255.0;
        $gf = $g / 255.0;
        $bf = $b / 255.0;

        $max = max($rf, $gf, $bf);
        $min = min($rf, $gf, $bf);
        $delta = $max - $min;

        $h = 0.0;
        if ($delta > 0.00001) {
            if ($max === $rf) {
                $h = 60.0 * fmod((($gf - $bf) / $delta), 6.0);
            } elseif ($max === $gf) {
                $h = 60.0 * ((($bf - $rf) / $delta) + 2.0);
            } else {
                $h = 60.0 * ((($rf - $gf) / $delta) + 4.0);
            }
            if ($h < 0) {
                $h += 360.0;
            }
        }

        $s = $max > 0.00001 ? ($delta / $max) : 0.0;

        return [$h, $s, $max];
    }

    /**
     * @param  array<int, float>  $a
     * @param  array<int, float>  $b
     */
    private function cosineSimilarity(array $a, array $b): float
    {
        $dot = 0.0;
        $magA = 0.0;
        $magB = 0.0;

        foreach ($a as $i => $valA) {
            $valB = (float) ($b[$i] ?? 0.0);
            $valA = (float) $valA;
            $dot += $valA * $valB;
            $magA += $valA * $valA;
            $magB += $valB * $valB;
        }

        if ($magA <= 0.0 || $magB <= 0.0) {
            return 0.0;
        }

        return $dot / (sqrt($magA) * sqrt($magB));
    }

    /**
     * @param  array<int, string>  $filenameHints
     * @return array<string, mixed>
     */
    private function emptyResult(array $filenameHints): array
    {
        return [
            'has_image' => false,
            'is_uniform_or_synthetic' => false,
            'dimensions' => null,
            'dominant_tone' => null,
            'brightness' => null,
            'saturation' => null,
            'edge_density' => null,
            'transparency_ratio' => null,
            'color_ratios' => [],
            'visual_signature' => null,
            'category_scores' => [
                'Kemasan Plastik' => 0.0,
                'Kemasan Kertas' => 0.0,
                'Bahan Roti' => 0.0,
            ],
            'visual_tags' => [],
            'filename_hints' => $filenameHints,
            'similar_products' => [],
        ];
    }
}
