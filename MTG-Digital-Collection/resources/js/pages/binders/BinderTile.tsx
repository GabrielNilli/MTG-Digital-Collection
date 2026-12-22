// =================================
//  IMPORTS
// =================================
import { Link } from "@inertiajs/react";

import { show } from "@/routes/binders";
import { type BinderSummary } from "@/types";

import ProgressBar from "../components/general/ProgressBar";

// =================================
//  TYPES
// =================================
type BinderTileProps = {
    binder: BinderSummary;
};

// =================================
//  EXPORT
// =================================
export default function BinderTile({ binder }: BinderTileProps) {
    // =================================
    //  CONSTS
    // =================================
    // Only a binder with a page limit can be full
    const capacity =
        binder.pages !== null
            ? binder.rows * binder.columns * binder.pages
            : null;

    // =================================
    //  RENDER
    // =================================
    return (
        <Link
            href={show(binder.id)}
            className="flex flex-col overflow-hidden rounded-md border bg-card transition-colors hover:border-primary"
        >
            <div
                className="h-1.5 bg-primary"
                style={{ backgroundColor: binder.color ?? undefined }}
            />

            <div className="flex flex-1 flex-col gap-1 p-4">
                <p className="font-medium">{binder.name}</p>
                {binder.description && (
                    <p className="line-clamp-2 text-sm whitespace-pre-line text-muted-foreground">
                        {binder.description}
                    </p>
                )}

                <p className="mt-auto pt-2 font-mono text-xs text-muted-foreground">
                    {binder.rows}×{binder.columns} · {binder.total} cards
                    {binder.pages !== null && ` · ${binder.pages} pages`}
                </p>
                {capacity !== null && (
                    <ProgressBar
                        value={Math.floor((binder.total / capacity) * 100)}
                        label={`${binder.name}: ${binder.total} of ${capacity} pockets filled`}
                        className="mt-2"
                    />
                )}
            </div>
        </Link>
    );
}
