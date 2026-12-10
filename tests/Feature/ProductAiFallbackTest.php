<?php

namespace Tests\Feature;

use App\Models\User;
use App\Support\Ai\AiProviderPool;
use App\Support\ProductIntelligenceService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class ProductAiFallbackTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @param  array<int, string>  $keys
     * @param  array<int, string>  $models
     */
    private function enableGemini(array $keys = ['test-key'], array $models = ['gemini-test']): void
    {
        // Cache array dipakai bersama antar test; kosongkan agar respons
        // Http::fake pada test berikutnya tidak tertutup cache test sebelumnya.
        Cache::flush();

        config([
            'ai.enabled' => true,
            'ai.provider_order' => ['gemini'],
            'ai.max_attempts_per_provider' => 4,
            'ai.total_timeout' => 5,
            'ai.request_timeout' => 2,
            'ai.providers.gemini.enabled' => true,
            'ai.providers.gemini.keys' => $keys,
            'ai.providers.gemini.key_file' => null,
            'ai.providers.gemini.models' => $models,
            'ai.providers.gemini.base_url' => 'https://generativelanguage.googleapis.com/v1beta',
        ]);

        foreach (['groq', 'openrouter', 'ollama'] as $provider) {
            config(["ai.providers.{$provider}.enabled" => false]);
        }
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function geminiResponse(array $data): array
    {
        return [
            'candidates' => [[
                'content' => [
                    'parts' => [[
                        'text' => json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
                    ]],
                ],
            ]],
        ];
    }

    public function test_ai_is_not_called_when_no_key_is_configured(): void
    {
        $this->enableGemini([]);
        Http::fake();

        $analysis = app(ProductIntelligenceService::class)->analyze('Kotak Makan');

        Http::assertNothingSent();
        $this->assertSame('Lainnya', $analysis['category']);
        $this->assertNull($analysis['ai_provider']);
        $this->assertTrue($analysis['needs_review']);
    }

    public function test_ai_can_fill_an_unknown_category(): void
    {
        $this->enableGemini();
        Http::fake([
            '*' => Http::response($this->geminiResponse([
                'category' => 'Kemasan Plastik',
                'product_group' => 'Wadah & Thinwall',
                'confidence' => 0.86,
                'reason' => 'Kotak makan berbahan plastik.',
                'evidence' => ['kotak makan', 'plastik'],
            ]), 200),
        ]);

        $analysis = app(ProductIntelligenceService::class)->analyze('Kotak Makan');

        $this->assertSame('Kemasan Plastik', $analysis['category']);
        $this->assertSame('Wadah & Thinwall', $analysis['product_group']);
        $this->assertSame('ai_gemini', $analysis['analysis_source']);
        $this->assertSame('gemini', $analysis['ai_provider']);
        $this->assertSame(0.86, $analysis['ai_confidence']);
        $this->assertFalse($analysis['needs_review']);
    }

    public function test_ai_failure_keeps_the_local_result(): void
    {
        $this->enableGemini();
        Http::fake([
            '*' => Http::response(['error' => ['message' => 'Quota exceeded']], 429),
        ]);

        $analysis = app(ProductIntelligenceService::class)->analyze('Kotak Makan');

        $this->assertSame('Lainnya', $analysis['category']);
        $this->assertSame('local_lexicon', $analysis['analysis_source']);
        $this->assertNull($analysis['ai_provider']);
        $this->assertTrue($analysis['needs_review']);
    }

    public function test_invalid_ai_json_falls_back_to_the_local_result(): void
    {
        $this->enableGemini();
        Http::fake([
            '*' => Http::response([
                'candidates' => [[
                    'content' => ['parts' => [['text' => 'bukan json']]],
                ]],
            ], 200),
        ]);

        $analysis = app(ProductIntelligenceService::class)->analyze('Kotak Makan');

        $this->assertSame('Lainnya', $analysis['category']);
        $this->assertNull($analysis['ai_provider']);
        $this->assertTrue($analysis['needs_review']);
    }

    public function test_key_rotation_moves_to_the_next_key_on_quota_error(): void
    {
        $this->enableGemini(['key-one', 'key-two']);

        $calls = 0;
        Http::fake(function () use (&$calls) {
            $calls++;

            if ($calls === 1) {
                return Http::response(['error' => ['message' => 'Quota exceeded']], 429);
            }

            return Http::response($this->geminiResponse([
                'category' => 'Kemasan Kertas',
                'product_group' => 'Dus & Kotak Kertas',
                'confidence' => 0.82,
                'reason' => 'Dus kertas.',
                'evidence' => ['dus'],
            ]), 200);
        });

        $result = app(AiProviderPool::class)->ask('system', 'user');

        $this->assertNotNull($result);
        $this->assertSame('gemini', $result['provider']);
        $this->assertSame(2, $result['attempts']);
        $this->assertSame(2, $calls);
    }

    public function test_negation_is_sent_to_ai_and_ai_can_safely_return_unknown(): void
    {
        $this->enableGemini();
        Http::fake([
            '*' => Http::response($this->geminiResponse([
                'category' => 'Lainnya',
                'product_group' => 'Lainnya',
                'confidence' => 0.5,
                'reason' => 'Material tidak dapat dipastikan karena ada negasi.',
                'evidence' => ['anti', 'plastik'],
            ]), 200),
        ]);

        $analysis = app(ProductIntelligenceService::class)->analyze('Anti Plastik');

        $this->assertSame('Lainnya', $analysis['category']);
        $this->assertSame('ai_gemini', $analysis['analysis_source']);
        $this->assertTrue($analysis['needs_review']);
    }

    public function test_low_confidence_ai_unknown_does_not_override_a_usable_local_category(): void
    {
        $this->enableGemini();
        Http::fake([
            '*' => Http::response($this->geminiResponse([
                'category' => 'Lainnya',
                'product_group' => 'Lainnya',
                'confidence' => 0.5,
                'reason' => 'Material nasi box tidak disebutkan.',
                'evidence' => ['nasi box'],
            ]), 200),
        ]);

        $analysis = app(ProductIntelligenceService::class)->analyze('Nasi Box');

        $this->assertSame('Kemasan Kertas', $analysis['category']);
        $this->assertSame('Dus & Kotak Kertas', $analysis['product_group']);
        $this->assertSame('local_lexicon', $analysis['analysis_source']);
        $this->assertSame('gemini', $analysis['ai_provider']);
        $this->assertTrue($analysis['needs_review']);
    }

    public function test_ambiguous_group_is_sent_to_ai(): void
    {
        $this->enableGemini();
        Http::fake([
            '*' => Http::response($this->geminiResponse([
                'category' => 'Bahan Roti',
                'product_group' => 'Gula & Pemanis',
                'confidence' => 0.84,
                'reason' => 'Gula pasir adalah pemanis.',
                'evidence' => ['gula'],
            ]), 200),
        ]);

        $analysis = app(ProductIntelligenceService::class)->analyze('Gula Pasir');

        $this->assertSame('Bahan Roti', $analysis['category']);
        $this->assertSame('Gula & Pemanis', $analysis['product_group']);
        $this->assertStringContainsString('ai_gemini', $analysis['analysis_source']);
    }

    public function test_packaging_content_conflict_is_sent_to_ai(): void
    {
        $this->enableGemini();
        Http::fake([
            '*' => Http::response($this->geminiResponse([
                'category' => 'Kemasan Kertas',
                'product_group' => 'Dus & Kotak Kertas',
                'confidence' => 0.84,
                'reason' => 'Dus margarin adalah kemasan kertas, bukan bahan roti.',
                'evidence' => ['dus', 'margarin'],
            ]), 200),
        ]);

        $analysis = app(ProductIntelligenceService::class)->analyze('Dus Margarin');

        $this->assertSame('Kemasan Kertas', $analysis['category']);
        $this->assertSame('Dus & Kotak Kertas', $analysis['product_group']);
        $this->assertSame('ai_gemini', $analysis['analysis_source']);
    }

    public function test_invalid_ai_group_is_replaced_with_a_valid_group(): void
    {
        $this->enableGemini();
        Http::fake([
            '*' => Http::response($this->geminiResponse([
                'category' => 'Kemasan Kertas',
                'product_group' => 'Wadah & Thinwall',
                'confidence' => 0.8,
                'reason' => 'Kemasan kertas.',
                'evidence' => ['kertas'],
            ]), 200),
        ]);

        $analysis = app(ProductIntelligenceService::class)->analyze('Kotak Makan');

        $this->assertSame('Kemasan Kertas', $analysis['category']);
        $this->assertSame('Dus & Kotak Kertas', $analysis['product_group']);
    }

    public function test_ai_result_is_cached_to_save_quota(): void
    {
        $this->enableGemini();
        Http::fake([
            '*' => Http::response($this->geminiResponse([
                'category' => 'Kemasan Plastik',
                'product_group' => 'Wadah & Thinwall',
                'confidence' => 0.86,
                'reason' => 'Kotak makan plastik.',
                'evidence' => ['kotak makan'],
            ]), 200),
        ]);

        $service = app(ProductIntelligenceService::class);
        $first = $service->analyze('Kotak Makan');
        $second = $service->analyze('Kotak Makan');

        $this->assertSame('Kemasan Plastik', $first['category']);
        $this->assertSame('Kemasan Plastik', $second['category']);
        $this->assertTrue($second['ai_cached']);
        Http::assertSentCount(1);
    }

    public function test_admin_analyze_endpoint_still_works_when_ai_fails(): void
    {
        $this->enableGemini();
        Http::fake([
            '*' => Http::response(['error' => ['message' => 'Service unavailable']], 503),
        ]);

        $admin = User::factory()->create(['is_admin' => true]);

        $response = $this->actingAs($admin)->postJson('/dsm-admin/products/analyze', [
            'name' => 'Kotak Makan',
            'description' => 'Wadah makanan.',
        ]);

        $response->assertOk()
            ->assertJsonPath('data.category', 'Lainnya')
            ->assertJsonPath('data.needs_review', true);
    }
}
