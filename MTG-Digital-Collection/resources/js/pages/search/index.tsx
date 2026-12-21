// =================================
//  IMPORTS
// =================================
import { type CardFilters, type CardSummary, type SetOption } from "@/types";

import Header from "../components/general/Header";
import CardList from "./CardList";
import Pagination from "./Pagination";
import Filters from "./Filters";
import Cart from "./Cart";

// =================================
//  TYPES
// =================================
type Props = {
    query: string;
    page: number;
    lastPage: number;
    total: number;
    hasMore: boolean;
    error: string | null;
    cards: CardSummary[];
    filters: CardFilters;
    sets: SetOption[];
};

// =================================
//  EXPORT
// =================================
export default function SearchIndex({
    query,
    page,
    lastPage,
    total,
    error,
    cards,
    filters,
    sets,
}: Props) {
    // =================================
    //  CONSTS
    // =================================
    const hasSearch =
        query !== "" || Object.values(filters).some((value) => value !== "");

    // =================================
    //  RENDER
    // =================================
    return (
        <>
            <Header page="search" query={query} />
            <Filters filters={filters} sets={sets} />
            <div className="flex items-start">
                <div className="@container min-w-0 flex-1 pb-24">
                    {hasSearch && (
                        <CardList
                            query={query}
                            total={total}
                            error={error}
                            cards={cards}
                        />
                    )}
                </div>
                <Cart />
            </div>
            <Pagination page={page} lastPage={lastPage} />
        </>
    );
}
