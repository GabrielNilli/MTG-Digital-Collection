// =================================
//  IMPORTS
// =================================
import { Head } from "@inertiajs/react";
import { type BreadcrumbItem } from "@/types";
import { collections } from "@/routes";

// =================================
//  BREADCRUMBS
// =================================
const breadcrumbs: BreadcrumbItem[] = [
    { title: "Collections", href: collections().url },
];

// =================================
//  EXPORT
// =================================
export default function CollectionsIndex() {
    // =================================
    //  RENDER
    // =================================
    return (
        <>
            <Head title="Collections" />
            <div className="flex flex-col gap-4 p-4">
                <h1 className="text-xl font-semibold">Collections</h1>
            </div>
        </>
    );
}
