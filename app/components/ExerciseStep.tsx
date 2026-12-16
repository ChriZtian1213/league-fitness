import { useState } from "react";
import type { Category, Muscle} from "../types/workout.ts";
import type { Exercise, LoggingType } from "../types/exercise.ts";
import {Button} from "~/components/Button";

const MAX_VISIBLE_EXERCISES = 6;

type Props = {
    category: Category;
    muscle: Muscle | null
    exercises: Exercise[]
    existingExerciseNames: string[]
    onSelectExercise: (exercise: Exercise) => void
    onCreateExercise: (name: string, loggingTypes: LoggingType[]) => void
    onBack: () => void
    onHome?: ()=> void
}

const muscleLabels: Record<Muscle, string> = {
    chest: "Chest", back: "Back", triceps: "Triceps", shoulders: "Shoulders", biceps: "Biceps",
    glutes: "Glutes", hips: "Hips", hamstrings: "Hamstrings", quads: "Quads", calves: "Calves",
    abs: "Abs",
};

const categoryLabels: Record<Category, string> = {
    upper: "Upper Body", lower: "Lower Body", cardio: "Cardio",
};

const loggingTypeLabels: Partial<Record<LoggingType, string>> = {
    standard: "Standard",
    dumbbell: "Dumbbell",
    bodyweight: "Bodyweight",
    "starting-weight": "Plate Calculator",
};

export function ExerciseStep({ category, muscle, exercises, onSelectExercise, existingExerciseNames, onCreateExercise, onBack, onHome}: Props) {
    const [query, setQuery] = useState("");
    const [selectedLoggingTypes, setSelectedLoggingTypes] = useState<Set<LoggingType>>(new Set(["standard"]));

    function toggleLoggingType(type: LoggingType) {
        setSelectedLoggingTypes((prev) => {
            const next = new Set(prev);
            if (next.has(type)) {
                if (next.size > 1) next.delete(type); // always keep at least one selected
            } else {
                next.add(type);
            }
            return next;
        });
    }

    const filteredExercises = exercises.filter((exercise) => {
        const matchesQuery = exercise.name.toLowerCase().includes(query.toLowerCase());
        const matchesCategory = exercise.category === category;
        const matchesMuscle = muscle === null || exercise.muscle === muscle;
        return matchesQuery && matchesCategory && matchesMuscle;
    });

    const visibleExercises = filteredExercises.slice(0, MAX_VISIBLE_EXERCISES);
    const noResults = query.length > 0 && filteredExercises.length === 0;

    const exactExistingMatch = existingExerciseNames.find(
        (name) => name.toLowerCase() === query.toLowerCase()
    );


    return (
        <div className="flex flex-col items-center gap-3 w-full max-w-sm px-4">
            <input
                type="text"
                placeholder="Search exercise..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                list="existing-exercise-names"
                autoComplete="off"
                className="border border-neutral-600 rounded-xl px-3 py-2 bg-transparent text-neutral-200 w-full"
            />
            <datalist id="existing-exercise-names">
                {existingExerciseNames.map((name) => (
                    <option key={name} value={name} />
                ))}
            </datalist>

            <div className="flex flex-col gap-2 w-full">
                {visibleExercises.map((exercise) => (
                    <Button
                        key={exercise.id}
                        variant="card"
                        className="text-left"
                        onClick={() => onSelectExercise(exercise)}
                    >
                        {exercise.name}
                    </Button>
                ))}
            </div>

            {filteredExercises.length > MAX_VISIBLE_EXERCISES && (
                <p className="text-xs text-neutral-400">
                    Showing {MAX_VISIBLE_EXERCISES} of {filteredExercises.length} — keep typing to narrow down
                </p>
            )}

            {noResults && (
                <div className="flex flex-col items-center gap-3 w-full">
                    <p className="text-xs text-neutral-500 text-center max-w-xs break-words">
                        Tip: name exercises "[Equipment] [Movement]" — e.g. "Dumbbell Incline Press."
                        Use "Triceps" not "Tricep" for two-arm exercises — for single-arm work, say so (e.g. "Single-Arm Dumbbell Row").
                    </p>

                    {category !== "cardio" && (
                        <div className="flex flex-col items-center gap-1">
                            <p className="text-xs text-neutral-400">How is this logged? (tap to select, multiple allowed)</p>
                            <div className="flex flex-wrap justify-center gap-1">
                                {(Object.keys(loggingTypeLabels) as LoggingType[]).map((type) => (
                                    <button
                                        key={type}
                                        type="button"
                                        onClick={() => toggleLoggingType(type)}
                                        className={`px-3 py-1.5 border rounded-lg text-xs transition ${
                                            selectedLoggingTypes.has(type)
                                                ? "bg-neutral-500 border-neutral-400"
                                                : "border-neutral-600 text-neutral-400"
                                        }`}
                                    >
                                        {loggingTypeLabels[type]}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    <Button
                        variant="primary"
                        className="w-full"
                        onClick={() =>
                            onCreateExercise(exactExistingMatch ?? query, [...selectedLoggingTypes])
                        }
                    >
                        ➕ Create "{exactExistingMatch ?? query}"
                    </Button>
                </div>
            )}

            <div className="flex gap-2 mt-2">
                <Button variant="secondary" onClick={onBack}>← Return</Button>
                {onHome && <Button variant="secondary" onClick={onHome}>Home</Button>}
            </div>
        </div>
    )
}