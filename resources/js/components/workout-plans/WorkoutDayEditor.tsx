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
import { Switch } from '@/components/ui/switch';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { WorkoutPlanDayDraft } from '@/types';
import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react';
import { useState } from 'react';

const dayNames = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
];
const shortDayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

interface Props {
    days: WorkoutPlanDayDraft[];
    selectedDay: number;
    errors: Record<string, string>;
    onSelectDay: (day: number) => void;
    onUpdateDay: (day: number, patch: Partial<WorkoutPlanDayDraft>) => void;
    onUpdateExercise: (
        day: number,
        index: number,
        patch: Record<string, string | number>,
    ) => void;
    onMoveExercise: (day: number, index: number, direction: -1 | 1) => void;
    onRemoveExercise: (day: number, index: number) => void;
    onCopyDay: (targetDay: number) => void;
}

export default function WorkoutDayEditor({
    days,
    selectedDay,
    errors,
    onSelectDay,
    onUpdateDay,
    onUpdateExercise,
    onMoveExercise,
    onRemoveExercise,
    onCopyDay,
}: Props) {
    const [copySelection, setCopySelection] = useState('none');
    const activeDay = days[selectedDay - 1];
    const dayError = errors.days;
    const totalSets = activeDay.exercises.reduce(
        (total, exercise) => total + (Number(exercise.sets) || 0),
        0,
    );
    const estimatedMinutes = activeDay.exercises.reduce(
        (total, exercise) =>
            total +
            ((Number(exercise.sets) || 0) *
                (45 + (Number(exercise.rest_seconds) || 0))) /
                60,
        0,
    );

    return (
        <Card className="min-w-0">
            <CardHeader>
                <CardTitle>Weekly schedule</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
                <Tabs
                    value={String(selectedDay)}
                    onValueChange={(value) => onSelectDay(Number(value))}
                >
                    <TabsList className="grid h-auto w-full grid-cols-7">
                        {days.map((day, index) => (
                            <TabsTrigger
                                key={day.day_of_week}
                                aria-label={`${dayNames[index]}${day.type === 'rest' ? ', Rest day' : `, ${day.exercises.length} exercises`}`}
                                className="flex min-w-0 flex-col gap-1 px-1 py-2 sm:px-3"
                                value={String(day.day_of_week)}
                            >
                                <span>{shortDayNames[index]}</span>
                                <span className="text-[10px] font-normal text-muted-foreground">
                                    {day.type === 'rest'
                                        ? 'Rest'
                                        : day.exercises.length}
                                </span>
                            </TabsTrigger>
                        ))}
                    </TabsList>

                    {days.map((day, index) => (
                        <TabsContent
                            key={day.day_of_week}
                            value={String(day.day_of_week)}
                            className="space-y-5"
                        >
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <Label
                                        htmlFor={`day-title-${day.day_of_week}`}
                                    >
                                        Day title
                                    </Label>
                                    <Input
                                        id={`day-title-${day.day_of_week}`}
                                        value={day.title}
                                        onChange={(event) =>
                                            onUpdateDay(day.day_of_week, {
                                                title: event.currentTarget
                                                    .value,
                                            })
                                        }
                                    />
                                    {errors[`days.${index}.title`] && (
                                        <p className="text-sm text-destructive">
                                            {errors[`days.${index}.title`]}
                                        </p>
                                    )}
                                </div>
                                {errors[`days.${index}.type`] && (
                                    <p className="text-sm text-destructive">
                                        {errors[`days.${index}.type`]}
                                    </p>
                                )}
                                <div className="space-y-2">
                                    <Label
                                        htmlFor={`day-focus-${day.day_of_week}`}
                                    >
                                        Focus
                                    </Label>
                                    <Input
                                        id={`day-focus-${day.day_of_week}`}
                                        disabled={day.type === 'rest'}
                                        placeholder="e.g. Chest and triceps"
                                        value={day.focus}
                                        onChange={(event) =>
                                            onUpdateDay(day.day_of_week, {
                                                focus: event.currentTarget
                                                    .value,
                                            })
                                        }
                                    />
                                    {errors[`days.${index}.focus`] && (
                                        <p className="text-sm text-destructive">
                                            {errors[`days.${index}.focus`]}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="flex flex-col gap-4 border-y py-4 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex items-center gap-3">
                                    <Switch
                                        id={`rest-day-${day.day_of_week}`}
                                        checked={day.type === 'rest'}
                                        onCheckedChange={(checked) =>
                                            onUpdateDay(day.day_of_week, {
                                                type: checked
                                                    ? 'rest'
                                                    : 'workout',
                                                exercises: checked
                                                    ? []
                                                    : day.exercises,
                                                focus: checked ? '' : day.focus,
                                            })
                                        }
                                    />
                                    <Label
                                        htmlFor={`rest-day-${day.day_of_week}`}
                                    >
                                        Rest day
                                    </Label>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Label
                                        htmlFor={`copy-day-${day.day_of_week}`}
                                        className="shrink-0"
                                    >
                                        Copy this day to
                                    </Label>
                                    <Select
                                        value={copySelection}
                                        onValueChange={(value) => {
                                            if (value !== 'none') {
                                                onCopyDay(Number(value));
                                                setCopySelection('none');
                                            }
                                        }}
                                    >
                                        <SelectTrigger
                                            id={`copy-day-${day.day_of_week}`}
                                            className="w-40"
                                        >
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="none">
                                                Choose a day
                                            </SelectItem>
                                            {days
                                                .filter(
                                                    (option) =>
                                                        option.day_of_week !==
                                                        day.day_of_week,
                                                )
                                                .map((option) => (
                                                    <SelectItem
                                                        key={option.day_of_week}
                                                        value={String(
                                                            option.day_of_week,
                                                        )}
                                                    >
                                                        {
                                                            dayNames[
                                                                option.day_of_week -
                                                                    1
                                                            ]
                                                        }
                                                    </SelectItem>
                                                ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            {day.type === 'rest' ? (
                                <div className="rounded-md border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
                                    Rest day — no exercises are scheduled.
                                </div>
                            ) : day.exercises.length === 0 ? (
                                <div className="rounded-md border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
                                    No exercises added yet. Choose from the
                                    exercise library.
                                </div>
                            ) : (
                                <Table>
                                    <TableHeader className="hidden md:table-header-group">
                                        <TableRow>
                                            <TableHead>Exercise</TableHead>
                                            <TableHead>Sets</TableHead>
                                            <TableHead>Reps</TableHead>
                                            <TableHead>Weight (kg)</TableHead>
                                            <TableHead>Rest (s)</TableHead>
                                            <TableHead>
                                                <span className="sr-only">
                                                    Actions
                                                </span>
                                            </TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody className="block space-y-3 md:table-row-group">
                                        {day.exercises.map(
                                            (exercise, exerciseIndex) => (
                                                <TableRow
                                                    key={`${exercise.exercise_id}-${exerciseIndex}`}
                                                    className="block rounded-lg border md:table-row md:rounded-none md:border-0"
                                                >
                                                    <TableCell className="flex items-center justify-between gap-3 font-medium md:table-cell">
                                                        <span className="text-muted-foreground md:hidden">
                                                            Exercise
                                                        </span>
                                                        <span className="text-right md:text-left">
                                                            {
                                                                exercise.exercise_name
                                                            }
                                                        </span>
                                                    </TableCell>
                                                    <TableCell className="flex items-center justify-between gap-3 md:table-cell">
                                                        <span className="text-muted-foreground md:hidden">
                                                            Sets
                                                        </span>
                                                        <Input
                                                            aria-label={`${exercise.exercise_name} sets`}
                                                            className="w-24 md:w-20"
                                                            min="1"
                                                            onChange={(event) =>
                                                                onUpdateExercise(
                                                                    day.day_of_week,
                                                                    exerciseIndex,
                                                                    {
                                                                        sets: event
                                                                            .currentTarget
                                                                            .value,
                                                                    },
                                                                )
                                                            }
                                                            type="number"
                                                            value={
                                                                exercise.sets
                                                            }
                                                        />
                                                        {errors[
                                                            `days.${index}.exercises.${exerciseIndex}.sets`
                                                        ] && (
                                                            <span className="text-xs text-destructive">
                                                                {
                                                                    errors[
                                                                        `days.${index}.exercises.${exerciseIndex}.sets`
                                                                    ]
                                                                }
                                                            </span>
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="flex items-center justify-between gap-3 md:table-cell">
                                                        <span className="text-muted-foreground md:hidden">
                                                            Reps
                                                        </span>
                                                        <Input
                                                            aria-label={`${exercise.exercise_name} reps`}
                                                            className="w-24 md:w-20"
                                                            maxLength={20}
                                                            onChange={(event) =>
                                                                onUpdateExercise(
                                                                    day.day_of_week,
                                                                    exerciseIndex,
                                                                    {
                                                                        reps: event
                                                                            .currentTarget
                                                                            .value,
                                                                    },
                                                                )
                                                            }
                                                            value={
                                                                exercise.reps
                                                            }
                                                        />
                                                        {errors[
                                                            `days.${index}.exercises.${exerciseIndex}.reps`
                                                        ] && (
                                                            <span className="text-xs text-destructive">
                                                                {
                                                                    errors[
                                                                        `days.${index}.exercises.${exerciseIndex}.reps`
                                                                    ]
                                                                }
                                                            </span>
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="flex items-center justify-between gap-3 md:table-cell">
                                                        <span className="text-muted-foreground md:hidden">
                                                            Weight (kg)
                                                        </span>
                                                        <Input
                                                            aria-label={`${exercise.exercise_name} weight in kilograms`}
                                                            className="w-24 md:w-24"
                                                            min="0"
                                                            onChange={(event) =>
                                                                onUpdateExercise(
                                                                    day.day_of_week,
                                                                    exerciseIndex,
                                                                    {
                                                                        weight_kg:
                                                                            event
                                                                                .currentTarget
                                                                                .value,
                                                                    },
                                                                )
                                                            }
                                                            step="0.01"
                                                            type="number"
                                                            value={
                                                                exercise.weight_kg
                                                            }
                                                        />
                                                        {errors[
                                                            `days.${index}.exercises.${exerciseIndex}.weight_kg`
                                                        ] && (
                                                            <span className="text-xs text-destructive">
                                                                {
                                                                    errors[
                                                                        `days.${index}.exercises.${exerciseIndex}.weight_kg`
                                                                    ]
                                                                }
                                                            </span>
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="flex items-center justify-between gap-3 md:table-cell">
                                                        <span className="text-muted-foreground md:hidden">
                                                            Rest (s)
                                                        </span>
                                                        <Input
                                                            aria-label={`${exercise.exercise_name} rest in seconds`}
                                                            className="w-24 md:w-20"
                                                            min="0"
                                                            onChange={(event) =>
                                                                onUpdateExercise(
                                                                    day.day_of_week,
                                                                    exerciseIndex,
                                                                    {
                                                                        rest_seconds:
                                                                            event
                                                                                .currentTarget
                                                                                .value,
                                                                    },
                                                                )
                                                            }
                                                            type="number"
                                                            value={
                                                                exercise.rest_seconds
                                                            }
                                                        />
                                                        {errors[
                                                            `days.${index}.exercises.${exerciseIndex}.rest_seconds`
                                                        ] && (
                                                            <span className="text-xs text-destructive">
                                                                {
                                                                    errors[
                                                                        `days.${index}.exercises.${exerciseIndex}.rest_seconds`
                                                                    ]
                                                                }
                                                            </span>
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="flex justify-end gap-1 md:table-cell md:text-right">
                                                        <div className="flex gap-1">
                                                            <Button
                                                                aria-label={`Move ${exercise.exercise_name} up`}
                                                                disabled={
                                                                    exerciseIndex ===
                                                                    0
                                                                }
                                                                onClick={() =>
                                                                    onMoveExercise(
                                                                        day.day_of_week,
                                                                        exerciseIndex,
                                                                        -1,
                                                                    )
                                                                }
                                                                size="icon"
                                                                type="button"
                                                                variant="ghost"
                                                            >
                                                                <ArrowUp className="size-4" />
                                                            </Button>
                                                            <Button
                                                                aria-label={`Move ${exercise.exercise_name} down`}
                                                                disabled={
                                                                    exerciseIndex ===
                                                                    day
                                                                        .exercises
                                                                        .length -
                                                                        1
                                                                }
                                                                onClick={() =>
                                                                    onMoveExercise(
                                                                        day.day_of_week,
                                                                        exerciseIndex,
                                                                        1,
                                                                    )
                                                                }
                                                                size="icon"
                                                                type="button"
                                                                variant="ghost"
                                                            >
                                                                <ArrowDown className="size-4" />
                                                            </Button>
                                                            <Button
                                                                aria-label={`Remove ${exercise.exercise_name}`}
                                                                onClick={() =>
                                                                    onRemoveExercise(
                                                                        day.day_of_week,
                                                                        exerciseIndex,
                                                                    )
                                                                }
                                                                size="icon"
                                                                type="button"
                                                                variant="ghost"
                                                            >
                                                                <Trash2 className="size-4 text-destructive" />
                                                            </Button>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ),
                                        )}
                                    </TableBody>
                                </Table>
                            )}

                            {errors[`days.${index}.exercises`] && (
                                <p className="text-sm text-destructive">
                                    {errors[`days.${index}.exercises`]}
                                </p>
                            )}
                            {dayError && (
                                <p className="text-sm text-destructive">
                                    {dayError}
                                </p>
                            )}

                            <p className="text-sm text-muted-foreground">
                                {day.exercises.length} exercises · {totalSets}{' '}
                                total sets · Estimated{' '}
                                {estimatedMinutes.toFixed(1)} min
                            </p>
                        </TabsContent>
                    ))}
                </Tabs>
            </CardContent>
        </Card>
    );
}
