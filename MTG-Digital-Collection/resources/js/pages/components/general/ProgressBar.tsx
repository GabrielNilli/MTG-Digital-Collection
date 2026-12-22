// =================================
//  IMPORTS
// =================================
import { cn } from "@/lib/utils";

// =================================
//  TYPES
// =================================
type ProgressBarProps = {
    value: number;
    label: string;
    className?: string;
};

// =================================
//  EXPORT
// =================================
export default function ProgressBar({
    value,
    label,
    className,
}: ProgressBarProps) {
    // =================================
    //  RENDER
    // =================================
    return (
        <div
            role="progressbar"
            aria-label={label}
            aria-valuenow={value}
            aria-valuemin={0}
            aria-valuemax={100}
            className={cn(
                "h-1.5 overflow-hidden rounded-full bg-muted",
                className,
            )}
        >
            <div
                className={cn(
                    "h-full rounded-full",
                    value >= 100 ? "bg-success" : "bg-primary",
                )}
                style={{ width: `${value}%` }}
            />
        </div>
    );
}
