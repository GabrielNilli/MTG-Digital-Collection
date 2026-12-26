// =================================
//  IMPORTS
// =================================
import { Search, X } from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";

import { cn } from "@/lib/utils";

// =================================
//  TYPES
// =================================
type LocalSearchProps = {
    value: string;
    placeholder: string;
    onSearch: (query: string) => void;
    className?: string;
};

// =================================
//  CONSTS
// =================================
// How long to wait after the last key before searching
const DELAY = 350;

// =================================
//  EXPORT
// =================================
export default function LocalSearch({
    value,
    placeholder,
    onSearch,
    className,
}: LocalSearchProps) {
    // =================================
    //  CONSTS
    // =================================
    const [query, setQuery] = useState(value);

    // Searches by itself once the typing stops
    useEffect(() => {
        if (query.trim() === value) return;

        const timer = setTimeout(() => onSearch(query.trim()), DELAY);

        return () => clearTimeout(timer);
    }, [query, value, onSearch]);

    // =================================
    //  FUNCTIONS
    // =================================
    function submit(event: FormEvent) {
        event.preventDefault();

        if (query.trim() !== value) onSearch(query.trim());
    }

    // =================================
    //  RENDER
    // =================================
    return (
        <form
            role="search"
            onSubmit={submit}
            className={cn("relative", className)}
        >
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
                type="search"
                aria-label={placeholder}
                placeholder={placeholder}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="h-8 w-full rounded-md border border-input bg-background px-8 text-xs text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
                <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setQuery("")}
                    className="absolute top-1/2 right-1.5 flex size-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-muted-foreground hover:text-foreground"
                >
                    <X className="size-3.5" />
                </button>
            )}
        </form>
    );
}
