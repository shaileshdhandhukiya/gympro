<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WorkoutLogSet extends Model
{
    protected $fillable = [
        'workout_log_id',
        'plan_exercise_id',
        'set_number',
        'reps',
        'weight_kg',
    ];

    protected $casts = [
        'set_number' => 'integer',
        'reps' => 'integer',
        'weight_kg' => 'decimal:2',
    ];

    public function workoutLog(): BelongsTo
    {
        return $this->belongsTo(WorkoutLog::class, 'workout_log_id');
    }

    public function planExercise(): BelongsTo
    {
        return $this->belongsTo(WorkoutPlanExercise::class, 'plan_exercise_id');
    }
}
