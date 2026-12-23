// Mirrors App\Support\CardSummary::fromScryfall()
export type CardFinish = "nonfoil" | "foil" | "etched" | "glossy";

export type CardRarity =
    | "common"
    | "uncommon"
    | "rare"
    | "mythic"
    | "special"
    | "bonus";

export type CardFilters = {
    set: string;
    colors: string;
    cost: string;
    rarity: string;
    type: string;
    format: string;
    artist: string;
    owned: string;

};

export type CardSort = "number" | "name" | "newest" | "price" | "mana";

export type SetOption = {
    code: string;
    name: string;
};

export type CardSummary = {
    id: string;
    oracle_id: string | null;
    name: string;
    mana_cost: string | null;
    type_line: string | null;
    rarity: CardRarity | null;
    lang: string;
    released_at: string | null;
    finishes: CardFinish[];

    set_code: string | null;
    set_name: string | null;
    set_icon: string | null;
    collector_number: string | null;

    image_small: string | null;
    image_normal: string | null;
    has_back_face: boolean;
    image_back_normal: string | null;
    image_art_crop: string | null;

    price_eur: string | null;
    price_eur_foil: string | null;
};

export type BasicLandOptions = {
    artists: string[];
    sets: SetOption[];
};