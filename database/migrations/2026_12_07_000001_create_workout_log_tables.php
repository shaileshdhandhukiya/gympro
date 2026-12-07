<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('workout_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('member_id')->constrained()->cascadeOnDelete();
            $table->foreignId('workout_plan_day_id')->constrained('workout_plan_days')->cascadeOnDelete();
            $table->timestamp('completed_at');
            $table->unsignedInteger('duration_seconds')->nullable();
            $table->timestamps();

            $table->index(['member_id', 'completed_at']);
        });

        Schema::create('workout_log_sets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('workout_log_id')->constrained('workout_logs')->cascadeOnDelete();
            $table->foreignId('plan_exercise_id')->constrained('workout_plan_exercises')->cascadeOnDelete();
            $table->unsignedTinyInteger('set_number');
            $table->unsignedSmallInteger('reps');
            $table->decimal('weight_kg', 6, 2)->default(0);
            $table->timestamps();

            $table->unique(['workout_log_id', 'plan_exercise_id', 'set_number'], 'workout_log_sets_unique_set');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('workout_log_sets');
        Schema::dropIfExists('workout_logs');
    }
};
