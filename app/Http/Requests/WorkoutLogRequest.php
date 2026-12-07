<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class WorkoutLogRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasPermission('view_member_dashboard') ?? false;
    }

    public function rules(): array
    {
        return [
            'workout_plan_day_id' => ['required', 'integer', 'exists:workout_plan_days,id'],
            'duration_seconds' => ['nullable', 'integer', 'min:0', 'max:86400'],
            'sets' => ['required', 'array', 'min:1', 'max:250'],
            'sets.*.plan_exercise_id' => ['required', 'integer', 'exists:workout_plan_exercises,id'],
            'sets.*.set_number' => ['required', 'integer', 'between:1,50'],
            'sets.*.reps' => ['required', 'integer', 'between:1,500'],
            'sets.*.weight_kg' => ['required', 'numeric', 'between:0,9999.99'],
        ];
    }

    public function withValidator(Validator $validator): void
    {
        $validator->after(function (Validator $validator): void {
            $sets = $this->input('sets');
            if (! is_array($sets)) {
                return;
            }

            $seen = [];
            foreach ($sets as $index => $set) {
                if (! is_array($set) || ! isset($set['plan_exercise_id'], $set['set_number'])) {
                    continue;
                }

                $key = $set['plan_exercise_id'].':'.$set['set_number'];
                if (isset($seen[$key])) {
                    $validator->errors()->add("sets.{$index}.set_number", 'A set number can only be recorded once per exercise.');
                }
                $seen[$key] = true;
            }
        });
    }
}
