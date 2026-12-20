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
    },
    collections: {
        title: "COLL TITLE",
        text: "COLL TEXT",
    },
    binders: {
        title: "BIND TITLE",
        text: "BIND TEXT",
    },
    search: {
        title: "SEARCH TITLE",
        text: "SEARCH TEXT",
    },
};

// =================================
//  EXPORT
// =================================
export default function Header({ page = "home" }) {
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
            <SearchBar />

            <Separator />
        </div>
    );
}

// home
// - titolo Home
// - sottotitolo
// - searchbar

// collections
// - titolo collections
// - sottotitolo
// - searchbar

// binders
// - titolo binders
// - sottotitolo
// - searchbar

// search
// - titolo search
// - sottotitolo
// - searchbar
