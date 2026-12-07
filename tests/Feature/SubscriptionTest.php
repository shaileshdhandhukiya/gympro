<?php

namespace Tests\Feature;

use App\Models\Member;
use App\Models\Plan;
use App\Models\Subscription;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SubscriptionTest extends TestCase
{
    use RefreshDatabase, ActsAsAdmin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(\Database\Seeders\RolePermissionSeeder::class);
    }

    private function makeMemberAndPlan(): array
    {
        $memberUser = User::factory()->withoutTwoFactor()->create();
        $member = Member::create([
            'user_id'       => $memberUser->id,
            'gender'        => 'male',
            'date_of_birth' => '1990-01-01',
            'join_date'     => now()->toDateString(),
            'status'        => 'active',
        ]);

        $plan = Plan::create([
            'name'             => 'Basic',
            'duration_months'  => 1,
            'price'            => 999,
            'admission_fee'    => 0,
            'shift'            => 'morning',
            'status'           => 'active',
        ]);

        return [$member, $plan];
    }

    public function test_admin_can_view_subscriptions()
    {
        $response = $this->actingAs($this->adminUser())->get('/subscriptions');
        $response->assertOk();
    }

    public function test_viewer_cannot_create_subscription()
    {
        [$member, $plan] = $this->makeMemberAndPlan();

        $response = $this->actingAs($this->viewerUser())
            ->withoutMiddleware()
            ->post('/subscriptions', [
                'member_id'  => $member->id,
                'plan_id'    => $plan->id,
                'start_date' => now()->toDateString(),
                'status'     => 'active',
            ]);

        $response->assertForbidden();
    }

    public function test_admin_can_create_subscription()
    {
        [$member, $plan] = $this->makeMemberAndPlan();

        $response = $this->actingAs($this->adminUser())
            ->withoutMiddleware()
            ->post('/subscriptions', [
                'member_id'  => $member->id,
                'plan_id'    => $plan->id,
                'start_date' => now()->toDateString(),
                'status'     => 'active',
            ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('subscriptions', ['member_id' => $member->id, 'plan_id' => $plan->id]);
    }

    public function test_subscription_end_date_is_calculated_from_plan_duration()
    {
        [$member, $plan] = $this->makeMemberAndPlan();

        $this->actingAs($this->adminUser())
            ->withoutMiddleware()
            ->post('/subscriptions', [
                'member_id'  => $member->id,
                'plan_id'    => $plan->id,
                'start_date' => '2025-01-01',
                'status'     => 'active',
            ]);

        $this->assertDatabaseHas('subscriptions', [
            'member_id' => $member->id,
            'end_date'  => '2025-02-01',
        ]);
    }

    public function test_admin_can_delete_subscription()
    {
        [$member, $plan] = $this->makeMemberAndPlan();
        $subscription = Subscription::create([
            'member_id'  => $member->id,
            'plan_id'    => $plan->id,
            'start_date' => now()->toDateString(),
            'end_date'   => now()->addMonth()->toDateString(),
            'status'     => 'active',
        ]);

        $response = $this->actingAs($this->adminUser())
            ->withoutMiddleware()
            ->delete("/subscriptions/{$subscription->id}");

        $response->assertRedirect();
        $this->assertSoftDeleted('subscriptions', ['id' => $subscription->id]);
    }
}
