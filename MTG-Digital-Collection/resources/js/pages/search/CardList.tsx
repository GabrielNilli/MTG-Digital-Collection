// =================================
//  IMPORTS
// =================================
import { useState } from "react";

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

                <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-6">
                    {cards.map((card) => (
                        <button
                            key={card.id}
                            type="button"
                            onClick={() => setSelected(card)}
                            className="cursor-pointer self-start text-left"
                        >
                            {card.image_normal && (
                                <img
                                    src={card.image_normal}
                                    alt={card.name}
                                    loading="lazy"
                                    className="w-full rounded-lg"
                                />
                            )}
                            <span className="mt-2 block text-sm">
                                {card.name}
                            </span>
                        </button>
                    ))}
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
