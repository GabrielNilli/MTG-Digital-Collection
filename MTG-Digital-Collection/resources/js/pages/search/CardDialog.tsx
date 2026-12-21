// =================================
//  IMPORTS
// =================================
import { useEffect, useState } from "react";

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

import AddToCollection from "./AddToCollection";

// =================================
//  TYPES
// =================================
type CardDialogProps = {
    card: CardSummary;
    onClose: () => void;
};

// =================================
//  EXPORT
// =================================
export default function CardDialog({ card, onClose }: CardDialogProps) {
    // =================================
    //  CONSTS
    // =================================
    const [selected, setSelected] = useState(card);
    const [failed, setFailed] = useState(false);

    const [versions, setVersions] = useState<CardSummary[] | null>(
        card.oracle_id ? null : [card],
    );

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
                                        <li key={version.id}>
                                            <button
                                                type="button"
                                                aria-pressed={
                                                    version.id === selected.id
                                                }
                                                onClick={() =>
                                                    setSelected(version)
                                                }
                                                className={cn(
                                                    "flex w-full cursor-pointer justify-between gap-2 px-3 py-2 text-left text-sm hover:bg-accent",
                                                    version.id ===
                                                        selected.id &&
                                                        "bg-accent",
                                                )}
                                            >
                                                <span>
                                                    {version.set_name} #
                                                    {version.collector_number}
                                                </span>
                                                <span className="shrink-0 text-muted-foreground">
                                                    {formatPrice(
                                                        version.price_eur,
                                                    )}
                                                </span>
                                            </button>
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
