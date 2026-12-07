<?php

namespace Tests\Feature;

use App\Models\Member;
use App\Models\Payment;
use App\Models\Plan;
use App\Models\Subscription;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PaymentTest extends TestCase
{
    use RefreshDatabase, ActsAsAdmin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(\Database\Seeders\RolePermissionSeeder::class);
    }

    private function createSubscription(): Subscription
    {
        $user = User::factory()->withoutTwoFactor()->create();
        $member = Member::create([
            'user_id'       => $user->id,
            'gender'        => 'male',
            'date_of_birth' => '1990-01-01',
            'join_date'     => now()->toDateString(),
            'status'        => 'active',
        ]);
        $plan = Plan::create([
            'name'            => 'Monthly',
            'duration_months' => 1,
            'price'           => 999,
            'admission_fee'   => 0,
            'shift'           => 'morning',
            'status'          => 'active',
        ]);
        return Subscription::create([
            'member_id'  => $member->id,
            'plan_id'    => $plan->id,
            'start_date' => now()->toDateString(),
            'end_date'   => now()->addMonth()->toDateString(),
            'status'     => 'active',
        ]);
    }

    public function test_admin_can_view_payments()
    {
        $response = $this->actingAs($this->adminUser())->get('/payments');
        $response->assertOk();
    }

    public function test_admin_can_create_payment()
    {
        $subscription = $this->createSubscription();

        $response = $this->actingAs($this->adminUser())
            ->withoutMiddleware()
            ->post('/payments', [
                'subscription_id' => $subscription->id,
                'amount'          => 999,
                'payment_method'  => 'cash',
                'payment_type'    => 'subscription',
                'payment_date'    => now()->toDateString(),
                'status'          => 'completed',
            ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('payments', ['subscription_id' => $subscription->id, 'amount' => 999]);
    }

    public function test_viewer_cannot_create_payment()
    {
        $subscription = $this->createSubscription();

        $response = $this->actingAs($this->viewerUser())
            ->withoutMiddleware()
            ->post('/payments', [
                'subscription_id' => $subscription->id,
                'amount'          => 999,
                'payment_method'  => 'cash',
                'payment_type'    => 'subscription',
                'payment_date'    => now()->toDateString(),
                'status'          => 'completed',
            ]);

        $response->assertForbidden();
    }

    public function test_admin_can_delete_payment()
    {
        $subscription = $this->createSubscription();
        $payment = Payment::create([
            'subscription_id' => $subscription->id,
            'amount'          => 500,
            'payment_method'  => 'cash',
            'payment_type'    => 'subscription',
            'payment_date'    => now()->toDateString(),
            'status'          => 'completed',
        ]);

        $response = $this->actingAs($this->adminUser())
            ->withoutMiddleware()
            ->delete("/payments/{$payment->id}");

        $response->assertRedirect();
        $this->assertDatabaseMissing('payments', ['id' => $payment->id]);
    }

    public function test_payment_requires_amount()
    {
        $subscription = $this->createSubscription();

        $response = $this->actingAs($this->adminUser())
            ->withoutMiddleware()
            ->post('/payments', [
                'subscription_id' => $subscription->id,
                'payment_method'  => 'cash',
                'payment_type'    => 'subscription',
                'payment_date'    => now()->toDateString(),
                'status'          => 'completed',
            ]);

        $response->assertSessionHasErrors('amount');
    }
}
