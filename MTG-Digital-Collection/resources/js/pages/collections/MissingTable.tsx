// =================================
//  IMPORTS
// =================================
import { Link, router } from "@inertiajs/react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { show } from "@/routes/collections";
import { show as cardShow } from "@/routes/cards";
import { owned } from "@/routes/collections/cards";
import { type MissingCard } from "@/types";

import RarityBadge from "../components/general/RarityBadge";

// =================================
//  TYPES
// =================================
type MissingTableProps = {
    cards: MissingCard[];
    total: number;
};

// =================================
//  EXPORT
// =================================
export default function MissingTable({ cards, total }: MissingTableProps) {
    // =================================
    //  CONSTS
    // =================================
    const [marking, setMarking] = useState<number | null>(null);

    // =================================
    //  FUNCTIONS
    // =================================
    function markFound(card: MissingCard) {
        router.put(
            owned(card.id),
            { is_owned: true },
            {
                preserveScroll: true,
                onStart: () => setMarking(card.id),
                onFinish: () => setMarking(null),
            },
        );
    }

    // =================================
    //  RENDER
    // =================================
    return (
        <section>
            <div className="mb-3 flex items-baseline justify-between gap-2">
                <h2 className="font-serif text-xl font-semibold">
                    Missing cards
                </h2>
                <span className="font-mono text-xs text-muted-foreground">
                    {cards.length} shown of {total}
                </span>
            </div>

            <div className="overflow-x-auto rounded-md border bg-card">
                <table className="w-full text-sm">
                    <thead className="border-b text-left text-xs text-muted-foreground">
                        <tr>
                            <th className="px-4 py-2 font-medium">Number</th>
                            <th className="px-4 py-2 font-medium">Card</th>
                            <th className="px-4 py-2 font-medium">
                                Collection
                            </th>
                            <th className="px-4 py-2 font-medium">Rarity</th>
                            <th className="px-4 py-2 text-right font-medium">
                                Price
                            </th>
                            <th className="px-4 py-2 text-right font-medium">
                                <span className="sr-only">Action</span>
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {cards.map((item) => (
                            <tr key={item.id}>
                                <td className="px-4 py-2 font-mono text-xs whitespace-nowrap text-muted-foreground uppercase">
                                    {item.card.set_code} #
                                    {item.card.collector_number}
                                </td>
                                <td className="px-4 py-2 whitespace-nowrap">
                                    <Link
                                        href={cardShow(item.card.id)}
                                        className="hover:underline"
                                    >
                                        {item.card.name}
                                    </Link>
                                    {item.quantity > 1 && (
                                        <span className="font-mono text-xs text-muted-foreground">
                                            {" "}
                                            ×{item.quantity}
                                        </span>
                                    )}
                                </td>
                                <td className="px-4 py-2 whitespace-nowrap">
                                    <Link
                                        href={show(item.collection.id, {
                                            query: { filter: "missing" },
                                        })}
                                        className="text-muted-foreground hover:underline"
                                    >
                                        {item.collection.name}
                                    </Link>
                                </td>
                                <td className="px-4 py-2">
                                    <RarityBadge rarity={item.card.rarity} />
                                </td>
                                <td className="px-4 py-2 text-right font-mono text-xs whitespace-nowrap">
                                    {item.price !== null
                                        ? `€${item.price.toFixed(2)}`
                                        : "-"}
                                </td>
                                <td className="px-4 py-2 text-right">
                                    <Button
                                        variant="link"
                                        size="sm"
                                        className="h-auto cursor-pointer p-0"
                                        aria-label={`Mark ${item.card.name} as found`}
                                        disabled={marking === item.id}
                                        onClick={() => markFound(item)}
                                    >
                                        Mark found
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </section>
    );
}
