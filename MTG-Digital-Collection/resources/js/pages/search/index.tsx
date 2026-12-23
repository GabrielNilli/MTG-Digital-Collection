// =================================
//  IMPORTS
// =================================
import {
    type CardFilters,
    type CardSort,
    type CardSummary,
    type SetOption,
    type BasicLandOptions,
} from "@/types";

import Header from "../components/general/Header";
import CardList from "./CardList";
import Cart from "./Cart";
import Filters from "./Filters";
import Pagination from "./Pagination";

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
    owned: Record<string, number>;
    ownedIn: Record<string, string[]>;
    filters: CardFilters;
    sort: CardSort;
    sets: SetOption[];
    basicLands: BasicLandOptions | null;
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
    owned,
    ownedIn,
    filters,
    sort,
    sets,
    basicLands,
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
            <div className="flex items-start">
                <div className="@container min-w-0 flex-1 pb-24">
                    <Header page="search" query={query} />

                    <div className="space-y-4 p-4">
                        <Filters
                            filters={filters}
                            sort={sort}
                            sets={sets}
                            basicLands={basicLands}
                            query={query}
                            total={total}
                            hasSearch={hasSearch}
                        />

                        {hasSearch && (
                            <CardList
                                query={query}
                                error={error}
                                cards={cards}
                                owned={owned}
                                ownedIn={ownedIn}
                            />
                        )}
                    </div>
                </div>
                <Cart />
            </div>
            <Pagination page={page} lastPage={lastPage} />
        </>
    );
}
