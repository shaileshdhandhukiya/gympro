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
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { useMemberWeeklyWorkoutPlan } from '@/hooks/use-member-weekly-workout-plan';
import { MemberWeeklyWorkoutDay } from '@/types';

interface Props {
    today: string;
}

const weekDays = [
    { number: 1, short: 'Mon' },
    { number: 2, short: 'Tue' },
    { number: 3, short: 'Wed' },
    { number: 4, short: 'Thu' },
    { number: 5, short: 'Fri' },
    { number: 6, short: 'Sat' },
    { number: 7, short: 'Sun' },
];

function getWeekDates(today: string): Map<number, Date> {
    const date = new Date(`${today}T00:00:00.000Z`);
    const monday = new Date(date);
    monday.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));

    return new Map(
        weekDays.map(({ number }) => {
            const weekDate = new Date(monday);
            weekDate.setUTCDate(monday.getUTCDate() + number - 1);
            return [number, weekDate];
        }),
    );
}

function formatDate(date: Date, options: Intl.DateTimeFormatOptions): string {
    return new Intl.DateTimeFormat(undefined, {
        ...options,
        timeZone: 'UTC',
    }).format(date);
}

function formatWeight(weight: number): string {
    return String(weight);
}

export function WorkoutExerciseList({ day }: { day: MemberWeeklyWorkoutDay }) {
    if (day.type === 'rest' || day.exercises.length === 0) {
        return <span className="text-muted-foreground">—</span>;
    }

    return (
        <ul className="space-y-1">
            {day.exercises.map((exercise, index) => (
                <li
                    key={`${exercise.name}-${index}`}
                    className="flex items-start justify-between gap-3"
                >
                    <span className="min-w-0 whitespace-normal">
                        {exercise.name}
                    </span>
                    <span className="shrink-0 text-muted-foreground">
                        {exercise.sets} x {exercise.reps} -{' '}
                        {formatWeight(exercise.weight_kg)} kg
                    </span>
                </li>
            ))}
        </ul>
    );
}

function WorkoutDescription({ day }: { day: MemberWeeklyWorkoutDay }) {
    return (
        <div className="space-y-1 whitespace-normal">
            <p className="font-medium">{day.title}</p>
            {day.focus && (
                <p className="text-sm text-muted-foreground">{day.focus}</p>
            )}
            {day.type === 'rest' && (
                <p className="text-sm text-muted-foreground">
                    Take time to recover. A gentle walk or stretching can help
                    you stay active.
                </p>
            )}
        </div>
    );
}

function WorkoutDayCard({
    day,
    date,
    shortName,
    today,
}: {
    day: MemberWeeklyWorkoutDay;
    date: Date;
    shortName: string;
    today: boolean;
}) {
    return (
        <article
            className={`space-y-3 rounded-lg border p-4 ${today ? 'border-primary bg-primary/5' : 'bg-card'}`}
            aria-current={today ? 'date' : undefined}
        >
            <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <span className="font-medium">
                        {shortName},{' '}
                        {formatDate(date, { month: 'short', day: 'numeric' })}
                    </span>
                    {today && <Badge>Today</Badge>}
                </div>
                <span className="text-sm text-muted-foreground">
                    {day.type === 'rest' ? '—' : `${day.estimated_minutes} min`}
                </span>
            </div>
            <WorkoutDescription day={day} />
            <WorkoutExerciseList day={day} />
        </article>
    );
}

export default function WeeklyWorkoutPlanCard({ today }: Props) {
    const { plan, loading, error, refresh } = useMemberWeeklyWorkoutPlan();
    const dates = getWeekDates(today);
    const todayDate = new Date(`${today}T00:00:00.000Z`);
    const todayDayOfWeek = ((todayDate.getUTCDay() + 6) % 7) + 1;
    const weekStart = dates.get(1);
    const weekEnd = dates.get(7);
    const weekRange =
        weekStart && weekEnd
            ? `${formatDate(weekStart, { weekday: 'short', month: 'short', day: 'numeric' })} – ${formatDate(weekEnd, { weekday: 'short', month: 'short', day: 'numeric' })}`
            : '';

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-xl">
                    {plan?.name ?? "This week's workout plan"}
                </CardTitle>
                <CardDescription>{weekRange}</CardDescription>
            </CardHeader>
            <CardContent>
                {loading ? (
                    <div
                        className="space-y-3"
                        aria-busy="true"
                        aria-label="Loading this week's workout plan"
                    >
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-16 w-full" />
                        <Skeleton className="h-16 w-full" />
                        <Skeleton className="h-16 w-full" />
                    </div>
                ) : error ? (
                    <div className="space-y-3">
                        <p role="alert" className="text-sm text-destructive">
                            {error}
                        </p>
                        <Button
                            variant="outline"
                            onClick={() => void refresh()}
                        >
                            Retry
                        </Button>
                    </div>
                ) : !plan ? (
                    <p className="text-sm text-muted-foreground">
                        No plan assigned yet. Ask your trainer to set one up.
                    </p>
                ) : (
                    <>
                        <div className="min-[720px]:hidden">
                            <div className="space-y-3">
                                {weekDays.map(({ number, short }) => {
                                    const day = plan.days.find(
                                        (item) => item.day_of_week === number,
                                    );
                                    const date = dates.get(number);
                                    if (!day || !date) return null;

                                    return (
                                        <WorkoutDayCard
                                            key={number}
                                            day={day}
                                            date={date}
                                            shortName={short}
                                            today={number === todayDayOfWeek}
                                        />
                                    );
                                })}
                            </div>
                        </div>
                        <div className="hidden min-[720px]:block [&_[data-slot=table-container]]:overflow-visible">
                            <Table className="table-fixed">
                                <TableHeader>
                                    <TableRow>
                                        <TableHead
                                            scope="col"
                                            className="w-[15%]"
                                        >
                                            Day
                                        </TableHead>
                                        <TableHead
                                            scope="col"
                                            className="w-[20%]"
                                        >
                                            Workout
                                        </TableHead>
                                        <TableHead
                                            scope="col"
                                            className="w-[50%]"
                                        >
                                            Exercises
                                        </TableHead>
                                        <TableHead
                                            scope="col"
                                            className="w-[15%]"
                                        >
                                            Time
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {weekDays.map(({ number, short }) => {
                                        const day = plan.days.find(
                                            (item) =>
                                                item.day_of_week === number,
                                        );
                                        const date = dates.get(number);
                                        if (!day || !date) return null;
                                        const isToday =
                                            number === todayDayOfWeek;

                                        return (
                                            <TableRow
                                                key={number}
                                                aria-current={
                                                    isToday ? 'date' : undefined
                                                }
                                                className={
                                                    isToday
                                                        ? 'bg-primary/5'
                                                        : undefined
                                                }
                                            >
                                                <TableCell className="whitespace-normal">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <span className="font-medium">
                                                            {short},{' '}
                                                            {formatDate(date, {
                                                                month: 'short',
                                                                day: 'numeric',
                                                            })}
                                                        </span>
                                                        {isToday && (
                                                            <Badge>Today</Badge>
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <WorkoutDescription
                                                        day={day}
                                                    />
                                                </TableCell>
                                                <TableCell className="whitespace-normal">
                                                    <WorkoutExerciseList
                                                        day={day}
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    <span
                                                        className={
                                                            day.type === 'rest'
                                                                ? 'text-muted-foreground'
                                                                : undefined
                                                        }
                                                    >
                                                        {day.type === 'rest'
                                                            ? '—'
                                                            : `${day.estimated_minutes} min`}
                                                    </span>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })}
                                </TableBody>
                            </Table>
                        </div>
                    </>
                )}
            </CardContent>
        </Card>
    );
}
