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

    public function test_public_catalog_handles_multiword_spacing_typos_and_wildcards_reliably(): void
    {
        $this->seed(ProductSeeder::class);

        // Multi-word AND matching: "thinwall 750ml" matches Thinwall 750ml, not unrelated plastic bags
        $thinwall = $this->getJson('/api/products?search='.urlencode('thinwall 750ml'))
            ->assertOk()
            ->json('data');
        $this->assertCount(1, $thinwall);
        $this->assertSame('Thinwall Rectangle 750ml (Isi 25 Pcs)', $thinwall[0]['name']);

        // "dus kue" should match Dus Kue, NOT Kantong Plastik HD whose description happens to contain "dus" and "box"
        $dusKue = $this->getJson('/api/products?search='.urlencode('dus kue'))
            ->assertOk()
            ->json('data');
        $this->assertCount(1, $dusKue);
        $this->assertSame('Dus Kue / Bakery Box 22x22cm Putih Ivory', $dusKue[0]['name']);

        // Spacing normalization ("blueband" -> "Blue Band", "750 ml" -> "750ml", "paperbowl" -> "Paper Bowl", "24 x 40" -> "24x40")
        $this->getJson('/api/products?search=blueband')
            ->assertOk()
            ->assertJsonFragment(['name' => 'Margarin Serbaguna Blue Band Master 15kg']);

        $this->getJson('/api/products?search='.urlencode('750 ml'))
            ->assertOk()
            ->assertJsonFragment(['name' => 'Thinwall Rectangle 750ml (Isi 25 Pcs)']);

        $this->getJson('/api/products?search=paperbowl')
            ->assertOk()
            ->assertJsonFragment(['name' => 'Paper Bowl 650ml + Tutup (Isi 25 Pcs)']);

        $this->getJson('/api/products?search='.urlencode('24 x 40'))
            ->assertOk()
            ->assertJsonFragment(['name' => 'Kantong Plastik HD Takeaway Lipat 24x40']);

        // Typo tolerance against product words outside the static lexicon
        $this->getJson('/api/products?search=rectangel')
            ->assertOk()
            ->assertJsonFragment(['name' => 'Thinwall Rectangle 750ml (Isi 25 Pcs)']);

        $this->getJson('/api/products?search=compund')
            ->assertOk()
            ->assertJsonFragment(['name' => 'Cokelat Batang Dark Compound 1kg']);

        // No false-positive mid-word expansion ("es teh" matches Gelas Cup PP, not Lunch Box with "rembes"; "ro" does not match Lunch Box)
        $esTehNames = collect($this->getJson('/api/products?search='.urlencode('es teh'))->assertOk()->json('data'))->pluck('name');
        $this->assertTrue($esTehNames->contains('Gelas Cup PP 16oz + Tutup Datar (Isi 50 Pcs)'));
        $this->assertFalse($esTehNames->contains('Lunch Box Paper Kraft M Laminasi (Isi 50 Pcs)'));

        $roNames = collect($this->getJson('/api/products?search=ro')->assertOk()->json('data'))->pluck('name');
        $this->assertFalse($roNames->contains('Lunch Box Paper Kraft M Laminasi (Isi 50 Pcs)'));

        // Single-char & LIKE wildcard safety: "z" or "%" must not return all products
        $this->assertCount(0, $this->getJson('/api/products?search=zzzzzz')->assertOk()->json('data'));
        $this->assertCount(0, $this->getJson('/api/products?search='.urlencode('%'))->assertOk()->json('data'));

        // Searching within a mismatched category reports total matches across all categories
        $narrow = $this->getJson('/api/products?category='.urlencode('Kemasan Plastik').'&search=Kraft')
            ->assertOk();
        $this->assertCount(0, $narrow->json('data'));
        $this->assertGreaterThan(0, $narrow->json('meta.search_all_categories_total'));
    }

    public function test_authenticated_admin_preview_landing_page_can_also_search_products(): void
    {
        $this->seed(ProductSeeder::class);
        $admin = \App\Models\User::factory()->create(['is_admin' => true]);

        $previewResponse = $this->actingAs($admin)->get('/dsm-admin/preview');
        $previewResponse->assertRedirect();

        $this->actingAs($admin)
            ->get($previewResponse->headers->get('Location'))
            ->assertOk()
            ->assertSee('name="dsm-admin-authenticated" content="1"', false);

        $this->actingAs($admin)
            ->getJson('/api/products?search=Cakra')
            ->assertOk()
            ->assertJsonFragment(['name' => 'Tepung Terigu Protein Tinggi Cakra Kembar 25kg']);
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
