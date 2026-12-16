import type {WorkoutEntry} from "~/types/workoutEntry";
import {formatLine} from "~/utils/formatWorkout";

type Props = {
    exerciseName: string;
    entries: WorkoutEntry[];
    best: WorkoutEntry;
    isExpanded: boolean;
    onToggle: () => void;
    onDelete: (id: string) => void;
};

export function ExerciseLogCard({exerciseName, entries, best, isExpanded, onToggle, onDelete}: Props) {
    const multiple = entries.length > 1;

    return (
        <div className="rounded-xl border border-neutral-700 bg-neutral-900/40">
            <div className="flex items-center gap-2 px-3 py-2">
                <button
                    type="button"
                    onClick={multiple ? onToggle : undefined}
                    className="flex-1 text-left"
                    aria-expanded={multiple ? isExpanded : undefined}
                >
                    <p className="font-semibold leading-tight">{exerciseName}</p>
                    <p className="text-xs text-neutral-400">{formatLine(best)}</p>
                </button>

                {multiple && (
                    <button
                        type="button"
                        onClick={onToggle}
                        className="flex items-center gap-1 text-xs text-neutral-400"
                    >
                        {entries.length} sets
                        <span className={`transition-transform ${isExpanded ? "rotate-180" : ""}`}>⌄</span>
                    </button>
                )}

                {!multiple && (
                    <button
                        type="button"
                        onClick={() => onDelete(best.id)}
                        aria-label={`Delete ${exerciseName} log`}
                        className="px-2 text-neutral-500 hover:text-red-400"
                    >
                        ✕
                    </button>
                )}
            </div>

            {multiple && isExpanded && (
                <div className="divide-y divide-neutral-800 border-t border-neutral-800 px-3">
                    {entries.map((w) => (
                        <div key={w.id} className="flex items-center justify-between py-2 text-sm">
                            <span className={w.id === best.id ? "text-yellow-400" : "text-neutral-300"}>
                                {w.id === best.id && "⭐ "}
                                {formatLine(w)}
                            </span>
                            <button
                                type="button"
                                onClick={() => onDelete(w.id)}
                                aria-label="Delete this set"
                                className="px-2 text-neutral-500 hover:text-red-400"
                            >
                                ✕
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}