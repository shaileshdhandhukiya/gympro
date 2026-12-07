<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class WorkoutLog extends Model
{
    protected $fillable = [
        'member_id',
        'workout_plan_day_id',
        'completed_at',
        'duration_seconds',
    ];

    protected $casts = [
        'completed_at' => 'datetime',
        'duration_seconds' => 'integer',
    ];

    public function member(): BelongsTo
    {
        return $this->belongsTo(Member::class);
    }

    public function planDay(): BelongsTo
    {
        return $this->belongsTo(WorkoutPlanDay::class, 'workout_plan_day_id');
    }

    public function sets(): HasMany
    {
        return $this->hasMany(WorkoutLogSet::class, 'workout_log_id')->orderBy('set_number');
    }
}
