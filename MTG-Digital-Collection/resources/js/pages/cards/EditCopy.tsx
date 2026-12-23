// =================================
//  IMPORTS
// =================================
import { Form, usePage } from "@inertiajs/react";
import { Pencil } from "lucide-react";
import { useState } from "react";

import InputError from "@/components/input-error";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { update } from "@/routes/collections/cards";
import { type CardCopy, type CardFinish, type CardSummary } from "@/types";

import { CONDITIONS, LANGUAGES, SELECT_CLASS } from "../search/options";

// =================================
//  CONFIG
// =================================
const FINISHES: { value: CardFinish; label: string }[] = [
    { value: "nonfoil", label: "Normal" },
    { value: "foil", label: "Foil" },
    { value: "etched", label: "Etched" },
];

// =================================
//  TYPES
// =================================
type EditCopyProps = {
    copies: CardCopy[];
    card: CardSummary;
    printings: CardSummary[];
};

type CopyFormProps = {
    copy: CardCopy;
    printings: CardSummary[];
    onSuccess: () => void;
};

type PageProps = {
    collections: { id: number; name: string }[];
};

// =================================
//  FUNCTIONS
// =================================
function finishesOf(printing?: CardSummary) {
    const finishes = FINISHES.filter(
        (option) => !printing || printing.finishes.includes(option.value),
    );

    return finishes.length > 0 ? finishes : FINISHES;
}

function printingOf(copy: CardCopy) {
    return `${copy.card.set_code} #${copy.card.collector_number}`.toUpperCase();
}

// =================================
//  FORM
// =================================
function CopyForm({ copy, printings, onSuccess }: CopyFormProps) {
    // =================================
    //  CONSTS
    // =================================
    const { collections } = usePage<PageProps>().props;

    const [printingId, setPrintingId] = useState(copy.card.id);
    const [finish, setFinish] = useState<string>(copy.finish);

    const finishes = finishesOf(printings.find((p) => p.id === printingId));
    const hasCurrent = printings.some((p) => p.id === copy.card.id);

    const minQuantity = Math.max(1, copy.placements.length);

    // =================================
    //  FUNCTIONS
    // =================================
    function changePrinting(id: string) {
        setPrintingId(id);

        const options = finishesOf(printings.find((p) => p.id === id));

        if (!options.some((option) => option.value === finish)) {
            setFinish(options[0].value);
        }
    }

    // =================================
    //  RENDER
    // =================================
    return (
        <Form
            {...update.form(copy.id)}
            options={{ preserveScroll: true }}
            onSuccess={onSuccess}
            className="grid grid-cols-2 gap-4"
        >
            {({ processing, errors }) => (
                <>
                    <div className="col-span-2 grid gap-2">
                        <Label htmlFor="scryfall_id">Printing</Label>
                        <select
                            id="scryfall_id"
                            name="scryfall_id"
                            value={printingId}
                            onChange={(e) => changePrinting(e.target.value)}
                            className={SELECT_CLASS}
                        >
                            {!hasCurrent && (
                                <option value={copy.card.id}>
                                    {printingOf(copy)}
                                </option>
                            )}
                            {printings.map((printing) => (
                                <option key={printing.id} value={printing.id}>
                                    {printing.set_code?.toUpperCase()} #
                                    {printing.collector_number} ·{" "}
                                    {printing.set_name}
                                </option>
                            ))}
                        </select>
                        <InputError message={errors.scryfall_id} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="finish">Finish</Label>
                        <select
                            id="finish"
                            name="finish"
                            value={finish}
                            onChange={(e) => setFinish(e.target.value)}
                            className={SELECT_CLASS}
                        >
                            {finishes.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                        <InputError message={errors.finish} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="condition">Condition</Label>
                        <select
                            id="condition"
                            name="condition"
                            defaultValue={copy.condition}
                            className={SELECT_CLASS}
                        >
                            {Object.entries(CONDITIONS).map(([value, name]) => (
                                <option key={value} value={value}>
                                    {name}
                                </option>
                            ))}
                        </select>
                        <InputError message={errors.condition} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="language">Language</Label>
                        <select
                            id="language"
                            name="language"
                            defaultValue={copy.language}
                            className={SELECT_CLASS}
                        >
                            {Object.entries(LANGUAGES).map(([value, name]) => (
                                <option key={value} value={value}>
                                    {name}
                                </option>
                            ))}
                        </select>
                        <InputError message={errors.language} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="quantity">Copies</Label>
                        <Input
                            id="quantity"
                            name="quantity"
                            type="number"
                            min={minQuantity}
                            max={999}
                            defaultValue={copy.quantity}
                            required
                        />
                        <InputError message={errors.quantity} />
                    </div>

                    <div className="col-span-2 grid gap-2">
                        <Label htmlFor="collection_id">Collection</Label>
                        <select
                            id="collection_id"
                            name="collection_id"
                            defaultValue={copy.collection.id}
                            className={SELECT_CLASS}
                        >
                            {collections.map((collection) => (
                                <option
                                    key={collection.id}
                                    value={collection.id}
                                >
                                    {collection.name}
                                </option>
                            ))}
                        </select>
                        <InputError message={errors.collection_id} />
                    </div>

                    <div className="col-span-2 grid gap-2">
                        <Label htmlFor="notes">Notes</Label>
                        <textarea
                            id="notes"
                            name="notes"
                            defaultValue={copy.notes ?? ""}
                            maxLength={1000}
                            rows={2}
                            className="rounded-md border border-input bg-transparent px-3 py-2 text-sm"
                        />
                        <InputError message={errors.notes} />
                    </div>

                    <label className="col-span-2 flex cursor-pointer items-center gap-2 text-sm">
                        <input type="hidden" name="is_owned" value="0" />
                        <input
                            type="checkbox"
                            name="is_owned"
                            value="1"
                            defaultChecked={copy.is_owned}
                        />
                        I own this card
                    </label>

                    {minQuantity > 1 && (
                        <p className="col-span-2 text-xs text-muted-foreground">
                            {minQuantity} copies are in a binder: take them out
                            of it to keep fewer.
                        </p>
                    )}

                    <Button
                        type="submit"
                        disabled={processing}
                        className="col-span-2 cursor-pointer"
                    >
                        Save
                    </Button>
                </>
            )}
        </Form>
    );
}

// =================================
//  EXPORT
// =================================
export default function EditCopy({ copies, card, printings }: EditCopyProps) {
    // =================================
    //  CONSTS
    // =================================
    const [open, setOpen] = useState(false);
    const [copyId, setCopyId] = useState<number | null>(null);

    const copy =
        copies.find((c) => c.id === copyId) ??
        copies.find((c) => c.card.id === card.id) ??
        copies[0];

    // =================================
    //  RENDER
    // =================================
    if (!copy) return null;

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className="cursor-pointer">
                    <Pencil />
                    Edit copy
                </Button>
            </DialogTrigger>

            <DialogContent className="max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Edit {card.name}</DialogTitle>
                    <DialogDescription>
                        {printingOf(copy)} in {copy.collection.name}
                    </DialogDescription>
                </DialogHeader>

                {copies.length > 1 && (
                    <div className="grid gap-2">
                        <Label htmlFor="copy">Copy</Label>
                        <select
                            id="copy"
                            value={copy.id}
                            onChange={(e) => setCopyId(Number(e.target.value))}
                            className={SELECT_CLASS}
                        >
                            {copies.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {printingOf(c)} · {c.condition} · {c.finish}{" "}
                                    · {c.language.toUpperCase()} ·{" "}
                                    {c.collection.name} ({c.quantity}×)
                                </option>
                            ))}
                        </select>
                    </div>
                )}

                <CopyForm
                    key={copy.id}
                    copy={copy}
                    printings={printings}
                    onSuccess={() => setOpen(false)}
                />
            </DialogContent>
        </Dialog>
    );
}
