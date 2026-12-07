<?php

namespace App\Http\Controllers;

use App\Http\Requests\WorkoutPlanRequest;
use App\Models\Exercise;
use App\Models\Member;
use App\Models\WorkoutPlan;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class WorkoutPlanController extends Controller
{
    public function index(Request $request)
    {
        abort_unless(auth()->user()->hasPermission('view_workouts'), 403);

        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:120'],
            'assignment' => ['nullable', 'in:all,assigned,templates'],
        ]);

        $query = WorkoutPlan::query()
            ->with('member.user')
            ->withCount(['days as workout_days_count' => function (Builder $query): void {
                $query->where('type', 'workout');
            }])
            ->when($filters['search'] ?? null, function (Builder $query, string $search): void {
                $query->where(function (Builder $query) use ($search): void {
                    $query->where('name', 'like', "%{$search}%")
                        ->orWhereHas('member.user', function (Builder $query) use ($search): void {
                            $query->where('name', 'like', "%{$search}%");
                        });
                });
            })
            ->when(($filters['assignment'] ?? 'all') === 'assigned', fn (Builder $query) => $query->whereNotNull('member_id'))
            ->when(($filters['assignment'] ?? 'all') === 'templates', fn (Builder $query) => $query->whereNull('member_id'))
            ->latest('updated_at');

        return Inertia::render('WorkoutPlans/Index', [
            'plans' => $query->paginate(15)->withQueryString()->through(fn (WorkoutPlan $plan) => [
                'id' => $plan->id,
                'name' => $plan->name,
                'member' => $plan->member ? ['name' => $plan->member->name] : null,
                'workout_days_count' => $plan->workout_days_count,
                'starts_on' => $plan->starts_on?->format('Y-m-d'),
                'updated_at' => $plan->updated_at?->toISOString(),
            ]),
            'filters' => [
                'search' => $filters['search'] ?? '',
                'assignment' => $filters['assignment'] ?? 'all',
            ],
        ]);
    }

    public function create()
    {
        abort_unless(auth()->user()->hasPermission('create_workouts'), 403);

        return Inertia::render('WorkoutPlans/Builder', $this->builderOptions());
    }

    public function store(WorkoutPlanRequest $request)
    {
        $plan = DB::transaction(function () use ($request): WorkoutPlan {
            $plan = WorkoutPlan::create([
                'name' => $request->validated('name'),
                'member_id' => $request->validated('member_id'),
                'starts_on' => $request->validated('starts_on'),
                'created_by' => $request->user()->id,
            ]);

            $this->saveDays($plan, $request->validated('days'));

            return $plan;
        });

        return redirect()->route('workout-plans.edit', $plan)->with('success', 'Plan saved');
    }

    public function edit(WorkoutPlan $workoutPlan)
    {
        abort_unless(auth()->user()->hasPermission('edit_workouts'), 403);

        $workoutPlan->load(['days.exercises.exercise']);

        return Inertia::render('WorkoutPlans/Builder', [
            ...$this->builderOptions(),
            'plan' => [
                'id' => $workoutPlan->id,
                'name' => $workoutPlan->name,
                'member_id' => $workoutPlan->member_id,
                'starts_on' => $workoutPlan->starts_on?->format('Y-m-d'),
                'days' => $workoutPlan->days->map(fn ($day) => [
                    'day_of_week' => $day->day_of_week,
                    'type' => $day->type,
                    'title' => $day->title,
                    'focus' => $day->focus,
                    'exercises' => $day->exercises->map(fn ($item) => [
                        'exercise_id' => $item->exercise_id,
                        'exercise_name' => $item->exercise->name,
                        'position' => $item->position,
                        'sets' => $item->sets,
                        'reps' => $item->reps,
                        'weight_kg' => $item->weight_kg,
                        'rest_seconds' => $item->rest_seconds,
                    ])->values(),
                ])->values(),
            ],
        ]);
    }

    public function update(WorkoutPlanRequest $request, WorkoutPlan $workoutPlan)
    {
        DB::transaction(function () use ($request, $workoutPlan): void {
            $workoutPlan->update([
                'name' => $request->validated('name'),
                'member_id' => $request->validated('member_id'),
                'starts_on' => $request->validated('starts_on'),
            ]);

            $workoutPlan->days()->delete();
            $this->saveDays($workoutPlan, $request->validated('days'));
        });

        return redirect()->route('workout-plans.edit', $workoutPlan)->with('success', 'Plan saved');
    }

    public function destroy(WorkoutPlan $workoutPlan)
    {
        abort_unless(auth()->user()->hasPermission('delete_workouts'), 403);

        $workoutPlan->delete();

        return redirect()->route('workout-plans.index')->with('success', 'Workout plan deleted');
    }

    public function duplicate(WorkoutPlan $workoutPlan)
    {
        abort_unless(auth()->user()->hasPermission('create_workouts'), 403);

        $workoutPlan->load(['days.exercises']);

        $copy = DB::transaction(function () use ($workoutPlan): WorkoutPlan {
            $copy = WorkoutPlan::create([
                'name' => mb_substr($workoutPlan->name, 0, 113).' (Copy)',
                'member_id' => null,
                'starts_on' => null,
                'created_by' => auth()->id(),
            ]);

            foreach ($workoutPlan->days as $day) {
                $copyDay = $copy->days()->create([
                    'day_of_week' => $day->day_of_week,
                    'type' => $day->type,
                    'title' => $day->title,
                    'focus' => $day->focus,
                ]);

                foreach ($day->exercises as $exercise) {
                    $copyDay->exercises()->create([
                        'exercise_id' => $exercise->exercise_id,
                        'position' => $exercise->position,
                        'sets' => $exercise->sets,
                        'reps' => $exercise->reps,
                        'weight_kg' => $exercise->weight_kg,
                        'rest_seconds' => $exercise->rest_seconds,
                    ]);
                }
            }

            return $copy;
        });

        return redirect()->route('workout-plans.edit', $copy)->with('success', 'Workout plan duplicated');
    }

    private function builderOptions(): array
    {
        return [
            'members' => Member::with('user')->orderBy('id')->get()->map(fn (Member $member) => [
                'id' => $member->id,
                'name' => $member->name,
                'email' => $member->email,
            ]),
            'exercises' => Exercise::query()
                ->where('status', 'active')
                ->orderBy('name')
                ->get(['id', 'name', 'muscle_group']),
            'plan' => null,
        ];
    }

    private function saveDays(WorkoutPlan $plan, array $days): void
    {
        foreach ($days as $dayData) {
            $day = $plan->days()->create([
                'day_of_week' => $dayData['day_of_week'],
                'type' => $dayData['type'],
                'title' => $dayData['title'],
                'focus' => $dayData['focus'] ?? null,
            ]);

            foreach ($dayData['exercises'] as $exerciseData) {
                $day->exercises()->create([
                    'exercise_id' => $exerciseData['exercise_id'],
                    'position' => $exerciseData['position'],
                    'sets' => $exerciseData['sets'],
                    'reps' => $exerciseData['reps'],
                    'weight_kg' => $exerciseData['weight_kg'] ?? 0,
                    'rest_seconds' => $exerciseData['rest_seconds'] ?? 60,
                ]);
            }
        }
    }
}
