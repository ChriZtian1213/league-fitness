import { forwardRef, type InputHTMLAttributes } from "react";

type Props = InputHTMLAttributes<HTMLInputElement> & {
    label: string;
    hint?: string;
};

export const Field = forwardRef<HTMLInputElement, Props>(function Field(
    { label, hint, className = "", ...props },
    ref
) {
    return (
        <label className="flex flex-col gap-1 w-full">
            <span className="text-xs text-neutral-400">{label}</span>
            <input
                ref={ref}
                {...props}
                className={`w-full rounded-xl border border-neutral-600 bg-transparent px-3 py-2.5
                            text-center text-lg text-neutral-100 placeholder:text-neutral-600
                            focus:border-green-600 focus:outline-none ${className}`}
            />
            {hint && <span className="text-xs text-neutral-500 text-center">{hint}</span>}
        </label>
    );
});