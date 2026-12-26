import type { CardFinish, CardSummary } from "./card";
import type { CollectionItem } from "./collection";

export type BinderSummary = {
    id: number;
    name: string;
    description: string | null;
    rows: number;
    columns: number;
    pages: number | null;
    color: string | null;
    total: number;
};

export type BinderSlot = {
    id: number;
    item_id: number;
    page: number;
    row: number;
    column: number;
    is_owned: boolean;
    finish: CardFinish;
    condition: string;
    price: number | null;
    card: CardSummary;
};

export type BinderCandidate = Omit<CollectionItem, "placements"> & {
    collection: string;
};

export type BinderPosition = {
    page: number;
    row: number;
    column: number;
};

export type BinderTab = {
    id: number;
    name: string;
    color: string | null;
};

export type BinderMatch = {
    id: number;
    page: number;
    name: string;
    set: string;
    number: string;
};
