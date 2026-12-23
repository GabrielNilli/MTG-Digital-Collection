// =================================
//  IMPORTS
// =================================
import { useCart } from "@/hooks/use-cart";
import { type CardSummary } from "@/types";

import ResultCard from "./ResultCard";

// =================================
//  TYPES
// =================================
type CardListProps = {
    query: string;
    error: string | null;
    cards: CardSummary[];
    owned: Record<string, number>;
    ownedIn: Record<string, string[]>;
};

// =================================
//  EXPORT
// =================================
export default function CardList({
    query,
    error,
    cards,
    owned,
    ownedIn,
}: CardListProps) {
    // =================================
    //  CONSTS
    // =================================
    const { items, add } = useCart();

    // =================================
    //  ERRORS HANDLING
    // =================================
    if (error) return <p className="text-sm text-destructive">{error}</p>;
    if (cards.length === 0) {
        return (
            <p className="text-sm text-muted-foreground">
                No cards found{query && ` for "${query}"`}.
            </p>
        );
    }

    // =================================
    //  RENDER
    // =================================
    return (
        <div className="grid grid-cols-2 gap-4 @2xl:grid-cols-3 @4xl:grid-cols-4 @6xl:grid-cols-6">
            {cards.map((card) => (
                <ResultCard
                    key={card.id}
                    card={card}
                    owned={
                        owned[card.id] ??
                        (card.oracle_id ? (owned[card.oracle_id] ?? 0) : 0)
                    }
                    ownedIn={ownedIn[card.id] ?? []}
                    inCart={
                        items.find((item) => item.card.id === card.id)
                            ?.quantity ?? 0
                    }
                    onAdd={() => add(card)}
                />
            ))}
        </div>
    );
}
