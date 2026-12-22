// =================================
//  IMPORTS
// =================================
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { type CardRarity } from "@/types";

// =================================
//  TYPES
// =================================
type RarityBadgeProps = {
    rarity: CardRarity | null;
    className?: string;
};

// =================================
//  CONSTS
// =================================
const RARITY_STYLES: Partial<Record<CardRarity, string>> = {
    mythic: "border-foil/40 bg-foil/10 text-foil",
    rare: "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400",
    uncommon: "text-muted-foreground",
};

// =================================
//  EXPORT
// =================================
export default function RarityBadge({ rarity, className }: RarityBadgeProps) {
    // =================================
    //  RENDER
    // =================================
    if (!rarity) return null;

    return (
        <Badge
            variant="outline"
            className={cn(
                "rounded-sm px-1 py-0 font-mono text-[10px] uppercase",
                RARITY_STYLES[rarity],
                className,
            )}
        >
            {rarity}
        </Badge>
    );
}
