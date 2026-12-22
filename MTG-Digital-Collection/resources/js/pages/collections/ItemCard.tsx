// =================================
//  IMPORTS
// =================================
import { Link, router } from "@inertiajs/react";
import { BookOpen, Check, Image, Minus, Plus, Trash2 } from "lucide-react";
import { Fragment, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { show } from "@/routes/binders";
import { show as cardShow } from "@/routes/cards";
import { cover, destroy, owned, update } from "@/routes/collections/cards";
import { type CollectionItem } from "@/types";

import ConfirmDialog from "../components/general/ConfirmDialog";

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

    const { card } = item;
    const image = card.image_art_crop ?? card.image_normal;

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
        router.delete(destroy(item.id), options);
    }

    function toggleOwned() {
        router.put(owned(item.id), { is_owned: !item.is_owned }, options);
    }

    // =================================
    //  RENDER
    // =================================
    return (
        <div className="flex flex-col overflow-hidden rounded-md border bg-card">
            <Link
                href={cardShow(card.id)}
                className="flex w-full flex-col text-left hover:bg-accent/50"
            >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
                    {image && (
                        <img
                            src={image}
                            alt=""
                            loading="lazy"
                            className={cn(
                                "size-full object-cover",
                                !item.is_owned && "opacity-40 grayscale",
                            )}
                        />
                    )}
                    {!item.is_owned && (
                        <Badge className="absolute top-2 left-2 rounded-sm px-1.5 py-0 text-[10px]">
                            Missing
                        </Badge>
                    )}
                </div>

                <div className="flex w-full flex-col gap-1 p-3">
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-muted-foreground uppercase">
                        <span className="truncate">
                            {card.set_code} · #{card.collector_number}
                        </span>
                        <span className="flex shrink-0 gap-1">
                            {item.finish !== "nonfoil" && (
                                <Badge
                                    variant="outline"
                                    className="rounded-sm border-foil/40 bg-foil/10 px-1 py-0 text-[10px] text-foil"
                                >
                                    {item.finish}
                                </Badge>
                            )}
                            <Badge
                                variant="outline"
                                className="rounded-sm px-1 py-0 text-[10px]"
                            >
                                {item.condition}
                            </Badge>
                            {item.language !== "en" && (
                                <Badge
                                    variant="outline"
                                    className="rounded-sm px-1 py-0 text-[10px]"
                                >
                                    {item.language}
                                </Badge>
                            )}
                        </span>
                    </div>
                    <p className="truncate text-sm font-medium">{card.name}</p>
                </div>
            </Link>

            {item.placements.length > 0 && (
                <p className="line-clamp-2 px-3 pb-2 text-xs text-muted-foreground">
                    <BookOpen
                        aria-hidden
                        className="mr-1 inline size-3 align-[-2px]"
                    />
                    <span className="sr-only">In binders: </span>
                    {item.placements.map((placement, index) => (
                        <Fragment
                            key={`${placement.binder_id}-${placement.page}`}
                        >
                            {index > 0 && ", "}
                            <Link
                                href={show(placement.binder_id, {
                                    query: { page: placement.page },
                                })}
                                className="hover:text-foreground hover:underline"
                            >
                                {placement.binder} · p.&nbsp;{placement.page}
                            </Link>
                        </Fragment>
                    ))}
                </p>
            )}

            <div className="mt-auto flex items-center justify-between gap-1 border-t px-3 py-1.5">
                <span className="font-mono text-xs">
                    {item.price !== null ? `€${item.price.toFixed(2)}` : "-"}
                </span>

                <span className="flex items-center">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="size-7 cursor-pointer"
                        aria-label={`Remove one ${card.name}`}
                        disabled={
                            processing ||
                            item.quantity <= Math.max(1, item.in_binders)
                        }
                        onClick={() => changeQuantity(item.quantity - 1)}
                    >
                        <Minus />
                    </Button>
                    <span className="min-w-6 text-center font-mono text-xs">
                        {item.quantity}
                    </span>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="size-7 cursor-pointer"
                        aria-label={`Add one ${card.name}`}
                        disabled={processing || item.quantity >= 999}
                        onClick={() => changeQuantity(item.quantity + 1)}
                    >
                        <Plus />
                    </Button>
                </span>
            </div>

            <div className="flex items-center gap-1 border-t px-2 py-1.5">
                <Button
                    variant={item.is_owned ? "secondary" : "outline"}
                    size="sm"
                    className="h-7 flex-1 cursor-pointer"
                    title={item.is_owned ? "Mark as missing" : undefined}
                    aria-label={
                        item.is_owned
                            ? `${card.name} is owned: mark as missing`
                            : `Mark ${card.name} as found`
                    }
                    disabled={processing}
                    onClick={toggleOwned}
                >
                    {item.is_owned ? (
                        <>
                            <Check /> Owned
                        </>
                    ) : (
                        "Mark as found"
                    )}
                </Button>
                <Button
                    variant="ghost"
                    size="icon"
                    className="size-7 cursor-pointer"
                    aria-label={`Use ${card.name} as cover`}
                    disabled={processing}
                    onClick={setAsCover}
                >
                    <Image />
                </Button>
                <ConfirmDialog
                    title={`Remove ${card.name}?`}
                    description={`${item.quantity === 1 ? "This copy is" : `These ${item.quantity} copies are`} removed from the collection, and from any binder.`}
                    confirmLabel="Remove"
                    onConfirm={remove}
                >
                    <Button
                        variant="ghost"
                        size="icon"
                        className="size-7 cursor-pointer text-destructive"
                        aria-label={`Delete ${card.name}`}
                        disabled={processing}
                    >
                        <Trash2 />
                    </Button>
                </ConfirmDialog>
            </div>
        </div>
    );
}
