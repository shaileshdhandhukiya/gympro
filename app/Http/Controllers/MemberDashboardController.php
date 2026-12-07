<?php

namespace App\Http\Controllers;

use App\Http\Requests\WorkoutLogRequest;
use App\Models\Attendance;
use App\Models\Member;
use App\Models\Payment;
use App\Models\Subscription;
use App\Models\WorkoutLog;
use App\Models\WorkoutPlan;
use Carbon\Carbon;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class MemberDashboardController extends Controller
{
    public function weeklyWorkoutPlan()
    {
        $member = $this->authenticatedMember();
        $plan = $this->currentWorkoutPlan($member);

        if (! $plan) {
            return response('null', 200, ['Content-Type' => 'application/json']);
        }
        Gate::authorize('view', $plan);

        $now = CarbonImmutable::now(config('app.timezone'));
        $weekStart = $now->startOfWeek(Carbon::MONDAY);
        $weekEnd = $weekStart->addWeek();
        $completedLogs = WorkoutLog::query()
            ->where('member_id', $member->id)
            ->whereHas('planDay', fn ($query) => $query->where('plan_id', $plan->id))
            ->where('completed_at', '>=', $weekStart)
            ->where('completed_at', '<', $weekEnd)
            ->with(['planDay:id,plan_id,day_of_week', 'sets'])
            ->get()
            ->sortByDesc('completed_at')
            ->values();
        $completedDays = $completedLogs
            ->pluck('planDay.day_of_week')
            ->unique()
            ->sort()
            ->values();
        $completedSummaries = $completedLogs
            ->unique(fn ($log) => $log->planDay->day_of_week)
            ->map(fn ($log) => [
                'day_of_week' => $log->planDay->day_of_week,
                'total_sets' => $log->sets->count(),
                'total_volume_kg' => round($log->sets->sum(
                    fn ($set) => (float) $set->weight_kg * $set->reps
                ), 2),
                'duration_seconds' => $log->duration_seconds,
                'completed_at' => $log->completed_at->toIso8601String(),
            ])
            ->values();

        return response()->json([
            'name' => $plan->name,
            'starts_on' => $plan->starts_on?->format('Y-m-d'),
            'days' => $plan->days->map(fn ($day) => [
                'id' => $day->id,
                'day_of_week' => $day->day_of_week,
                'type' => $day->type,
                'title' => $day->title,
                'focus' => $day->focus,
                'estimated_minutes' => round($day->exercises->sum(
                    fn ($item) => $item->sets * (45 + $item->rest_seconds)
                ) / 60, 1),
                'exercises' => $day->exercises->map(fn ($item) => [
                    'id' => $item->id,
                    'order' => $item->position,
                    'name' => $item->exercise->name,
                    'muscle_group' => $item->exercise->muscle_group,
                    'sets' => $item->sets,
                    'reps' => $item->reps,
                    'weight_kg' => (float) $item->weight_kg,
                    'rest_sec' => $item->rest_seconds,
                ])->values(),
            ])->values(),
            'completed_days' => $completedDays,
            'completed_summaries' => $completedSummaries,
        ]);
    }

    public function myPlan()
    {
        $this->authenticatedMember();
        $today = CarbonImmutable::now(config('app.timezone'));

        return Inertia::render('member/MyPlan', [
            'today' => $today->toDateString(),
            'todayDayOfWeek' => $today->dayOfWeekIso,
        ]);
    }

    public function storeWorkoutLog(WorkoutLogRequest $request)
    {
        $member = $this->authenticatedMember();
        $plan = $this->currentWorkoutPlan($member);
        if (! $plan) {
            throw ValidationException::withMessages([
                'workout_plan_day_id' => 'No current workout plan is assigned to this member.',
            ]);
        }
        Gate::authorize('view', $plan);

        $validated = $request->validated();
        $day = $plan->days()
            ->with('exercises')
            ->whereKey($validated['workout_plan_day_id'])
            ->first();
        if (! $day) {
            throw ValidationException::withMessages([
                'workout_plan_day_id' => 'This workout day is not part of your current plan.',
            ]);
        }

        $planExercises = $day->exercises->keyBy('id');
        foreach ($validated['sets'] as $index => $set) {
            $planExercise = $planExercises->get($set['plan_exercise_id']);
            if (! $planExercise || $set['set_number'] > $planExercise->sets) {
                throw ValidationException::withMessages([
                    "sets.{$index}.plan_exercise_id" => 'The set does not belong to this workout day.',
                ]);
            }
        }

        $log = DB::transaction(function () use ($validated, $member, $day): WorkoutLog {
            $log = WorkoutLog::create([
                'member_id' => $member->id,
                'workout_plan_day_id' => $day->id,
                'completed_at' => CarbonImmutable::now(config('app.timezone')),
                'duration_seconds' => $validated['duration_seconds'] ?? null,
            ]);

            foreach ($validated['sets'] as $set) {
                $log->sets()->create([
                    'plan_exercise_id' => $set['plan_exercise_id'],
                    'set_number' => $set['set_number'],
                    'reps' => $set['reps'],
                    'weight_kg' => $set['weight_kg'],
                ]);
            }

            return $log;
        });

        return response()->json([
            'id' => $log->id,
            'completed_at' => $log->completed_at->toIso8601String(),
            'duration_seconds' => $log->duration_seconds,
        ], 201);
    }

    public function index()
    {
        // Check if user has member role
        if (! auth()->user()->hasPermission('view_member_dashboard')) {
            abort(403, 'Unauthorized. Member access only.');
        }

        $user = auth()->user();
        $member = Member::where('user_id', $user->id)->first();

        if (! $member) {
            abort(404, 'Member profile not found. Please contact admin.');
        }

        // Current Subscription with payments
        $currentSubscription = Subscription::with(['plan', 'payments'])
            ->where('member_id', $member->id)
            ->where('status', 'active')
            ->where('end_date', '>=', now())
            ->latest()
            ->first();

        // Attendance Stats - count unique dates
        $attendanceThisMonth = Attendance::where('member_id', $member->id)
            ->whereMonth('date', Carbon::now()->month)
            ->whereYear('date', Carbon::now()->year)
            ->distinct('date')
            ->count('date');

        $lastCheckIn = Attendance::where('member_id', $member->id)
            ->orderBy('id', 'desc')
            ->first();

        // Recent Payments - all subscriptions
        $allSubscriptions = Subscription::where('member_id', $member->id)
            ->pluck('id');

        $recentPayments = Payment::whereIn('subscription_id', $allSubscriptions)
            ->with('subscription.plan')
            ->latest('payment_date')
            ->limit(5)
            ->get();

        // Calculate days remaining
        $daysRemaining = null;
        $subscriptionStatus = 'none';
        if ($currentSubscription) {
            $endDate = Carbon::parse($currentSubscription->end_date);
            $now = Carbon::now();
            $daysRemaining = (int) $now->diffInDays($endDate, false);

            if ($daysRemaining < 0) {
                $subscriptionStatus = 'expired';
                $daysRemaining = abs($daysRemaining);
            } elseif ($daysRemaining <= 7) {
                $subscriptionStatus = 'expiring';
            } else {
                $subscriptionStatus = 'active';
            }
        }

        $today = CarbonImmutable::now(config('app.timezone'));

        return Inertia::render('member/Dashboard', [
            'member' => $member->load('user'),
            'currentSubscription' => $currentSubscription,
            'daysRemaining' => $daysRemaining,
            'subscriptionStatus' => $subscriptionStatus,
            'attendanceThisMonth' => $attendanceThisMonth,
            'lastCheckIn' => $lastCheckIn,
            'recentPayments' => $recentPayments,
            'todayDayOfWeek' => $today->dayOfWeekIso,
        ]);
    }

    public function attendance(Request $request)
    {
        // Check if user has member role
        if (! auth()->user()->hasPermission('view_member_dashboard')) {
            abort(403, 'Unauthorized. Member access only.');
        }

        $user = auth()->user();
        $member = Member::where('user_id', $user->id)->first();

        if (! $member) {
            abort(404, 'Member profile not found. Please contact admin.');
        }

        $year = $request->input('year', Carbon::now()->year);
        $month = $request->input('month', Carbon::now()->month);

        // Get all attendance dates for the selected month (unique dates)
        $attendances = Attendance::where('member_id', $member->id)
            ->whereYear('date', $year)
            ->whereMonth('date', $month)
            ->get()
            ->pluck('date')
            ->map(fn ($date) => Carbon::parse($date)->format('Y-m-d'))
            ->unique()
            ->values()
            ->toArray();

        // Stats - count unique dates for this month
        $stats = [
            'total_this_month' => count($attendances),
            'total_all_time' => Attendance::where('member_id', $member->id)
                ->select('date')
                ->distinct()
                ->count(),
            'current_streak' => $this->calculateStreak($member->id),
        ];

        return Inertia::render('member/Attendance', [
            'member' => $member,
            'attendances' => $attendances,
            'stats' => $stats,
            'year' => $year,
            'month' => $month,
        ]);
    }

    public function orders(Request $request)
    {
        // Check if user has member role
        if (! auth()->user()->hasPermission('view_member_dashboard')) {
            abort(403, 'Unauthorized. Member access only.');
        }

        $user = auth()->user();
        $member = Member::where('user_id', $user->id)->first();

        if (! $member) {
            abort(404, 'Member profile not found. Please contact admin.');
        }

        // Get all subscriptions for this member
        $allSubscriptions = Subscription::where('member_id', $member->id)
            ->pluck('id');

        // Get all payments with pagination
        $payments = Payment::whereIn('subscription_id', $allSubscriptions)
            ->with(['subscription.plan'])
            ->orderBy('payment_date', 'desc')
            ->paginate(10);

        // Calculate stats
        $stats = [
            'total_spent' => Payment::whereIn('subscription_id', $allSubscriptions)
                ->where('status', 'completed')
                ->sum('amount'),
            'total_orders' => Payment::whereIn('subscription_id', $allSubscriptions)->count(),
            'pending_payments' => Payment::whereIn('subscription_id', $allSubscriptions)
                ->where('status', 'pending')
                ->count(),
        ];

        return Inertia::render('member/Orders', [
            'member' => $member,
            'payments' => $payments,
            'stats' => $stats,
        ]);
    }

    private function calculateStreak($memberId)
    {
        // Get unique attendance dates
        $attendances = Attendance::where('member_id', $memberId)
            ->select('date')
            ->distinct()
            ->orderBy('date', 'desc')
            ->pluck('date')
            ->map(fn ($date) => Carbon::parse($date)->format('Y-m-d'))
            ->toArray();

        if (empty($attendances)) {
            return 0;
        }

        $streak = 1;
        $today = Carbon::today()->format('Y-m-d');
        $yesterday = Carbon::yesterday()->format('Y-m-d');

        // Check if last attendance is today or yesterday
        if ($attendances[0] !== $today && $attendances[0] !== $yesterday) {
            return 0;
        }

        for ($i = 0; $i < count($attendances) - 1; $i++) {
            $current = Carbon::parse($attendances[$i]);
            $next = Carbon::parse($attendances[$i + 1]);

            if ($current->diffInDays($next) === 1) {
                $streak++;
            } else {
                break;
            }
        }

        return $streak;
    }

    private function authenticatedMember(): Member
    {
        $user = auth()->user();
        abort_unless($user && $user->hasPermission('view_member_dashboard'), 403);

        return Member::where('user_id', $user->id)->firstOrFail();
    }

    private function currentWorkoutPlan(Member $member): ?WorkoutPlan
    {
        $today = CarbonImmutable::now(config('app.timezone'))->toDateString();

        return WorkoutPlan::query()
            ->where('member_id', $member->id)
            ->where(function ($query) use ($today): void {
                $query->whereNull('starts_on')
                    ->orWhereDate('starts_on', '<=', $today);
            })
            ->orderByDesc('starts_on')
            ->orderByDesc('id')
            ->with(['days.exercises.exercise'])
            ->first();
    }
}
