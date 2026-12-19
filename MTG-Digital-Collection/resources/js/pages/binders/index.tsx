// =================================
//  IMPORTS
// =================================
import { Head } from "@inertiajs/react";
import { type BreadcrumbItem } from "@/types";
import { binders } from "@/routes";

// =================================
//  BREADCRUMBS
// =================================
const breadcrumbs: BreadcrumbItem[] = [
    { title: "Binders", href: binders().url },
];

// =================================
//  EXPORT
// =================================
export default function BindersIndex() {
    // =================================
    //  RENDER
    // =================================
    return (
        <>
            <Head title="Binders" />
            <div className="flex flex-col gap-4 p-4">
                <h1 className="text-xl font-semibold">Binders</h1>
            </div>
        </>
    );
}
