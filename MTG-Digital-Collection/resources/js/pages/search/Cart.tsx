// =================================
//  IMPORTS
// =================================
import { Form, usePage } from "@inertiajs/react";
import { Minus, Plus, ShoppingCart, Trash2, X } from "lucide-react";
import { useState } from "react";

import InputError from "@/components/input-error";
import { Button } from "@/components/ui/button";
import { useCart } from "@/hooks/use-cart";
import { cn } from "@/lib/utils";
import { bulk } from "@/routes/collections/cards";
import { type CardFinish } from "@/types";

import { CONDITIONS, LANGUAGES, SELECT_CLASS } from "./options";

// =================================
//  TYPES
// =================================
type PageProps = {
    collections: { id: number; name: string }[];
    binders: { id: number; name: string }[];
};

// =================================
//  EXPORT
// =================================
export default function Cart() {
    // =================================firstOrCreate(['name' => Collection::DEFAULT_NAME])
    //  CONSTS
    // =================================
    const { collections, binders } = usePage<PageProps>().props;
    const { items, update, remove, clear } = useCart();

    // Only for small screens: on large ones the panel is always visible
    const [open, setOpen] = useState(false);

    const total = items.reduce((sum, item) => sum + item.quantity, 0);

    // =================================
    //  RENDER
    // =================================
    if (items.length === 0) return null;

    return (
        <>
            <Button
                className="fixed right-4 bottom-24 z-40 cursor-pointer shadow-lg xl:hidden"
                aria-label={`Open cart, ${total} cards`}
                onClick={() => setOpen(true)}
            >
                <ShoppingCart /> {total}
            </Button>

            <aside
                aria-label="Cart"
                className={cn(
                    "fixed inset-y-0 right-0 z-60 w-80 max-w-full flex-col border-l bg-background xl:sticky xl:top-0 xl:z-0 xl:flex xl:h-svh xl:shrink-0",
                    open ? "flex" : "hidden",
                )}
            >
                <div className="flex items-center gap-2 border-b p-4">
                    <h2 className="font-medium">Cart ({total})</h2>
                    <Button
                        variant="ghost"
                        size="sm"
                        className="ml-auto cursor-pointer"
                        onClick={clear}
                    >
                        Clear
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="size-8 cursor-pointer xl:hidden"
                        aria-label="Close cart"
                        onClick={() => setOpen(false)}
                    >
                        <X />
                    </Button>
                </div>

                <ul className="min-h-0 flex-1 overflow-y-auto">
                    {items.map(({ card, finish, quantity }) => (
                        <li key={card.id} className="flex gap-3 border-b p-3">
                            {card.image_small && (
                                <img
                                    src={card.image_small}
                                    alt=""
                                    className="w-14 self-start rounded"
                                />
                            )}

                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm">{card.name}</p>
                                <p className="truncate text-xs text-muted-foreground">
                                    {card.set_name} #{card.collector_number}
                                </p>

                                <select
                                    aria-label={`Finish of ${card.name}`}
                                    className={cn(
                                        SELECT_CLASS,
                                        "mt-1 h-7 w-full text-xs",
                                    )}
                                    value={finish}
                                    onChange={(event) =>
                                        update(card.id, {
                                            finish: event.target
                                                .value as CardFinish,
                                        })
                                    }
                                >
                                    {card.finishes.map((option) => (
                                        <option key={option} value={option}>
                                            {option}
                                        </option>
                                    ))}
                                </select>

                                <div className="mt-1 flex items-center gap-1">
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        className="size-7 cursor-pointer"
                                        aria-label={`Remove one ${card.name}`}
                                        disabled={quantity <= 1}
                                        onClick={() =>
                                            update(card.id, {
                                                quantity: quantity - 1,
                                            })
                                        }
                                    >
                                        <Minus />
                                    </Button>
                                    <span className="min-w-7 text-center text-sm">
                                        {quantity}
                                    </span>
                                    <Button
                                        variant="outline"
                                        size="icon"
                                        className="size-7 cursor-pointer"
                                        aria-label={`Add one ${card.name}`}
                                        disabled={quantity >= 999}
                                        onClick={() =>
                                            update(card.id, {
                                                quantity: quantity + 1,
                                            })
                                        }
                                    >
                                        <Plus />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="ml-auto size-7 cursor-pointer text-destructive"
                                        aria-label={`Remove ${card.name} from cart`}
                                        onClick={() => remove(card.id)}
                                    >
                                        <Trash2 />
                                    </Button>
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>

                <Form
                    {...bulk.form()}
                    transform={(data) => ({
                        ...data,
                        is_owned: data.is_owned === "1",
                        cards: items.map((item) => ({
                            scryfall_id: item.card.id,
                            finish: item.finish,
                            quantity: item.quantity,
                        })),
                    })}
                    options={{ preserveScroll: true }}
                    onSuccess={clear}
                    className="grid grid-cols-2 gap-2 border-t p-4"
                >
                    {({ processing, errors }) => (
                        <>
                            {collections.length > 0 ? (
                                <select
                                    name="collection_id"
                                    aria-label="Collection"
                                    className={cn(SELECT_CLASS, "col-span-2")}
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
                                    A first collection called "Main" will be
                                    created.
                                </p>
                            )}

                            {binders.length > 0 && (
                                <select
                                    name="binder_id"
                                    aria-label="Binder"
                                    className={cn(SELECT_CLASS, "col-span-2")}
                                >
                                    <option value="">No binder</option>
                                    {binders.map((binder) => (
                                        <option
                                            key={binder.id}
                                            value={binder.id}
                                        >
                                            Binder: {binder.name}
                                        </option>
                                    ))}
                                </select>
                            )}

                            <select
                                name="condition"
                                aria-label="Condition"
                                defaultValue="NM"
                                className={SELECT_CLASS}
                            >
                                {Object.entries(CONDITIONS).map(
                                    ([value, label]) => (
                                        <option key={value} value={value}>
                                            {label}
                                        </option>
                                    ),
                                )}
                            </select>

                            <select
                                name="language"
                                aria-label="Language"
                                defaultValue="en"
                                className={SELECT_CLASS}
                            >
                                {Object.entries(LANGUAGES).map(
                                    ([value, label]) => (
                                        <option key={value} value={value}>
                                            {label}
                                        </option>
                                    ),
                                )}
                            </select>

                            <label className="col-span-2 flex cursor-pointer items-center gap-2 text-sm">
                                <input
                                    type="checkbox"
                                    name="is_owned"
                                    value="1"
                                    defaultChecked
                                />
                                I own these cards
                            </label>

                            <Button
                                type="submit"
                                disabled={processing}
                                className="col-span-2 cursor-pointer"
                            >
                                Add all ({total})
                            </Button>

                            {Object.entries(errors).map(([key, error]) => (
                                <InputError
                                    key={key}
                                    className="col-span-2"
                                    message={error}
                                />
                            ))}
                        </>
                    )}
                </Form>
            </aside>
        </>
    );
}
