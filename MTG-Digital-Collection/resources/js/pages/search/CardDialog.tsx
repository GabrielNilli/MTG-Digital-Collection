// =================================
//  IMPORTS
// =================================
import { useEffect, useState } from "react";
import { router } from "@inertiajs/react";
import { Button } from "@/components/ui/button";
import { version as versionRoute } from "@/routes/collections/cards";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { printings } from "@/routes/cards";
import { type CardSummary } from "@/types";
import { useCart } from "@/hooks/use-cart";

import AddToCollection from "./AddToCollection";

// =================================
//  TYPES
// =================================
type CardDialogProps = {
    card: CardSummary;
    itemId?: number;
    onClose: () => void;
};

// =================================
//  EXPORT
// =================================
export default function CardDialog({ card, itemId, onClose }: CardDialogProps) {
    // =================================
    //  CONSTS
    // =================================
    const [selected, setSelected] = useState(card);
    const [failed, setFailed] = useState(false);

    const [versions, setVersions] = useState<CardSummary[] | null>(
        card.oracle_id ? null : [card],
    );

    const [switching, setSwitching] = useState(false);

    const { add } = useCart();

    // =================================
    //  LOAD VERSIONS
    // =================================
    useEffect(() => {
        if (!card.oracle_id) return;

        const controller = new AbortController();

        async function loadVersions(oracleId: string) {
            try {
                const response = await fetch(printings.url(oracleId), {
                    headers: { Accept: "application/json" },
                    signal: controller.signal,
                });

                if (!response.ok) throw new Error("Request failed");

                setVersions(await response.json());
            } catch {
                if (!controller.signal.aborted) setFailed(true);
            }
        }

        void loadVersions(card.oracle_id);

        return () => controller.abort();
    }, [card.oracle_id]);

    // =================================
    //  FUNCTIONS
    // =================================
    function switchVersion(id: number, version: CardSummary) {
        setSelected(version);

        router.put(
            versionRoute(id),
            { scryfall_id: version.id },
            {
                preserveScroll: true,
                onStart: () => setSwitching(true),
                onFinish: () => setSwitching(false),
            },
        );
    }

    // =================================
    //  RENDER
    // =================================
    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
                <div className="grid gap-6 sm:grid-cols-2">
                    {selected.image_normal && (
                        <img
                            src={selected.image_normal}
                            alt={selected.name}
                            className="w-full rounded-lg"
                        />
                    )}

                    <div className="flex flex-col gap-4">
                        <DialogHeader>
                            <DialogTitle>{selected.name}</DialogTitle>
                            <DialogDescription>
                                {selected.type_line}
                            </DialogDescription>
                        </DialogHeader>

                        <div className="text-sm">
                            <p>
                                {selected.set_name} #{selected.collector_number}
                            </p>
                            <p className="capitalize">{selected.rarity}</p>
                            <p>Price: {formatPrice(selected.price_eur)}</p>
                            <p>Foil: {formatPrice(selected.price_eur_foil)}</p>
                        </div>

                        <AddToCollection card={selected} />

                        {itemId === undefined && (
                            <Button
                                variant="outline"
                                className="cursor-pointer"
                                onClick={() => {
                                    add(selected);
                                    onClose();
                                }}
                            >
                                Add to cart
                            </Button>
                        )}

                        {failed && (
                            <p className="text-sm text-destructive">
                                Versions not available, try again later.
                            </p>
                        )}
                        {!failed && !versions && (
                            <p className="text-sm">Loading versions...</p>
                        )}
                        {versions && (
                            <div>
                                <p className="mb-2 text-sm font-medium">
                                    Versions ({versions.length})
                                </p>
                                <ul className="max-h-60 overflow-y-auto rounded-md border">
                                    {versions.map((version) => (
                                        <li
                                            key={version.id}
                                            className={cn(
                                                "flex items-center hover:bg-accent",
                                                version.id === selected.id &&
                                                    "bg-accent",
                                            )}
                                        >
                                            <button
                                                type="button"
                                                aria-pressed={
                                                    version.id === selected.id
                                                }
                                                onClick={() =>
                                                    setSelected(version)
                                                }
                                                className="flex min-w-0 flex-1 cursor-pointer justify-between gap-2 px-3 py-2 text-left text-sm"
                                            >
                                                <span>
                                                    {version.set_name} #
                                                    {version.collector_number}
                                                </span>
                                                <span className="shrink-0 text-muted-foreground">
                                                    {versionPrice(version)}
                                                </span>
                                            </button>

                                            {itemId !== undefined && (
                                                <div className="w-20 shrink-0 pr-2 text-center">
                                                    {version.id === card.id ? (
                                                        <span className="text-xs text-muted-foreground">
                                                            Current
                                                        </span>
                                                    ) : (
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            className="h-7 w-full cursor-pointer px-2 text-xs"
                                                            aria-label={`Switch to ${version.set_name} #${version.collector_number}`}
                                                            disabled={switching}
                                                            onClick={() =>
                                                                switchVersion(
                                                                    itemId,
                                                                    version,
                                                                )
                                                            }
                                                        >
                                                            Switch
                                                        </Button>
                                                    )}
                                                </div>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}

// =================================
//  HELPERS
// =================================
function formatPrice(price: string | null) {
    return price ? `€${price}` : "-";
}

function versionPrice(card: CardSummary) {
    if (card.price_eur) return formatPrice(card.price_eur);
    if (card.price_eur_foil) return `${formatPrice(card.price_eur_foil)} foil`;

    return "-";
}
