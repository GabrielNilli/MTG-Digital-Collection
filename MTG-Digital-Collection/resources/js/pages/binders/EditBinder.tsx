// =================================
//  IMPORTS
// =================================
import { Form } from "@inertiajs/react";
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
import { update } from "@/routes/binders";
import { type BinderSummary } from "@/types";
import { Pencil } from "lucide-react";

import { COLORS, Picker } from "../collections/EditCollection";

// =================================
//  TYPES
// =================================
type EditBinderProps = {
    binder: BinderSummary;
};

// =================================
//  EXPORT
// =================================
export default function EditBinder({ binder }: EditBinderProps) {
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
                    <DialogTitle>Edit binder</DialogTitle>
                    <DialogDescription>
                        Rows, columns and pages can't be fewer than the ones
                        your cards already use.
                    </DialogDescription>
                </DialogHeader>

                <Form
                    {...update.form(binder.id)}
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
                                    defaultValue={binder.name}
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
                                    defaultValue={binder.description ?? ""}
                                    maxLength={1000}
                                    rows={3}
                                    className="rounded-md border border-input bg-transparent px-3 py-2 text-sm"
                                />
                                <InputError message={errors.description} />
                            </div>

                            <Picker
                                label="Color"
                                name="color"
                                current={binder.color}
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

                            <div className="grid grid-cols-3 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="rows">Rows</Label>
                                    <Input
                                        id="rows"
                                        name="rows"
                                        type="number"
                                        min={1}
                                        max={6}
                                        defaultValue={binder.rows}
                                        required
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="columns">Columns</Label>
                                    <Input
                                        id="columns"
                                        name="columns"
                                        type="number"
                                        min={1}
                                        max={6}
                                        defaultValue={binder.columns}
                                        required
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="pages">Pages</Label>
                                    <Input
                                        id="pages"
                                        name="pages"
                                        type="number"
                                        min={1}
                                        max={500}
                                        defaultValue={binder.pages ?? ""}
                                        placeholder="No limit"
                                    />
                                </div>
                            </div>
                            <InputError
                                message={
                                    errors.rows ??
                                    errors.columns ??
                                    errors.pages
                                }
                            />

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
