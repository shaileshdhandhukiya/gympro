<?php

namespace Database\Seeders;

use App\Models\Exercise;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;

class ExerciseSeeder extends Seeder
{
    public function run(): void
    {
        // Get first user or create one
        $user = User::first();
        if (!$user) {
            $this->command->error('No users found. Please create a user first.');
            return;
        }

        $this->seedCommonExercises($user);
        
        $jsonUrl = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json';
        
        try {
            $response = Http::timeout(30)->get($jsonUrl);
            $exercises = $response->json();

            // Filter exercises suitable for small gym
            $selectedExercises = $this->selectBestExercises($exercises, 50);
            
            $count = 0;
            foreach ($selectedExercises as $exercise) {
                $data = [
                    'created_by' => $user->id,
                    'name' => $exercise['name'] ?? 'Unknown',
                    'category' => $exercise['category'] ?? 'General',
                    'muscle_group' => $exercise['target'] ?? 'Full Body',
                    'difficulty' => $this->mapDifficulty($exercise['equipment'] ?? ''),
                    'description' => $exercise['name'] ?? '',
                    'instructions' => implode('. ', $exercise['instructions'] ?? []),
                    'equipment_required' => is_array($exercise['equipment']) ? implode(', ', $exercise['equipment']) : ($exercise['equipment'] ?? 'None'),
                    'duration_seconds' => 60,
                    'calories_burned' => rand(5, 15),
                    'status' => 'active',
                ];

                if (Exercise::where('name', $data['name'])->exists()) {
                    continue;
                }

                // Download images
                if (!empty($exercise['id'])) {
                    $imagePath = $this->downloadImage($exercise['id'], 0);
                    if ($imagePath) {
                        $data['image_primary'] = $imagePath;
                    }

                    $imagePath = $this->downloadImage($exercise['id'], 1);
                    if ($imagePath) {
                        $data['image_secondary'] = $imagePath;
                    }
                }

                Exercise::firstOrCreate(['name' => $data['name']], $data);
                $count++;
            }

            $this->command->info("Successfully seeded {$count} exercises optimized for small gym.");
        } catch (\Exception $e) {
            $this->command->error('Error: ' . $e->getMessage());
        }
    }

    private function seedCommonExercises(User $user): void
    {
        $exercises = [
            ['name' => 'Push-Up', 'muscle_group' => 'Chest', 'category' => 'Strength'],
            ['name' => 'Dumbbell Bench Press', 'muscle_group' => 'Chest', 'category' => 'Strength'],
            ['name' => 'Incline Dumbbell Press', 'muscle_group' => 'Chest', 'category' => 'Strength'],
            ['name' => 'Cable Chest Fly', 'muscle_group' => 'Chest', 'category' => 'Strength'],
            ['name' => 'Lat Pulldown', 'muscle_group' => 'Back', 'category' => 'Strength'],
            ['name' => 'Seated Cable Row', 'muscle_group' => 'Back', 'category' => 'Strength'],
            ['name' => 'Dumbbell Row', 'muscle_group' => 'Back', 'category' => 'Strength'],
            ['name' => 'Back Extension', 'muscle_group' => 'Back', 'category' => 'Strength'],
            ['name' => 'Bodyweight Squat', 'muscle_group' => 'Legs', 'category' => 'Strength'],
            ['name' => 'Leg Press', 'muscle_group' => 'Legs', 'category' => 'Strength'],
            ['name' => 'Romanian Deadlift', 'muscle_group' => 'Legs', 'category' => 'Strength'],
            ['name' => 'Walking Lunge', 'muscle_group' => 'Legs', 'category' => 'Strength'],
            ['name' => 'Dumbbell Shoulder Press', 'muscle_group' => 'Shoulders', 'category' => 'Strength'],
            ['name' => 'Lateral Raise', 'muscle_group' => 'Shoulders', 'category' => 'Strength'],
            ['name' => 'Face Pull', 'muscle_group' => 'Shoulders', 'category' => 'Strength'],
            ['name' => 'Dumbbell Bicep Curl', 'muscle_group' => 'Arms', 'category' => 'Strength'],
            ['name' => 'Triceps Pushdown', 'muscle_group' => 'Arms', 'category' => 'Strength'],
            ['name' => 'Hammer Curl', 'muscle_group' => 'Arms', 'category' => 'Strength'],
            ['name' => 'Plank', 'muscle_group' => 'Core', 'category' => 'Strength'],
            ['name' => 'Crunch', 'muscle_group' => 'Core', 'category' => 'Strength'],
            ['name' => 'Dead Bug', 'muscle_group' => 'Core', 'category' => 'Strength'],
            ['name' => 'Bicycle Crunch', 'muscle_group' => 'Core', 'category' => 'Strength'],
            ['name' => 'Treadmill Walk', 'muscle_group' => 'Cardio', 'category' => 'Cardio'],
            ['name' => 'Stationary Bike', 'muscle_group' => 'Cardio', 'category' => 'Cardio'],
            ['name' => 'Jump Rope', 'muscle_group' => 'Cardio', 'category' => 'Cardio'],
            ['name' => 'Elliptical Trainer', 'muscle_group' => 'Cardio', 'category' => 'Cardio'],
        ];

        foreach ($exercises as $exercise) {
            Exercise::firstOrCreate(
                ['name' => $exercise['name']],
                [
                    ...$exercise,
                    'created_by' => $user->id,
                    'difficulty' => 'beginner',
                ]
            );
        }
    }

    private function selectBestExercises(array $allExercises, int $limit): array
    {
        $categories = [
            'strength' => 20,
            'cardio' => 8,
            'stretching' => 8,
            'powerlifting' => 5,
            'strongman' => 4,
            'plyometrics' => 5,
        ];

        $selected = [];
        $categoryCount = [];

        // Prioritize exercises with minimal equipment
        $prioritized = array_filter($allExercises, function($ex) {
            $equipment = strtolower($ex['equipment'] ?? '');
            return in_array($equipment, ['body only', 'dumbbell', 'barbell', 'kettlebell', 'medicine ball', 'resistance band']);
        });

        foreach ($prioritized as $exercise) {
            if (count($selected) >= $limit) break;
            
            $category = strtolower($exercise['category'] ?? 'strength');
            $categoryCount[$category] = ($categoryCount[$category] ?? 0) + 1;
            
            if (($categoryCount[$category] ?? 0) <= ($categories[$category] ?? 10)) {
                $selected[] = $exercise;
            }
        }

        return array_slice($selected, 0, $limit);
    }

    private function downloadImage(string $exerciseId, int $imageIndex): ?string
    {
        try {
            $imageUrl = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/{$exerciseId}/{$imageIndex}.jpg";
            $response = Http::timeout(15)->get($imageUrl);
            
            if ($response->successful()) {
                $filename = 'exercises/' . uniqid() . '_' . $imageIndex . '.jpg';
                Storage::disk('public')->put($filename, $response->body());
                return $filename;
            }
        } catch (\Exception $e) {
            // Image doesn't exist
        }

        return null;
    }

    private function mapDifficulty(string $equipment): string
    {
        $equipment = strtolower($equipment);
        
        if (in_array($equipment, ['barbell', 'cable', 'machine', 'smith machine'])) {
            return 'intermediate';
        }
        
        if (in_array($equipment, ['dumbbell', 'kettlebell', 'medicine ball', 'resistance band'])) {
            return 'intermediate';
        }

        return 'beginner';
    }
}
