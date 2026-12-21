// =================================
//  IMPORTS
// =================================
import { Link, router } from "@inertiajs/react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { collections } from "@/routes";
import { destroy } from "@/routes/collections";
import {
    type CardSummary,
    type CollectionItem,
    type CollectionSummary,
} from "@/types";

import CardDialog from "../search/CardDialog";
import Pagination from "../search/Pagination";
import CollectionIcon from "./CollectionIcon";
import EditCollection from "./EditCollection";
import ItemCard from "./ItemCard";

// =================================
//  TYPES
// =================================
type Props = {
    collection: CollectionSummary;
    items: CollectionItem[];
    page: number;
    lastPage: number;
};

// =================================
//  EXPORT
// =================================
export default function CollectionShow({
    collection,
    items,
    page,
    lastPage,
}: Props) {
    // =================================
    //  CONSTS
    // =================================
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const selected = items.find((item) => item.id === selectedId);

    // =================================
    //  FUNCTIONS
    // =================================
    function deleteCollection() {
        const message = `Delete "${collection.name}" and its ${collection.total} cards? This can't be undone.`;

        if (window.confirm(message)) {
            router.delete(destroy(collection.id));
        }
    }

    // =================================
    //  RENDER
    // =================================
    return (
        <>
            <div className="p-4 pb-24">
                <Link href={collections()} className="text-sm underline">
                    Back to collections
                </Link>

                <div className="mt-4 flex items-center gap-2">
                    <CollectionIcon
                        name={collection.icon}
                        color={collection.color}
                    />
                    <h1>{collection.name}</h1>
                </div>
                {collection.description && (
                    <p className="text-sm whitespace-pre-line text-muted-foreground">
                        {collection.description}
                    </p>
                )}
                <p>
                    {collection.total} cards
                    {collection.is_public && " · Public"}
                </p>

                <div className="my-4 flex gap-2">
                    <EditCollection collection={collection} />
                    <Button
                        variant="destructive"
                        className="cursor-pointer"
                        onClick={deleteCollection}
                    >
                        Delete
                    </Button>
                </div>

                {items.length === 0 && (
                    <p>No cards yet: add them from the search page.</p>
                )}

                <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
                    {items.map((item) => (
                        <ItemCard
                            key={item.id}
                            item={item}
                            onOpen={() => setSelectedId(item.id)}
                        />
                    ))}
                </div>
            </div>

            <Pagination page={page} lastPage={lastPage} />

            {selected && (
                <CardDialog
                    key={selected.id}
                    card={selected.card}
                    itemId={selected.id}
                    onClose={() => setSelectedId(null)}
                />
            )}
        </>
    );
}
