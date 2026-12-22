// =================================
//  IMPORTS
// =================================
import { Form } from "@inertiajs/react";
import { Plus } from "lucide-react";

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
import { store } from "@/routes/binders";

// =================================
//  EXPORT
// =================================
export default function NewBinder() {
    // =================================
    //  RENDER
    // =================================
    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button size="sm" className="shrink-0 cursor-pointer">
                    <Plus />
                    New binder
                </Button>
            </DialogTrigger>

            <DialogContent>
                <DialogHeader>
                    <DialogTitle>New binder</DialogTitle>
                    <DialogDescription>
                        Pockets per page, and how many pages. Leave pages empty
                        for a binder without limit.
                    </DialogDescription>
                </DialogHeader>

                {/* After saving, the server opens the new binder */}
                <Form {...store.form()} className="grid gap-4">
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-2">
                                <Label htmlFor="new-name">Name</Label>
                                <Input
                                    id="new-name"
                                    name="name"
                                    maxLength={255}
                                    required
                                />
                                <InputError message={errors.name} />
                            </div>

                            <div className="grid grid-cols-3 gap-4">
                                <div className="grid gap-2">
                                    <Label htmlFor="new-rows">Rows</Label>
                                    <Input
                                        id="new-rows"
                                        name="rows"
                                        type="number"
                                        min={1}
                                        max={6}
                                        defaultValue={3}
                                        required
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="new-columns">Columns</Label>
                                    <Input
                                        id="new-columns"
                                        name="columns"
                                        type="number"
                                        min={1}
                                        max={6}
                                        defaultValue={3}
                                        required
                                    />
                                </div>
                                <div className="grid gap-2">
                                    <Label htmlFor="new-pages">Pages</Label>
                                    <Input
                                        id="new-pages"
                                        name="pages"
                                        type="number"
                                        min={1}
                                        max={500}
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
                                Create
                            </Button>
                        </>
                    )}
                </Form>
            </DialogContent>
        </Dialog>
    );
}
