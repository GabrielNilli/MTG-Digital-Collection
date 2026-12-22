// =================================
//  IMPORTS
// =================================
import { Form, usePage } from "@inertiajs/react";

import InputError from "@/components/input-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { store } from "@/routes/collections/cards";
import { type CardSummary } from "@/types";

import { CONDITIONS, LANGUAGES, SELECT_CLASS } from "./options";

// =================================
//  TYPES
// =================================
type AddToCollectionProps = {
    card: CardSummary;
    binderId?: number;
    onSuccess?: () => void;
};

type PageProps = {
    collections: { id: number; name: string }[];
    binders: { id: number; name: string }[];
};

// =================================
//  EXPORT
// =================================
export default function AddToCollection({
    card,
    binderId,
    onSuccess,
}: AddToCollectionProps) {
    // =================================
    //  CONSTS
    // =================================
    const { collections, binders } = usePage<PageProps>().props;

    // =================================
    //  RENDER
    // =================================
    return (
        <Form
            {...store.form()}
            options={{ preserveScroll: true }}
            onSuccess={onSuccess}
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

                    {binders.length > 0 && (
                        <select
                            name="binder_id"
                            aria-label="Binder"
                            defaultValue={binderId ?? ""}
                            className={`${SELECT_CLASS} col-span-2`}
                        >
                            <option value="">No binder</option>
                            {binders.map((binder) => (
                                <option key={binder.id} value={binder.id}>
                                    Binder: {binder.name}
                                </option>
                            ))}
                        </select>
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

                    <label className="col-span-2 flex cursor-pointer items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            name="is_owned"
                            value="1"
                            defaultChecked
                        />
                        I own this card
                    </label>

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
