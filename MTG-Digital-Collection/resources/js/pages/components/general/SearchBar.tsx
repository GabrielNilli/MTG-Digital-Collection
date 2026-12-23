// =================================
//  IMPORT
// =================================
import { router } from "@inertiajs/react";
import { Search } from "lucide-react";
import { type KeyboardEvent, type SubmitEvent, useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    type Suggestion,
    useCardAutocomplete,
} from "@/hooks/use-card-autocomplete";
import { cn } from "@/lib/utils";
import { search } from "@/routes";

// =================================
//  TYPES
// =================================
type SearchBarProps = {
    initialQuery?: string;
    className?: string;
};

// =================================
//  COMPONENT
// =================================
export default function SearchBar({
    initialQuery = "",
    className,
}: SearchBarProps) {
    // =================================
    //  CONSTS
    // =================================
    const [query, setQuery] = useState(initialQuery);
    const [isOpen, setIsOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);

    const listId = useId();
    const suggestions = useCardAutocomplete(isOpen ? query : "");
    const showList = isOpen && suggestions.length > 0;

    // =================================
    //  FUNCTIONS
    // =================================
    function handleChange(value: string) {
        setQuery(value);
        setIsOpen(true);
        setActiveIndex(-1);
    }

    function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault();

        setIsOpen(false);
        router.visit(
            search({
                mergeQuery: {
                    q: query.trim() || undefined,
                    exact: undefined,
                    page: undefined,
                },
            }),
        );
    }

    function selectSuggestion({ name, set }: Suggestion) {
        setIsOpen(false);

        if (set) {
            router.visit(search({ query: { set } }));
            return;
        }

        setQuery(name);
        router.visit(search({ query: { q: name, exact: true } }));
    }

    function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
        if (!showList) return;

        const last = suggestions.length - 1;

        if (e.key === "ArrowDown") {
            e.preventDefault();
            setActiveIndex(activeIndex >= last ? 0 : activeIndex + 1);
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActiveIndex(activeIndex <= 0 ? last : activeIndex - 1);
        } else if (e.key === "Escape") {
            e.preventDefault();
            setIsOpen(false);
        } else if (e.key === "Enter" && suggestions[activeIndex]) {
            e.preventDefault();
            selectSuggestion(suggestions[activeIndex]);
        }
    }

    // =================================
    //  RENDER
    // =================================
    return (
        <form
            onSubmit={handleSubmit}
            role="search"
            className={cn("flex", className)}
        >
            <div className="relative flex-1">
                <Search
                    aria-hidden
                    className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                    type="search"
                    placeholder="Search a card or set code..."
                    className="rounded-r-none bg-card pl-8"
                    autoComplete="off"
                    value={query}
                    onChange={(e) => handleChange(e.target.value)}
                    onKeyDown={handleKeyDown}
                    onBlur={() => setIsOpen(false)}
                    role="combobox"
                    aria-label="Search cards"
                    aria-autocomplete="list"
                    aria-expanded={showList}
                    aria-controls={listId}
                    aria-activedescendant={
                        showList && activeIndex >= 0
                            ? `${listId}-${activeIndex}`
                            : undefined
                    }
                />

                {showList && (
                    <ul
                        id={listId}
                        role="listbox"
                        aria-label="Suggested cards"
                        className="absolute top-full z-50 mt-1 w-full overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md"
                    >
                        {suggestions.map((suggestion, index) => (
                            <li
                                key={`${suggestion.set ?? "card"}-${suggestion.name}`}
                                id={`${listId}-${index}`}
                                role="option"
                                aria-selected={index === activeIndex}
                                onMouseDown={(e) => e.preventDefault()}
                                onMouseEnter={() => setActiveIndex(index)}
                                onClick={() => selectSuggestion(suggestion)}
                                className={cn(
                                    "flex cursor-pointer items-center justify-between gap-2 px-3 py-2 text-sm",
                                    index === activeIndex && "bg-accent",
                                )}
                            >
                                <span className="truncate">
                                    {suggestion.name}
                                </span>
                                {suggestion.english && (
                                    <span className="truncate text-xs text-muted-foreground">
                                        {suggestion.english}
                                    </span>
                                )}
                                {suggestion.set && (
                                    <span className="shrink-0 text-xs text-muted-foreground">
                                        Set {suggestion.set.toUpperCase()}
                                    </span>
                                )}
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            <Button
                type="submit"
                variant="outline"
                className="cursor-pointer rounded-l-none border-l-0 text-primary"
            >
                Search
            </Button>
        </form>
    );
}
