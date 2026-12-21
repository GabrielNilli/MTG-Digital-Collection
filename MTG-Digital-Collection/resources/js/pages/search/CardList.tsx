// =================================
//  IMPORTS
// =================================
import { Plus } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import { type CardSummary } from "@/types";

import CardDialog from "./CardDialog";

// =================================
//  TYPES
// =================================
type CardListProps = {
    query: string;
    total: number;
    error: string | null;
    cards: CardSummary[];
};

// =================================
//  EXPORT
// =================================
export default function CardList({
    query,
    total,
    error,
    cards,
}: CardListProps) {
    // =================================
    //  CONSTS
    // =================================
    const [selected, setSelected] = useState<CardSummary | null>(null);
    const { items, add } = useCart();

    // =================================
    //  ERRORS HANDLING
    // =================================
    if (error) return <p className="p-4 text-destructive">{error}</p>;
    if (cards.length === 0) {
        return (
            <p className="p-4">No cards found{query && ` for "${query}"`}</p>
        );
    }

    // =================================
    //  RENDER
    // =================================
    return (
        <>
            <div className="p-4">
                <p className="mb-4">{total} cards found!</p>

                <div className="grid grid-cols-2 gap-4 @xl:grid-cols-4 @4xl:grid-cols-6">
                    {cards.map((card) => {
                        const inCart = items.find(
                            (item) => item.card.id === card.id,
                        );

                        return (
                            <div key={card.id} className="relative self-start">
                                <button
                                    type="button"
                                    onClick={() => setSelected(card)}
                                    className="w-full cursor-pointer text-left"
                                >
                                    {card.image_normal && (
                                        <img
                                            src={card.image_normal}
                                            alt={card.name}
                                            loading="lazy"
                                            className="w-full rounded-lg"
                                        />
                                    )}
                                    <span className="mt-2 block min-h-8 pr-10 text-sm">
                                        {card.name}
                                    </span>
                                </button>

                                <Button
                                    variant={inCart ? "default" : "outline"}
                                    size="icon"
                                    className="absolute right-0 bottom-0 size-8 cursor-pointer"
                                    aria-label={`Add ${card.name} to cart`}
                                    onClick={() => add(card)}
                                >
                                    {inCart ? inCart.quantity : <Plus />}
                                </Button>
                            </div>
                        );
                    })}
                </div>
            </div>

            {selected && (
                <CardDialog
                    key={selected.id}
                    card={selected}
                    onClose={() => setSelected(null)}
                />
            )}
        </>
    );
}
