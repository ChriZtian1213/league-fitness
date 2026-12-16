type Props = {
    subtitle?: string;
};

export function PageHeader({subtitle}: Props) {
    return (
        <header className="flex flex-col items-center px-4 pt-4 pb-3">
            <div className="flex items-center gap-2">
                <span className="text-2xl">🏋️</span>
                <h1 className="text-xl font-extrabold tracking-tight">
                    League <span className="text-green-500">Fitness</span>
                </h1>
            </div>
            {subtitle && <p className="text-xs text-neutral-400 mt-0.5">{subtitle}</p>}
        </header>
    );
}