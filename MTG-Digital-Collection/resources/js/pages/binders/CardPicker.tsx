// =================================
//  IMPORTS
// =================================
import { router } from "@inertiajs/react";
import { useEffect, useState } from "react";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { candidates } from "@/routes/binders";
import { store } from "@/routes/binders/cards";
import { type BinderCandidate } from "@/types";

// =================================
//  CONFIG
// =================================
const DELAY_MS = 250;

// =================================
//  TYPES
// =================================
type CardPickerProps = {
    binderId: number;
    page: number;
    row: number;
    column: number;
    onClose: () => void;
};

// =================================
//  EXPORT
// =================================
export default function CardPicker({
    binderId,
    page,
    row,
    column,
    onClose,
}: CardPickerProps) {
    // =================================
    //  CONSTS
    // =================================
    const [text, setText] = useState("");
    const [results, setResults] = useState<BinderCandidate[] | null>(null);
    const [error, setError] = useState<string>();
    const [processing, setProcessing] = useState(false);

    const q = text.trim();

    // =================================
    //  LOAD CARDS
    // =================================
    useEffect(() => {
        const controller = new AbortController();

        const timer = setTimeout(async () => {
            try {
                const response = await fetch(candidates.url({ query: { q } }), {
                    headers: { Accept: "application/json" },
                    signal: controller.signal,
                });

                if (!response.ok) throw new Error("Request failed");

                setResults(await response.json());
            } catch {
                if (!controller.signal.aborted) {
                    setError("Cards not available, try again later.");
                }
            }
        }, DELAY_MS);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [q]);

    // =================================
    //  FUNCTIONS
    // =================================
    function place(item: BinderCandidate) {
        router.post(
            store(binderId),
            { collection_card_id: item.id, page, row, column },
            {
                preserveScroll: true,
                onStart: () => setProcessing(true),
                onFinish: () => setProcessing(false),
                onSuccess: onClose,
                onError: (errors) => setError(Object.values(errors)[0]),
            },
        );
    }

    // =================================
    //  RENDER
    // =================================
    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>Choose a card</DialogTitle>
                    <DialogDescription>
                        Page {page}, row {row}, column {column}. Only cards with
                        a copy not yet in a binder.
                    </DialogDescription>
                </DialogHeader>

                <Input
                    type="search"
                    placeholder="Card name..."
                    aria-label="Card name"
                    value={text}
                    onChange={(event) => {
                        setText(event.target.value);
                        setError(undefined);
                    }}
                />

                {error && <p className="text-sm text-destructive">{error}</p>}
                {!results && !error && (
                    <p className="text-sm">Loading cards...</p>
                )}
                {results?.length === 0 && (
                    <p className="text-sm">
                        No free cards{q && ` for "${q}"`}: add them to a
                        collection from the search page.
                    </p>
                )}

                <ul className="grid gap-2">
                    {results?.map((item) => (
                        <li key={item.id}>
                            <button
                                type="button"
                                disabled={processing}
                                onClick={() => place(item)}
                                className={cn(
                                    "flex w-full cursor-pointer items-center gap-3 rounded-md border p-2 text-left hover:bg-accent",
                                    !item.is_owned && "opacity-60",
                                )}
                            >
                                {item.card.image_small && (
                                    <img
                                        src={item.card.image_small}
                                        alt=""
                                        className="w-12 rounded"
                                    />
                                )}
                                <span className="min-w-0 flex-1">
                                    <span className="block truncate text-sm font-medium">
                                        {item.card.name}
                                    </span>
                                    <span className="block text-xs text-muted-foreground">
                                        {item.card.set_name} #
                                        {item.card.collector_number} ·{" "}
                                        {item.finish} · {item.condition} ·{" "}
                                        {item.language.toUpperCase()}
                                    </span>
                                    <span className="block text-xs text-muted-foreground">
                                        {item.collection}
                                        {!item.is_owned && " · Missing"}
                                    </span>
                                </span>
                                <span className="shrink-0 text-sm">
                                    {item.quantity - item.in_binders} free
                                </span>
                            </button>
                        </li>
                    ))}
                </ul>
            </DialogContent>
        </Dialog>
    );
}
