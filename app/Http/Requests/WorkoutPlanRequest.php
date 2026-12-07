<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class WorkoutPlanRequest extends FormRequest
{
    public function authorize(): bool
    {
        $permission = $this->isMethod('post') ? 'create_workouts' : 'edit_workouts';

        return $this->user()?->hasPermission($permission) ?? false;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:120'],
            'member_id' => ['nullable', 'integer', 'exists:members,id'],
            'starts_on' => ['nullable', 'date'],
            'days' => ['required', 'array', 'size:7'],
            'days.*.day_of_week' => ['required', 'integer', 'between:1,7', 'distinct'],
            'days.*.type' => ['required', 'in:workout,rest'],
            'days.*.title' => ['required', 'string', 'max:120'],
            'days.*.focus' => ['nullable', 'string', 'max:120'],
            'days.*.exercises' => ['present', 'array'],
            'days.*.exercises.*.exercise_id' => ['required', 'integer', 'exists:exercises,id'],
            'days.*.exercises.*.position' => ['required', 'integer', 'min:1'],
            'days.*.exercises.*.sets' => ['required', 'integer', 'min:1'],
            'days.*.exercises.*.reps' => ['required', 'string', 'max:20'],
            'days.*.exercises.*.weight_kg' => ['nullable', 'numeric', 'min:0', 'max:9999.99'],
            'days.*.exercises.*.rest_seconds' => ['nullable', 'integer', 'min:0'],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            $days = $this->input('days');
            if (!is_array($days)) {
                return;
            }

            $hasWorkoutExercise = false;

            foreach ($days as $index => $day) {
                if (!is_array($day)) {
                    continue;
                }

                $exercises = $day['exercises'] ?? [];
                if (($day['type'] ?? null) === 'rest' && is_array($exercises) && count($exercises) > 0) {
                    $validator->errors()->add("days.{$index}.exercises", 'Rest days cannot contain exercises.');
                }

                if (($day['type'] ?? null) === 'workout' && is_array($exercises) && count($exercises) > 0) {
                    $hasWorkoutExercise = true;
                }
            }

            if (!$hasWorkoutExercise) {
                $validator->errors()->add('days', 'At least one workout day must contain an exercise.');
            }
        });
    }
}
