// =================================
//  IMPORTS
// =================================
import { Form } from "@inertiajs/react";
import { Ban, Pencil } from "lucide-react";
import { type ReactNode, useState } from "react";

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
import { update } from "@/routes/collections";
import { type CollectionSummary } from "@/types";

import CollectionIcon, { COLLECTION_ICONS } from "./CollectionIcon";
import CoverInput from "./CoverInput";

// =================================
//  CONFIG
// =================================
export const COLORS = [
    { value: "#ef4444", label: "Red" },
    { value: "#f97316", label: "Orange" },
    { value: "#eab308", label: "Yellow" },
    { value: "#22c55e", label: "Green" },
    { value: "#3b82f6", label: "Blue" },
    { value: "#a855f7", label: "Purple" },
    { value: "#ec4899", label: "Pink" },
    { value: "#78716c", label: "Grey" },
];

const ICONS = Object.keys(COLLECTION_ICONS).map((value) => ({
    value,
    label: value,
}));

// =================================
//  PICKER
// =================================
type PickerProps = {
    label: string;
    name: string;
    current: string | null;
    options: { value: string; label: string }[];
    children: (value: string) => ReactNode;
};

export function Picker({
    label,
    name,
    current,
    options,
    children,
}: PickerProps) {
    return (
        <fieldset>
            <legend className="mb-2 text-sm font-medium">{label}</legend>
            <div className="flex flex-wrap gap-2">
                {[{ value: "", label: "None" }, ...options].map((option) => (
                    <label key={option.value} className="relative">
                        <input
                            type="radio"
                            name={name}
                            value={option.value}
                            aria-label={option.label}
                            defaultChecked={option.value === (current ?? "")}
                            className="peer sr-only"
                        />
                        <span className="flex size-9 cursor-pointer items-center justify-center rounded-md border-2 border-transparent bg-muted peer-checked:border-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring">
                            {option.value ? (
                                children(option.value)
                            ) : (
                                <Ban className="size-4" />
                            )}
                        </span>
                    </label>
                ))}
            </div>
        </fieldset>
    );
}

// =================================
//  EXPORT
// =================================
type EditCollectionProps = {
    collection: CollectionSummary;
};

export default function EditCollection({ collection }: EditCollectionProps) {
    // =================================
    //  CONSTS
    // =================================
    const [open, setOpen] = useState(false);

    // =================================
    //  RENDER
    // =================================
    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="cursor-pointer">
                    <Pencil />
                    Edit
                </Button>
            </DialogTrigger>

            <DialogContent className="max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Edit collection</DialogTitle>
                    <DialogDescription>
                        For the cover you can also use the image button on a
                        card.
                    </DialogDescription>
                </DialogHeader>

                <Form
                    {...update.form(collection.id)}
                    options={{ preserveScroll: true }}
                    onSuccess={() => setOpen(false)}
                    className="grid gap-4"
                >
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-2">
                                <Label htmlFor="name">Name</Label>
                                <Input
                                    id="name"
                                    name="name"
                                    defaultValue={collection.name}
                                    maxLength={255}
                                    required
                                />
                                <InputError message={errors.name} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="description">Description</Label>
                                <textarea
                                    id="description"
                                    name="description"
                                    defaultValue={collection.description ?? ""}
                                    maxLength={1000}
                                    rows={3}
                                    className="rounded-md border border-input bg-transparent px-3 py-2 text-sm"
                                />
                                <InputError message={errors.description} />
                            </div>

                            <Picker
                                label="Color"
                                name="color"
                                current={collection.color}
                                options={COLORS}
                            >
                                {(value) => (
                                    <span
                                        className="size-5 rounded-full"
                                        style={{ backgroundColor: value }}
                                    />
                                )}
                            </Picker>
                            <InputError message={errors.color} />

                            <Picker
                                label="Icon"
                                name="icon"
                                current={collection.icon}
                                options={ICONS}
                            >
                                {(value) => <CollectionIcon name={value} />}
                            </Picker>
                            <InputError message={errors.icon} />

                            <label className="flex items-center gap-2 text-sm">
                                <input
                                    type="checkbox"
                                    name="is_public"
                                    value="1"
                                    defaultChecked={collection.is_public}
                                />
                                Public
                            </label>

                            <CoverInput
                                current={collection.cover_image}
                                error={errors.cover}
                            />

                            {collection.cover_image && (
                                <label className="flex items-center gap-2 text-sm">
                                    <input
                                        type="checkbox"
                                        name="remove_cover"
                                        value="1"
                                    />
                                    Remove the cover
                                </label>
                            )}

                            <Button
                                type="submit"
                                disabled={processing}
                                className="cursor-pointer"
                            >
                                Save
                            </Button>
                        </>
                    )}
                </Form>
            </DialogContent>
        </Dialog>
    );
}
