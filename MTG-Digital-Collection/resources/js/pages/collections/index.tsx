// =================================
//  IMPORTS
// =================================
import { useState } from "react";

import { cn } from "@/lib/utils";
import { type CollectionOverview, type MissingCard } from "@/types";

import Header from "../components/general/Header";
import CollectionTile from "./CollectionTile";
import MissingTable from "./MissingTable";
import NewCollection from "./NewCollection";

// =================================
//  TYPES
// =================================
type Props = {
    collections: CollectionOverview[];
    missing: MissingCard[];
    missingCount: number;
};

type Filter = "all" | "progress" | "complete";

// =================================
//  CONSTS
// =================================
const FILTERS: { value: Filter; label: string }[] = [
    { value: "all", label: "All" },
    { value: "progress", label: "In progress" },
    { value: "complete", label: "Complete" },
];

// =================================
//  FUNCTIONS
// =================================
function isComplete(collection: CollectionOverview) {
    return collection.owned > 0 && collection.missing === 0;
}

function matches(collection: CollectionOverview, filter: Filter) {
    if (filter === "all") return true;

    return (filter === "complete") === isComplete(collection);
}

// =================================
//  EXPORT
// =================================
export default function CollectionsIndex({
    collections,
    missing,
    missingCount,
}: Props) {
    // =================================
    //  CONSTS
    // =================================
    const [filter, setFilter] = useState<Filter>("all");
    const visible = collections.filter((c) => matches(c, filter));

    const countOf = (value: Filter) =>
        collections.filter((c) => matches(c, value)).length;

    // =================================
    //  RENDER
    // =================================
    return (
        <>
            <Header page="collections" />

            <div className="space-y-8 p-4">
                <section className="space-y-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:border-b">
                        <div
                            role="group"
                            aria-label="Show"
                            className="flex gap-4 overflow-x-auto border-b sm:border-b-0"
                        >
                            {FILTERS.map(({ value, label }) => (
                                <button
                                    key={value}
                                    type="button"
                                    aria-pressed={filter === value}
                                    onClick={() => setFilter(value)}
                                    className={cn(
                                        "-mb-px shrink-0 cursor-pointer border-b-2 border-transparent pb-2 text-sm text-muted-foreground hover:text-foreground",
                                        filter === value &&
                                            "border-primary font-medium text-foreground",
                                    )}
                                >
                                    {label} ({countOf(value)})
                                </button>
                            ))}
                        </div>
                        <div className="sm:pb-2">
                            <NewCollection />
                        </div>
                    </div>

                    {collections.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            No collections yet. Create one, then add cards from
                            Search.
                        </p>
                    ) : visible.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            No collections here.
                        </p>
                    ) : (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {visible.map((collection) => (
                                <CollectionTile
                                    key={collection.id}
                                    collection={collection}
                                />
                            ))}
                        </div>
                    )}
                </section>

                {missing.length > 0 && (
                    <MissingTable cards={missing} total={missingCount} />
                )}
            </div>
        </>
    );
}
