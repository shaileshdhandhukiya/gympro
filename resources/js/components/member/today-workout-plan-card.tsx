import { WorkoutExerciseList } from '@/components/member/weekly-workout-plan-card';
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
import { useMemberWeeklyWorkoutPlan } from '@/hooks/use-member-weekly-workout-plan';
import { MemberWeeklyWorkoutDay } from '@/types';
import { Link } from '@inertiajs/react';

interface Props {
    today: string;
}

function WorkoutDetails({ day }: { day: MemberWeeklyWorkoutDay }) {
    if (day.type === 'rest') {
        return (
            <div className="space-y-3">
                <Badge variant="secondary">Rest day</Badge>
                <p className="text-sm text-muted-foreground">
                    Take time to recover. A gentle walk or stretching can help
                    you stay active.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                    <h3 className="font-semibold">{day.title}</h3>
                    {day.focus && (
                        <p className="text-sm text-muted-foreground">
                            {day.focus}
                        </p>
                    )}
                </div>
                <span className="text-sm text-muted-foreground">
                    {day.estimated_minutes} min
                </span>
            </div>
            {day.exercises.length ? (
                <WorkoutExerciseList day={day} />
            ) : (
                <p className="text-sm text-muted-foreground">
                    No exercises have been added to this workout.
                </p>
            )}
        </div>
    );
}

export default function TodayWorkoutPlanCard({ today }: Props) {
    const { plan, loading, error, refresh } = useMemberWeeklyWorkoutPlan();
    const date = new Date(`${today}T00:00:00.000Z`);
    const todayDayOfWeek = ((date.getUTCDay() + 6) % 7) + 1;
    const day = plan?.days.find((item) => item.day_of_week === todayDayOfWeek);

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-xl">Today’s workout</CardTitle>
                <CardDescription>
                    {plan?.name ??
                        date.toLocaleDateString(undefined, {
                            weekday: 'long',
                            month: 'long',
                            day: 'numeric',
                            timeZone: 'UTC',
                        })}
                </CardDescription>
            </CardHeader>
            <CardContent>
                {loading ? (
                    <div
                        className="space-y-3"
                        aria-busy="true"
                        aria-label="Loading today’s workout plan"
                    >
                        <Skeleton className="h-6 w-2/3" />
                        <Skeleton className="h-4 w-1/2" />
                        <Skeleton className="h-10 w-full" />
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
                ) : day ? (
                    <div className="space-y-4">
                        <WorkoutDetails day={day} />
                        <Button variant="outline" asChild>
                            <Link href="/member/workout-plan">
                                View weekly plan
                            </Link>
                        </Button>
                    </div>
                ) : (
                    <p className="text-sm text-muted-foreground">
                        No workout is scheduled for today.
                    </p>
                )}
            </CardContent>
        </Card>
    );
}
