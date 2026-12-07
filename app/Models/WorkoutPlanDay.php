<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class WorkoutPlanDay extends Model
{
    protected $fillable = [
        'plan_id',
        'day_of_week',
        'type',
        'title',
        'focus',
    ];

    public function plan(): BelongsTo
    {
        return $this->belongsTo(WorkoutPlan::class, 'plan_id');
    }

    public function exercises(): HasMany
    {
        return $this->hasMany(WorkoutPlanExercise::class, 'plan_day_id')->orderBy('position');
    }

    public function workoutLogs(): HasMany
    {
        return $this->hasMany(WorkoutLog::class, 'workout_plan_day_id');
    }
}
