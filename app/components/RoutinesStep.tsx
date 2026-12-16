import { useEffect, useState } from "react";
import {
    DndContext,
    closestCenter,
    PointerSensor,
    TouchSensor,
    useSensor,
    useSensors,
    type DragEndEvent,
} from "@dnd-kit/core";
import {
    SortableContext,
    verticalListSortingStrategy,
    useSortable,
    arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { RoutineEntry } from "~/server/routine.server";
import type {LoggingType} from "~/types/exercise";
import type {Category, Muscle} from "~/types/workout";
import {CreateExerciseForm} from "~/components/CreateExerciseForm";
import {Button} from "~/components/Button";
import {SegmentedControl} from "~/components/SegmentedControl";

type CatalogEntry = {
    exercise: string;
    category: Category | null;
    muscle?: Muscle;
};

type Props = {
    routines: RoutineEntry[];
    exerciseCatalog: CatalogEntry[];
    initialEditingRoutine?: RoutineEntry | null;
    onStartRoutine: (routine: RoutineEntry) => void;
    onStartEditing: (routine: RoutineEntry) => void;
    onCreateRoutine: (name: string, exerciseNames: string[]) => void;
    onUpdateRoutine: (routineId: string, name: string, exerciseNames: string[]) => void;
    onDeleteRoutine: (routineId: string) => void;
    onBack: () => void;
    onReorderRoutines: (orderedRoutineIds: string[]) => void;
    onCreateExercise: (
        name: string,
        category: Category,
        muscle: Muscle | undefined,
        loggingTypes: LoggingType[]
    ) => void;
    onCancelEdit: () => void;
}

const inputClass =
    "w-full rounded-xl border border-neutral-600 bg-transparent px-3 py-2 text-neutral-200 " +
    "placeholder:text-neutral-500 focus:border-green-600 focus:outline-none";

const categoryOptions: {value: "all" | Category; label: string}[] = [
    {value: "all", label: "All"},
    {value: "upper", label: "Upper"},
    {value: "lower", label: "Lower"},
    {value: "cardio", label: "Cardio"},
];

function SortableRoutineRow({
                                routine,
                                onStartRoutine,
                                onStartEditing,
                                onDeleteRoutine,
                            }: {
    routine: RoutineEntry;
    onStartRoutine: (r: RoutineEntry) => void;
    onStartEditing: (r: RoutineEntry) => void;
    onDeleteRoutine: (id: string) => void;
}) {
    const {attributes, listeners, setNodeRef, transform, transition, isDragging} = useSortable({id: routine.id});

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className="flex items-center rounded-xl border border-neutral-600 bg-neutral-700"
        >
            <div
                {...attributes}
                {...listeners}
                className="cursor-grab touch-none py-3 pl-3 pr-1 text-neutral-500 active:cursor-grabbing"
            >
                ⠿
            </div>
            <button
                type="button"
                onClick={() => onStartRoutine(routine)}
                className="flex-1 py-2.5 pl-2 text-left transition hover:bg-neutral-600 rounded-r-none"
            >
                <p className="font-semibold leading-tight">{routine.name}</p>
                <p className="text-xs text-neutral-400">{routine.exerciseNames.length} exercises</p>
            </button>
            <div className="flex items-center gap-1 pr-2">
                <Button variant="link" className="px-2 py-2" onClick={() => onStartEditing(routine)}>
                    Edit
                </Button>
                <button
                    type="button"
                    onClick={() => onDeleteRoutine(routine.id)}
                    className="px-2 py-2 text-xs text-red-400/80 transition hover:text-red-400"
                >
                    Delete
                </button>
            </div>
        </div>
    );
}

export function RoutinesStep({routines, exerciseCatalog, onReorderRoutines,
                                 onStartRoutine, onStartEditing, onCreateExercise, onCreateRoutine,
                                 onUpdateRoutine, onDeleteRoutine, onBack, onCancelEdit, initialEditingRoutine}: Props) {
    const [editingRoutine, setEditingRoutine] = useState<RoutineEntry | null>(initialEditingRoutine ?? null);
    const [isCreating, setIsCreating] = useState(false);
    const [isCreatingExercise, setIsCreatingExercise] = useState(false);
    const [name, setName] = useState(initialEditingRoutine?.name ?? "");
    const [selectedExercises, setSelectedExercises] = useState<string[]>(initialEditingRoutine?.exerciseNames ?? []);
    const [query, setQuery] = useState("");
    const [categoryFilter, setCategoryFilter] = useState<"all" | Category>("all");
    const [localRoutines, setLocalRoutines] = useState(routines);
    const [selectedMuscles, setSelectedMuscles] = useState<Set<Muscle>>(new Set());

    function toggleMuscle(muscle: Muscle) {
        setSelectedMuscles((prev) => {
            const next = new Set(prev);
            if (next.has(muscle)) next.delete(muscle);
            else next.add(muscle);
            return next;
        });
    }

    const musclesForCurrentCategory = Array.from(
        new Set(
            exerciseCatalog
                .filter((c) => categoryFilter === "all" || c.category === categoryFilter)
                .filter((c) => c.muscle)
                .map((c) => c.muscle as Muscle)
        )
    ).sort();

    function startCreating() {
        setIsCreating(true);
        setEditingRoutine(null);
        setName("");
        setSelectedExercises([]);
        setQuery("");
    }

    function toggleExercise(exerciseName: string) {
        setSelectedExercises((prev) =>
            prev.includes(exerciseName)
                ? prev.filter((n) => n !== exerciseName)
                : [...prev, exerciseName]
        );
    }

    function startEditing(routine: RoutineEntry) {
        setEditingRoutine(routine);
        setName(routine.name);
        setSelectedExercises(routine.exerciseNames);
        setQuery("");
        onStartEditing(routine);
    }

    useEffect(() => {
        setLocalRoutines(routines);
    }, [routines]);

    const sensors = useSensors(
        useSensor(PointerSensor, {activationConstraint: {distance: 8}}),
        useSensor(TouchSensor, {activationConstraint: {delay: 150, tolerance: 5}})
    );

    function handleDragEnd(event: DragEndEvent) {
        const {active, over} = event;
        if (!over || active.id === over.id) return;

        const oldIndex = localRoutines.findIndex((r) => r.id === active.id);
        const newIndex = localRoutines.findIndex((r) => r.id === over.id);
        const reordered = arrayMove(localRoutines, oldIndex, newIndex);

        setLocalRoutines(reordered);
        onReorderRoutines(reordered.map((r) => r.id));
    }

    function handleSave() {
        if (!name.trim() || selectedExercises.length === 0) {
            alert("Please name your routine and select at least one exercise.");
            return;
        }
        if (editingRoutine) {
            onUpdateRoutine(editingRoutine.id, name.trim(), selectedExercises);
        } else {
            onCreateRoutine(name.trim(), selectedExercises);
        }
        setIsCreating(false);
        setEditingRoutine(null);
        setName("");
        setSelectedExercises([]);
        setQuery("");
    }

    function handleCancel() {
        const wasEditing = editingRoutine !== null;

        setIsCreating(false);
        setEditingRoutine(null);
        setName("");
        setSelectedExercises([]);
        setQuery("");

        if (wasEditing) {
            onCancelEdit();
        }
    }

    const filteredExercises = exerciseCatalog
        .filter((c) => categoryFilter === "all" || c.category === categoryFilter)
        .filter((c) => selectedMuscles.size === 0 || (c.muscle && selectedMuscles.has(c.muscle)))
        .filter((c) => c.exercise.toLowerCase().includes(query.toLowerCase()))
        .map((c) => c.exercise)
        .sort((a, b) => {
            const aSelected = selectedExercises.includes(a);
            const bSelected = selectedExercises.includes(b);
            if (aSelected && !bSelected) return -1;
            if (!aSelected && bSelected) return 1;
            return 0;
        });

    const matchOutsideFilter = query.trim() && filteredExercises.length === 0 && categoryFilter !== "all"
        ? exerciseCatalog.find((c) => c.exercise.toLowerCase().includes(query.toLowerCase()))
        : null;

    if (isCreatingExercise) {
        return (
            <div className="flex flex-col items-center gap-2 w-full max-w-sm px-4">
                <CreateExerciseForm
                    initialName={query}
                    onCreate={(name, category, muscle, loggingTypes) => {
                        onCreateExercise(name, category, muscle, loggingTypes);
                        setSelectedExercises((previous) =>
                            previous.includes(name) ? previous : [...previous, name]
                        );
                        setQuery("");
                        setIsCreatingExercise(false);
                    }}
                    onCancel={() => setIsCreatingExercise(false)}
                />
            </div>
        );
    }

    if (isCreating || editingRoutine) {
        const filtersActive = categoryFilter !== "all" || selectedMuscles.size > 0 || !!query;

        return (
            <div className="flex flex-col items-center gap-3 w-full max-w-sm px-4">
                <p className="font-bold text-xl">{editingRoutine ? "Edit Routine" : "New Routine"}</p>

                <input
                    type="text"
                    placeholder="Routine name (e.g. Push Day)"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={inputClass}
                />

                <SegmentedControl
                    options={categoryOptions}
                    value={categoryFilter}
                    onChange={(c) => {
                        setCategoryFilter(c);
                        setSelectedMuscles(new Set());
                    }}
                />

                {categoryFilter !== "cardio" && musclesForCurrentCategory.length > 0 && (
                    <div className="flex flex-wrap justify-center gap-1.5">
                        {musclesForCurrentCategory.map((m) => (
                            <button
                                key={m}
                                type="button"
                                onClick={() => toggleMuscle(m)}
                                className={`rounded-lg border px-2.5 py-1 text-xs transition ${
                                    selectedMuscles.has(m)
                                        ? "border-green-600 bg-neutral-700 text-white"
                                        : "border-neutral-600 text-neutral-400 hover:text-neutral-200"
                                }`}
                            >
                                {m.charAt(0).toUpperCase() + m.slice(1)}
                            </button>
                        ))}
                    </div>
                )}

                <input
                    type="text"
                    placeholder="Search exercises..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className={inputClass}
                    autoComplete="off"
                />

                <div className="flex w-full items-center justify-between">
                    <p className="text-xs text-neutral-400">{selectedExercises.length} selected</p>
                    <Button
                        variant="link"
                        className={filtersActive ? "" : "invisible pointer-events-none"}
                        onClick={() => {
                            setCategoryFilter("all");
                            setSelectedMuscles(new Set());
                            setQuery("");
                        }}
                    >
                        Clear filters
                    </Button>
                </div>

                <div className="flex flex-wrap justify-center gap-1.5 max-h-64 overflow-y-auto w-full">
                    {filteredExercises.map((exerciseName) => (
                        <button
                            key={exerciseName}
                            type="button"
                            onClick={() => toggleExercise(exerciseName)}
                            className={`rounded-lg border px-3 py-1.5 text-sm transition ${
                                selectedExercises.includes(exerciseName)
                                    ? "border-green-600 bg-neutral-700 text-white"
                                    : "border-neutral-600 text-neutral-300 hover:bg-neutral-700/50"
                            }`}
                        >
                            {exerciseName}
                        </button>
                    ))}
                </div>

                {filteredExercises.length === 0 && query.trim() && (
                    <div className="flex flex-col items-center gap-2">
                        {matchOutsideFilter ? (
                            <p className="text-xs text-neutral-400 text-center">
                                Found "{matchOutsideFilter.exercise}" in {matchOutsideFilter.category}.{" "}
                                <button
                                    type="button"
                                    onClick={() => {
                                        setCategoryFilter("all");
                                        setSelectedMuscles(new Set());
                                    }}
                                    className="text-blue-400 underline"
                                >
                                    Clear filter to see it
                                </button>
                            </p>
                        ) : (
                            <Button variant="secondary" onClick={() => setIsCreatingExercise(true)}>
                                + Create Exercise
                            </Button>
                        )}
                    </div>
                )}

                <div className="flex gap-2 mt-1">
                    <Button variant="primary" onClick={handleSave}>
                        {editingRoutine ? "Save Changes" : "Save Routine"}
                    </Button>
                    <Button variant="secondary" onClick={handleCancel}>Cancel</Button>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center gap-3 w-full max-w-sm px-4">
            <p className="font-bold text-xl">Routines</p>

            {routines.length === 0 && (
                <p className="w-full rounded-xl border border-dashed border-neutral-700 py-6 px-4 text-center text-sm text-neutral-500">
                    No routines yet. Create one to log a whole workout in one tap.
                </p>
            )}

            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext items={localRoutines.map((r) => r.id)} strategy={verticalListSortingStrategy}>
                    <div className="flex flex-col gap-1 w-full">
                        {localRoutines.map((r) => (
                            <SortableRoutineRow
                                key={r.id}
                                routine={r}
                                onStartRoutine={onStartRoutine}
                                onStartEditing={startEditing}
                                onDeleteRoutine={onDeleteRoutine}
                            />
                        ))}
                    </div>
                </SortableContext>
            </DndContext>

            <Button variant="primary" className="w-full" onClick={startCreating}>
                + New Routine
            </Button>

            <Button variant="secondary" onClick={onBack}>← Return</Button>
        </div>
    );
}