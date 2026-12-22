// =================================
//  IMPORTS
// =================================
import { Plus } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { type CardSummary } from "@/types";

import AddToCollection from "../search/AddToCollection";

// =================================
//  TYPES
// =================================
type AddCopyProps = {
    card: CardSummary;
    binderId?: number;
};

// =================================
//  EXPORT
// =================================
export default function AddCopy({ card, binderId }: AddCopyProps) {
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
                <Button className="cursor-pointer">
                    <Plus />
                    Add copy
                </Button>
            </DialogTrigger>

            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add {card.name}</DialogTitle>
                    <DialogDescription>
                        {card.set_name} #{card.collector_number}
                    </DialogDescription>
                </DialogHeader>
                <AddToCollection
                    card={card}
                    binderId={binderId}
                    onSuccess={() => setOpen(false)}
                />
            </DialogContent>
        </Dialog>
    );
}
