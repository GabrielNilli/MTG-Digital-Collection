// =================================
//  IMPORTS
// =================================
import { router } from "@inertiajs/react";
import { ArrowDownToLine, CirclePlus, Move, X } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { destroy } from "@/routes/binders/cards";
import { type BinderSlot } from "@/types";

// =================================
//  TYPES
// =================================
type PocketProps = {
    slot?: BinderSlot;
    // Its number on the page, from 1
    number: number;
    label: string;
    // The card being moved, if there is one
    moving: BinderSlot | null;
    // Empty pocket: choose a card. Full: open it. While moving: move here
    onSelect: () => void;
    onMove: () => void;
};

// =================================
//  EXPORT
// =================================
export default function Pocket({
    slot,
    number,
    label,
    moving,
    onSelect,
    onMove,
}: PocketProps) {
    // =================================
    //  CONSTS
    // =================================
    const [processing, setProcessing] = useState(false);
    const isMoving = slot !== undefined && moving?.id === slot.id;

    // 1 -> "01", like the numbers printed on binder pages
    const pocket = String(number).padStart(2, "0");

    // =================================
    //  FUNCTIONS
    // =================================
    function takeOut(id: number) {
        router.delete(destroy(id), {
            preserveScroll: true,
            onStart: () => setProcessing(true),
            onFinish: () => setProcessing(false),
        });
    }

    function describe(card: BinderSlot) {
        if (!moving) return `Open ${card.card.name}, ${label}`;
        if (isMoving) return `Stop moving ${card.card.name}`;

        return `Swap ${moving.card.name} with ${card.card.name}, ${label}`;
    }

    // =================================
    //  RENDER
    // =================================
    if (!slot) {
        return (
            <button
                type="button"
                aria-label={
                    moving
                        ? `Move ${moving.card.name} here, ${label}`
                        : `Empty pocket, ${label}`
                }
                onClick={onSelect}
                className={cn(
                    "flex aspect-[4/5] cursor-pointer flex-col items-center justify-center gap-1 rounded-md border border-dashed bg-card/50 text-muted-foreground hover:bg-accent",
                    moving && "border-primary text-primary",
                )}
            >
                {moving ? (
                    <ArrowDownToLine className="size-5" />
                ) : (
                    <CirclePlus className="size-5" />
                )}
                <span className="text-xs">
                    {moving ? "Move here" : "Add card"}
                </span>
                <span className="font-mono text-[10px]">Pocket #{pocket}</span>
            </button>
        );
    }

    const { card } = slot;
    const image = card.image_art_crop ?? card.image_normal;

    return (
        <div
            className={cn(
                "flex aspect-[4/5] flex-col overflow-hidden rounded-md border bg-card",
                !slot.is_owned && "opacity-50",
                isMoving && "ring-2 ring-primary",
            )}
        >
            <button
                type="button"
                aria-label={describe(slot)}
                aria-pressed={moving ? isMoving : undefined}
                onClick={onSelect}
                className="flex min-h-0 flex-1 cursor-pointer flex-col text-left hover:bg-accent/50"
            >
                <div className="min-h-0 w-full flex-1 bg-muted">
                    {image && (
                        <img
                            src={image}
                            alt=""
                            loading="lazy"
                            className="size-full object-cover"
                        />
                    )}
                </div>

                <div className="w-full space-y-0.5 px-2 py-1.5">
                    <div className="flex items-center justify-between gap-1 font-mono text-[10px] text-muted-foreground uppercase">
                        <span className="truncate">
                            #{pocket} · {card.set_code}
                        </span>
                        <Badge
                            variant="outline"
                            className={cn(
                                "rounded-sm px-1 py-0 text-[10px]",
                                slot.finish !== "nonfoil" &&
                                    "border-foil/40 bg-foil/10 text-foil",
                            )}
                        >
                            {slot.finish !== "nonfoil"
                                ? slot.finish
                                : slot.condition}
                        </Badge>
                    </div>
                    <p className="truncate text-xs font-medium sm:text-sm">
                        {card.name}
                    </p>
                </div>
            </button>

            <div className="flex h-8 items-center justify-between gap-1 border-t px-2">
                <span className="font-mono text-xs">
                    {slot.price !== null ? `€${slot.price.toFixed(2)}` : "-"}
                </span>

                {!moving && (
                    <span className="flex">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="size-6 cursor-pointer"
                            aria-label={`Move ${card.name}, ${label}`}
                            disabled={processing}
                            onClick={onMove}
                        >
                            <Move />
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="size-6 cursor-pointer"
                            aria-label={`Take ${card.name} out, ${label}`}
                            disabled={processing}
                            onClick={() => takeOut(slot.id)}
                        >
                            <X />
                        </Button>
                    </span>
                )}
            </div>
        </div>
    );
}
