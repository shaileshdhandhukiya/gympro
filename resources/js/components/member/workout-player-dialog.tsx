import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { MemberWorkoutDay } from '@/types';
import { router } from '@inertiajs/react';
import { Check, Minus, Plus } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';

interface Props {
    day: MemberWorkoutDay;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSaved: () => void;
}

interface CompletedSet {
    plan_exercise_id: number;
    set_number: number;
    reps: number;
    weight_kg: number;
}

function firstTargetRep(target: string): number {
    return Number(target.match(/\d+/)?.[0] ?? 10);
}

function ProgressRing({
    value,
    max,
    label,
}: {
    value: number;
    max: number;
    label: string;
}) {
    const circumference = 2 * Math.PI * 30;
    const progress = max > 0 ? Math.min(value / max, 1) : 0;

    return (
        <div
            role="progressbar"
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={max}
            aria-valuenow={value}
            className="relative flex h-24 w-24 items-center justify-center"
        >
            <svg viewBox="0 0 72 72" className="-rotate-90">
                <circle
                    cx="36"
                    cy="36"
                    r="30"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="5"
                    className="text-muted"
                />
                <circle
                    cx="36"
                    cy="36"
                    r="30"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference * (1 - progress)}
                    className="text-primary motion-reduce:transition-none"
                />
            </svg>
            <span className="absolute text-lg font-semibold" aria-hidden="true">
                {label}
            </span>
        </div>
    );
}

export default function WorkoutPlayerDialog({
    day,
    open,
    onOpenChange,
    onSaved,
}: Props) {
    const [activeExerciseIndex, setActiveExerciseIndex] = useState(0);
    const [completedSets, setCompletedSets] = useState<CompletedSet[]>([]);
    const [weight, setWeight] = useState(0);
    const [reps, setReps] = useState(10);
    const [restUntil, setRestUntil] = useState<number | null>(null);
    const [restDuration, setRestDuration] = useState(0);
    const [secondsLeft, setSecondsLeft] = useState(0);
    const [finished, setFinished] = useState(false);
    const [saving, setSaving] = useState(false);
    const startTime = useRef(Date.now());
    const saved = useRef(false);

    const totalSets = useMemo(
        () =>
            day.exercises.reduce((total, exercise) => total + exercise.sets, 0),
        [day.exercises],
    );
    const activeExercise = day.exercises[activeExerciseIndex];
    const activeDone = activeExercise
        ? completedSets.filter(
              (item) => item.plan_exercise_id === activeExercise.id,
          ).length
        : 0;
    const currentSetNumber = activeDone + 1;
    const activeExerciseDone = activeExercise
        ? activeDone >= activeExercise.sets
        : true;

    useEffect(() => {
        if (!open) return;
        const exercise = day.exercises[0];
        setActiveExerciseIndex(0);
        setCompletedSets([]);
        setWeight(Number(exercise?.weight_kg ?? 0));
        setReps(exercise ? firstTargetRep(exercise.reps) : 10);
        setRestUntil(null);
        setRestDuration(0);
        setSecondsLeft(0);
        setFinished(false);
        setSaving(false);
        startTime.current = Date.now();
        saved.current = false;
    }, [day.id, open, day.exercises]);

    useEffect(() => {
        if (!open || restUntil === null) return;

        const updateCountdown = () => {
            const remaining = Math.max(
                0,
                Math.ceil((restUntil - Date.now()) / 1000),
            );
            setSecondsLeft(remaining);
            if (remaining === 0) {
                setRestUntil(null);
                if ('vibrate' in navigator) navigator.vibrate?.(150);
            }
        };

        updateCountdown();
        const timer = window.setInterval(updateCountdown, 250);
        return () => window.clearInterval(timer);
    }, [open, restUntil]);

    useEffect(() => {
        if (!open || saved.current) return;
        const removeBeforeNavigation = router.on('before', (event) => {
            if (
                !window.confirm(
                    'Leave this workout? Your progress will be lost.',
                )
            ) {
                event.preventDefault();
            }
        });
        const warnBeforeUnload = (event: BeforeUnloadEvent) => {
            event.preventDefault();
            event.returnValue = '';
        };
        window.addEventListener('beforeunload', warnBeforeUnload);
        return () => {
            removeBeforeNavigation();
            window.removeEventListener('beforeunload', warnBeforeUnload);
        };
    }, [open]);

    const requestClose = (nextOpen: boolean) => {
        if (
            !nextOpen &&
            open &&
            !saved.current &&
            !window.confirm('Leave this workout? Your progress will be lost.')
        ) {
            return;
        }
        onOpenChange(nextOpen);
    };

    const startRest = (seconds: number) => {
        if (seconds <= 0) return;
        setRestDuration(seconds);
        setSecondsLeft(seconds);
        setRestUntil(Date.now() + seconds * 1000);
    };

    const completeSet = () => {
        if (!activeExercise || activeExerciseDone || restUntil !== null) return;
        const completed: CompletedSet = {
            plan_exercise_id: activeExercise.id,
            set_number: currentSetNumber,
            reps,
            weight_kg: Number(weight.toFixed(2)),
        };
        const nextSets = [...completedSets, completed];
        setCompletedSets(nextSets);

        if (nextSets.length >= totalSets) {
            setFinished(true);
            return;
        }

        const thisExerciseDone = nextSets.filter(
            (item) => item.plan_exercise_id === activeExercise.id,
        ).length;
        if (thisExerciseDone < activeExercise.sets) {
            startRest(activeExercise.rest_sec);
            return;
        }

        const nextIndex = day.exercises.findIndex(
            (exercise, index) =>
                index > activeExerciseIndex &&
                nextSets.filter((item) => item.plan_exercise_id === exercise.id)
                    .length < exercise.sets,
        );
        const firstIncomplete =
            nextIndex >= 0
                ? nextIndex
                : day.exercises.findIndex(
                      (exercise) =>
                          nextSets.filter(
                              (item) => item.plan_exercise_id === exercise.id,
                          ).length < exercise.sets,
                  );
        if (firstIncomplete >= 0) {
            setActiveExerciseIndex(firstIncomplete);
            const exercise = day.exercises[firstIncomplete];
            setWeight(Number(exercise.weight_kg));
            setReps(firstTargetRep(exercise.reps));
            startRest(activeExercise.rest_sec);
        }
    };

    const saveWorkout = async () => {
        const csrfToken = document.querySelector<HTMLMetaElement>(
            'meta[name="csrf-token"]',
        )?.content;
        if (!csrfToken) {
            toast.error(
                'Unable to save: security token is missing. Refresh the page and try again.',
            );
            return;
        }

        setSaving(true);
        try {
            const response = await fetch('/member/workout-logs', {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                },
                body: JSON.stringify({
                    workout_plan_day_id: day.id,
                    duration_seconds: Math.max(
                        0,
                        Math.floor((Date.now() - startTime.current) / 1000),
                    ),
                    sets: completedSets,
                }),
            });
            const data = await response.json();
            if (!response.ok) {
                const firstValidationError = Object.values(
                    data.errors ?? {},
                ).flat()[0];
                throw new Error(
                    firstValidationError ??
                        data.message ??
                        'Unable to save your workout. Please retry.',
                );
            }

            saved.current = true;
            toast.success('Workout saved');
            onSaved();
        } catch (caught) {
            toast.error(
                caught instanceof Error
                    ? caught.message
                    : 'Unable to save your workout. Please retry.',
            );
        } finally {
            setSaving(false);
        }
    };

    const totalVolume = completedSets.reduce(
        (sum, item) => sum + item.weight_kg * item.reps,
        0,
    );
    const durationSeconds = Math.max(
        0,
        Math.floor((Date.now() - startTime.current) / 1000),
    );

    return (
        <Dialog open={open} onOpenChange={requestClose}>
            <DialogContent className="h-[100dvh] max-h-[100dvh] w-full max-w-full gap-0 overflow-y-auto rounded-none p-0 sm:h-[90dvh] sm:max-w-3xl sm:rounded-lg">
                <div className="space-y-5 p-4 pb-8 sm:p-6">
                    <DialogHeader className="pr-8">
                        <DialogTitle>
                            {finished ? 'Workout complete' : day.title}
                        </DialogTitle>
                        <DialogDescription>
                            {finished
                                ? `${completedSets.length} of ${totalSets} sets done`
                                : `${completedSets.length} of ${totalSets} sets done`}
                        </DialogDescription>
                    </DialogHeader>

                    <div
                        role="progressbar"
                        aria-label="Workout progress"
                        aria-valuemin={0}
                        aria-valuemax={totalSets}
                        aria-valuenow={completedSets.length}
                        className="h-2 overflow-hidden rounded-full bg-muted"
                    >
                        <div
                            className="h-full bg-primary motion-reduce:transition-none"
                            style={{
                                width: `${totalSets ? (completedSets.length / totalSets) * 100 : 0}%`,
                            }}
                        />
                    </div>

                    {finished ? (
                        <Card>
                            <CardContent className="space-y-5 p-6">
                                <div className="grid grid-cols-3 gap-3 text-center">
                                    <div>
                                        <p className="text-2xl font-bold">
                                            {completedSets.length}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Sets
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-2xl font-bold">
                                            {Math.round(totalVolume)} kg
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Volume
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-2xl font-bold">
                                            {Math.max(
                                                1,
                                                Math.floor(
                                                    durationSeconds / 60,
                                                ),
                                            )}{' '}
                                            min
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            Time
                                        </p>
                                    </div>
                                </div>
                                <Button
                                    className="min-h-12 w-full"
                                    onClick={() => void saveWorkout()}
                                    disabled={saving}
                                >
                                    {saving ? 'Saving…' : 'Save and finish'}
                                </Button>
                            </CardContent>
                        </Card>
                    ) : activeExercise ? (
                        <>
                            <Card>
                                <CardContent className="flex flex-col items-center gap-4 p-5 text-center">
                                    <ProgressRing
                                        value={
                                            restUntil !== null
                                                ? restDuration - secondsLeft
                                                : Math.min(
                                                      currentSetNumber,
                                                      activeExercise.sets,
                                                  )
                                        }
                                        max={
                                            restUntil !== null
                                                ? restDuration
                                                : activeExercise.sets
                                        }
                                        label={
                                            restUntil !== null
                                                ? `${secondsLeft}s`
                                                : activeExerciseDone
                                                  ? 'Done'
                                                  : `${currentSetNumber}/${activeExercise.sets}`
                                        }
                                    />
                                    <div>
                                        <h2 className="text-xl font-bold">
                                            {activeExercise.name}
                                        </h2>
                                        <p className="text-sm text-muted-foreground">
                                            {activeExercise.muscle_group}
                                        </p>
                                        <p className="mt-1 text-sm">
                                            {activeExercise.sets} sets of{' '}
                                            {activeExercise.reps} reps
                                        </p>
                                    </div>
                                    {restUntil !== null ? (
                                        <div
                                            className="space-y-3"
                                            role="status"
                                            aria-live="polite"
                                        >
                                            <p className="text-lg font-semibold">
                                                Rest {secondsLeft}s
                                            </p>
                                            <div className="flex gap-2">
                                                <Button
                                                    variant="outline"
                                                    onClick={() => {
                                                        setRestDuration(
                                                            (value) =>
                                                                value + 15,
                                                        );
                                                        setRestUntil(
                                                            (value) =>
                                                                Math.max(
                                                                    value ??
                                                                        Date.now(),
                                                                    Date.now(),
                                                                ) + 15_000,
                                                        );
                                                    }}
                                                >
                                                    Add 15 sec
                                                </Button>
                                                <Button
                                                    onClick={() =>
                                                        setRestUntil(null)
                                                    }
                                                >
                                                    Skip rest
                                                </Button>
                                            </div>
                                        </div>
                                    ) : (
                                        <>
                                            <p
                                                className="sr-only"
                                                aria-live="polite"
                                            >
                                                Set {currentSetNumber} of{' '}
                                                {activeExercise.sets}
                                            </p>
                                            {activeExerciseDone ? (
                                                <p className="text-sm text-muted-foreground">
                                                    All sets for this exercise
                                                    are complete.
                                                </p>
                                            ) : (
                                                <div className="grid w-full max-w-sm grid-cols-2 gap-4">
                                                    <div className="space-y-2">
                                                        <p className="text-sm font-medium">
                                                            Weight (kg)
                                                        </p>
                                                        <div className="flex items-center justify-center gap-2">
                                                            <Button
                                                                variant="outline"
                                                                size="icon"
                                                                aria-label="Decrease weight by 2.5 kilograms"
                                                                onClick={() =>
                                                                    setWeight(
                                                                        (
                                                                            value,
                                                                        ) =>
                                                                            Math.max(
                                                                                0,
                                                                                Number(
                                                                                    (
                                                                                        value -
                                                                                        2.5
                                                                                    ).toFixed(
                                                                                        2,
                                                                                    ),
                                                                                ),
                                                                            ),
                                                                    )
                                                                }
                                                            >
                                                                <Minus />
                                                            </Button>
                                                            <span className="min-w-16 text-center text-lg font-semibold">
                                                                {weight}
                                                            </span>
                                                            <Button
                                                                variant="outline"
                                                                size="icon"
                                                                aria-label="Increase weight by 2.5 kilograms"
                                                                onClick={() =>
                                                                    setWeight(
                                                                        (
                                                                            value,
                                                                        ) =>
                                                                            Number(
                                                                                (
                                                                                    value +
                                                                                    2.5
                                                                                ).toFixed(
                                                                                    2,
                                                                                ),
                                                                            ),
                                                                    )
                                                                }
                                                            >
                                                                <Plus />
                                                            </Button>
                                                        </div>
                                                    </div>
                                                    <div className="space-y-2">
                                                        <p className="text-sm font-medium">
                                                            Reps
                                                        </p>
                                                        <div className="flex items-center justify-center gap-2">
                                                            <Button
                                                                variant="outline"
                                                                size="icon"
                                                                aria-label="Decrease reps by 1"
                                                                onClick={() =>
                                                                    setReps(
                                                                        (
                                                                            value,
                                                                        ) =>
                                                                            Math.max(
                                                                                1,
                                                                                value -
                                                                                    1,
                                                                            ),
                                                                    )
                                                                }
                                                            >
                                                                <Minus />
                                                            </Button>
                                                            <span className="min-w-10 text-center text-lg font-semibold">
                                                                {reps}
                                                            </span>
                                                            <Button
                                                                variant="outline"
                                                                size="icon"
                                                                aria-label="Increase reps by 1"
                                                                onClick={() =>
                                                                    setReps(
                                                                        (
                                                                            value,
                                                                        ) =>
                                                                            value +
                                                                            1,
                                                                    )
                                                                }
                                                            >
                                                                <Plus />
                                                            </Button>
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                            <Button
                                                className="min-h-12 w-full max-w-sm"
                                                onClick={completeSet}
                                                disabled={activeExerciseDone}
                                            >
                                                <Check className="h-5 w-5" />{' '}
                                                Complete set {currentSetNumber}
                                            </Button>
                                        </>
                                    )}
                                </CardContent>
                            </Card>
                            <section
                                aria-label="Workout exercises"
                                className="space-y-2"
                            >
                                <h3 className="font-semibold">Exercises</h3>
                                <div className="space-y-2">
                                    {day.exercises.map((exercise, index) => {
                                        const count = completedSets.filter(
                                            (item) =>
                                                item.plan_exercise_id ===
                                                exercise.id,
                                        ).length;
                                        return (
                                            <button
                                                key={exercise.id}
                                                type="button"
                                                onClick={() => {
                                                    setActiveExerciseIndex(
                                                        index,
                                                    );
                                                    setWeight(
                                                        Number(
                                                            exercise.weight_kg,
                                                        ),
                                                    );
                                                    setReps(
                                                        firstTargetRep(
                                                            exercise.reps,
                                                        ),
                                                    );
                                                }}
                                                className={`flex min-h-12 w-full items-center justify-between rounded-lg border p-3 text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${index === activeExerciseIndex ? 'border-primary bg-primary/5' : 'bg-card'}`}
                                            >
                                                <span className="min-w-0">
                                                    <span className="block truncate font-medium">
                                                        {exercise.name}
                                                    </span>
                                                    <span className="text-xs text-muted-foreground">
                                                        {count}/{exercise.sets}{' '}
                                                        sets
                                                    </span>
                                                </span>
                                                <span
                                                    className="flex gap-1"
                                                    aria-hidden="true"
                                                >
                                                    {Array.from(
                                                        {
                                                            length: exercise.sets,
                                                        },
                                                        (_, setIndex) => (
                                                            <span
                                                                key={setIndex}
                                                                className={`h-3 w-3 rounded-full border ${setIndex < count ? 'border-primary bg-primary' : 'border-muted-foreground'}`}
                                                            />
                                                        ),
                                                    )}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </section>
                        </>
                    ) : (
                        <p className="text-sm text-muted-foreground">
                            No exercises are available for this workout.
                        </p>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
