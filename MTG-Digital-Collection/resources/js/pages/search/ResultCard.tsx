// =================================
//  IMPORTS
// =================================
import { Link } from "@inertiajs/react";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cardPrice } from "@/lib/card-price";
import { show } from "@/routes/cards";
import { type CardSummary } from "@/types";

import RarityBadge from "../components/general/RarityBadge";

// =================================
//  TYPES
// =================================
type ResultCardProps = {
    card: CardSummary;
    owned: number;
    ownedIn: string[];
    inCart: number;
    onAdd: () => void;
};

// =================================
//  EXPORT
// =================================
export default function ResultCard({
    card,
    owned,
    ownedIn,
    inCart,
    onAdd,
}: ResultCardProps) {
    // =================================
    //  CONSTS
    // =================================
    const image = card.image_art_crop ?? card.image_normal;

    // =================================
    //  RENDER
    // =================================
    return (
        <div className="flex flex-col overflow-hidden rounded-md border bg-card">
            <Link
                href={show(card.id)}
                className="flex w-full flex-col text-left hover:bg-accent/50"
            >
                <div className="aspect-[4/3] w-full overflow-hidden bg-muted">
                    {image && (
                        <img
                            src={image}
                            alt=""
                            loading="lazy"
                            className="size-full object-cover"
                        />
                    )}
                </div>

                <div className="flex w-full flex-col gap-1 p-3">
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-muted-foreground uppercase">
                        <span className="truncate">
                            {card.set_code} · #{card.collector_number}
                        </span>
                        <RarityBadge
                            rarity={card.rarity}
                            className="shrink-0"
                        />
                    </div>
                    <p className="truncate text-sm font-medium">{card.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                        {card.type_line}
                    </p>
                </div>
            </Link>

            <div className="mt-auto flex items-center justify-between gap-2 border-t px-3 py-2">
                <div className="min-w-0 font-mono text-xs">
                    <p className="truncate">{cardPrice(card)}</p>
                    {owned > 0 ? (
                        <p className="text-success">{owned}× owned</p>
                    ) : ownedIn.length > 0 ? (
                        <p
                            className="truncate text-muted-foreground"
                            title={`Owned in ${ownedIn.join(", ")}`}
                        >
                            Owned in {ownedIn.join(", ")}
                        </p>
                    ) : (
                        <p className="text-muted-foreground">Not owned</p>
                    )}
                </div>

                <Button
                    variant={inCart > 0 ? "outline" : "default"}
                    size="sm"
                    className="h-7 shrink-0 cursor-pointer px-2"
                    aria-label={
                        inCart > 0
                            ? `Add one more ${card.name} to the cart, ${inCart} in the cart`
                            : `Add ${card.name} to the cart`
                    }
                    onClick={onAdd}
                >
                    <Plus />
                    Cart{inCart > 0 && ` (${inCart})`}
                </Button>
            </div>
        </div>
    );
}
