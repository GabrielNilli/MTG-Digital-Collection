// =================================
//  IMPORTS
// =================================
import { Deferred, Head, router } from "@inertiajs/react";
import { ArrowLeft, RotateCcw, ShoppingCart } from "lucide-react";
import { type ReactNode, useState } from "react";

import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import { cardPrice } from "@/lib/card-price";
import { search } from "@/routes";
import { type CardCopy, type CardDetails, type CardSummary } from "@/types";

import RarityBadge from "../components/general/RarityBadge";
import SectionHeading from "../components/general/SectionHeading";
import AddCopy from "./AddCopy";
import CardText from "./CardText";
import CopiesTable from "./CopiesTable";
import Printings from "./Printings";
import EditCopy from "./EditCopy";

// =================================
//  TYPES
// =================================
type Props = {
    card: CardSummary;
    details: CardDetails;
    copies: CardCopy[];
    printings?: CardSummary[];
    binderId: number | null;
};

// =================================
//  STAT
// =================================
type StatProps = {
    label: string;
    value: string;
    children?: ReactNode;
};

function Stat({ label, value, children }: StatProps) {
    return (
        <div className="min-w-0 rounded-md border bg-card p-3">
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="mt-1 truncate font-medium" title={value}>
                {value}
            </p>
            {children && (
                <p className="truncate font-mono text-xs text-muted-foreground">
                    {children}
                </p>
            )}
        </div>
    );
}

// =================================
//  EXPORT
// =================================
export default function CardShow({
    card,
    details,
    copies,
    printings,
    binderId,
}: Props) {
    // =================================
    //  CONSTS
    // =================================
    const [showBack, setShowBack] = useState(false);
    const { items, add } = useCart();

    const inCart = items.find((item) => item.card.id === card.id)?.quantity;

    const owned = copies.filter((copy) => copy.is_owned);
    const ownedCount = owned.reduce((sum, copy) => sum + copy.quantity, 0);
    const value = owned.reduce(
        (sum, copy) => sum + copy.quantity * (copy.price ?? 0),
        0,
    );

    const ownedByPrinting: Record<string, number> = {};
    for (const copy of owned) {
        ownedByPrinting[copy.card.id] =
            (ownedByPrinting[copy.card.id] ?? 0) + copy.quantity;
    }

    const binders = [
        ...new Set(
            copies.flatMap((copy) => copy.placements.map((p) => p.binder)),
        ),
    ];

    const image = showBack ? card.image_back_normal : card.image_normal;
    const subtitle = [card.set_name, card.type_line]
        .filter(Boolean)
        .join(" · ");

    // =================================
    //  FUNCTIONS
    // =================================
    function goBack() {
        if (window.history.length > 1) {
            window.history.back();
        } else {
            router.visit(search());
        }
    }

    // =================================
    //  RENDER
    // =================================
    return (
        <>
            <Head title={card.name} />

            <div className="space-y-6 p-4 pb-12 md:pt-6">
                <button
                    type="button"
                    onClick={goBack}
                    className="inline-flex cursor-pointer items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                >
                    <ArrowLeft className="size-4" />
                    Back
                </button>

                <header className="flex flex-col gap-4 border-b pb-5 md:flex-row md:items-end md:justify-between">
                    <div className="min-w-0">
                        <p className="flex items-center gap-2 font-mono text-xs text-muted-foreground uppercase">
                            {card.set_code} · #{card.collector_number}
                            <RarityBadge rarity={card.rarity} />
                        </p>
                        <h1 className="mt-1 font-serif text-3xl font-semibold tracking-tight md:text-4xl">
                            {card.name}
                        </h1>
                        {subtitle && (
                            <p className="mt-1 text-sm text-muted-foreground">
                                {subtitle}
                            </p>
                        )}
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-2">
                        <Button
                            variant="outline"
                            className="cursor-pointer"
                            onClick={() => add(card)}
                        >
                            <ShoppingCart />
                            {inCart ? `In cart (${inCart})` : "Add to cart"}
                        </Button>
                        <EditCopy
                            copies={copies}
                            card={card}
                            printings={printings ?? []}
                        />
                        <AddCopy
                            card={card}
                            binderId={binderId ?? undefined}
                        />{" "}
                    </div>
                </header>

                <div className="grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)] xl:grid-cols-[20rem_minmax(0,1fr)]">
                    <div className="mx-auto w-full max-w-xs space-y-3 lg:max-w-none">
                        {image && (
                            <img
                                src={image}
                                alt={
                                    showBack ? `${card.name}, back` : card.name
                                }
                                className="w-full rounded-[4.75%/3.5%]"
                            />
                        )}
                        {card.has_back_face && (
                            <Button
                                variant="outline"
                                size="sm"
                                className="w-full cursor-pointer"
                                onClick={() => setShowBack(!showBack)}
                            >
                                <RotateCcw />
                                {showBack ? "Show the front" : "Show the back"}
                            </Button>
                        )}
                        <CardText card={card} details={details} />
                    </div>

                    <div className="min-w-0 space-y-8">
                        <section>
                            <SectionHeading title="In your archive" />
                            <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
                                <Stat
                                    label="Owned"
                                    value={`${ownedCount} ${ownedCount === 1 ? "copy" : "copies"}`}
                                />
                                <Stat label="Price" value={cardPrice(card)}>
                                    {card.price_eur &&
                                        card.price_eur_foil &&
                                        `Foil €${card.price_eur_foil}`}
                                </Stat>
                                <Stat
                                    label="Your copies are worth"
                                    value={`€${value.toFixed(2)}`}
                                />
                                <Stat
                                    label="Binders"
                                    value={
                                        binders.length > 0
                                            ? binders.join(", ")
                                            : "None"
                                    }
                                />
                            </div>
                        </section>

                        <section>
                            <SectionHeading title="Printings" />
                            <Deferred
                                data="printings"
                                fallback={
                                    <p className="text-sm text-muted-foreground">
                                        Loading the printings...
                                    </p>
                                }
                                rescue={
                                    <p className="text-sm text-destructive">
                                        Printings not available, try again
                                        later.
                                    </p>
                                }
                            >
                                <Printings
                                    printings={printings ?? []}
                                    currentId={card.id}
                                    owned={ownedByPrinting}
                                />
                            </Deferred>
                        </section>

                        <section>
                            <SectionHeading title="Your copies" />
                            {copies.length > 0 ? (
                                <CopiesTable copies={copies} card={card} />
                            ) : (
                                <p className="text-sm text-muted-foreground">
                                    You don't have this card yet, in any
                                    printing.
                                </p>
                            )}
                        </section>
                    </div>
                </div>
            </div>
        </>
    );
}
