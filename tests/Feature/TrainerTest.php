<?php

namespace Tests\Feature;

use App\Models\Trainer;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TrainerTest extends TestCase
{
    use RefreshDatabase, ActsAsAdmin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(\Database\Seeders\RolePermissionSeeder::class);
    }

    private function trainerPayload(): array
    {
        return [
            'name'             => 'John Trainer',
            'email'            => 'trainer@test.com',
            'password'         => 'password123',
            'phone'            => '9876543210',
            'specialization'   => 'Strength',
            'experience_years' => 3,
            'salary'           => 25000,
            'joining_date'     => now()->toDateString(),
            'status'           => 'active',
        ];
    }

    public function test_admin_can_view_trainers()
    {
        $response = $this->actingAs($this->adminUser())->get('/trainers');
        $response->assertOk();
    }

    public function test_viewer_cannot_view_trainers()
    {
        $response = $this->actingAs($this->viewerUser())->get('/trainers');
        $response->assertForbidden();
    }

    public function test_admin_can_create_trainer()
    {
        $response = $this->actingAs($this->adminUser())
            ->withoutMiddleware()
            ->post('/trainers', $this->trainerPayload());

        $response->assertRedirect();
        $this->assertDatabaseHas('users', ['email' => 'trainer@test.com']);
        $this->assertDatabaseHas('trainers', ['specialization' => 'Strength']);
    }

    public function test_viewer_cannot_create_trainer()
    {
        $response = $this->actingAs($this->viewerUser())
            ->withoutMiddleware()
            ->post('/trainers', $this->trainerPayload());

        $response->assertForbidden();
    }

    public function test_trainer_email_must_be_unique()
    {
        User::factory()->withoutTwoFactor()->create(['email' => 'trainer@test.com']);

        $response = $this->actingAs($this->adminUser())
            ->withoutMiddleware()
            ->post('/trainers', $this->trainerPayload());

        $response->assertSessionHasErrors('email');
    }

    public function test_admin_can_delete_trainer()
    {
        $this->actingAs($this->adminUser())
            ->withoutMiddleware()
            ->post('/trainers', $this->trainerPayload());

        $trainer = Trainer::first();

        $response = $this->actingAs($this->adminUser())
            ->withoutMiddleware()
            ->delete("/trainers/{$trainer->id}");

        $response->assertRedirect();
        $this->assertDatabaseMissing('trainers', ['id' => $trainer->id]);
    }
}
