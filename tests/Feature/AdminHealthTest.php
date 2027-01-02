<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminHealthTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_redirected_to_the_login_page()
    {
        $response = $this->get('/admin/health');

        $response->assertRedirect(route('login'));
    }

    public function test_authenticated_users_can_view_the_health_dashboard()
    {
        $user = User::factory()->create(['name' => 'Test User']);
        $this->actingAs($user);

        $response = $this->get(route('admin.health'));

        $response->assertOk();
    }
}
