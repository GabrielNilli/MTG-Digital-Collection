// =================================
//  IMPORTS
// =================================
import SearchBar from "./SearchBar";

// =================================
//  TYPES
// =================================
type HeaderPage = "home" | "collections" | "binders" | "search";

type HeaderProps = {
    page?: HeaderPage;
    query?: string;
};

// =================================
//  CONFIG
// =================================
const HEADER_CONFIG: Record<HeaderPage, { title: string; text: string }> = {
    home: {
        title: "Home",
        text: "Your archive at a glance: latest cards, value and binders.",
    },
    collections: {
        title: "Collections",
        text: "Your collections, their progress and the cards still missing.",
    },
    binders: {
        title: "Binders",
        text: "Browse your binders page by page and manage every pocket.",
    },
    search: {
        title: "Search cards",
        text: "Search the whole catalog by name, rules text or set.",
    },
};

// =================================
//  EXPORT
// =================================
export default function Header({ page = "home", query = "" }: HeaderProps) {
    // =================================
    //  CONSTS
    // =================================
    const { title, text } = HEADER_CONFIG[page];

    // =================================
    //  RENDER
    // =================================
    return (
        <header className="mx-4 flex flex-col gap-4 border-b pt-6 pb-5 md:flex-row md:items-end md:justify-between">
            <div>
                <h1 className="font-serif text-3xl font-semibold tracking-tight md:text-4xl">
                    {title}
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">{text}</p>
            </div>

            <SearchBar
                key={query}
                initialQuery={query}
                className="w-full md:max-w-sm"
            />
        </header>
    );
}
