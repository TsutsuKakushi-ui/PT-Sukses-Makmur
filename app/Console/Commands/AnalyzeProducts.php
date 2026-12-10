<?php

namespace App\Console\Commands;

use App\Models\Product;
use App\Support\MultilingualLexicon;
use App\Support\ProductIntelligenceService;
use Illuminate\Console\Command;

class AnalyzeProducts extends Command
{
    protected $signature = 'dsm:analyze-products {--force : Re-analyze products with manual category overrides} {--dry-run : Analyze without saving changes} {--ai : Gunakan AI untuk produk yang ragu (memakai kuota provider)}';

    protected $description = 'Analyze product names, descriptions, and images using the local lexicon and optional AI fallback';

    public function handle(ProductIntelligenceService $intelligence): int
    {
        $analyzed = 0;
        $skipped = 0;

        Product::query()->orderBy('id')->chunkById(100, function ($products) use ($intelligence, &$analyzed, &$skipped): void {
            foreach ($products as $product) {
                if ($product->manual_override && ! $this->option('force')) {
                    $skipped++;

                    continue;
                }

                $analysis = $intelligence->analyze(
                    $product->name,
                    $product->description,
                    $product->image,
                    $product->image ? basename($product->image) : null,
                    $product->id,
                    (bool) $this->option('ai')
                );

                if (! $this->option('dry-run')) {
                    $product->forceFill([
                        'category' => $analysis['category'],
                        'normalized_term' => $analysis['normalized_term'],
                        'detected_language' => $analysis['detected_language'],
                        'product_group' => $analysis['product_group'],
                        'search_keywords' => $analysis['search_keywords'],
                        'search_text' => MultilingualLexicon::normalizeText(implode(' ', array_filter([
                            $product->name,
                            $product->description,
                            $analysis['normalized_term'],
                            $analysis['category'],
                            $analysis['product_group'],
                            ...$analysis['search_keywords'],
                        ]))),
                        'ai_metadata' => $analysis['ai_metadata'],
                        'manual_override' => false,
                    ])->save();
                }

                $analyzed++;
            }
        });

        $action = $this->option('dry-run') ? 'dianalisis (dry run)' : 'dianalisis dan diperbarui';
        $this->info("{$analyzed} produk {$action}; {$skipped} produk manual dilewati.");

        return self::SUCCESS;
    }
}
