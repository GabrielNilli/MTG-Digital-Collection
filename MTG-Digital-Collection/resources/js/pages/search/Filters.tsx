// =================================
//  IMPORTS
// =================================
import { router } from "@inertiajs/react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { search } from "@/routes";
import { type CardFilters, type SetOption } from "@/types";

// =================================
//  CONFIG
// =================================
const NO_FILTERS: CardFilters = {
    set: "",
    colors: "",
    cost: "",
    rarity: "",
    type: "",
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
];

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
            className="h-9 max-w-52 cursor-pointer rounded-md border border-input bg-background px-2 text-sm text-foreground"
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
//  EXPORT
// =================================
type FiltersProps = {
    filters: CardFilters;
    sets: SetOption[];
};

export default function Filters({ filters, sets }: FiltersProps) {
    // =================================
    //  CONSTS
    // =================================
    const [values, setValues] = useState(filters);
    const hasFilters = Object.values(values).some((value) => value !== "");

    // =================================
    //  FUNCTIONS
    // =================================
    function apply(changes: Partial<CardFilters>) {
        const next = { ...values, ...changes };
        setValues(next);

        router.visit(
            search({
                mergeQuery: {
                    set: next.set || undefined,
                    colors: next.colors || undefined,
                    cost: next.cost || undefined,
                    rarity: next.rarity || undefined,
                    type: next.type || undefined,
                    page: undefined,
                },
            }),
            { preserveState: true },
        );
    }

    function changeColors(selected: string[]) {
        const added = selected.find((color) => !values.colors.includes(color));

        // Colorless can't be combined with the other colors
        const colors =
            added === "C" ? ["C"] : selected.filter((color) => color !== "C");

        apply({ colors: colors.join("") });
    }

    // =================================
    //  RENDER
    // =================================
    return (
        <div className="flex flex-wrap items-center justify-center gap-2 p-4">
            <FilterSelect
                label="Set"
                value={values.set}
                options={sets.map((set) => ({
                    value: set.code,
                    label: `${set.name} (${set.code.toUpperCase()})`,
                }))}
                onChange={(set) => apply({ set })}
            />

            <ToggleGroup
                type="multiple"
                variant="outline"
                aria-label="Colors"
                value={values.colors.split("")}
                onValueChange={changeColors}
            >
                {COLORS.map((color) => (
                    <ToggleGroupItem
                        key={color.value}
                        value={color.value}
                        aria-label={color.label}
                        className="cursor-pointer opacity-50 data-[state=on]:opacity-100"
                    >
                        <img
                            src={`https://svgs.scryfall.io/card-symbols/${color.value}.svg`}
                            alt=""
                            className="size-5"
                        />
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>

            <FilterSelect
                label="Mana cost"
                value={values.cost}
                options={COSTS}
                onChange={(cost) => apply({ cost })}
            />
            <FilterSelect
                label="Rarity"
                value={values.rarity}
                options={RARITIES}
                onChange={(rarity) => apply({ rarity })}
            />
            <FilterSelect
                label="Type"
                value={values.type}
                options={TYPES}
                onChange={(type) => apply({ type })}
            />

            {hasFilters && (
                <Button
                    variant="ghost"
                    className="cursor-pointer"
                    onClick={() => apply(NO_FILTERS)}
                >
                    Reset
                </Button>
            )}
        </div>
    );
}
