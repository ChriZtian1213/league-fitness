import type {Category} from "../types/workout.ts";
import {Button} from "~/components/Button";

type Props = {
    onSelect: (category: Category) => void
    onSelectRoutines: () => void
}

const categories: {value: Category; label: string; emoji: string}[] = [
    {value: "upper", label: "Upper Body", emoji: "💪"},
    {value: "lower", label: "Lower Body", emoji: "🦵"},
    {value: "cardio", label: "Cardio", emoji: "🏃"},
];

export function CategoryStep({onSelect, onSelectRoutines}: Props) {
    return (
        <div className="flex flex-col items-center gap-3 w-full max-w-xs px-4">
            <p className="text-sm text-neutral-400">Select category worked</p>

            <div className="flex flex-col gap-2 w-full">
                {categories.map((c) => (
                    <Button
                        key={c.value}
                        variant="card"
                        className="flex items-center justify-between"
                        onClick={() => onSelect(c.value)}
                    >
                        <span>{c.label}</span>
                        <span className="text-xl">{c.emoji}</span>
                    </Button>
                ))}
            </div>

            <Button
                variant="primary"
                className="w-full flex items-center justify-center gap-2"
                onClick={onSelectRoutines}
            >
                <span>📋</span>
                <span>Routines</span>
            </Button>
        </div>
    )
}