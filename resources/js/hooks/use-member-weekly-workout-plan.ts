import { MemberWeeklyWorkoutPlan } from '@/types';
import { useCallback, useEffect, useState } from 'react';

export function useMemberWeeklyWorkoutPlan() {
    const [plan, setPlan] = useState<MemberWeeklyWorkoutPlan | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const refresh = useCallback(async (signal?: AbortSignal) => {
        setLoading(true);
        setError(null);

        try {
            const response = await fetch('/member/weekly-workout-plan', {
                headers: { Accept: 'application/json' },
                signal,
            });
            if (!response.ok) {
                throw new Error(
                    "Unable to load this week's workout plan. Please try again.",
                );
            }

            const data =
                (await response.json()) as MemberWeeklyWorkoutPlan | null;
            setPlan(data);
        } catch (caught) {
            if (
                caught instanceof DOMException &&
                caught.name === 'AbortError'
            ) {
                return;
            }
            setError(
                caught instanceof Error
                    ? caught.message
                    : "Unable to load this week's workout plan. Please try again.",
            );
        } finally {
            if (!signal?.aborted) {
                setLoading(false);
            }
        }
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        void refresh(controller.signal);
        return () => controller.abort();
    }, [refresh]);

    return { plan, loading, error, refresh };
}
