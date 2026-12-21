// =================================
//  IMPORTS
// =================================
import { Form, usePage } from "@inertiajs/react";

import InputError from "@/components/input-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { store } from "@/routes/collections/cards";
import { type CardSummary } from "@/types";

// =================================
//  CONFIG
// =================================
const CONDITIONS = {
    MT: "Mint",
    NM: "Near Mint",
    EX: "Excellent",
    GD: "Good",
    LP: "Light Played",
    PL: "Played",
    PO: "Poor",
};

const LANGUAGES = {
    en: "English",
    it: "Italian",
    fr: "French",
    de: "German",
    es: "Spanish",
    pt: "Portuguese",
    ja: "Japanese",
    ko: "Korean",
    ru: "Russian",
    zhs: "Simplified Chinese",
    zht: "Traditional Chinese",
    ph: "Phyrexian",
};

const SELECT_CLASS =
    "h-9 min-w-0 cursor-pointer rounded-md border border-input bg-background px-2 text-sm text-foreground";

// =================================
//  TYPES
// =================================
type AddToCollectionProps = {
    card: CardSummary;
};

type PageProps = {
    collections: { id: number; name: string }[];
};

// =================================
//  EXPORT
// =================================
export default function AddToCollection({ card }: AddToCollectionProps) {
    // =================================
    //  CONSTS
    // =================================
    const { collections } = usePage<PageProps>().props;

    // =================================
    //  RENDER
    // =================================
    return (
        <Form
            {...store.form()}
            options={{ preserveScroll: true }}
            className="grid grid-cols-2 gap-2"
        >
            {({ processing, errors }) => (
                <>
                    <input type="hidden" name="scryfall_id" value={card.id} />

                    {collections.length > 0 ? (
                        <select
                            name="collection_id"
                            aria-label="Collection"
                            className={`${SELECT_CLASS} col-span-2`}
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
                    ) : (
                        <p className="col-span-2 text-sm text-muted-foreground">
                            A first collection called "Principale" will be
                            created.
                        </p>
                    )}

                    <select
                        key={card.id}
                        name="finish"
                        aria-label="Finish"
                        className={SELECT_CLASS}
                    >
                        {card.finishes.map((finish) => (
                            <option key={finish} value={finish}>
                                {finish}
                            </option>
                        ))}
                    </select>

                    <select
                        name="condition"
                        aria-label="Condition"
                        defaultValue="NM"
                        className={SELECT_CLASS}
                    >
                        {Object.entries(CONDITIONS).map(([value, label]) => (
                            <option key={value} value={value}>
                                {label}
                            </option>
                        ))}
                    </select>

                    <select
                        name="language"
                        aria-label="Language"
                        defaultValue="en"
                        className={SELECT_CLASS}
                    >
                        {Object.entries(LANGUAGES).map(([value, label]) => (
                            <option key={value} value={value}>
                                {label}
                            </option>
                        ))}
                    </select>

                    <Input
                        type="number"
                        name="quantity"
                        aria-label="Quantity"
                        min={1}
                        max={999}
                        defaultValue={1}
                        required
                    />

                    <Button
                        type="submit"
                        disabled={processing}
                        className="col-span-2 cursor-pointer"
                    >
                        Add to collection
                    </Button>

                    {Object.values(errors).map((error) => (
                        <InputError
                            key={error}
                            className="col-span-2"
                            message={error}
                        />
                    ))}
                </>
            )}
        </Form>
    );
}
