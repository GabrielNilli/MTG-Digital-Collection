// =================================
//  IMPORTS
// =================================
import { Link } from "@inertiajs/react";

import { show } from "@/routes/collections";
import { type HomeProgress } from "@/types";

import ProgressBar from "../components/general/ProgressBar";

// =================================
//  TYPES
// =================================
type ProgressCardProps = {
    collection: HomeProgress;
};

// =================================
//  EXPORT
// =================================
export default function ProgressCard({ collection }: ProgressCardProps) {
    // =================================
    //  CONSTS
    // =================================
    const { id, name, owned, missing, total, percent } = collection;

    // =================================
    //  RENDER
    // =================================
    return (
        <div className="rounded-md border bg-card">
            <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                        <p className="truncate font-medium">{name}</p>
                        <p className="font-mono text-xs text-muted-foreground">
                            {owned} / {total} cards
                        </p>
                    </div>
                    <span className="font-mono text-xs text-primary">
                        {percent}%
                    </span>
                </div>
                <ProgressBar
                    value={percent}
                    label={`${name}: ${percent}% owned`}
                    className="mt-3"
                />
            </div>

            <div className="flex items-center justify-between border-t px-4 py-2 text-xs">
                <span className="font-mono text-muted-foreground">
                    {missing} missing
                </span>
                <Link
                    href={show(id, { query: { filter: "missing" } })}
                    className="font-medium text-primary hover:underline"
                >
                    See missing
                </Link>
            </div>
        </div>
    );
}
