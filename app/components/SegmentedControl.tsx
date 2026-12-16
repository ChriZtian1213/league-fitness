type Props<T extends string> = {
    options: { value: T; label: string }[];
    value: T;
    onChange: (value: T) => void;
};

export function SegmentedControl<T extends string>({ options, value, onChange }: Props<T>) {
    return (
        <div className="flex gap-1 rounded-lg bg-neutral-900/60 p-1">
            {options.map((o) => (
                <button
                    key={o.value}
                    type="button"
                    onClick={() => onChange(o.value)}
                    className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                        value === o.value
                            ? "bg-neutral-600 text-white"
                            : "text-neutral-500 hover:text-neutral-300"
                    }`}
                >
                    {o.label}
                </button>
            ))}
        </div>
    );
}