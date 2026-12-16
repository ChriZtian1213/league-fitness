import { useState, useRef } from "react"
import type {Exercise, LoggingType} from "../types/exercise.ts";
import type {WorkoutEntry} from "../types/workoutEntry.ts";
import { formatLine, type LastSessionRange } from "~/utils/formatWorkout";
import { formatTimeInput } from "~/utils/formatTimeInput";
import { Button } from "~/components/Button";
import { Field } from "~/components/Field";
import { SegmentedControl } from "~/components/SegmentedControl";
import { PlatePicker } from "~/components/PlatePicker";

type Props = {
    exercise: Exercise
    personalBest: WorkoutEntry | null
    lastSession?: LastSessionRange | null
    onSubmit: (workout: WorkoutEntry) => void
    onBack: () => void
    onHome: () => void
}

const STEPS_PER_FLOOR = 16;

const LOGGING_TYPE_ORDER: LoggingType[] = ["dumbbell", "standard", "starting-weight", "bodyweight"];

const LOGGING_TYPE_LABELS: Record<LoggingType, string> = {
    standard: "Standard",
    dumbbell: "Dumbbell",
    "starting-weight": "Plate Calculator",
    bodyweight: "Bodyweight",
    timed: "Timed",
};

function sortLoggingTypes(types: LoggingType[]): LoggingType[] {
    return [...types].sort(
        (a, b) => LOGGING_TYPE_ORDER.indexOf(a) - LOGGING_TYPE_ORDER.indexOf(b)
    );
}

function formatBest(best: WorkoutEntry): string {
    if (best.loggingType === "timed") {
        return `${best.time}`;
    }
    if (best.exercise === "Stair Master" && best.steps != null) {
        return `${best.steps} steps in ${best.time}`;
    }
    if (best.loggingType === "bodyweight") {
        return best.weight ? `${best.weight} lbs × ${best.reps} reps` : `${best.reps} reps`;
    }
    if (best.weight != null && best.reps != null) {
        return `${best.weight} lbs × ${best.reps}`;
    }
    if (best.steps != null) {
        return `${best.steps} steps`;
    }
    return `${best.distance} mi in ${best.time}`;
}

function normalizeTime(input: string) {
    const trimmed = input.trim();
    if (/^\d+$/.test(trimmed)) return `${trimmed}:00`;
    if (/^\d+:\d{2}$/.test(trimmed)) return trimmed;
    if (/^\d+:\d{2}:\d{2}$/.test(trimmed)) return trimmed;
    return null;
}

function InfoRow({label, value, accent}: {label: string; value: string; accent?: boolean}) {
    return (
        <div className="flex items-center justify-between gap-3 px-3 py-2">
            <span className={`text-xs ${accent ? "text-yellow-400" : "text-neutral-400"}`}>{label}</span>
            <span className="text-sm font-semibold text-neutral-100">{value}</span>
        </div>
    );
}

export function LogStep({exercise, onSubmit, onBack, onHome, personalBest, lastSession}: Props) {
    const isStairMaster = exercise.name === "Stair Master";
    const isTimed = exercise.loggingType === "timed";

    const [selectedLoggingType, setSelectedLoggingType] =
        useState<LoggingType>(exercise.loggingType ?? "standard");

    const isBodyweight = selectedLoggingType === "bodyweight";
    const isDumbbell = selectedLoggingType === "dumbbell";
    const isStartingWeight = selectedLoggingType === "starting-weight";

    const [weight, setWeight] = useState("");
    const [reps, setReps] = useState("");
    const [distance, setDistance] = useState("");
    const [time, setTime] = useState("");
    const [steps, setSteps] = useState("");
    const [floors, setFloors] = useState("");
    const [stairTime, setStairTime] = useState("");
    const [duration, setDuration] = useState("");
    const [barWeight, setBarWeight] = useState("45");
    const [perHandWeight, setPerHandWeight] = useState("");
    const [plateCounts, setPlateCounts] = useState<Record<number, number>>({});

    const weightInputRef = useRef<HTMLInputElement>(null);
    const repsInputRef = useRef<HTMLInputElement>(null);
    const distanceInputRef = useRef<HTMLInputElement>(null);
    const timeInputRef = useRef<HTMLInputElement>(null);

    const perSideFromPlates = Object.entries(plateCounts).reduce(
        (sum, [size, count]) => sum + Number(size) * count,
        0
    );
    const plateTotal = (Number(barWeight) || 0) + perSideFromPlates * 2;

    function addPlate(size: number) {
        setPlateCounts((prev) => ({ ...prev, [size]: (prev[size] ?? 0) + 1 }));
    }

    function removePlate(size: number) {
        setPlateCounts((prev) => {
            const current = prev[size] ?? 0;
            if (current <= 0) return prev;
            return { ...prev, [size]: current - 1 };
        });
    }

    function handleFloorsChange(value: string) {
        setFloors(value);
        const n = Number(value);
        setSteps(value && !isNaN(n) ? String(Math.round(n * STEPS_PER_FLOOR)) : "");
    }

    function handleStepsChange(value: string) {
        setSteps(value);
        const n = Number(value);
        setFloors(value && !isNaN(n) ? String(Math.round(n / STEPS_PER_FLOOR)) : "");
    }

    function handleSubmit(): boolean {
        if (isStairMaster) {
            const stepsNumber = Number(steps);
            const normalizedTime = normalizeTime(stairTime);
            if (!steps || !stairTime) {
                alert("Please fill in floors/steps and time");
                return false;
            }
            if (stepsNumber <= 0) {
                alert("Steps must be greater than 0");
                return false;
            }
            if (!normalizedTime) {
                alert("Time must be mm:ss or h:mm:ss");
                return false;
            }

            onSubmit({
                id: crypto.randomUUID(),
                exercise: exercise.name,
                category: exercise.category,
                muscle: exercise.muscle,
                steps: stepsNumber,
                floors: Number(floors) || undefined,
                time: normalizedTime,
                createdAt: new Date(),
            });
            setSteps("");
            setFloors("");
            setStairTime("");
            return true;
        }

        if (isTimed) {
            const normalizedDuration = normalizeTime(duration);
            if (!duration) {
                alert("Please enter a duration");
                return false;
            }
            if (!normalizedDuration) {
                alert("Time must be mm:ss or h:mm:ss");
                return false;
            }

            onSubmit({
                id: crypto.randomUUID(),
                exercise: exercise.name,
                category: exercise.category,
                muscle: exercise.muscle,
                time: normalizedDuration,
                loggingType: "timed",
                createdAt: new Date(),
            });
            setDuration("");
            return true;
        }

        if (exercise.category === "cardio") {
            const normalizedTime = normalizeTime(time);
            const distanceNumber = Number(distance);
            if (!distance || !time) {
                alert("Please fill in all fields");
                return false;
            }
            if (distanceNumber <= 0) {
                alert("Distance must be greater than 0");
                return false;
            }
            if (!normalizedTime) {
                alert("Time must be mm or mm:ss");
                return false;
            }

            onSubmit({
                id: crypto.randomUUID(),
                exercise: exercise.name,
                category: exercise.category,
                muscle: exercise.muscle,
                distance: distanceNumber,
                time: normalizedTime,
                createdAt: new Date(),
            });
            setDistance("");
            setTime("");
            return true;
        }

        // Strength exercises
        const effectiveWeight = isStartingWeight
            ? plateTotal
            : isDumbbell
                ? (Number(perHandWeight) || 0) * 2
                : (weight ? Number(weight) : 0);

        if (!isBodyweight && !isDumbbell && !isStartingWeight && !weight) {
            alert("Please fill in all fields");
            return false;
        }
        if (isStartingWeight && !barWeight) {
            alert("Please enter the starting weight");
            return false;
        }
        if (isDumbbell && !perHandWeight) {
            alert("Please fill in all fields");
            return false;
        }
        if (!reps) {
            alert("Please fill in all fields");
            return false;
        }
        if (!isBodyweight && effectiveWeight <= 0) {
            alert("Weight must be greater than 0");
            return false;
        }
        if (Number(reps) <= 0) {
            alert("Reps must be greater than 0");
            return false;
        }

        onSubmit({
            id: crypto.randomUUID(),
            exercise: exercise.name,
            category: exercise.category,
            muscle: exercise.muscle,
            weight: effectiveWeight,
            reps: Number(reps),
            loggingType: selectedLoggingType,
            createdAt: new Date(),
        });

        setWeight("");
        setReps("");
        setPerHandWeight("");
        setPlateCounts({});
        return true;
    }

    // Enter key helpers
    function onEnter(action: () => void) {
        return (e: React.KeyboardEvent<HTMLInputElement>) => {
            if (e.key === "Enter") {
                e.preventDefault();
                action();
            }
        };
    }
    const focusReps = onEnter(() => repsInputRef.current?.focus());
    const submitThenFocusWeight = onEnter(() => {
        if (handleSubmit()) weightInputRef.current?.focus();
    });
    const focusTime = onEnter(() => timeInputRef.current?.focus());
    const submitThenFocusDistance = onEnter(() => {
        if (handleSubmit()) distanceInputRef.current?.focus();
    });

    const repsField = (
        <Field
            ref={repsInputRef}
            label="Reps"
            type="number"
            inputMode="numeric"
            value={reps}
            onChange={(e) => setReps(e.target.value)}
            onKeyDown={submitThenFocusWeight}
        />
    );

    const lastDate = lastSession?.date.toLocaleDateString(undefined, {month: "short", day: "numeric"});

    return (
        <div className="flex flex-col items-center gap-4 w-full max-w-sm px-4">
            <h2 className="text-2xl font-bold text-center">{exercise.name}</h2>

            {(personalBest || lastSession) && (
                <div className="flex flex-col items-center gap-0.5 text-center">
                    {personalBest && (
                        <p className="text-sm text-yellow-400">
                            🏆 {formatBest(personalBest)}
                        </p>
                    )}
                    {lastSession && (
                        <p className="text-xs text-neutral-400">
                            {lastDate}:{" "}
                            {lastSession.setCount > 1
                                ? <>{formatLine(lastSession.first)} → {formatLine(lastSession.heaviest)}</>
                                : formatLine(lastSession.first)}
                        </p>
                    )}
                </div>
            )}

            {exercise.allowedLoggingTypes && exercise.allowedLoggingTypes.length > 1 && (
                <SegmentedControl
                    value={selectedLoggingType}
                    onChange={setSelectedLoggingType}
                    options={sortLoggingTypes(exercise.allowedLoggingTypes).map((t) => ({
                        value: t,
                        label: LOGGING_TYPE_LABELS[t],
                    }))}
                />
            )}

            {isStairMaster ? (
                <div className="flex flex-col items-center gap-3 w-full">
                    <div className="grid grid-cols-2 gap-3 w-full">
                        <Field
                            label="Floors"
                            type="number"
                            inputMode="numeric"
                            value={floors}
                            onChange={(e) => handleFloorsChange(e.target.value)}
                        />
                        <Field
                            label="Steps"
                            type="number"
                            inputMode="numeric"
                            value={steps}
                            onChange={(e) => handleStepsChange(e.target.value)}
                        />
                    </div>
                    <p className="text-xs text-neutral-500">{STEPS_PER_FLOOR} steps per floor</p>
                    <Field
                        label="Time"
                        type="text"
                        inputMode="numeric"
                        placeholder="h:mm:ss"
                        value={stairTime}
                        onChange={(e) => setStairTime(formatTimeInput(e.target.value))}
                    />
                </div>
            ) : isTimed ? (
                <Field
                    label="Duration"
                    type="text"
                    inputMode="numeric"
                    placeholder="h:mm:ss"
                    value={duration}
                    onChange={(e) => setDuration(formatTimeInput(e.target.value))}
                />
            ) : exercise.category === "cardio" ? (
                <div className="grid grid-cols-2 gap-3 w-full">
                    <Field
                        ref={distanceInputRef}
                        label="Distance (mi)"
                        type="number"
                        inputMode="decimal"
                        value={distance}
                        onChange={(e) => setDistance(e.target.value)}
                        onKeyDown={focusTime}
                    />
                    <Field
                        ref={timeInputRef}
                        label="Time"
                        type="text"
                        inputMode="numeric"
                        placeholder="mm:ss"
                        value={time}
                        onChange={(e) => setTime(formatTimeInput(e.target.value))}
                        onKeyDown={submitThenFocusDistance}
                    />
                </div>
            ) : isDumbbell ? (
                <div className="grid grid-cols-2 gap-3 w-full items-start">
                    <Field
                        ref={weightInputRef}
                        label="Per hand (lbs)"
                        type="number"
                        inputMode="decimal"
                        value={perHandWeight}
                        onChange={(e) => setPerHandWeight(e.target.value)}
                        onKeyDown={focusReps}
                        hint={`Total: ${(Number(perHandWeight) || 0) * 2} lbs`}
                    />
                    {repsField}
                </div>
            ) : isStartingWeight ? (
                <div className="flex flex-col items-center gap-3 w-full">
                    <div className="grid grid-cols-2 gap-3 w-full">
                        <Field
                            label="Bar / base (lbs)"
                            type="number"
                            inputMode="decimal"
                            value={barWeight}
                            onChange={(e) => setBarWeight(e.target.value)}
                            onKeyDown={focusReps}
                            onFocus={(e) => e.target.select()}
                        />
                        {repsField}
                    </div>

                    <div className="flex w-full items-center justify-between rounded-xl border border-neutral-700 px-4 py-3">
                        <span className="text-sm text-neutral-400">
                            {perSideFromPlates} per side × 2 + bar
                        </span>
                        <span className="text-2xl font-bold text-yellow-400">{plateTotal} lbs</span>
                    </div>

                    <PlatePicker
                        counts={plateCounts}
                        onAdd={addPlate}
                        onRemove={removePlate}
                        onReset={() => setPlateCounts({})}
                    />
                </div>
            ) : (
                <div className="grid grid-cols-2 gap-3 w-full">
                    <Field
                        ref={weightInputRef}
                        label={isBodyweight ? "Added weight (optional)" : "Weight (lbs)"}
                        type="number"
                        inputMode="decimal"
                        placeholder={isBodyweight ? "0" : ""}
                        value={weight}
                        onChange={(e) => setWeight(e.target.value)}
                        onKeyDown={focusReps}
                    />
                    {repsField}
                </div>
            )}

            <Button variant="primary" className="w-full py-3 text-lg" onClick={() => handleSubmit()}>
                Save Workout
            </Button>

            <div className="flex gap-2">
                <Button variant="secondary" onClick={onBack}>← Return</Button>
                <Button variant="secondary" onClick={onHome}>Home</Button>
            </div>
        </div>
    )
}