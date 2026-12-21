// =================================
//  IMPORTS
// =================================
import { Form, Link } from "@inertiajs/react";
import { useState } from "react";

import InputError from "@/components/input-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { show, store } from "@/routes/collections";
import { type CollectionSummary } from "@/types";
import { Label } from "@/components/ui/label";

import Header from "../components/general/Header";
import CollectionIcon from "./CollectionIcon";
import CoverInput from "./CoverInput";

// =================================
//  TYPES
// =================================
type Props = {
    collections: CollectionSummary[];
};

// =================================
//  EXPORT
// =================================
export default function CollectionsIndex({ collections }: Props) {
    // =================================
    //  CONSTS
    // =================================
    const [created, setCreated] = useState(0);

    // =================================
    //  RENDER
    // =================================
    return (
        <>
            <Header page="collections" />

            <div className="p-4">
                <Form
                    {...store.form()}
                    resetOnSuccess
                    onSuccess={() => setCreated(created + 1)}
                    className="mb-6 grid max-w-md gap-4"
                >
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-2">
                                <Label htmlFor="name">New collection</Label>
                                <Input
                                    id="name"
                                    name="name"
                                    maxLength={255}
                                    required
                                />
                                <InputError message={errors.name} />
                            </div>

                            {/* The new key empties it after each creation */}
                            <CoverInput key={created} error={errors.cover} />

                            <Button
                                type="submit"
                                disabled={processing}
                                className="cursor-pointer justify-self-start"
                            >
                                Create
                            </Button>
                        </>
                    )}
                </Form>

                {collections.length === 0 && <p>No collections yet.</p>}

                <div className="grid gap-4 lg:grid-cols-6 md:grid-cols-4">
                    {collections.map((collection) => (
                        <Link
                            key={collection.id}
                            href={show(collection.id)}
                            className="overflow-hidden rounded-lg border hover:bg-accent"
                            style={{
                                borderColor: collection.color ?? undefined,
                            }}
                        >
                            {collection.cover_image && (
                                <img
                                    src={collection.cover_image}
                                    alt=""
                                    className="h-32 w-full object-cover"
                                />
                            )}
                            <div className="p-4">
                                <div className="flex items-center gap-2">
                                    <CollectionIcon
                                        name={collection.icon}
                                        color={collection.color}
                                    />
                                    <p className="font-medium">
                                        {collection.name}
                                    </p>
                                </div>
                                {collection.description && (
                                    <p className="truncate text-sm text-muted-foreground">
                                        {collection.description}
                                    </p>
                                )}
                                <p className="text-sm text-muted-foreground">
                                    {collection.total} cards
                                    {collection.is_public && " · Public"}
                                </p>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </>
    );
}
