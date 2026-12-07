<?php

namespace App\Policies;

use App\Models\User;
use App\Models\WorkoutPlan;

class WorkoutPlanPolicy
{
    public function view(User $user, WorkoutPlan $workoutPlan): bool
    {
        return $user->hasPermission('view_member_dashboard')
            && $workoutPlan->member()->where('user_id', $user->id)->exists();
    }
}
