import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { WorkoutPlanLibraryExercise } from '@/types';
import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';

const muscleGroups = [
    'Chest',
    'Back',
    'Legs',
    'Shoulders',
    'Arms',
    'Core',
    'Cardio',
];

interface Props {
    exercises: WorkoutPlanLibraryExercise[];
    onAdd: (exercise: WorkoutPlanLibraryExercise) => void;
}

export default function ExerciseLibrary({ exercises, onAdd }: Props) {
    const [search, setSearch] = useState('');
    const [selectedGroup, setSelectedGroup] = useState('All');

    const filteredExercises = useMemo(() => {
        const query = search.trim().toLowerCase();

        return exercises.filter((exercise) => {
            const matchesGroup =
                selectedGroup === 'All' ||
                exercise.muscle_group.toLowerCase() ===
                    selectedGroup.toLowerCase();
            const matchesSearch =
                !query || exercise.name.toLowerCase().includes(query);

            return matchesGroup && matchesSearch;
        });
    }, [exercises, search, selectedGroup]);

    return (
        <Card className="min-w-0">
            <CardHeader>
                <CardTitle>Exercise library</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="relative">
                    <Search
                        className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                        aria-hidden="true"
                    />
                    <Input
                        aria-label="Search exercises"
                        className="pl-9"
                        onChange={(event) =>
                            setSearch(event.currentTarget.value)
                        }
                        placeholder="Search exercises..."
                        value={search}
                    />
                </div>

                <div
                    aria-label="Filter by muscle group"
                    className="flex flex-wrap gap-2"
                >
                    {['All', ...muscleGroups].map((group) => (
                        <Button
                            key={group}
                            aria-pressed={selectedGroup === group}
                            onClick={() => setSelectedGroup(group)}
                            size="sm"
                            type="button"
                            variant={
                                selectedGroup === group ? 'default' : 'outline'
                            }
                        >
                            {group}
                        </Button>
                    ))}
                </div>

                <div className="max-h-[36rem] space-y-2 overflow-y-auto pr-1">
                    {filteredExercises.map((exercise) => (
                        <button
                            key={exercise.id}
                            className="flex w-full items-center justify-between gap-3 rounded-md border bg-card p-3 text-left transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                            onClick={() => onAdd(exercise)}
                            type="button"
                        >
                            <span className="min-w-0">
                                <span className="block truncate text-sm font-medium">
                                    {exercise.name}
                                </span>
                                <span className="block text-xs text-muted-foreground">
                                    {exercise.muscle_group}
                                </span>
                            </span>
                            <span
                                className="shrink-0 text-sm text-primary"
                                aria-hidden="true"
                            >
                                Add
                            </span>
                            <span className="sr-only">
                                Add {exercise.name} to selected day
                            </span>
                        </button>
                    ))}
                    {filteredExercises.length === 0 && (
                        <p className="py-8 text-center text-sm text-muted-foreground">
                            No exercises match.
                        </p>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
