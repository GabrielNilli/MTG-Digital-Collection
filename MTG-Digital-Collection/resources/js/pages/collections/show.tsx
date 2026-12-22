// =================================
//  IMPORTS
// =================================
import { Link, router } from "@inertiajs/react";
import { ArrowLeft, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { collections } from "@/routes";
import { destroy, show } from "@/routes/collections";
import {
    type CollectionFilter,
    type CollectionItem,
    type CollectionOverview,
} from "@/types";

import Header from "../components/general/Header";
import ProgressBar from "../components/general/ProgressBar";
import Pagination from "../search/Pagination";
import CollectionIcon from "./CollectionIcon";
import EditCollection from "./EditCollection";
import ItemCard from "./ItemCard";

// =================================
//  TYPES
// =================================
type Props = {
    collection: CollectionOverview;
    filter: CollectionFilter;
    items: CollectionItem[];
    page: number;
    lastPage: number;
};

// =================================
//  CONSTS
// =================================
const FILTERS: { value: CollectionFilter; label: string }[] = [
    { value: "all", label: "All" },
    { value: "owned", label: "Owned" },
    { value: "missing", label: "Missing" },
];

const EMPTY: Record<CollectionFilter, string> = {
    all: "No cards yet: add them with the search.",
    owned: "No owned cards here yet.",
    missing: "Nothing missing here.",
};

// =================================
//  EXPORT
// =================================
export default function CollectionShow({
    collection,
    filter,
    items,
    page,
    lastPage,
}: Props) {
    // =================================
    //  CONSTS
    // =================================
    const { owned, missing, total } = collection;

    // Rounded down: 100% only when nothing is missing
    const percent = total > 0 ? Math.floor((owned / total) * 100) : 0;

    // Copies, like the numbers on the collection tiles
    const counts: Record<CollectionFilter, number> = {
        all: total,
        owned,
        missing,
    };

    // =================================
    //  FUNCTIONS
    // =================================
    function deleteCollection() {
        const message = `Delete "${collection.name}" and its ${total} cards? This can't be undone.`;

        if (window.confirm(message)) {
            router.delete(destroy(collection.id));
        }
    }

    // =================================
    //  RENDER
    // =================================
    return (
        <>
            <Header page="collections" />

            <div className="space-y-4 p-4 pb-24">
                <Link
                    href={collections()}
                    className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                >
                    <ArrowLeft className="size-4" />
                    All collections
                </Link>

                <div className="overflow-hidden rounded-md border bg-card">
                    {collection.cover_image ? (
                        <img
                            src={collection.cover_image}
                            alt=""
                            className="h-32 w-full object-cover sm:h-40"
                        />
                    ) : (
                        <div
                            className="h-1.5 bg-primary"
                            style={{
                                backgroundColor: collection.color ?? undefined,
                            }}
                        />
                    )}

                    <div className="flex flex-wrap items-start gap-x-6 gap-y-3 px-4 py-3">
                        <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                                <CollectionIcon
                                    name={collection.icon}
                                    color={collection.color}
                                />
                                <h2 className="truncate font-medium">
                                    {collection.name}
                                </h2>
                            </div>
                            {collection.description && (
                                <p className="mt-1 line-clamp-3 text-xs whitespace-pre-line text-muted-foreground">
                                    {collection.description}
                                </p>
                            )}
                            <p className="mt-1 flex flex-wrap gap-x-4 font-mono text-xs text-muted-foreground">
                                <span
                                    className={
                                        percent === 100
                                            ? "text-success"
                                            : "text-primary"
                                    }
                                >
                                    {percent}% complete
                                </span>
                                <span className="text-success">
                                    Value €{collection.value.toFixed(2)}
                                </span>
                                {collection.is_public && <span>Public</span>}
                            </p>
                        </div>

                        <div className="flex items-center gap-2">
                            <EditCollection collection={collection} />
                            <Button
                                variant="ghost"
                                size="icon"
                                className="size-8 cursor-pointer text-destructive"
                                aria-label="Delete collection"
                                onClick={deleteCollection}
                            >
                                <Trash2 />
                            </Button>
                        </div>
                    </div>

                    <div className="px-4 pb-4">
                        <ProgressBar
                            value={percent}
                            label={`${collection.name}: ${percent}% owned`}
                        />
                    </div>
                </div>

                {/* A link for each tab: the filter goes in the address */}
                <nav
                    aria-label="Show"
                    className="flex gap-4 overflow-x-auto border-b"
                >
                    {FILTERS.map(({ value, label }) => (
                        <Link
                            key={value}
                            href={show(collection.id, {
                                query: {
                                    filter: value === "all" ? undefined : value,
                                },
                            })}
                            preserveScroll
                            aria-current={filter === value ? "page" : undefined}
                            className={cn(
                                "-mb-px shrink-0 border-b-2 border-transparent pb-2 text-sm text-muted-foreground hover:text-foreground",
                                filter === value &&
                                    "border-primary font-medium text-foreground",
                            )}
                        >
                            {label} ({counts[value]})
                        </Link>
                    ))}
                </nav>

                {items.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        {EMPTY[filter]}
                    </p>
                ) : (
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6">
                        {" "}
                        {items.map((item) => (
                            <ItemCard key={item.id} item={item} />
                        ))}
                    </div>
                )}
            </div>

            <Pagination page={page} lastPage={lastPage} />
        </>
    );
}
