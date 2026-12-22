// =================================
//  IMPORTS
// =================================
import { Link } from "@inertiajs/react";

import { cn } from "@/lib/utils";
import { show } from "@/routes/collections";
import { type CollectionOverview } from "@/types";

import ProgressBar from "../components/general/ProgressBar";
import CollectionIcon from "./CollectionIcon";

// =================================
//  TYPES
// =================================
type CollectionTileProps = {
    collection: CollectionOverview;
};

// =================================
//  EXPORT
// =================================
export default function CollectionTile({ collection }: CollectionTileProps) {
    // =================================
    //  CONSTS
    // =================================
    const { owned, missing, total } = collection;

    // Rounded down: 100% only when nothing is missing
    const percent = total > 0 ? Math.floor((owned / total) * 100) : 0;

    // =================================
    //  RENDER
    // =================================
    return (
        <Link
            href={show(collection.id)}
            className="flex flex-col overflow-hidden rounded-md border bg-card transition-colors hover:border-primary"
        >
            {collection.cover_image ? (
                <img
                    src={collection.cover_image}
                    alt=""
                    className="h-28 w-full object-cover"
                />
            ) : (
                <div
                    className="h-1.5 bg-primary"
                    style={{ backgroundColor: collection.color ?? undefined }}
                />
            )}

            <div className="flex flex-1 flex-col gap-1 p-4">
                <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                        <CollectionIcon
                            name={collection.icon}
                            color={collection.color}
                        />
                        <p className="truncate font-medium">
                            {collection.name}
                        </p>
                    </div>
                    <span
                        className={cn(
                            "font-mono text-xs",
                            percent === 100 ? "text-success" : "text-primary",
                        )}
                    >
                        {percent}%
                    </span>
                </div>

                {collection.description && (
                    <p className="line-clamp-2 text-sm whitespace-pre-line text-muted-foreground">
                        {collection.description}
                    </p>
                )}

                <p className="mt-auto pt-2 font-mono text-xs text-muted-foreground">
                    {owned} / {total} cards
                    {collection.is_public && " · public"}
                </p>
                <ProgressBar
                    value={percent}
                    label={`${collection.name}: ${percent}% owned`}
                    className="mt-2"
                />
            </div>

            <div className="flex items-center justify-between border-t px-4 py-2 text-xs">
                <span className="font-mono">
                    €{collection.value.toFixed(2)}
                </span>
                {missing > 0 ? (
                    <span className="text-primary">{missing} missing</span>
                ) : total > 0 ? (
                    <span className="text-success">Complete</span>
                ) : (
                    <span className="text-muted-foreground">Empty</span>
                )}
            </div>
        </Link>
    );
}
