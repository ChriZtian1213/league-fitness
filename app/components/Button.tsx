import type { ButtonHTMLAttributes } from "react";

type Variant = "card" | "primary" | "secondary" | "danger" | "link";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: Variant;
};

const base = "transition active:scale-95 disabled:opacity-40 disabled:pointer-events-none";

const variants: Record<Variant, string> = {
    // big tappable tiles: categories, muscles, exercises
    card:
        "rounded-xl border border-neutral-600 bg-neutral-700 " +
        "py-3 px-3 text-sm font-semibold " +
        "hover:bg-neutral-600 hover:border-neutral-500",
    // main action: Save, Create, Routines
    primary:
        "rounded-xl bg-green-700 px-4 py-2.5 font-bold text-white " +
        "hover:bg-green-600",
    // quiet action: Return, Cancel, Home
    secondary:
        "rounded-xl border border-neutral-700 bg-neutral-900/40 px-5 py-2.5 text-sm font-medium " +
        "text-neutral-200 hover:border-neutral-600 hover:bg-neutral-900/70",
    danger:
        "rounded-xl border border-red-500/40 px-3 py-1.5 text-xs " +
        "text-red-400 hover:bg-red-500/10",
    // inline text actions: Edit, Show all sets
    link: "text-xs text-blue-400 underline-offset-2 hover:underline",
};

export function Button({variant = "secondary", className = "", type = "button", ...props}: Props) {
    return (
        <button
            type={type}
            className={`${base} ${variants[variant]} ${className}`}
            {...props}
        />
    );
}