// =================================
//  IMPORT
// =================================
import { router } from "@inertiajs/react";
import { Search } from "lucide-react";
import { SubmitEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { search } from "@/routes";

// =================================
//  TYPES
// =================================
type SearchBarProps = {
    initialQuery?: string;
};

// =================================
//  COMPONENT
// =================================
export default function SearchBar({ initialQuery = "" }: SearchBarProps) {
    // =================================
    //  CONSTS
    // =================================
    const [query, setQuery] = useState(initialQuery);

    // =================================
    //  FUNCTIONS
    // =================================
    function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();

        const q = query.trim();
        if (q === "") return;

        router.visit(search({ query: { q } }));
    }

    // =================================
    //  RENDER
    // =================================
    return (
        <>
            <form
                onSubmit={handleSubmit}
                role="search"
                className="mx-auto my-8 flex max-w-md gap-2"
            >
                <Input
                    type="search"
                    placeholder="Search..."
                    aria-label="Search cards"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />
                <Button
                    type="submit"
                    size="icon"
                    aria-label="Search"
                    className="cursor-pointer"
                >
                    <Search />
                </Button>
            </form>
            {query.length > 0 && query.length <= 2 && (
                <p className="mx-auto my-2 flex max-w-md gap-2">
                    Please type more than 2 caracters!
                </p>
            )}
        </>
    );
}
