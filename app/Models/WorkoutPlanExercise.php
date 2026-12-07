<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class WorkoutPlanExercise extends Model
{
    protected $fillable = [
        'plan_day_id',
        'exercise_id',
        'position',
        'sets',
        'reps',
        'weight_kg',
        'rest_seconds',
    ];

    protected $casts = [
        'position' => 'integer',
        'sets' => 'integer',
        'weight_kg' => 'decimal:2',
        'rest_seconds' => 'integer',
    ];

    public function day(): BelongsTo
    {
        return $this->belongsTo(WorkoutPlanDay::class, 'plan_day_id');
    }

    public function exercise(): BelongsTo
    {
        return $this->belongsTo(Exercise::class);
    }

    public function loggedSets(): HasMany
    {
        return $this->hasMany(WorkoutLogSet::class, 'plan_exercise_id');
    }
}
