export function formatTimeInput(raw: string): string {
    const digits = raw.replace(/\D/g, "").slice(0, 6); // up to hhmmss
    if (digits.length > 4) {
        return `${digits.slice(0, -4)}:${digits.slice(-4, -2)}:${digits.slice(-2)}`;
    }
    if (digits.length > 2) {
        return `${digits.slice(0, -2)}:${digits.slice(-2)}`;
    }
    return digits;
}