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
    type CollectionSort,
} from "@/types";

import Header from "../components/general/Header";
import LocalSearch from "../components/general/LocalSearch";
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
    sort: CollectionSort;
    search: string;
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

const SORTS: { value: CollectionSort; label: string }[] = [
    { value: "number", label: "Sort: Number" },
    { value: "added", label: "Sort: Recently added" },
    { value: "name", label: "Sort: Name" },
    { value: "newest", label: "Sort: Newest" },
    { value: "price", label: "Sort: Price" },
    { value: "mana", label: "Sort: Mana value" },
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
    sort,
    search,
    items,
    page,
    lastPage,
}: Props) {
    // =================================
    //  CONSTS
    // =================================
    const { owned, missing, total, percent } = collection;

    const counts: Record<CollectionFilter, number> = {
        all: total,
        owned,
        missing,
    };

    // =================================
    //  FUNCTIONS
    // =================================
    function linkTo(
        nextFilter: CollectionFilter,
        nextSort: CollectionSort,
        nextSearch = search,
    ) {
        return show(collection.id, {
            query: {
                filter: nextFilter === "all" ? undefined : nextFilter,
                sort: nextSort === "number" ? undefined : nextSort,
                q: nextSearch || undefined,
            },
        });
    }

    function searchFor(query: string) {
        router.visit(linkTo(filter, sort, query), {
            preserveState: true,
            preserveScroll: true,
            replace: true,
        });
    }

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
            <Header
                page="collections"
                title={collection.name}
                text={collection.description}
            />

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

                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-4 sm:border-b">
                    <nav
                        aria-label="Show"
                        className="flex gap-4 border-b sm:border-b-0"
                    >
                        {FILTERS.map(({ value, label }) => (
                            <Link
                                key={value}
                                href={linkTo(value, sort)}
                                preserveScroll
                                aria-current={
                                    filter === value ? "page" : undefined
                                }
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

                    <div className="flex items-center gap-2 sm:mb-2">
                        <LocalSearch
                            value={search}
                            placeholder="Search this collection..."
                            onSearch={searchFor}
                            className="min-w-0 flex-1 sm:w-56 sm:flex-none"
                        />
                        <select
                            aria-label="Sort"
                            value={sort}
                            onChange={(e) =>
                                router.visit(
                                    linkTo(
                                        filter,
                                        e.target.value as CollectionSort,
                                    ),
                                    { preserveScroll: true },
                                )
                            }
                            className="h-8 cursor-pointer rounded-md border border-input bg-background px-2 text-xs text-foreground"
                        >
                            {SORTS.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {items.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        {search
                            ? `No cards match "${search}" here.`
                            : EMPTY[filter]}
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
