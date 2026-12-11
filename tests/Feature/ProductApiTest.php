<?php

namespace Tests\Feature;

use App\Models\Product;
use Database\Seeders\ProductSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProductApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_catalog_returns_only_published_products(): void
    {
        $this->seed(ProductSeeder::class);

        Product::query()->create([
            'name' => 'Produk Draft Internal',
            'category' => 'Kemasan Plastik',
            'price' => 15000,
            'unit' => 'pack',
            'min_order' => 1,
            'is_published' => false,
            'is_available' => true,
        ]);

        $response = $this->getJson('/api/products');

        $response->assertOk()
            ->assertJsonStructure([
                'data',
                'meta' => ['total', 'published_total', 'categories', 'category_counts'],
            ]);

        $names = collect($response->json('data'))->pluck('name');
        $this->assertFalse($names->contains('Produk Draft Internal'));
        $this->assertSame(9, $response->json('meta.published_total'));
        $this->assertArrayNotHasKey('price', $response->json('data.0'));
        $this->assertArrayNotHasKey('discount_price', $response->json('data.0'));
    }

    public function test_public_catalog_filters_by_category_and_search(): void
    {
        $this->seed(ProductSeeder::class);

        $response = $this->getJson('/api/products?category='.urlencode('Kemasan Kertas').'&search=Kraft');

        $response->assertOk();
        $items = $response->json('data');

        $this->assertNotEmpty($items);
        foreach ($items as $item) {
            $this->assertSame('Kemasan Kertas', $item['category']);
            $this->assertStringContainsStringIgnoringCase('Kraft', $item['name'].' '.$item['description']);
            $this->assertArrayNotHasKey('price', $item);
            $this->assertArrayNotHasKey('discount_price', $item);
        }
    }

    public function test_public_catalog_searches_regional_synonyms_and_filters_product_groups(): void
    {
        Product::query()->create([
            'name' => 'Glepung Cakra',
            'category' => 'Bahan Roti',
            'normalized_term' => 'tepung terigu',
            'detected_language' => 'jv',
            'product_group' => 'Tepung & Bahan Kering',
            'search_keywords' => ['glepung', 'tepung', 'terigu', 'flour'],
            'search_text' => 'glepung cakra tepung terigu bahan roti tepung bahan kering flour',
            'ai_metadata' => ['source' => 'local_lexicon'],
            'price' => null,
            'unit' => 'sak',
            'min_order' => 1,
        ]);

        $this->getJson('/api/products?search=tepung')
            ->assertOk()
            ->assertJsonFragment(['name' => 'Glepung Cakra']);

        $this->getJson('/api/products?search=Tepunng')
            ->assertOk()
            ->assertJsonFragment(['name' => 'Glepung Cakra']);

        $this->getJson('/api/products?search=Glepung')
            ->assertOk()
            ->assertJsonFragment(['normalized_term' => 'tepung terigu']);

        $this->getJson('/api/products?product_group='.urlencode('Tepung & Bahan Kering'))
            ->assertOk()
            ->assertJsonFragment(['name' => 'Glepung Cakra']);
    }

    public function test_product_detail_does_not_expose_pricing_fields(): void
    {
        $this->seed(ProductSeeder::class);
        $product = Product::query()->published()->firstOrFail();

        $response = $this->getJson('/api/products/'.$product->slug);

        $response->assertOk();
        $this->assertArrayNotHasKey('price', $response->json('data'));
        $this->assertArrayNotHasKey('discount_price', $response->json('data'));
    }

}
