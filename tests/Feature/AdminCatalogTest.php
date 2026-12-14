<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\User;
use App\Notifications\AdminResetPasswordNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Tests\TestCase;

class AdminCatalogTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        $this->admin = User::factory()->create([
            'name' => 'catalog-manager',
            'email' => 'catalog@dsm.test',
            'password' => 'correct-horse-battery',
            'is_admin' => true,
        ]);
    }

    public function test_admin_product_routes_require_an_authenticated_session(): void
    {
        $this->getJson('/dsm-admin/products')->assertUnauthorized();

        $this->postJson('/dsm-admin/login', [
            'login' => $this->admin->email,
            'password' => 'wrong-password',
        ])->assertUnprocessable();

        $this->postJson('/dsm-admin/login', [
            'login' => $this->admin->email,
            'password' => 'correct-horse-battery',
        ])->assertOk()->assertJson(['authenticated' => true]);

        $this->getJson('/dsm-admin/products')->assertOk()->assertJson(['data' => []]);
    }

    public function test_non_admin_users_cannot_access_the_admin_panel(): void
    {
        $user = User::factory()->create([
            'email' => 'customer@dsm.test',
            'password' => 'customer-password',
            'is_admin' => false,
        ]);

        $this->postJson('/dsm-admin/login', [
            'login' => $user->email,
            'password' => 'customer-password',
        ])->assertUnprocessable();

        $this->actingAs($user)->getJson('/dsm-admin/products')->assertUnauthorized();
    }

    public function test_admin_can_create_update_and_delete_products_with_auto_categories(): void
    {
        Storage::fake('public');

        $this->actingAs($this->admin);

        $created = $this->post('/dsm-admin/products', [
            'name' => 'Tepung Terigu Protein Tinggi',
            'description' => 'Tepung untuk kebutuhan roti dan bakery.',
            'image' => UploadedFile::fake()->image('flour.jpg'),
        ]);

        $created->assertCreated()
            ->assertJsonPath('data.category', 'Bahan Roti')
            ->assertJsonPath('data.name', 'Tepung Terigu Protein Tinggi')
            ->assertJsonPath('data.description', 'Tepung untuk kebutuhan roti dan bakery.');

        $productId = $created->json('data.id');
        $originalImage = $created->json('data.image');
        $this->assertNotNull($originalImage);
        Storage::disk('public')->assertExists($originalImage);
        $this->assertDatabaseHas('products', [
            'id' => $productId,
            'price' => null,
            'is_published' => true,
        ]);
        $this->getJson('/api/products?category='.urlencode('Bahan Roti'))
            ->assertOk()
            ->assertJsonFragment(['name' => 'Tepung Terigu Protein Tinggi']);

        $updated = $this->put("/dsm-admin/products/{$productId}", [
            'name' => 'Paper Bowl Kraft',
            'description' => 'Wadah kertas untuk makanan dan minuman.',
            'image' => UploadedFile::fake()->image('bowl.png'),
        ]);

        $updated->assertOk()
            ->assertJsonPath('data.category', 'Kemasan Kertas')
            ->assertJsonPath('data.name', 'Paper Bowl Kraft')
            ->assertJsonPath('data.description', 'Wadah kertas untuk makanan dan minuman.');
        $this->getJson('/api/products?category='.urlencode('Kemasan Kertas'))
            ->assertOk()
            ->assertJsonFragment([
                'name' => 'Paper Bowl Kraft',
                'description' => 'Wadah kertas untuk makanan dan minuman.',
            ]);

        Storage::disk('public')->assertMissing($originalImage);
        $updatedImage = $updated->json('data.image');
        Storage::disk('public')->assertExists($updatedImage);

        $this->deleteJson("/dsm-admin/products/{$productId}")->assertOk();
        Storage::disk('public')->assertMissing($updatedImage);
        $this->assertDatabaseMissing('products', ['id' => $productId]);
    }

    public function test_admin_image_urls_are_relative_and_legacy_local_urls_are_normalized(): void
    {
        Storage::fake('public');
        config(['app.url' => 'http://localhost']);
        $this->actingAs($this->admin);

        $created = $this->post('/dsm-admin/products', [
            'name' => 'Paper Bowl Kraft',
            'image' => UploadedFile::fake()->image('bowl.png'),
        ])->assertCreated();

        $imagePath = $created->json('data.image');
        $this->assertSame('/storage/'.$imagePath, $created->json('data.image_url'));

        Product::query()->whereKey($created->json('data.id'))->update([
            'image' => 'http://localhost/storage/'.$imagePath,
        ]);

        $this->getJson('/dsm-admin/products')
            ->assertOk()
            ->assertJsonPath('data.0.image_url', '/storage/'.$imagePath);
    }

    public function test_unknown_product_names_are_assigned_to_the_other_category(): void
    {
        $this->actingAs($this->admin);

        $this->postJson('/dsm-admin/products', ['name' => 'Custom item'])
            ->assertCreated()
            ->assertJsonPath('data.category', 'Lainnya');

        $this->assertContains('Lainnya', Product::CATEGORIES);
    }

    public function test_product_analysis_recognizes_regional_terms_and_typo_variants(): void
    {
        $this->actingAs($this->admin);

        $this->postJson('/dsm-admin/products/analyze', [
            'name' => 'Glepung Cakra',
        ])->assertOk()
            ->assertJsonPath('data.category', 'Bahan Roti')
            ->assertJsonPath('data.product_group', 'Tepung & Bahan Kering')
            ->assertJsonPath('data.normalized_term', 'tepung')
            ->assertJsonPath('data.detected_language', 'jv');

        $this->postJson('/dsm-admin/products/analyze', [
            'name' => 'Tepunng Terigu',
        ])->assertOk()
            ->assertJsonPath('data.category', 'Bahan Roti')
            ->assertJsonPath('data.product_group', 'Tepung & Bahan Kering');
    }

    public function test_normalized_term_uses_product_name_instead_of_description(): void
    {
        $this->actingAs($this->admin);

        $this->postJson('/dsm-admin/products/analyze', [
            'name' => 'Sample Item 42',
            'description' => 'Tepung terigu dan margarin untuk membuat roti.',
        ])->assertOk()
            ->assertJsonPath('data.category', 'Bahan Roti')
            ->assertJsonPath('data.normalized_term', 'sample 42');
    }

    public function test_product_name_takes_precedence_over_description_for_category_detection(): void
    {
        $this->actingAs($this->admin);

        $this->postJson('/dsm-admin/products/analyze', [
            'name' => 'Styrofoam Food Box',
            'description' => 'Wadah untuk bubur burger, roti, tepung, dan margarin.',
        ])->assertOk()
            ->assertJsonPath('data.category', 'Kemasan Plastik')
            ->assertJsonPath('data.product_group', 'Wadah & Thinwall')
            ->assertJsonPath('data.normalized_term', 'wadah makanan styrofoam');
    }

    public function test_admin_can_preserve_a_manual_product_category_and_group(): void
    {
        $this->actingAs($this->admin);

        $this->postJson('/dsm-admin/products', [
            'name' => 'Glepung Cakra',
            'category' => 'Kemasan Plastik',
            'product_group' => 'Kantong Plastik',
            'manual_override' => true,
        ])->assertCreated()
            ->assertJsonPath('data.category', 'Kemasan Plastik')
            ->assertJsonPath('data.product_group', 'Kantong Plastik')
            ->assertJsonPath('data.manual_override', true);
    }

    public function test_admin_can_teach_a_new_term_by_correcting_its_indonesian_meaning(): void
    {
        $this->actingAs($this->admin);

        $this->postJson('/dsm-admin/products', [
            'name' => 'Glepungx Cakra',
            'normalized_term' => 'tepung terigu',
            'category' => 'Bahan Roti',
            'product_group' => 'Tepung & Bahan Kering',
            'manual_override' => true,
            'learn_terms' => true,
        ])->assertCreated();

        $this->assertDatabaseHas('product_lexicons', [
            'term' => 'glepungx',
            'indonesian_meaning' => 'tepung terigu',
            'category' => 'Bahan Roti',
        ]);
    }

    public function test_admin_can_request_a_password_reset_link(): void
    {
        Notification::fake();

        $this->postJson('/dsm-admin/forgot-password', [
            'email' => $this->admin->email,
        ])->assertOk()
            ->assertJsonPath('email', $this->admin->email)
            ->assertJsonPath('delivery', 'mail')
            ->assertJsonPath('resend_after_seconds', 60);

        Notification::assertSentTo($this->admin, AdminResetPasswordNotification::class);
    }

    public function test_password_reset_email_is_case_insensitive(): void
    {
        Notification::fake();

        $this->postJson('/dsm-admin/forgot-password', [
            'email' => 'CATALOG@DSM.TEST',
        ])->assertOk()->assertJsonPath('email', 'catalog@dsm.test');

        Notification::assertSentTo($this->admin, AdminResetPasswordNotification::class);
    }

    public function test_password_reset_response_does_not_reveal_registered_admins(): void
    {
        Notification::fake();

        $known = $this->postJson('/dsm-admin/forgot-password', [
            'email' => $this->admin->email,
        ])->assertOk()->json();

        $unknown = $this->postJson('/dsm-admin/forgot-password', [
            'email' => 'unknown-admin@dsm.test',
        ])->assertOk()->json();

        $this->assertSame($known['message'], $unknown['message']);
        $this->assertSame($known['delivery'], $unknown['delivery']);
        $this->assertArrayNotHasKey('dev_reset_url', $known);
        $this->assertArrayNotHasKey('dev_reset_url', $unknown);
    }

    public function test_log_mailer_response_points_to_the_local_reset_link_command(): void
    {
        Notification::fake();
        $this->withoutMiddleware();
        $this->app['env'] = 'local';
        config(['mail.default' => 'log']);

        $this->postJson('/dsm-admin/forgot-password', [
            'email' => $this->admin->email,
        ])->assertOk()
            ->assertJsonPath('delivery', 'log')
            ->assertJsonPath('dev_reset_command', 'php artisan dsm:reset-link')
            ->assertJsonMissingPath('dev_reset_url');
    }

    public function test_production_log_mailer_never_exposes_the_local_reset_command(): void
    {
        Notification::fake();
        $this->withoutMiddleware();
        $this->app['env'] = 'production';
        config(['mail.default' => 'log']);

        $this->postJson('/dsm-admin/forgot-password', [
            'email' => $this->admin->email,
        ])->assertOk()
            ->assertJsonPath('delivery', 'log')
            ->assertJsonPath('dev_reset_command', null)
            ->assertJsonMissingPath('dev_reset_url');
    }

    public function test_reset_link_can_be_generated_from_the_terminal(): void
    {
        $this->artisan('dsm:reset-link', ['email' => $this->admin->email])
            ->expectsOutputToContain('reset-password')
            ->assertSuccessful();

        $this->assertDatabaseCount('password_reset_tokens', 1);
    }

    public function test_admin_can_reset_password_with_a_valid_token(): void
    {
        $token = Password::broker()->createToken($this->admin);

        $this->postJson('/dsm-admin/reset-password', [
            'token' => $token,
            'email' => $this->admin->email,
            'password' => 'new-password-123',
            'password_confirmation' => 'new-password-123',
        ])->assertOk();

        $this->assertTrue(Hash::check('new-password-123', $this->admin->fresh()->password));

        $this->postJson('/dsm-admin/login', [
            'login' => $this->admin->email,
            'password' => 'new-password-123',
        ])->assertOk()->assertJson(['authenticated' => true]);
    }

    public function test_admin_can_change_password_after_verifying_current_password(): void
    {
        $this->actingAs($this->admin)
            ->postJson('/dsm-admin/change-password', [
                'current_password' => 'correct-horse-battery',
                'password' => 'new-admin-password',
                'password_confirmation' => 'new-admin-password',
            ])
            ->assertOk()
            ->assertJson(['message' => 'Password berhasil diubah.']);

        $this->assertTrue(Hash::check('new-admin-password', $this->admin->fresh()->password));
    }

    public function test_admin_cannot_change_password_without_the_correct_current_password(): void
    {
        $this->actingAs($this->admin)
            ->postJson('/dsm-admin/change-password', [
                'current_password' => 'incorrect-password',
                'password' => 'new-admin-password',
                'password_confirmation' => 'new-admin-password',
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('current_password');

        $this->assertTrue(Hash::check('correct-horse-battery', $this->admin->fresh()->password));
    }

    public function test_change_password_route_requires_an_authenticated_admin(): void
    {
        $this->postJson('/dsm-admin/change-password', [
            'current_password' => 'correct-horse-battery',
            'password' => 'new-admin-password',
            'password_confirmation' => 'new-admin-password',
        ])->assertUnauthorized();
    }

    public function test_authenticated_admin_is_redirected_from_public_pages(): void
    {
        $this->actingAs($this->admin)
            ->get('/')
            ->assertRedirect('/dsm-admin');

        $previewUrl = URL::temporarySignedRoute('public.home', now()->addMinutes(5));

        $this->actingAs($this->admin)
            ->get($previewUrl)
            ->assertOk();
    }

    public function test_admin_can_create_rename_and_delete_master_categories(): void
    {
        $this->actingAs($this->admin);

        $created = $this->postJson('/dsm-admin/categories', [
            'name' => '  Alat   Baking  ',
        ])->assertCreated()
            ->assertJsonPath('data.name', 'Alat Baking')
            ->assertJsonPath('data.is_default', false);

        $categoryId = $created->json('data.id');

        $this->postJson('/dsm-admin/categories', [
            'name' => 'alat baking',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors('name');

        $this->postJson('/dsm-admin/categories', [
            'name' => 'Semua',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors('name');

        $this->getJson('/dsm-admin/categories')
            ->assertOk()
            ->assertJsonFragment(['name' => 'Alat Baking']);

        $this->putJson("/dsm-admin/categories/{$categoryId}", [
            'name' => 'Peralatan Bakery',
        ])->assertOk()
            ->assertJsonPath('data.name', 'Peralatan Bakery');

        $this->assertDatabaseHas('product_categories', [
            'id' => $categoryId,
            'name' => 'Peralatan Bakery',
        ]);

        $this->deleteJson("/dsm-admin/categories/{$categoryId}")
            ->assertOk()
            ->assertJson(['deleted' => true]);

        $this->assertDatabaseMissing('product_categories', ['id' => $categoryId]);

        $defaultCategory = ProductCategory::query()->where('is_default', true)->firstOrFail();
        $this->deleteJson("/dsm-admin/categories/{$defaultCategory->id}")
            ->assertUnprocessable();
    }

    public function test_creating_product_with_custom_category_persists_master_category_and_syncs_public_api(): void
    {
        $this->actingAs($this->admin);

        $created = $this->postJson('/dsm-admin/products', [
            'name' => 'Botol PET Almond 250ml',
            'category' => 'Botol & Jar',
        ])->assertCreated()
            ->assertJsonPath('data.category', 'Botol & Jar')
            ->assertJsonPath('data.manual_override', true);

        $this->assertDatabaseHas('product_categories', [
            'name' => 'Botol & Jar',
            'is_default' => false,
        ]);

        $this->getJson('/dsm-admin/products')
            ->assertOk()
            ->assertJsonFragment(['name' => 'Botol & Jar', 'product_count' => 1]);

        $public = $this->getJson('/api/products?category='.urlencode('Botol & Jar'))
            ->assertOk()
            ->assertJsonFragment(['name' => 'Botol PET Almond 250ml']);

        $this->assertContains('Botol & Jar', $public->json('meta.categories'));

        $category = ProductCategory::query()->where('name', 'Botol & Jar')->firstOrFail();

        $this->deleteJson("/dsm-admin/categories/{$category->id}")
            ->assertUnprocessable()
            ->assertJsonPath('product_count', 1);

        $this->deleteJson("/dsm-admin/categories/{$category->id}?reassign=1")
            ->assertOk()
            ->assertJson(['deleted' => true]);

        $this->assertDatabaseHas('products', [
            'id' => $created->json('data.id'),
            'category' => 'Lainnya',
        ]);
    }
}
