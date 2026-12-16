import type { Category, Muscle } from "../types/workout.ts"
import {Button} from "~/components/Button";

type Props = {
    category: Category
    onSelect: (muscle: Muscle) => void
    onBack: () => void
}

const categoryLabels: Record<Category, string> = {
    upper: "Upper Body",
    lower: "Lower Body",
    cardio: "Cardio",
};

const musclesByCategory: Record<Exclude<Category, "cardio">, {value: Muscle; label: string}[]> = {
    upper: [
        {value: "shoulders", label: "Shoulders"},
        {value: "chest", label: "Chest"},
        {value: "triceps", label: "Triceps"},
        {value: "back", label: "Back"},
        {value: "biceps", label: "Biceps"},
        {value: "abs", label: "Abs"},
    ],
    lower: [
        {value: "quads", label: "Quads"},
        {value: "hamstrings", label: "Hamstrings"},
        {value: "glutes", label: "Glutes"},
        {value: "hips", label: "Hips"},
        {value: "calves", label: "Calves"},
    ],
};

export function MuscleStep({category, onSelect, onBack}: Props) {
    const muscles = category === "cardio" ? [] : musclesByCategory[category];

    return (
        <div className="flex flex-col items-center gap-3 w-full max-w-sm px-4">
            <div className="grid grid-cols-3 gap-2 w-full">
                {muscles.map((m) => (
                    <Button key={m.value} variant="card" onClick={() => onSelect(m.value)}>
                        {m.label}
                    </Button>
                ))}
            </div>

            <Button variant="secondary" onClick={onBack}>← Return</Button>
        </div>
    )
}