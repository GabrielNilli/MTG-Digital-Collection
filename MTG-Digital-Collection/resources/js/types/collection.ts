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

export type CollectionItem = {
    id: number;
    quantity: number;
    finish: CardFinish;
    condition: string;
    language: string;
    card: CardSummary;
    is_owned: boolean;
};
