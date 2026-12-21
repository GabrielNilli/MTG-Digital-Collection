// =================================
//  IMPORTS
// =================================
import { CardSummary } from "@/types";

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
    //  ERRORS HANDLING
    // =================================
    if (error) return <p className="p-4 text-destructive">{error}</p>;
    if (query === "") return null;
    if (cards.length === 0) {
        return <p className="p-4">No cards found for "{query}"</p>;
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
                        <div key={card.id}>
                            {card.image_normal && (
                                <img
                                    src={card.image_normal}
                                    alt={card.name}
                                    loading="lazy"
                                    className="w-full rounded-lg"
                                />
                            )}
                            <p className="mt-2 text-sm">{card.name}</p>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}
