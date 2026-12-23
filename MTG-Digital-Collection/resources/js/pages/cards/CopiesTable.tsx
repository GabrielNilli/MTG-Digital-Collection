// =================================
//  IMPORTS
// =================================
import { Link, router } from "@inertiajs/react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { show as binderShow } from "@/routes/binders";
import { show } from "@/routes/cards";
import { show as collectionShow } from "@/routes/collections";
import { version } from "@/routes/collections/cards";
import { type CardCopy, type CardSummary } from "@/types";

// =================================
//  TYPES
// =================================
type CopiesTableProps = {
    copies: CardCopy[];
    card: CardSummary;
};

// =================================
//  EXPORT
// =================================
export default function CopiesTable({ copies, card }: CopiesTableProps) {
    // =================================
    //  CONSTS
    // =================================
    const [switching, setSwitching] = useState<number | null>(null);

    // =================================
    //  FUNCTIONS
    // =================================
    function switchVersion(copy: CardCopy) {
        router.put(
            version(copy.id),
            { scryfall_id: card.id },
            {
                preserveScroll: true,
                onStart: () => setSwitching(copy.id),
                onFinish: () => setSwitching(null),
            },
        );
    }

    // =================================
    //  RENDER
    // =================================
    return (
        <div className="overflow-x-auto rounded-md border bg-card">
            <table className="w-full text-sm">
                <thead className="border-b text-left text-xs text-muted-foreground">
                    <tr>
                        <th className="px-4 py-2 font-medium">Printing</th>
                        <th className="px-4 py-2 font-medium">Condition</th>
                        <th className="px-4 py-2 font-medium">Finish</th>
                        <th className="px-4 py-2 font-medium">Language</th>
                        <th className="px-4 py-2 font-medium">Where</th>
                        <th className="px-4 py-2 text-right font-medium">
                            Copies
                        </th>
                        <th className="px-4 py-2 text-right font-medium">
                            Value
                        </th>
                        <th className="px-4 py-2 text-right font-medium">
                            <span className="sr-only">Action</span>
                        </th>
                    </tr>
                </thead>
                <tbody className="divide-y">
                    {copies.map((copy) => {
                        const printing = `${copy.card.set_code} #${copy.card.collector_number}`;
                        const isThisPrinting = copy.card.id === card.id;

                        return (
                            <tr key={copy.id} className="align-top">
                                <td className="px-4 py-2 font-mono text-xs whitespace-nowrap uppercase">
                                    {isThisPrinting ? (
                                        printing
                                    ) : (
                                        <Link
                                            href={show(copy.card.id, {
                                                mergeQuery: {},
                                            })}
                                            className="text-muted-foreground hover:text-foreground hover:underline"
                                        >
                                            {printing}
                                        </Link>
                                    )}
                                </td>
                                <td className="px-4 py-2">
                                    <Badge
                                        variant="outline"
                                        className="rounded-sm px-1 py-0 font-mono text-[10px]"
                                    >
                                        {copy.condition}
                                    </Badge>
                                </td>
                                <td className="px-4 py-2">
                                    {copy.finish === "nonfoil" ? (
                                        <span className="text-xs text-muted-foreground">
                                            Normal
                                        </span>
                                    ) : (
                                        <Badge
                                            variant="outline"
                                            className="rounded-sm border-foil/40 bg-foil/10 px-1 py-0 font-mono text-[10px] text-foil uppercase"
                                        >
                                            {copy.finish}
                                        </Badge>
                                    )}
                                </td>
                                <td className="px-4 py-2 font-mono text-xs uppercase">
                                    {copy.language}
                                </td>
                                <td className="px-4 py-2 text-xs">
                                    <Link
                                        href={collectionShow(
                                            copy.collection.id,
                                        )}
                                        className="whitespace-nowrap hover:underline"
                                    >
                                        {copy.collection.name}
                                    </Link>
                                    {copy.placements.map((placement) => (
                                        <Link
                                            key={`${placement.binder_id}-${placement.page}-${placement.pocket}`}
                                            href={binderShow(
                                                placement.binder_id,
                                                {
                                                    query: {
                                                        page: placement.page,
                                                    },
                                                },
                                            )}
                                            className="block whitespace-nowrap text-muted-foreground hover:text-foreground hover:underline"
                                        >
                                            {placement.binder} · p.&nbsp;
                                            {placement.page} · #
                                            {String(placement.pocket).padStart(
                                                2,
                                                "0",
                                            )}
                                        </Link>
                                    ))}
                                </td>
                                <td className="px-4 py-2 text-right font-mono text-xs whitespace-nowrap">
                                    {copy.quantity}×
                                    {!copy.is_owned && (
                                        <span className="block text-primary">
                                            missing
                                        </span>
                                    )}
                                </td>
                                <td className="px-4 py-2 text-right font-mono text-xs whitespace-nowrap">
                                    {copy.price !== null
                                        ? `€${(copy.price * copy.quantity).toFixed(2)}`
                                        : "-"}
                                </td>
                                <td className="px-4 py-2 text-right">
                                    {" "}
                                    {!isThisPrinting && (
                                        <Button
                                            variant="link"
                                            size="sm"
                                            className="h-auto cursor-pointer p-0 whitespace-nowrap"
                                            aria-label={`Use this printing for the ${printing.toUpperCase()} copy in ${copy.collection.name}`}
                                            disabled={switching === copy.id}
                                            onClick={() => switchVersion(copy)}
                                        >
                                            Use this printing
                                        </Button>
                                    )}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}
