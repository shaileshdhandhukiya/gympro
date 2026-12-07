import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import ExerciseLibrary from '@/components/workout-plans/ExerciseLibrary';
import WorkoutDayEditor from '@/components/workout-plans/WorkoutDayEditor';
import AppLayout from '@/layouts/app-layout';
import {
    WorkoutPlanDayDraft,
    WorkoutPlanDraft,
    WorkoutPlanExerciseDraft,
    WorkoutPlanForm,
    WorkoutPlanLibraryExercise,
    WorkoutPlanMemberOption,
} from '@/types';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

const dayNames = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
];

interface Props {
    plan: WorkoutPlanDraft | null;
    members: WorkoutPlanMemberOption[];
    exercises: WorkoutPlanLibraryExercise[];
}

function makeDefaultDays(
    savedDays: WorkoutPlanDayDraft[] = [],
): WorkoutPlanDayDraft[] {
    return dayNames.map((dayName, index) => {
        const savedDay = savedDays.find((day) => day.day_of_week === index + 1);

        return savedDay
            ? {
                  ...savedDay,
                  focus: savedDay.focus ?? '',
                  exercises: savedDay.exercises.map((exercise) => ({
                      ...exercise,
                  })),
              }
            : {
                  day_of_week: index + 1,
                  type: 'rest',
                  title: dayName,
                  focus: '',
                  exercises: [],
              };
    });
}

function makeFormData(plan: WorkoutPlanDraft | null): WorkoutPlanForm {
    return {
        name: plan?.name ?? '',
        member_id: plan?.member_id ?? null,
        starts_on: plan?.starts_on ?? '',
        days: makeDefaultDays(plan?.days),
    };
}

export default function Builder({ plan, members, exercises }: Props) {
    const form = useForm<WorkoutPlanForm>(makeFormData(plan));
    const [selectedDay, setSelectedDay] = useState(1);
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
    const allowNavigation = useRef(false);
    const isEditing = plan !== null;

    useEffect(() => {
        const removeBeforeListener = router.on('before', (event) => {
            if (
                hasUnsavedChanges &&
                !allowNavigation.current &&
                !window.confirm('You have unsaved changes. Leave this page?')
            ) {
                event.preventDefault();
            }
        });
        const warnBeforeUnload = (event: BeforeUnloadEvent) => {
            if (hasUnsavedChanges && !allowNavigation.current) {
                event.preventDefault();
                event.returnValue = '';
            }
        };

        window.addEventListener('beforeunload', warnBeforeUnload);
        return () => {
            removeBeforeListener();
            window.removeEventListener('beforeunload', warnBeforeUnload);
        };
    }, [hasUnsavedChanges]);

    const updateDay = (
        dayNumber: number,
        patch: Partial<WorkoutPlanDayDraft>,
    ) => {
        setHasUnsavedChanges(true);
        form.setData(
            'days',
            form.data.days.map((day) =>
                day.day_of_week === dayNumber ? { ...day, ...patch } : day,
            ),
        );
    };

    const updateExercise = (
        dayNumber: number,
        exerciseIndex: number,
        patch: Partial<WorkoutPlanExerciseDraft>,
    ) => {
        setHasUnsavedChanges(true);
        form.setData(
            'days',
            form.data.days.map((day) => {
                if (day.day_of_week !== dayNumber) {
                    return day;
                }

                return {
                    ...day,
                    exercises: day.exercises.map((exercise, index) =>
                        index === exerciseIndex
                            ? { ...exercise, ...patch }
                            : exercise,
                    ),
                };
            }),
        );
    };

    const addExercise = (exercise: WorkoutPlanLibraryExercise) => {
        const day = form.data.days[selectedDay - 1];
        const newExercise: WorkoutPlanExerciseDraft = {
            exercise_id: exercise.id,
            exercise_name: exercise.name,
            position: day.exercises.length + 1,
            sets: 3,
            reps: '10',
            weight_kg: 0,
            rest_seconds: 60,
        };

        updateDay(selectedDay, {
            type: 'workout',
            focus: day.focus || exercise.muscle_group,
            exercises: [...day.exercises, newExercise],
        });
    };

    const moveExercise = (
        dayNumber: number,
        exerciseIndex: number,
        direction: -1 | 1,
    ) => {
        const day = form.data.days[dayNumber - 1];
        const targetIndex = exerciseIndex + direction;
        if (targetIndex < 0 || targetIndex >= day.exercises.length) {
            return;
        }

        const reordered = [...day.exercises];
        [reordered[exerciseIndex], reordered[targetIndex]] = [
            reordered[targetIndex],
            reordered[exerciseIndex],
        ];
        updateDay(dayNumber, {
            exercises: reordered.map((exercise, index) => ({
                ...exercise,
                position: index + 1,
            })),
        });
    };

    const removeExercise = (dayNumber: number, exerciseIndex: number) => {
        const day = form.data.days[dayNumber - 1];
        updateDay(dayNumber, {
            exercises: day.exercises
                .filter((_, index) => index !== exerciseIndex)
                .map((exercise, index) => ({
                    ...exercise,
                    position: index + 1,
                })),
        });
    };

    const copyDay = (targetDayNumber: number) => {
        const source = form.data.days[selectedDay - 1];
        updateDay(targetDayNumber, {
            type: source.type,
            title: source.title,
            focus: source.focus,
            exercises: source.exercises.map((exercise, index) => ({
                ...exercise,
                position: index + 1,
            })),
        });
    };

    const clearPlan = () => {
        setHasUnsavedChanges(true);
        form.setData({
            name: '',
            member_id: null,
            starts_on: '',
            days: makeDefaultDays(),
        });
        form.clearErrors();
        setSelectedDay(1);
    };

    const submit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        allowNavigation.current = true;

        const options = {
            preserveScroll: true,
            onSuccess: () => {
                setHasUnsavedChanges(false);
                toast.success('Plan saved');
            },
            onError: () => toast.error('Please fix the highlighted errors'),
            onFinish: () => {
                allowNavigation.current = false;
            },
        };

        if (isEditing) {
            form.put(`/workout-plans/${plan.id}`, options);
        } else {
            form.post('/workout-plans', options);
        }
    };

    return (
        <AppLayout>
            <Head
                title={isEditing ? 'Edit workout plan' : 'Create workout plan'}
            />
            <form
                onSubmit={submit}
                className="container mx-auto space-y-6 p-4 md:p-6"
            >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                        <Link
                            className="text-sm text-muted-foreground hover:text-foreground"
                            href="/workout-plans"
                        >
                            Workout plans
                        </Link>
                        <h1 className="text-2xl font-bold md:text-3xl">
                            {isEditing
                                ? 'Edit weekly workout plan'
                                : 'Weekly workout plan builder'}
                        </h1>
                    </div>
                    <div className="flex gap-2">
                        <Button
                            disabled={form.processing}
                            onClick={clearPlan}
                            type="button"
                            variant="outline"
                        >
                            Clear plan
                        </Button>
                        <Button disabled={form.processing} type="submit">
                            {form.processing ? 'Saving...' : 'Save plan'}
                        </Button>
                    </div>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Plan details</CardTitle>
                    </CardHeader>
                    <CardContent className="grid gap-4 md:grid-cols-3">
                        <div className="space-y-2">
                            <Label htmlFor="plan-name">Plan name</Label>
                            <Input
                                id="plan-name"
                                maxLength={120}
                                onChange={(event) => {
                                    setHasUnsavedChanges(true);
                                    form.setData(
                                        'name',
                                        event.currentTarget.value,
                                    );
                                }}
                                value={form.data.name}
                            />
                            {form.errors.name && (
                                <p className="text-sm text-destructive">
                                    {form.errors.name}
                                </p>
                            )}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="plan-member">Assign member</Label>
                            <Select
                                value={
                                    form.data.member_id === null
                                        ? 'template'
                                        : String(form.data.member_id)
                                }
                                onValueChange={(value) => {
                                    setHasUnsavedChanges(true);
                                    form.setData(
                                        'member_id',
                                        value === 'template'
                                            ? null
                                            : Number(value),
                                    );
                                }}
                            >
                                <SelectTrigger id="plan-member">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="template">
                                        Unassigned (template)
                                    </SelectItem>
                                    {members.map((member) => (
                                        <SelectItem
                                            key={member.id}
                                            value={String(member.id)}
                                        >
                                            {member.name} · {member.email}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {form.errors.member_id && (
                                <p className="text-sm text-destructive">
                                    {form.errors.member_id}
                                </p>
                            )}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="plan-start-date">Start date</Label>
                            <Input
                                id="plan-start-date"
                                onChange={(event) => {
                                    setHasUnsavedChanges(true);
                                    form.setData(
                                        'starts_on',
                                        event.currentTarget.value,
                                    );
                                }}
                                type="date"
                                value={form.data.starts_on}
                            />
                            {form.errors.starts_on && (
                                <p className="text-sm text-destructive">
                                    {form.errors.starts_on}
                                </p>
                            )}
                        </div>
                    </CardContent>
                </Card>

                <div className="grid min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-[290px_minmax(0,1fr)]">
                    <ExerciseLibrary
                        exercises={exercises}
                        onAdd={addExercise}
                    />
                    <WorkoutDayEditor
                        days={form.data.days}
                        errors={form.errors}
                        onCopyDay={copyDay}
                        onMoveExercise={moveExercise}
                        onRemoveExercise={removeExercise}
                        onSelectDay={setSelectedDay}
                        onUpdateDay={updateDay}
                        onUpdateExercise={updateExercise}
                        selectedDay={selectedDay}
                    />
                </div>
            </form>
        </AppLayout>
    );
}
