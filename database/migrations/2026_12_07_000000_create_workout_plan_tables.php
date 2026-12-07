<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('workout_plans', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->foreignId('member_id')->nullable()->constrained()->cascadeOnDelete();
            $table->date('starts_on')->nullable();
            $table->foreignId('created_by')->constrained('users')->cascadeOnDelete();
            $table->timestamps();

            $table->index(['member_id', 'starts_on']);
        });

        Schema::create('workout_plan_days', function (Blueprint $table) {
            $table->id();
            $table->foreignId('plan_id')->constrained('workout_plans')->cascadeOnDelete();
            $table->unsignedTinyInteger('day_of_week');
            $table->enum('type', ['workout', 'rest']);
            $table->string('title', 120);
            $table->string('focus', 120)->nullable();
            $table->timestamps();

            $table->unique(['plan_id', 'day_of_week']);
        });

        Schema::create('workout_plan_exercises', function (Blueprint $table) {
            $table->id();
            $table->foreignId('plan_day_id')->constrained('workout_plan_days')->cascadeOnDelete();
            $table->foreignId('exercise_id')->constrained()->cascadeOnDelete();
            $table->unsignedInteger('position');
            $table->unsignedInteger('sets');
            $table->string('reps', 20);
            $table->decimal('weight_kg', 6, 2)->default(0);
            $table->unsignedInteger('rest_seconds')->default(60);
            $table->timestamps();

            $table->index(['plan_day_id', 'position']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('workout_plan_exercises');
        Schema::dropIfExists('workout_plan_days');
        Schema::dropIfExists('workout_plans');
    }
};
