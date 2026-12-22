// =================================
//  IMPORTS
// =================================
import { type ReactNode, useState } from "react";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

// =================================
//  TYPES
// =================================
type ConfirmDialogProps = {
    // The button that opens the dialog
    children: ReactNode;
    title: string;
    description: string;
    confirmLabel?: string;
    onConfirm: () => void;
};

// =================================
//  EXPORT
// =================================
/** Asks before a destructive action, in place of window.confirm. */
export default function ConfirmDialog({
    children,
    title,
    description,
    confirmLabel = "Delete",
    onConfirm,
}: ConfirmDialogProps) {
    // =================================
    //  CONSTS
    // =================================
    const [open, setOpen] = useState(false);

    // =================================
    //  FUNCTIONS
    // =================================
    function confirm() {
        setOpen(false);
        onConfirm();
    }

    // =================================
    //  RENDER
    // =================================
    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>{children}</DialogTrigger>

            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>{description}</DialogDescription>
                </DialogHeader>

                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant="outline" className="cursor-pointer">
                            Cancel
                        </Button>
                    </DialogClose>
                    <Button
                        variant="destructive"
                        className="cursor-pointer"
                        onClick={confirm}
                    >
                        {confirmLabel}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
