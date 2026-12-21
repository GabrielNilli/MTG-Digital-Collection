// =================================
//  IMPORTS
// =================================
import { type CardSummary } from "@/types";

import Header from "../components/general/Header";
import CardList from "./CardList";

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
//  EXPORT
// =================================
export default function SearchIndex({ query, total, error, cards }: Props) {
    // =================================
    //  RENDER
    // =================================
    return (
        <>
            <Header page="search" query={query} />
            <CardList query={query} total={total} error={error} cards={cards} />
        </>
    );
}
