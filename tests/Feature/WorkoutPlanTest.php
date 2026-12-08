<?php

namespace Tests\Feature;

use App\Models\Exercise;
use App\Models\Member;
use App\Models\Role;
use App\Models\User;
use App\Models\WorkoutPlan;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class WorkoutPlanTest extends TestCase
{
    private User $admin;

    private Exercise $exercise;

    protected function setUp(): void
    {
        parent::setUp();

        $this->createTestSchema();
        $this->seed(RolePermissionSeeder::class);
        $this->admin = User::factory()->create();
        $this->admin->roles()->attach(Role::where('name', 'Admin')->firstOrFail()->id);
        $this->exercise = Exercise::create([
            'created_by' => $this->admin->id,
            'name' => 'Test Push-Up',
            'category' => 'Strength',
            'muscle_group' => 'Chest',
            'difficulty' => 'beginner',
            'status' => 'active',
        ]);
    }

    public function test_admin_can_store_a_weekly_workout_plan(): void
    {
        $member = $this->createMember();

        $response = $this->actingAs($this->admin)
            ->post(route('workout-plans.store'), $this->validPlanData($member->id));

        $plan = WorkoutPlan::with('days.exercises')->firstOrFail();

        $response->assertRedirect(route('workout-plans.edit', $plan));
        $this->assertDatabaseHas('workout_plans', [
            'id' => $plan->id,
            'member_id' => $member->id,
            'created_by' => $this->admin->id,
        ]);
        $this->assertCount(7, $plan->days);
        $this->assertCount(1, $plan->days->first()->exercises);
    }

    public function test_admin_can_update_plan_and_validation_failure_does_not_replace_days(): void
    {
        $plan = $this->createPlan();
        $validData = $this->validPlanData();
        $validData['name'] = 'Updated week';
        $validData['days'][0]['title'] = 'Updated chest day';

        $this->actingAs($this->admin)
            ->put(route('workout-plans.update', $plan), $validData)
            ->assertRedirect(route('workout-plans.edit', $plan));

        $this->assertDatabaseHas('workout_plan_days', [
            'plan_id' => $plan->id,
            'day_of_week' => 1,
            'title' => 'Updated chest day',
        ]);

        $invalidData = $this->validPlanData();
        $invalidData['name'] = 'Must not save';
        $invalidData['days'][0]['exercises'][0]['reps'] = str_repeat('1', 21);
        $invalidData['days'][6]['type'] = 'rest';
        $invalidData['days'][6]['exercises'] = [$this->exerciseData()];

        $this->actingAs($this->admin)
            ->put(route('workout-plans.update', $plan), $invalidData)
            ->assertSessionHasErrors([
                'days.0.exercises.0.reps',
                'days.6.exercises',
            ]);

        $this->assertDatabaseHas('workout_plans', ['id' => $plan->id, 'name' => 'Updated week']);
        $this->assertDatabaseHas('workout_plan_days', [
            'plan_id' => $plan->id,
            'day_of_week' => 1,
            'title' => 'Updated chest day',
        ]);
    }

    public function test_admin_can_duplicate_a_plan_as_an_unassigned_template(): void
    {
        $plan = $this->createPlan($this->createMember()->id);

        $response = $this->actingAs($this->admin)
            ->post(route('workout-plans.duplicate', $plan));

        $copy = WorkoutPlan::where('id', '!=', $plan->id)->with('days.exercises')->firstOrFail();

        $response->assertRedirect(route('workout-plans.edit', $copy));
        $this->assertNull($copy->member_id);
        $this->assertNull($copy->starts_on);
        $this->assertSame($plan->name.' (Copy)', $copy->name);
        $this->assertCount(7, $copy->days);
        $this->assertCount(1, $copy->days->first()->exercises);
    }

    public function test_admin_can_delete_a_plan_and_its_days_and_exercises(): void
    {
        $plan = $this->createPlan();
        $planId = $plan->id;
        $dayId = $plan->days()->firstOrFail()->id;
        $exerciseRowId = $plan->days()->firstOrFail()->exercises()->firstOrFail()->id;

        $this->actingAs($this->admin)
            ->delete(route('workout-plans.destroy', $plan))
            ->assertRedirect(route('workout-plans.index'));

        $this->assertDatabaseMissing('workout_plans', ['id' => $planId]);
        $this->assertDatabaseMissing('workout_plan_days', ['id' => $dayId]);
        $this->assertDatabaseMissing('workout_plan_exercises', ['id' => $exerciseRowId]);
    }

    public function test_dashboard_member_can_read_only_their_assigned_weekly_plan(): void
    {
        [$memberUser, $member] = $this->createMemberAccount();
        [, $otherMember] = $this->createMemberAccount();
        $plan = $this->createPlan($member->id);
        $otherPlan = $this->createPlan($otherMember->id);
        $otherPlan->update(['name' => 'Another member plan']);

        $this->actingAs($memberUser)
            ->getJson(route('member.weekly-workout-plan'))
            ->assertOk()
            ->assertJsonStructure([
                'name',
                'days' => [[
                    'day_of_week',
                    'type',
                    'title',
                    'focus',
                    'estimated_minutes',
                    'exercises' => [[
                        'name',
                        'sets',
                        'reps',
                        'weight_kg',
                    ]],
                ]],
            ])
            ->assertJsonPath('name', $plan->name)
            ->assertJsonPath('days.0.exercises.0.name', $this->exercise->name)
            ->assertJsonMissing(['name' => 'Another member plan'])
            ->assertJsonMissingPath('completed_days')
            ->assertJsonMissingPath('completed_summaries');
    }

    public function test_dashboard_member_without_a_plan_gets_null(): void
    {
        [$memberUser] = $this->createMemberAccount();

        $this->actingAs($memberUser)
            ->getJson(route('member.weekly-workout-plan'))
            ->assertOk()
            ->assertContent('null');
    }

    public function test_member_can_open_the_separate_workout_plan_page(): void
    {
        [$memberUser] = $this->createMemberAccount();

        $this->actingAs($memberUser)
            ->get(route('member.workout-plan'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('member/WorkoutPlan')
                ->where('today', now(config('app.timezone'))->toDateString()));
    }

    public function test_member_cannot_write_workout_plans_or_activity(): void
    {
        [$memberUser, $member] = $this->createMemberAccount();
        $plan = $this->createPlan($member->id);

        $this->actingAs($memberUser)
            ->postJson('/member/workout-logs', [])
            ->assertNotFound();

        $this->post(route('workout-plans.store'), [])
            ->assertForbidden();

        $this->put(route('workout-plans.update', $plan), [])
            ->assertForbidden();

        $this->delete(route('workout-plans.destroy', $plan))
            ->assertForbidden();
    }

    public function test_user_without_workout_permission_cannot_access_admin_routes(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->get(route('workout-plans.index'))
            ->assertForbidden();
    }

    private function createMember(): Member
    {
        $user = User::factory()->create();

        return Member::create([
            'user_id' => $user->id,
            'gender' => 'other',
            'date_of_birth' => '1990-01-01',
            'join_date' => '2025-01-01',
            'status' => 'active',
        ]);
    }

    private function createMemberAccount(): array
    {
        $user = User::factory()->create();
        $user->roles()->attach(Role::where('name', 'Member')->firstOrFail()->id);

        $member = Member::create([
            'user_id' => $user->id,
            'gender' => 'other',
            'date_of_birth' => '1990-01-01',
            'join_date' => '2025-01-01',
            'status' => 'active',
        ]);

        return [$user, $member];
    }

    private function createPlan(?int $memberId = null): WorkoutPlan
    {
        $plan = WorkoutPlan::create([
            'name' => 'Weekly Strength',
            'member_id' => $memberId,
            'starts_on' => null,
            'created_by' => $this->admin->id,
        ]);

        foreach (range(1, 7) as $dayOfWeek) {
            $day = $plan->days()->create([
                'day_of_week' => $dayOfWeek,
                'type' => $dayOfWeek === 1 ? 'workout' : 'rest',
                'title' => $dayOfWeek === 1 ? 'Chest day' : 'Rest',
                'focus' => null,
            ]);

            if ($dayOfWeek === 1) {
                $day->exercises()->create($this->exerciseData());
            }
        }

        return $plan;
    }

    private function validPlanData(?int $memberId = null): array
    {
        $days = [];
        foreach (range(1, 7) as $dayOfWeek) {
            $isWorkout = $dayOfWeek === 1;
            $days[] = [
                'day_of_week' => $dayOfWeek,
                'type' => $isWorkout ? 'workout' : 'rest',
                'title' => $isWorkout ? 'Chest day' : 'Rest',
                'focus' => $isWorkout ? 'Chest' : null,
                'exercises' => $isWorkout ? [$this->exerciseData()] : [],
            ];
        }

        return [
            'name' => 'Weekly Strength',
            'member_id' => $memberId,
            'starts_on' => null,
            'days' => $days,
        ];
    }

    private function exerciseData(): array
    {
        return [
            'exercise_id' => $this->exercise->id,
            'position' => 1,
            'sets' => 3,
            'reps' => '10',
            'weight_kg' => 0,
            'rest_seconds' => 60,
        ];
    }

    private function createTestSchema(): void
    {
        Schema::disableForeignKeyConstraints();
        foreach ([
            'workout_plan_exercises',
            'workout_plan_days',
            'workout_plans',
            'members',
            'exercises',
            'settings',
            'permission_role',
            'role_user',
            'permissions',
            'roles',
            'users',
        ] as $table) {
            Schema::dropIfExists($table);
        }
        Schema::enableForeignKeyConstraints();

        Schema::create('users', function (Blueprint $table): void {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->timestamp('email_verified_at')->nullable();
            $table->string('password');
            $table->rememberToken();
            $table->text('two_factor_secret')->nullable();
            $table->text('two_factor_recovery_codes')->nullable();
            $table->timestamp('two_factor_confirmed_at')->nullable();
            $table->timestamps();
        });

        Schema::create('roles', function (Blueprint $table): void {
            $table->id();
            $table->string('name')->unique();
            $table->string('description')->nullable();
            $table->timestamps();
        });

        Schema::create('permissions', function (Blueprint $table): void {
            $table->id();
            $table->string('name')->unique();
            $table->string('description')->nullable();
            $table->timestamps();
        });

        Schema::create('role_user', function (Blueprint $table): void {
            $table->foreignId('role_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->primary(['role_id', 'user_id']);
        });

        Schema::create('permission_role', function (Blueprint $table): void {
            $table->foreignId('permission_id')->constrained()->cascadeOnDelete();
            $table->foreignId('role_id')->constrained()->cascadeOnDelete();
            $table->primary(['permission_id', 'role_id']);
        });

        Schema::create('members', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('gender');
            $table->date('date_of_birth');
            $table->text('address')->nullable();
            $table->string('photo')->nullable();
            $table->date('join_date');
            $table->string('status');
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('exercises', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('created_by')->constrained('users')->cascadeOnDelete();
            $table->string('name')->unique();
            $table->text('description')->nullable();
            $table->string('category');
            $table->string('muscle_group');
            $table->string('difficulty');
            $table->text('instructions')->nullable();
            $table->string('image_primary')->nullable();
            $table->string('image_secondary')->nullable();
            $table->string('video_url')->nullable();
            $table->string('equipment_required')->nullable();
            $table->integer('duration_seconds')->nullable();
            $table->integer('calories_burned')->nullable();
            $table->string('status')->default('active');
            $table->timestamps();
        });

        Schema::create('settings', function (Blueprint $table): void {
            $table->id();
            $table->string('key')->unique();
            $table->text('value')->nullable();
            $table->timestamps();
        });

        $planMigration = require base_path('database/migrations/2026_12_07_000000_create_workout_plan_tables.php');
        $planMigration->up();
    }
}
