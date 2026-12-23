import type { CardFinish } from "./card";
import type { BinderPlacement } from "./collection";

export type CardFace = {
    name: string;
    mana_cost: string | null;
    type_line: string | null;
    oracle_text: string | null;
    flavor_text: string | null;
    stats: string | null;
};

export type CardDetails = {
    artist: string | null;
    faces: CardFace[];
};

export type CopyPlacement = BinderPlacement & {
    pocket: number;
};

export type CardCopy = {
    id: number;
    quantity: number;
    is_owned: boolean;
    finish: CardFinish;
    condition: string;
    language: string;
    notes: string | null;
    price: number | null;
    card: {
        id: string;
        set_code: string | null;
        collector_number: string | null;
    };
    collection: { id: number; name: string };
    placements: CopyPlacement[];
};
