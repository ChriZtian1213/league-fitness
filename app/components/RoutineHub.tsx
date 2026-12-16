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
import type {RoutineEntry} from "~/server/routine.server";
import type {WorkoutEntry} from "~/types/workoutEntry";
import {Button} from "~/components/Button";

type Props = {
    routine: RoutineEntry;
    workouts: WorkoutEntry[];
    todayDateStr: string;
    onSelectExercise: (exerciseName: string) => void;
    onEditRoutine: () => void;
    onHome: () => void;
    onReturnToRoutines: () => void;
    onReorderExercises: (exerciseNames: string[]) => void;
}

function toDateStr(date: Date) {
    const d = new Date(date);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function SortableExerciseRow({
                                 exerciseName,
                                 isLogged,
                                 onSelectExercise,
                             }: {
    exerciseName: string;
    isLogged: boolean;
    onSelectExercise: (exerciseName: string) => void;
}) {
    const {attributes, listeners, setNodeRef, transform, transition, isDragging} = useSortable({id: exerciseName});

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={`flex items-center rounded-xl border bg-neutral-700 ${
                isLogged ? "border-green-600/70" : "border-neutral-600"
            }`}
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
                onClick={() => onSelectExercise(exerciseName)}
                className="flex flex-1 items-center justify-between rounded-r-xl py-3 pl-2 pr-4 text-left
                           text-sm font-semibold transition hover:bg-neutral-700/50"
            >
                <span className={isLogged ? "text-neutral-400" : ""}>{exerciseName}</span>
                {isLogged && <span className="text-green-400">✓</span>}
            </button>
        </div>
    );
}

export function RoutineHub({routine, workouts, todayDateStr, onSelectExercise, onEditRoutine, onHome, onReturnToRoutines, onReorderExercises}: Props) {
    const [localOrder, setLocalOrder] = useState(routine.exerciseNames);

    useEffect(() => {
        setLocalOrder(routine.exerciseNames);
    }, [routine.exerciseNames]);

    const loggedToday = new Set(
        workouts
            .filter((w) => toDateStr(w.createdAt) === todayDateStr)
            .map((w) => w.exercise)
    );

    const loggedCount = localOrder.filter((n) => loggedToday.has(n)).length;

    const sensors = useSensors(
        useSensor(PointerSensor, {activationConstraint: {distance: 8}}),
        useSensor(TouchSensor, {activationConstraint: {delay: 150, tolerance: 5}})
    );

    function handleDragEnd(event: DragEndEvent) {
        const {active, over} = event;
        if (!over || active.id === over.id) return;

        const oldIndex = localOrder.indexOf(active.id as string);
        const newIndex = localOrder.indexOf(over.id as string);
        if (oldIndex === -1 || newIndex === -1) return;

        const reordered = arrayMove(localOrder, oldIndex, newIndex);
        setLocalOrder(reordered);
        onReorderExercises(reordered);
    }

    return (
        <div className="flex flex-col items-center gap-3 w-full max-w-sm px-4">
            <div className="text-center">
                <p className="font-bold text-xl">{routine.name}</p>
                <p className="text-xs text-neutral-400">
                    {loggedCount} of {localOrder.length} done today
                </p>
            </div>

            <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                <SortableContext items={localOrder} strategy={verticalListSortingStrategy}>
                    <div className="flex flex-col gap-1 w-full">
                        {localOrder.map((exerciseName) => (
                            <SortableExerciseRow
                                key={exerciseName}
                                exerciseName={exerciseName}
                                isLogged={loggedToday.has(exerciseName)}
                                onSelectExercise={onSelectExercise}
                            />
                        ))}
                    </div>
                </SortableContext>
            </DndContext>

            <Button variant="link" onClick={onEditRoutine}>Edit routine</Button>

            <div className="flex gap-2">
                <Button variant="secondary" onClick={onReturnToRoutines}>← Return</Button>
                <Button variant="secondary" onClick={onHome}>Home</Button>
            </div>
        </div>
    );
}