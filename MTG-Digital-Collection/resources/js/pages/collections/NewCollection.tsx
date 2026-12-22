// =================================
//  IMPORTS
// =================================
import { Form } from "@inertiajs/react";
import { Plus } from "lucide-react";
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
import { store } from "@/routes/collections";

import CoverInput from "./CoverInput";

// =================================
//  EXPORT
// =================================
export default function NewCollection() {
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
                <Button size="sm" className="shrink-0 cursor-pointer">
                    <Plus />
                    New collection
                </Button>
            </DialogTrigger>

            <DialogContent>
                <DialogHeader>
                    <DialogTitle>New collection</DialogTitle>
                    <DialogDescription>
                        You can change the name, the color and the icon later.
                    </DialogDescription>
                </DialogHeader>

                {/* Closing the window empties the form for the next time */}
                <Form
                    {...store.form()}
                    onSuccess={() => setOpen(false)}
                    className="grid gap-4"
                >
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

                            <CoverInput error={errors.cover} />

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
