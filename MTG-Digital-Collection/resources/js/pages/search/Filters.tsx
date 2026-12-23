// =================================
//  IMPORTS
// =================================
import { router } from "@inertiajs/react";
import { type ReactNode, useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { search } from "@/routes";
import {
    type BasicLandOptions,
    type CardFilters,
    type CardSort,
    type SetOption,
} from "@/types";
// =================================
//  CONFIG
// =================================
const NO_FILTERS: CardFilters = {
    set: "",
    colors: "",
    cost: "",
    rarity: "",
    type: "",
    format: "",
    artist: "",
    owned: "",
};

const COLORS = [
    { value: "W", label: "White" },
    { value: "U", label: "Blue" },
    { value: "B", label: "Black" },
    { value: "R", label: "Red" },
    { value: "G", label: "Green" },
    { value: "C", label: "Colorless" },
];

const COSTS = ["0", "1", "2", "3", "4", "5", "6", "7"].map((value) => ({
    value,
    label: value === "7" ? "7+" : value,
}));

const RARITIES = [
    { value: "common", label: "Common" },
    { value: "uncommon", label: "Uncommon" },
    { value: "rare", label: "Rare" },
    { value: "mythic", label: "Mythic" },
];

const TYPES = [
    { value: "creature", label: "Creature" },
    { value: "instant", label: "Instant" },
    { value: "sorcery", label: "Sorcery" },
    { value: "artifact", label: "Artifact" },
    { value: "enchantment", label: "Enchantment" },
    { value: "planeswalker", label: "Planeswalker" },
    { value: "battle", label: "Battle" },
    { value: "land", label: "Land" },
    { value: "basic", label: "Basic land" },
];

const FORMATS = [
    { value: "standard", label: "Standard" },
    { value: "pioneer", label: "Pioneer" },
    { value: "modern", label: "Modern" },
    { value: "legacy", label: "Legacy" },
    { value: "vintage", label: "Vintage" },
    { value: "commander", label: "Commander" },
    { value: "pauper", label: "Pauper" },
];

const SORTS: { value: CardSort; label: string }[] = [
    { value: "number", label: "Sort: Number" },
    { value: "name", label: "Sort: Name" },
    { value: "newest", label: "Sort: Newest" },
    { value: "price", label: "Sort: Price" },
    { value: "mana", label: "Sort: Mana value" },
];

const OWNERSHIP = [
    { value: "yes", label: "Owned" },
    { value: "no", label: "Not owned" },
];

const SELECT_CLASS =
    "h-8 min-w-0 cursor-pointer rounded-md border border-input bg-background px-2 text-xs text-foreground";

// =================================
//  SELECT
// =================================
type FilterSelectProps = {
    label: string;
    value: string;
    options: { value: string; label: string }[];
    onChange: (value: string) => void;
};

function FilterSelect({ label, value, options, onChange }: FilterSelectProps) {
    return (
        <select
            aria-label={label}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={cn(SELECT_CLASS, "max-w-48")}
        >
            <option value="">{label}</option>
            {options.map((option) => (
                <option key={option.value} value={option.value}>
                    {option.label}
                </option>
            ))}
        </select>
    );
}

// =================================
//  CHIP
// =================================
type ChipProps = {
    pressed: boolean;
    onClick: () => void;
    children: ReactNode;
};

function Chip({ pressed, onClick, children }: ChipProps) {
    return (
        <button
            type="button"
            aria-pressed={pressed}
            onClick={onClick}
            className={cn(
                "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-sm border px-2 text-xs hover:bg-accent",
                pressed &&
                    "border-primary bg-primary text-primary-foreground hover:bg-primary",
            )}
        >
            {children}
        </button>
    );
}

// =================================
//  EXPORT
// =================================
type FiltersProps = {
    filters: CardFilters;
    sort: CardSort;
    sets: SetOption[];
    basicLands: BasicLandOptions | null;
    query: string;
    total: number;
    hasSearch: boolean;
};

export default function Filters({
    filters,
    sort,
    sets,
    basicLands,
    query,
    total,
    hasSearch,
}: FiltersProps) {
    // =================================
    //  CONSTS
    // =================================
    // Copies of the props: the page shows the change before the answer arrives
    const [values, setValues] = useState(filters);
    const [order, setOrder] = useState(sort);

    const hasFilters = Object.values(values).some((value) => value !== "");

    const isBasic = values.type === "basic";
    const setOptions = isBasic && basicLands ? basicLands.sets : sets;

    const summary = !hasSearch
        ? "Type a name or choose a filter."
        : `${total.toLocaleString("en")} ${total === 1 ? "result" : "results"}${query ? ` for "${query}"` : ""}`;

    // =================================
    //  FUNCTIONS
    // =================================
    function apply(changes: Partial<CardFilters>, nextOrder = order) {
        const next = { ...values, ...changes };
        setValues(next);
        setOrder(nextOrder);

        router.visit(
            search({
                mergeQuery: {
                    set: next.set || undefined,
                    colors: next.colors || undefined,
                    cost: next.cost || undefined,
                    rarity: next.rarity || undefined,
                    type: next.type || undefined,
                    format: next.format || undefined,
                    artist: next.artist || undefined,
                    owned: next.owned || undefined,
                    sort: nextOrder === "number" ? undefined : nextOrder,
                    page: undefined,
                },
            }),
            { preserveState: true },
        );
    }

    function changeType(type: string) {
        // Basic lands have their own filters: the ones that don't apply go away
        apply(
            type === "basic"
                ? { type, cost: "", rarity: "", format: "" }
                : { type, artist: "" },
        );
    }

    function toggleColor(color: string) {
        // Colorless can't be combined with the other colors
        if (color === "C") {
            apply({ colors: values.colors === "C" ? "" : "C" });
            return;
        }

        const picked = values.colors.replace("C", "");

        apply({
            colors: picked.includes(color)
                ? picked.replace(color, "")
                : picked + color,
        });
    }

    // =================================
    //  RENDER
    // =================================
    return (
        <section
            aria-label="Filters"
            className="space-y-3 rounded-md border bg-card p-3 sm:p-4"
        >
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div
                    role="group"
                    aria-label="Colors"
                    className="flex flex-wrap items-center gap-1.5"
                >
                    <span className="mr-1 text-xs text-muted-foreground">
                        Colors:
                    </span>
                    <Chip
                        pressed={values.colors === ""}
                        onClick={() => apply({ colors: "" })}
                    >
                        All
                    </Chip>
                    {COLORS.map((color) => (
                        <Chip
                            key={color.value}
                            pressed={values.colors.includes(color.value)}
                            onClick={() => toggleColor(color.value)}
                        >
                            <img
                                src={`https://svgs.scryfall.io/card-symbols/${color.value}.svg`}
                                alt=""
                                className="size-3.5"
                            />
                            {color.label}
                        </Chip>
                    ))}
                </div>

                <div className="flex flex-wrap gap-2">
                    <FilterSelect
                        label={isBasic ? "All editions" : "All sets"}
                        value={values.set}
                        options={setOptions.map((set) => ({
                            value: set.code,
                            label: `${set.name} (${set.code.toUpperCase()})`,
                        }))}
                        onChange={(set) => apply({ set })}
                    />
                    {isBasic ? (
                        <FilterSelect
                            label="All artists"
                            value={values.artist}
                            options={(basicLands?.artists ?? []).map(
                                (artist) => ({ value: artist, label: artist }),
                            )}
                            onChange={(artist) => apply({ artist })}
                        />
                    ) : (
                        <>
                            <FilterSelect
                                label="Any mana value"
                                value={values.cost}
                                options={COSTS}
                                onChange={(cost) => apply({ cost })}
                            />
                            <FilterSelect
                                label="All rarities"
                                value={values.rarity}
                                options={RARITIES}
                                onChange={(rarity) => apply({ rarity })}
                            />
                        </>
                    )}
                    <FilterSelect
                        label="All types"
                        value={values.type}
                        options={TYPES}
                        onChange={changeType}
                    />
                    {!isBasic && (
                        <FilterSelect
                            label="Any format"
                            value={values.format}
                            options={FORMATS}
                            onChange={(format) => apply({ format })}
                        />
                    )}
                    <FilterSelect
                        label="Owned or not"
                        value={values.owned}
                        options={OWNERSHIP}
                        onChange={(owned) => apply({ owned })}
                    />
                </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3">
                <p
                    aria-live="polite"
                    className="font-mono text-xs text-muted-foreground"
                >
                    {summary}
                </p>

                <div className="flex items-center gap-2">
                    {hasFilters && (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 cursor-pointer text-xs"
                            onClick={() => apply(NO_FILTERS)}
                        >
                            Reset filters
                        </Button>
                    )}
                    <select
                        aria-label="Sort"
                        value={order}
                        onChange={(e) => apply({}, e.target.value as CardSort)}
                        className={SELECT_CLASS}
                    >
                        {SORTS.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </div>
            </div>
        </section>
    );
}
