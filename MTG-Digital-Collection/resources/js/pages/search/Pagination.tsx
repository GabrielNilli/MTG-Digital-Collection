// =================================
//  IMPORTS
// =================================
import { router } from "@inertiajs/react";
import {
    ChevronLeft,
    ChevronRight,
    SquareChevronsLeft,
    SquareChevronsRight,
} from "lucide-react";

import { Button } from "@/components/ui/button";

// =================================
//  TYPES
// =================================
type PaginationProps = {
    page: number;
    lastPage: number;
    preserveState?: boolean;
    pageFor?: (target: number) => number;
};

// =================================
//  EXPORT
// =================================
export default function Pagination({
    page,
    lastPage,
    preserveState,
    pageFor,
}: PaginationProps) {
    // =================================
    //  CONSTS
    // =================================
    const isFirst = page <= 1;
    const isLast = page >= lastPage;

    // =================================
    //  FUNCTIONS
    // =================================
    function goToPage(target: number) {
        const url = new URL(window.location.href);
        url.searchParams.set(
            "page",
            String(pageFor ? pageFor(target) : target),
        );
        router.visit(url, { preserveState });
    }

    // =================================
    //  RENDER
    // =================================
    if (lastPage <= 1) return null;

    return (
        <nav
            aria-label="Pagination"
            className="fixed bottom-0 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-t-4xl border bg-background px-6 py-4"
        >
            <Button
                className="cursor-pointer"
                variant="ghost"
                size="icon"
                aria-label="First page"
                disabled={isFirst}
                onClick={() => goToPage(1)}
            >
                <SquareChevronsLeft />
            </Button>
            <Button
                className="cursor-pointer"
                variant="ghost"
                size="icon"
                aria-label="Previous page"
                disabled={isFirst}
                onClick={() => goToPage(page - 1)}
            >
                <ChevronLeft />
            </Button>

            <p className="whitespace-nowrap">
                {page} / {lastPage}
            </p>

            <Button
                className="cursor-pointer"
                variant="ghost"
                size="icon"
                aria-label="Next page"
                disabled={isLast}
                onClick={() => goToPage(page + 1)}
            >
                <ChevronRight />
            </Button>
            <Button
                className="cursor-pointer"
                variant="ghost"
                size="icon"
                aria-label="Last page"
                disabled={isLast}
                onClick={() => goToPage(lastPage)}
            >
                <SquareChevronsRight />
            </Button>
        </nav>
    );
}
