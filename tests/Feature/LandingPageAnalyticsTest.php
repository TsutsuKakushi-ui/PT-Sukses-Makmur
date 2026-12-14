<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LandingPageAnalyticsTest extends TestCase
{
    use RefreshDatabase;

    public function test_landing_page_records_views_and_counts_one_unique_session_per_day(): void
    {
        $this->get('/')->assertOk();
        $this->get('/')->assertOk();

        $this->assertDatabaseHas('landing_page_daily_stats', [
            'visit_date' => now()->toDateString(),
            'page_views' => 2,
            'unique_visitors' => 1,
        ]);
    }

    public function test_admin_preview_and_non_root_fallback_are_not_counted(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $this->actingAs($admin)->get('/')->assertRedirect('/dsm-admin');

        auth()->logout();
        $this->get('/some-other-path')->assertOk();

        $this->assertDatabaseCount('landing_page_daily_stats', 0);
    }

    public function test_insights_page_and_data_are_restricted_to_admins(): void
    {
        $this->get('/dsm-admin/insights')->assertRedirect('/dsm-admin');
        $this->getJson('/dsm-admin/insights/data')->assertUnauthorized();

        $admin = User::factory()->create(['is_admin' => true]);
        $this->actingAs($admin)->get('/dsm-admin/insights')->assertOk();

        $this->actingAs($admin)
            ->getJson('/dsm-admin/insights/data')
            ->assertOk()
            ->assertJsonPath('today.page_views', 0)
            ->assertJsonPath('today.unique_visitors', 0)
            ->assertJsonCount(30, 'daily');
    }
}
