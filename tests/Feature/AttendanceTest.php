<?php

namespace Tests\Feature;

use App\Models\Attendance;
use App\Models\Member;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AttendanceTest extends TestCase
{
    use RefreshDatabase, ActsAsAdmin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(\Database\Seeders\RolePermissionSeeder::class);
    }

    private function createMember(): Member
    {
        $user = User::factory()->withoutTwoFactor()->create();
        return Member::create([
            'user_id'       => $user->id,
            'gender'        => 'male',
            'date_of_birth' => '1995-05-10',
            'join_date'     => now()->toDateString(),
            'status'        => 'active',
        ]);
    }

    public function test_admin_can_view_attendances()
    {
        $response = $this->actingAs($this->adminUser())->get('/attendances');
        $response->assertOk();
    }

    public function test_unauthenticated_user_cannot_view_attendances()
    {
        $response = $this->get('/attendances');
        $response->assertRedirect('/login');
    }

    public function test_admin_can_record_attendance()
    {
        $member = $this->createMember();

        $response = $this->actingAs($this->adminUser())
            ->withoutMiddleware()
            ->post('/attendances', [
                'member_id'     => $member->id,
                'date'          => now()->toDateString(),
                'check_in_time' => '09:00',
            ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('attendances', ['member_id' => $member->id]);
    }

    public function test_viewer_cannot_record_attendance()
    {
        $member = $this->createMember();

        $response = $this->actingAs($this->viewerUser())
            ->withoutMiddleware()
            ->post('/attendances', [
                'member_id'     => $member->id,
                'date'          => now()->toDateString(),
                'check_in_time' => '09:00',
            ]);

        $response->assertForbidden();
    }

    public function test_admin_can_update_attendance()
    {
        $member = $this->createMember();
        $attendance = Attendance::create([
            'member_id'     => $member->id,
            'date'          => now()->toDateString(),
            'check_in_time' => '09:00',
        ]);

        $response = $this->actingAs($this->adminUser())
            ->withoutMiddleware()
            ->put("/attendances/{$attendance->id}", [
                'check_in_time'  => '09:00',
                'check_out_time' => '11:00',
            ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('attendances', ['id' => $attendance->id, 'check_out_time' => '11:00:00']);
    }

    public function test_admin_can_delete_attendance()
    {
        $member = $this->createMember();
        $attendance = Attendance::create([
            'member_id'     => $member->id,
            'date'          => now()->toDateString(),
            'check_in_time' => '09:00',
        ]);

        $response = $this->actingAs($this->adminUser())
            ->withoutMiddleware()
            ->delete("/attendances/{$attendance->id}");

        $response->assertRedirect();
        $this->assertDatabaseMissing('attendances', ['id' => $attendance->id]);
    }
}
