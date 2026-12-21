// =================================
//  IMPORTS
// =================================
import { type ChangeEvent, useId, useState } from "react";

import InputError from "@/components/input-error";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// =================================
//  CONFIG
// =================================
const MAX_SIDE = 1600;

// =================================
//  TYPES
// =================================
type CoverInputProps = {
    current?: string | null;
    error?: string;
};

// =================================
//  EXPORT
// =================================
export default function CoverInput({ current, error }: CoverInputProps) {
    // =================================
    //  CONSTS
    // =================================
    const id = useId();
    const [preview, setPreview] = useState<string | null>(null);
    const [problem, setProblem] = useState<string>();

    const image = preview ?? current;

    // =================================
    //  FUNCTIONS
    // =================================
    async function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
        const input = event.currentTarget;
        const photo = input.files?.[0];

        setPreview(null);
        setProblem(undefined);

        if (!photo) return;

        // The form can't be sent until the smaller copy is ready
        input.setCustomValidity("Preparing the photo...");

        try {
            const smaller = await shrink(photo);
            const files = new DataTransfer();

            files.items.add(smaller);
            input.files = files.files;
            setPreview(URL.createObjectURL(smaller));
        } catch {
            input.value = "";
            setProblem("This photo can't be read: try a JPG or PNG.");
        }

        input.setCustomValidity("");
    }

    // =================================
    //  RENDER
    // =================================
    return (
        <div className="grid gap-2">
            <Label htmlFor={id}>Photo</Label>
            {image && (
                <img
                    src={image}
                    alt=""
                    className="h-32 w-full rounded-md object-cover"
                />
            )}
            <Input
                id={id}
                type="file"
                name="cover"
                accept="image/*"
                className="cursor-pointer"
                onChange={choosePhoto}
            />
            <InputError message={problem ?? error} />
        </div>
    );
}

// =================================
//  HELPERS
// =================================
/** Phone photos are often over the 2 MB that PHP accepts: sends a smaller JPG. */
async function shrink(photo: File): Promise<File> {
    const bitmap = await createImageBitmap(photo);
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));

    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas
        .getContext("2d")
        ?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.8),
    );

    if (!blob) throw new Error("Conversion failed");

    return new File([blob], "cover.jpg", { type: "image/jpeg" });
}
