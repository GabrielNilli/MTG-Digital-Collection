// =================================
//  IMPORTS
// =================================
import { type CardSummary } from "@/types";

import Header from "../components/general/Header";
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
export default function SearchIndex() {
    // =================================
    //  RENDER
    // =================================
    return (
        <>
            <Header page="search" />
        </>
    );
}
