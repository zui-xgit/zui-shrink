<?php

namespace Tests\Feature;

use App\Models\ImageConversion;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

class AdminConversionsTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_the_login_page()
    {
        $this->get('/admin/conversions')->assertRedirect(route('login'));
        $this->get('/admin/conversions/export')->assertRedirect(route('login'));
    }

    public function test_authenticated_users_can_view_the_conversions_page()
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $this->get('/admin/conversions')->assertOk();
    }

    public function test_the_index_page_returns_the_paginated_rows_and_normalized_filters()
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $this->createConversion(['original_name' => 'a.png']);
        $this->createConversion(['original_name' => 'b.png', 'status' => 'failed']);

        $response = $this->get('/admin/conversions');
        $response->assertOk();

        $page = $response->inertiaPage();
        $this->assertSame('admin/conversions', $page['component']);

        $this->assertSame('', $page['props']['filters']['status']);
        $this->assertSame('', $page['props']['filters']['search']);

        $conversions = $page['props']['conversions'];
        $this->assertSame(2, $conversions['total']);
        $this->assertCount(2, $conversions['data']);
        $this->assertArrayHasKey('current_page', $conversions);
        $this->assertArrayHasKey('last_page', $conversions);
        $this->assertArrayHasKey('per_page', $conversions);

        $firstRow = $conversions['data'][0];
        $this->assertArrayHasKey('id', $firstRow);
        $this->assertArrayHasKey('original_name', $firstRow);
        $this->assertArrayHasKey('status', $firstRow);
        $this->assertArrayHasKey('duration_seconds', $firstRow);
    }

    public function test_the_status_filter_only_includes_matching_rows_in_the_csv_export()
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $this->createConversion(['original_name' => 'a.png', 'status' => 'success']);
        $this->createConversion([
            'original_name' => 'b.png',
            'status' => 'failed',
            'error_message' => 'Unsupported source format.',
        ]);

        $response = $this->get('/admin/conversions/export?status=failed');

        $response->assertOk();
        $csv = $response->streamedContent();

        $this->assertStringContainsString('b.png', $csv);
        $this->assertStringNotContainsString('a.png', $csv);
        $this->assertStringContainsString('Unsupported source format.', $csv);
    }

    public function test_the_search_filter_matches_original_name_or_target_format()
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $this->createConversion(['original_name' => 'a.png', 'target_format' => 'WebP']);
        $this->createConversion(['original_name' => 'b.png', 'target_format' => 'PNG']);

        $response = $this->get('/admin/conversions/export?search=webp');

        $response->assertOk();
        $csv = $response->streamedContent();

        $this->assertStringContainsString('a.png', $csv);
        $this->assertStringNotContainsString('b.png', $csv);
    }

    public function test_the_csv_export_contains_a_header_and_all_filtered_rows()
    {
        $user = User::factory()->create();
        $this->actingAs($user);

        $this->createConversion(['original_name' => 'a.png', 'status' => 'success']);
        $this->createConversion([
            'original_name' => 'b.png',
            'status' => 'failed',
            'error_message' => 'Unsupported source format.',
        ]);

        $response = $this->get('/admin/conversions/export');

        $response->assertOk();
        $csv = $response->streamedContent();

        $this->assertStringContainsString('ID', $csv);
        $this->assertStringContainsString('Original Name', $csv);
        $this->assertStringContainsString('a.png', $csv);
        $this->assertStringContainsString('b.png', $csv);
    }

    private function createConversion(array $attributes = []): ImageConversion
    {
        return ImageConversion::create(array_merge([
            'batch_id' => (string) Str::uuid(),
            'original_name' => 'photo.png',
            'original_size' => 1024,
            'mime_type' => 'image/png',
            'target_format' => 'WebP',
            'quality' => 80,
            'status' => 'success',
        ], $attributes));
    }
}
