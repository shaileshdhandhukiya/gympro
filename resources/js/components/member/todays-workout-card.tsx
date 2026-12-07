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
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { useMemberWorkoutPlan } from '@/hooks/use-member-workout-plan';
import { MemberWorkoutDay, MemberWorkoutSummary } from '@/types';
import { Link } from '@inertiajs/react';
import { ArrowRight, Clock3, Dumbbell } from 'lucide-react';
import { useState } from 'react';

interface Props {
    todayDayOfWeek: number;
}

function WorkoutSummary({
    day,
    summary,
    open,
    onOpenChange,
}: {
    day: MemberWorkoutDay;
    summary?: MemberWorkoutSummary;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{day.title} completed</DialogTitle>
                    <DialogDescription>
                        This workout is marked complete for this week.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-3">
                    {summary && (
                        <div className="grid grid-cols-3 gap-2 rounded-lg bg-muted p-3 text-center">
                            <div>
                                <p className="font-semibold">
                                    {summary.total_sets}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Sets
                                </p>
                            </div>
                            <div>
                                <p className="font-semibold">
                                    {summary.total_volume_kg} kg
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Volume
                                </p>
                            </div>
                            <div>
                                <p className="font-semibold">
                                    {Math.max(
                                        1,
                                        Math.floor(
                                            (summary.duration_seconds ?? 0) /
                                                60,
                                        ),
                                    )}{' '}
                                    min
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Time
                                </p>
                            </div>
                        </div>
                    )}
                    <p className="text-sm text-muted-foreground">
                        {day.exercises.length} exercises · about{' '}
                        {day.estimated_minutes} minutes
                    </p>
                    <ul className="space-y-2">
                        {day.exercises.map((exercise) => (
                            <li
                                key={exercise.id}
                                className="flex items-center justify-between gap-3 text-sm"
                            >
                                <span>{exercise.name}</span>
                                <span className="shrink-0 text-muted-foreground">
                                    {exercise.sets} × {exercise.reps}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
            </DialogContent>
        </Dialog>
    );
}

export default function TodaysWorkoutCard({ todayDayOfWeek }: Props) {
    const { plan, loading, error, refresh } = useMemberWorkoutPlan();
    const [playerOpen, setPlayerOpen] = useState(false);
    const [summaryOpen, setSummaryOpen] = useState(false);
    const day = plan?.days.find((item) => item.day_of_week === todayDayOfWeek);
    const isCompleted = plan?.completed_days.includes(todayDayOfWeek) ?? false;

    return (
        <>
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-xl">
                        <Dumbbell className="h-5 w-5 text-primary" />
                        Today's workout
                    </CardTitle>
                    <CardDescription>Your plan for today</CardDescription>
                </CardHeader>
                <CardContent>
                    {loading ? (
                        <div
                            className="space-y-3"
                            aria-busy="true"
                            aria-label="Loading today's workout"
                        >
                            <Skeleton className="h-6 w-2/3" />
                            <Skeleton className="h-4 w-1/2" />
                            <Skeleton className="h-10 w-36" />
                        </div>
                    ) : error ? (
                        <div className="space-y-3">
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
                        </div>
                    ) : !plan ? (
                        <div className="space-y-3">
                            <p className="text-sm text-muted-foreground">
                                No plan assigned yet. Ask your trainer to set
                                one up.
                            </p>
                            <Link href="/member/my-plan">
                                <Button variant="outline">
                                    View my plan{' '}
                                    <ArrowRight className="h-4 w-4" />
                                </Button>
                            </Link>
                        </div>
                    ) : !day ? (
                        <p className="text-sm text-muted-foreground">
                            No workout is scheduled for today.
                        </p>
                    ) : day.type === 'rest' ? (
                        <div className="space-y-2">
                            <Badge variant="secondary">Rest day</Badge>
                            <p className="font-medium">
                                Rest day. Easy walk or stretching, 20 to 30
                                minutes
                            </p>
                        </div>
                    ) : day.exercises.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            No exercises have been added to today's workout.
                        </p>
                    ) : (
                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                            <div className="space-y-2">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h3 className="text-lg font-semibold">
                                        {day.title}
                                    </h3>
                                    {isCompleted && <Badge>Completed</Badge>}
                                </div>
                                {day.focus && (
                                    <p className="text-sm text-muted-foreground">
                                        {day.focus}
                                    </p>
                                )}
                                <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                                    <span>
                                        {day.exercises.length} exercises
                                    </span>
                                    <span aria-hidden="true">·</span>
                                    <span className="inline-flex items-center gap-1">
                                        <Clock3 className="h-4 w-4" />
                                        {day.estimated_minutes} min
                                    </span>
                                </div>
                            </div>
                            {isCompleted ? (
                                <Button
                                    variant="outline"
                                    onClick={() => setSummaryOpen(true)}
                                >
                                    View summary
                                </Button>
                            ) : (
                                <Button onClick={() => setPlayerOpen(true)}>
                                    Start workout
                                </Button>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>
            {day && (
                <>
                    <WorkoutPlayerDialog
                        day={day}
                        open={playerOpen}
                        onOpenChange={setPlayerOpen}
                        onSaved={() => {
                            setPlayerOpen(false);
                            void refresh();
                        }}
                    />
                    <WorkoutSummary
                        day={day}
                        summary={plan?.completed_summaries.find(
                            (item) => item.day_of_week === todayDayOfWeek,
                        )}
                        open={summaryOpen}
                        onOpenChange={setSummaryOpen}
                    />
                </>
            )}
        </>
    );
}
