// =================================
//  IMPORTS
// =================================
import AppLayout from "@/layouts/app-layout";
import { search } from "@/routes";
import { type BreadcrumbItem, type CardSummary } from "@/types";
import { Head } from "@inertiajs/react";

// =================================
//  TYPES
// =================================
type Props = {
    query: string;
    page: number;
    total: number;
    hasMore: boolean;
    error: string | null;
    cards: CardSummary[];
};

// =================================
//  BREADCRUMBS
// =================================
const breadcrumbs: BreadcrumbItem[] = [
    { title: "Ricerca", href: search().url },
];

// =================================
//  EXPORT
// =================================
export default function SearchIndex({ query, cards, total, error }: Props) {
    // =================================
    //  RENDER
    // =================================
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Ricerca" />
            <div className="flex flex-col gap-4 p-4">
                <p>
                    {total} risultati per “{query}”
                </p>
                {/* qui: campo di ricerca e griglia */}
            </div>
        </AppLayout>
    );
}
