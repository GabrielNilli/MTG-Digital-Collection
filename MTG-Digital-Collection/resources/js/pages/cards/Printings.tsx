// =================================
//  IMPORTS
// =================================
import { Link } from "@inertiajs/react";
import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";
import { show } from "@/routes/cards";
import { type CardSummary } from "@/types";

import RarityBadge from "../components/general/RarityBadge";

// =================================
//  TYPES
// =================================
type PrintingsProps = {
    printings: CardSummary[];
    currentId: string;
    owned: Record<string, number>;
};

// =================================
//  EXPORT
// =================================
export default function Printings({
    printings,
    currentId,
    owned,
}: PrintingsProps) {
    // =================================
    //  CONSTS
    // =================================
    const listRef = useRef<HTMLDivElement>(null);
    const currentRef = useRef<HTMLTableRowElement>(null);

    useEffect(() => {
        const list = listRef.current;
        const row = currentRef.current;
        if (!list || !row) return;

        const offset =
            row.getBoundingClientRect().top - list.getBoundingClientRect().top;
        list.scrollTop += offset - (list.clientHeight - row.clientHeight) / 2;
    }, [currentId]);

    // =================================
    //  RENDER
    // =================================
    return (
        <div
            ref={listRef}
            className="@container max-h-96 overflow-y-auto rounded-md border bg-card"
        >
            <table className="w-full table-fixed text-sm">
                <thead className="sticky top-0 z-10 bg-card text-left text-xs text-muted-foreground shadow-[inset_0_-1px_0_var(--color-border)]">
                    <tr>
                        <th className="px-4 py-2 font-medium">Set</th>
                        <th className="hidden w-32 px-4 py-2 font-medium @xl:table-cell">
                            Number
                        </th>
                        <th className="hidden w-24 px-4 py-2 font-medium @2xl:table-cell">
                            Rarity
                        </th>
                        <th className="w-24 px-4 py-2 text-right font-medium">
                            Price
                        </th>
                        <th className="hidden w-24 px-4 py-2 text-right font-medium @md:table-cell">
                            Foil
                        </th>
                        <th className="w-20 px-4 py-2 text-right font-medium">
                            Yours
                        </th>
                    </tr>
                </thead>
                <tbody className="divide-y">
                    {printings.map((printing) => {
                        const isCurrent = printing.id === currentId;
                        const yours = owned[printing.id] ?? 0;
                        const number = `${printing.set_code} #${printing.collector_number}`;

                        return (
                            <tr
                                key={printing.id}
                                ref={isCurrent ? currentRef : undefined}
                                className={cn(
                                    "relative hover:bg-accent/50",
                                    isCurrent &&
                                        "bg-primary/10 hover:bg-primary/10",
                                )}
                            >
                                <td className="px-4 py-2">
                                    <Link
                                        href={show(printing.id, {
                                            mergeQuery: {},
                                        })}
                                        replace
                                        preserveScroll
                                        aria-current={
                                            isCurrent ? "page" : undefined
                                        }
                                        className={cn(
                                            "flex items-center gap-2 after:absolute after:inset-0",
                                            isCurrent && "font-medium",
                                        )}
                                    >
                                        {printing.set_icon && (
                                            <img
                                                src={printing.set_icon}
                                                alt=""
                                                className="size-4 shrink-0 dark:invert"
                                            />
                                        )}
                                        <span className="min-w-0">
                                            <span className="block truncate">
                                                {printing.set_name}
                                            </span>
                                            <span className="block font-mono text-[11px] text-muted-foreground uppercase @xl:hidden">
                                                {number}
                                            </span>
                                        </span>
                                    </Link>
                                </td>
                                <td className="hidden truncate px-4 py-2 font-mono text-xs uppercase @xl:table-cell">
                                    {number}
                                </td>
                                <td className="hidden px-4 py-2 @2xl:table-cell">
                                    <RarityBadge rarity={printing.rarity} />
                                </td>
                                <td className="px-4 py-2 text-right font-mono text-xs">
                                    {printing.price_eur
                                        ? `€${printing.price_eur}`
                                        : "-"}
                                </td>
                                <td className="hidden px-4 py-2 text-right font-mono text-xs @md:table-cell">
                                    {printing.price_eur_foil
                                        ? `€${printing.price_eur_foil}`
                                        : "-"}
                                </td>
                                <td
                                    className={cn(
                                        "px-4 py-2 text-right font-mono text-xs",
                                        yours > 0
                                            ? "text-success"
                                            : "text-muted-foreground",
                                    )}
                                >
                                    {yours > 0 ? `${yours}×` : "-"}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}
