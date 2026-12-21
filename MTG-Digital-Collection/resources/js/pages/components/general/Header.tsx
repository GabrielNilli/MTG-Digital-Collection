// =================================
//  IMPORTS
// =================================
import SearchBar from "./SearchBar";

import { Separator } from "@/components/ui/separator";

// =================================
//  CONFIG
// =================================
const HEADER_CONFIG: any = {
    home: {
        title: "HOME TITLE",
        text: "HOME TEXT",
        search: "",
    },
    collections: {
        title: "Collections",
        text: "Look into your collections",
        search: "",
    },
    binders: {
        title: "Binders",
        text: "Organize your binders",
        search: "",
    },
    search: {
        title: "Search",
        text: "Search a card name, a set or more...",
        search: "",
    },
};

// =================================
//  EXPORT
// =================================
export default function Header({ page = "home", query = "" }) {
    // =================================
    //  CONSTS
    // =================================
    const CONFIG = HEADER_CONFIG[page] || HEADER_CONFIG.home;

    // =================================
    //  RENDER
    // =================================
    return (
        <div className="banner">
            <h1>{CONFIG.title}</h1>
            <h2>{CONFIG.text}</h2>
            <SearchBar key={query} initialQuery={query} />

            <Separator />
        </div>
    );
}
