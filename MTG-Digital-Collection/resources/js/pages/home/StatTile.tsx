// =================================
//  IMPORTS
// =================================
import { type LucideIcon } from "lucide-react";
import { type ReactNode } from "react";

// =================================
//  TYPES
// =================================
type StatTileProps = {
    label: string;
    value: string;
    icon: LucideIcon;
    children?: ReactNode;
};

// =================================
//  EXPORT
// =================================
export default function StatTile({
    label,
    value,
    icon: Icon,
    children,
}: StatTileProps) {
    // =================================
    //  RENDER
    // =================================
    return (
        <div className="rounded-md border bg-card p-4">
            <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-muted-foreground">{label}</p>
                <Icon aria-hidden className="size-4 text-primary" />
            </div>
            <p className="mt-2 font-serif text-3xl font-semibold">{value}</p>
            {children && (
                <p className="mt-1 font-mono text-xs text-muted-foreground">
                    {children}
                </p>
            )}
        </div>
    );
}
