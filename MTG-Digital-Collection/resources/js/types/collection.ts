import type { CardFinish, CardSummary } from "./card";

export type CollectionSummary = {
    id: number;
    name: string;
    description: string | null;
    color: string | null;
    icon: string | null;
    cover_image: string | null;
    is_public: boolean;
    total: number;
};

export type BinderPlacement = {
    binder_id: number;
    binder: string;
    page: number;
};

export type CollectionItem = {
    id: number;
    quantity: number;
    placements: BinderPlacement[];
    in_binders: number;
    finish: CardFinish;
    condition: string;
    language: string;
    price: number | null;
    card: CardSummary;
    is_owned: boolean;
};

export type CollectionOverview = CollectionSummary & {
    owned: number;
    missing: number;
    cards: number;
    owned_cards: number;
    percent: number;
    value: number;
};

export type MissingCard = {
    id: number;
    quantity: number;
    finish: CardFinish;
    price: number | null;
    collection: { id: number; name: string };
    card: CardSummary;
};

export type CollectionFilter = "all" | "owned" | "missing";

export type CollectionSort =
    | "added"
    | "number"
    | "name"
    | "newest"
    | "price"
    | "mana";
