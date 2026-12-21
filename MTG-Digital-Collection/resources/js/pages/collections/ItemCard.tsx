// =================================
//  IMPORTS
// =================================
import { router } from "@inertiajs/react";
import { Image, Minus, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { cover, destroy, update } from "@/routes/collections/cards";
import { type CollectionItem } from "@/types";

// =================================
//  TYPES
// =================================
type ItemCardProps = {
    item: CollectionItem;
};

// =================================
//  EXPORT
// =================================
export default function ItemCard({ item }: ItemCardProps) {
    // =================================
    //  CONSTS
    // =================================
    const [processing, setProcessing] = useState(false);

    const options = {
        preserveScroll: true,
        onStart: () => setProcessing(true),
        onFinish: () => setProcessing(false),
    };

    // =================================
    //  FUNCTIONS
    // =================================
    function changeQuantity(quantity: number) {
        router.patch(update(item.id), { quantity }, options);
    }

    function setAsCover() {
        router.put(cover(item.id), {}, options);
    }

    function remove() {
        if (!window.confirm(`Remove ${item.card.name}?`)) return;

        router.delete(destroy(item.id), options);
    }

    // =================================
    //  RENDER
    // =================================
    return (
        <div>
            {item.card.image_normal && (
                <img
                    src={item.card.image_normal}
                    alt={item.card.name}
                    loading="lazy"
                    className="w-full rounded-lg"
                />
            )}
            <p className="mt-2 text-sm">{item.card.name}</p>
            <p className="text-xs text-muted-foreground">
                {item.card.set_name} #{item.card.collector_number}
            </p>
            <p className="text-xs text-muted-foreground">
                {item.finish} · {item.condition} · {item.language.toUpperCase()}
            </p>

            <div className="mt-2 flex items-center gap-1">
                <Button
                    variant="outline"
                    size="icon"
                    className="size-8 cursor-pointer"
                    aria-label={`Remove one ${item.card.name}`}
                    disabled={processing || item.quantity <= 1}
                    onClick={() => changeQuantity(item.quantity - 1)}
                >
                    <Minus />
                </Button>
                <span className="min-w-8 text-center text-sm">
                    {item.quantity}
                </span>
                <Button
                    variant="outline"
                    size="icon"
                    className="size-8 cursor-pointer"
                    aria-label={`Add one ${item.card.name}`}
                    disabled={processing || item.quantity >= 999}
                    onClick={() => changeQuantity(item.quantity + 1)}
                >
                    <Plus />
                </Button>
                <Button
                    variant="ghost"
                    size="icon"
                    className="ml-auto size-8 cursor-pointer"
                    aria-label={`Use ${item.card.name} as cover`}
                    disabled={processing}
                    onClick={setAsCover}
                >
                    <Image />
                </Button>
                <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 cursor-pointer text-destructive"
                    aria-label={`Delete ${item.card.name}`}
                    disabled={processing}
                    onClick={remove}
                >
                    <Trash2 />
                </Button>
            </div>
        </div>
    );
}
