import { useEffect, useState } from "react";
import { autocomplete } from "@/routes/search";

// A card, or a set when `set` holds its code
export type Suggestion = {
    name: string;
    set: string | null;
};

const MIN_LENGTH = 2;
const DELAY_MS = 250;
const MAX_RESULTS = 8;

export function useCardAutocomplete(text: string): Suggestion[] {
    const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
    const q = text.trim();

    useEffect(() => {
        if (q.length < MIN_LENGTH) return;

        const controller = new AbortController();

        const timer = setTimeout(async () => {
            try {
                const response = await fetch(
                    autocomplete.url({ query: { q } }),
                    {
                        headers: { Accept: "application/json" },
                        signal: controller.signal,
                    },
                );
                const results: Suggestion[] = response.ok
                    ? await response.json()
                    : [];

                setSuggestions(results.slice(0, MAX_RESULTS));
            } catch {
                // Request cancelled or network down: keep the search usable
            }
        }, DELAY_MS);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [q]);

    return q.length < MIN_LENGTH ? [] : suggestions;
}
