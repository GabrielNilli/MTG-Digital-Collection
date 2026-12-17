// =================================
//  IMPORTS
// =================================
import { Head } from "@inertiajs/react";
import AppLayout from "@/layouts/app-layout";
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
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Collections" />
            <div className="flex flex-col gap-4 p-4">
                <h1 className="text-xl font-semibold">Collezione</h1>
            </div>
        </AppLayout>
    );
}
