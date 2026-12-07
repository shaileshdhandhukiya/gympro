import WorkoutPlayerDialog from '@/components/member/workout-player-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useMemberWorkoutPlan } from '@/hooks/use-member-workout-plan';
import AppLayout from '@/layouts/app-layout';
import { MemberWorkoutDay } from '@/types';
import { Head } from '@inertiajs/react';
import { Clock3, Dumbbell } from 'lucide-react';
import { useMemo, useState } from 'react';

interface Props {
    today: string;
    todayDayOfWeek: number;
}

const weekDays = [
    { number: 1, short: 'Mon', name: 'Monday' },
    { number: 2, short: 'Tue', name: 'Tuesday' },
    { number: 3, short: 'Wed', name: 'Wednesday' },
    { number: 4, short: 'Thu', name: 'Thursday' },
    { number: 5, short: 'Fri', name: 'Friday' },
    { number: 6, short: 'Sat', name: 'Saturday' },
    { number: 7, short: 'Sun', name: 'Sunday' },
];

function getWeekDate(today: string, dayOfWeek: number): Date {
    const date = new Date(`${today}T00:00:00.000Z`);
    date.setUTCDate(
        date.getUTCDate() -
            (new Date(`${today}T00:00:00.000Z`).getUTCDay() || 7) +
            dayOfWeek,
    );
    return date;
}

function DayCard({
    day,
    date,
    today,
    future,
    completed,
    onStart,
}: {
    day: MemberWorkoutDay;
    date: Date;
    today: boolean;
    future: boolean;
    completed: boolean;
    onStart: () => void;
}) {
    const fullDate = date.toLocaleDateString(undefined, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        timeZone: 'UTC',
    });
    const canStart = day.type === 'workout' && !completed && !future;

    return (
        <Card>
            <CardHeader>
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                        <CardDescription>
                            {today ? 'Today' : fullDate}
                        </CardDescription>
                        <CardTitle>{day.title}</CardTitle>
                        {day.focus && (
                            <p className="text-sm text-muted-foreground">
                                {day.focus}
                            </p>
                        )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {day.type === 'rest' ? (
                            <Badge variant="secondary">Rest day</Badge>
                        ) : completed ? (
                            <Badge>Completed</Badge>
                        ) : null}
                        {day.type === 'workout' && (
                            <>
                                <Badge variant="outline">
                                    <Clock3 className="mr-1 h-3 w-3" />
                                    {day.estimated_minutes} min
                                </Badge>
                                <Badge variant="outline">
                                    <Dumbbell className="mr-1 h-3 w-3" />
                                    {day.exercises.length} exercises
                                </Badge>
                            </>
                        )}
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                {day.type === 'rest' ? (
                    <p className="rounded-lg bg-muted p-4 text-sm text-muted-foreground">
                        Take time to recover. A gentle walk or stretching can
                        help you stay active.
                    </p>
                ) : day.exercises.length ? (
                    <ul className="divide-y rounded-lg border">
                        {day.exercises.map((exercise) => (
                            <li
                                key={exercise.id}
                                className="flex flex-col gap-1 p-3 sm:flex-row sm:items-center sm:justify-between"
                            >
                                <div className="min-w-0">
                                    <p className="font-medium">
                                        {exercise.name}
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        {exercise.muscle_group}
                                    </p>
                                </div>
                                <p className="shrink-0 text-sm text-muted-foreground">
                                    {exercise.sets} × {exercise.reps} ·{' '}
                                    {exercise.weight_kg} kg
                                </p>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-sm text-muted-foreground">
                        No exercises have been added to this workout.
                    </p>
                )}
                {canStart && day.exercises.length > 0 && (
                    <Button
                        className="min-h-11 w-full sm:w-auto"
                        onClick={onStart}
                    >
                        {today ? 'Start workout' : 'Do it now'}
                    </Button>
                )}
            </CardContent>
        </Card>
    );
}

export default function MyPlan({ today, todayDayOfWeek }: Props) {
    const { plan, loading, error, refresh } = useMemberWorkoutPlan();
    const [selectedDay, setSelectedDay] = useState(String(todayDayOfWeek));
    const [playerOpen, setPlayerOpen] = useState(false);
    const [activeDay, setActiveDay] = useState<MemberWorkoutDay | null>(null);

    const dateByDay = useMemo(
        () =>
            new Map(
                weekDays.map((day) => [
                    day.number,
                    getWeekDate(today, day.number),
                ]),
            ),
        [today],
    );
    const workoutDays =
        plan?.days.filter((day) => day.type === 'workout') ?? [];
    const completedCount = workoutDays.filter((day) =>
        plan?.completed_days.includes(day.day_of_week),
    ).length;
    const openPlayer = (day: MemberWorkoutDay) => {
        setActiveDay(day);
        setPlayerOpen(true);
    };

    return (
        <AppLayout>
            <Head title="My plan" />
            <main className="container mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
                <header className="space-y-1">
                    <h1 className="text-2xl font-bold sm:text-3xl">My plan</h1>
                    <p className="text-muted-foreground">
                        Your weekly workouts and recovery days
                    </p>
                </header>

                {loading ? (
                    <div
                        className="space-y-4"
                        aria-busy="true"
                        aria-label="Loading weekly plan"
                    >
                        <Skeleton className="h-28 w-full" />
                        <Skeleton className="h-16 w-full" />
                        <Skeleton className="h-64 w-full" />
                    </div>
                ) : error ? (
                    <Card>
                        <CardContent className="space-y-3 p-6">
                            <p
                                role="alert"
                                className="text-sm text-destructive"
                            >
                                {error}
                            </p>
                            <Button
                                variant="outline"
                                onClick={() => void refresh()}
                            >
                                Retry
                            </Button>
                        </CardContent>
                    </Card>
                ) : !plan ? (
                    <Card>
                        <CardHeader>
                            <CardTitle>No plan assigned yet</CardTitle>
                            <CardDescription>
                                Ask your trainer to set up a weekly workout plan
                                for you.
                            </CardDescription>
                        </CardHeader>
                    </Card>
                ) : (
                    <>
                        <Card>
                            <CardHeader className="space-y-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <CardTitle>{plan.name}</CardTitle>
                                        <CardDescription className="mt-1">
                                            {completedCount} of{' '}
                                            {workoutDays.length} workouts done
                                            this week
                                        </CardDescription>
                                    </div>
                                    {plan.starts_on && (
                                        <Badge variant="outline">
                                            Started {plan.starts_on}
                                        </Badge>
                                    )}
                                </div>
                                <div
                                    role="progressbar"
                                    aria-label="Weekly workout progress"
                                    aria-valuemin={0}
                                    aria-valuemax={workoutDays.length}
                                    aria-valuenow={completedCount}
                                    className="h-2 overflow-hidden rounded-full bg-muted"
                                >
                                    <div
                                        className="h-full bg-primary motion-reduce:transition-none"
                                        style={{
                                            width: `${workoutDays.length ? (completedCount / workoutDays.length) * 100 : 0}%`,
                                        }}
                                    />
                                </div>
                            </CardHeader>
                        </Card>

                        <Tabs
                            value={selectedDay}
                            onValueChange={setSelectedDay}
                        >
                            <TabsList className="grid h-auto w-full grid-cols-7 gap-1 p-1">
                                {weekDays.map((dayInfo) => {
                                    const day = plan.days.find(
                                        (item) =>
                                            item.day_of_week === dayInfo.number,
                                    );
                                    const isRest = day?.type === 'rest';
                                    const isDone = plan.completed_days.includes(
                                        dayInfo.number,
                                    );
                                    const status = isRest
                                        ? 'rest'
                                        : isDone
                                          ? 'done'
                                          : 'planned';
                                    return (
                                        <TabsTrigger
                                            key={dayInfo.number}
                                            value={String(dayInfo.number)}
                                            aria-label={`${dayInfo.name}, ${status}`}
                                            className={`min-w-0 flex-col gap-1 px-1 py-2 text-xs ${dayInfo.number === todayDayOfWeek ? 'ring-1 ring-primary' : ''}`}
                                        >
                                            <span>{dayInfo.short}</span>
                                            <span className="text-sm font-semibold">
                                                {dateByDay
                                                    .get(dayInfo.number)
                                                    ?.getUTCDate()}
                                            </span>
                                            <span
                                                aria-hidden="true"
                                                className={`h-2 w-2 rounded-full ${isRest ? 'bg-muted-foreground' : isDone ? 'bg-green-600' : 'bg-primary'}`}
                                            />
                                        </TabsTrigger>
                                    );
                                })}
                            </TabsList>
                            {weekDays.map((dayInfo) => {
                                const day = plan.days.find(
                                    (item) =>
                                        item.day_of_week === dayInfo.number,
                                );
                                if (!day) return null;
                                return (
                                    <TabsContent
                                        key={dayInfo.number}
                                        value={String(dayInfo.number)}
                                    >
                                        <DayCard
                                            day={day}
                                            date={
                                                dateByDay.get(dayInfo.number) ??
                                                new Date(
                                                    `${today}T00:00:00.000Z`,
                                                )
                                            }
                                            today={
                                                dayInfo.number ===
                                                todayDayOfWeek
                                            }
                                            future={
                                                dayInfo.number > todayDayOfWeek
                                            }
                                            completed={plan.completed_days.includes(
                                                dayInfo.number,
                                            )}
                                            onStart={() => openPlayer(day)}
                                        />
                                    </TabsContent>
                                );
                            })}
                        </Tabs>
                    </>
                )}
            </main>
            {activeDay && (
                <WorkoutPlayerDialog
                    day={activeDay}
                    open={playerOpen}
                    onOpenChange={setPlayerOpen}
                    onSaved={() => {
                        setPlayerOpen(false);
                        void refresh();
                    }}
                />
            )}
        </AppLayout>
    );
}
