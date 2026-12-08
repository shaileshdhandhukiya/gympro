import WeeklyWorkoutPlanCard from '@/components/member/weekly-workout-plan-card';
import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';

interface Props {
    today: string;
}

export default function WorkoutPlan({ today }: Props) {
    return (
        <AppLayout>
            <Head title="Workout Plan" />
            <main className="container mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
                <header className="space-y-1">
                    <h1 className="text-2xl font-bold sm:text-3xl">
                        Workout Plan
                    </h1>
                    <p className="text-muted-foreground">
                        Your assigned weekly workout plan
                    </p>
                </header>
                <WeeklyWorkoutPlanCard today={today} />
            </main>
        </AppLayout>
    );
}
