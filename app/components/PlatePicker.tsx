import { Button } from "~/components/Button";

const PLATE_SIZES = [45, 35, 25, 10, 5, 2.5];

type Props = {
    counts: Record<number, number>;
    onAdd: (size: number) => void;
    onRemove: (size: number) => void;
    onReset: () => void;
};

export function PlatePicker({ counts, onAdd, onRemove, onReset }: Props) {
    const hasPlates = Object.values(counts).some((c) => c > 0);

    return (
        <div className="flex flex-col items-center gap-2 w-full">
            <p className="text-xs text-neutral-400">Plates (per side)</p>

            <div className="grid grid-cols-3 gap-2 w-full">
                {PLATE_SIZES.map((size) => {
                    const count = counts[size] ?? 0;
                    return (
                        <div
                            key={size}
                            className={`flex flex-col items-center rounded-xl border p-1.5 ${
                                count > 0 ? "border-green-600 bg-neutral-700" : "border-neutral-600"
                            }`}
                        >
                            <button
                                type="button"
                                onClick={() => onAdd(size)}
                                className="w-full py-2 text-lg font-bold active:scale-95 transition"
                            >
                                {size}
                            </button>
                            <div className="flex items-center gap-2 text-xs text-neutral-400">
                                <button
                                    type="button"
                                    onClick={() => onRemove(size)}
                                    disabled={!count}
                                    className="rounded border border-neutral-600 px-2 py-0.5 disabled:opacity-30"
                                >
                                    −
                                </button>
                                <span>×{count}</span>
                            </div>
                        </div>
                    );
                })}
            </div>

            <Button variant="danger" onClick={onReset} disabled={!hasPlates}>
                Reset plates
            </Button>
        </div>
    );
}