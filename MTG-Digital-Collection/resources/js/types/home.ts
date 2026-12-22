import type { CardFinish, CardSummary } from "./card";
import type { BinderPlacement } from "./collection";

export type HomeStats = {
    cards: number;
    unique: number;
    week: number;
    value: number;
    binders: number;
    pages: number;
    pockets: number;
};

export type HomeItem = {
    id: number;
    quantity: number;
    is_owned: boolean;
    finish: CardFinish;
    condition: string;
    price: number | null;
    collection: { id: number; name: string };
    placement: BinderPlacement | null;
    card: CardSummary;
};

export type HomeProgress = {
    id: number;
    name: string;
    owned: number;
    missing: number;
    total: number;
    percent: number;
};
