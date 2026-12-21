// =================================
//  IMPORTS
// =================================
import {
    Box,
    Crown,
    Flame,
    Gem,
    Heart,
    Leaf,
    type LucideIcon,
    Shield,
    Skull,
    Star,
    Swords,
} from "lucide-react";

// =================================
//  CONFIG
// =================================
// Mirrors App\Models\Collection::ICONS
export const COLLECTION_ICONS: Record<string, LucideIcon> = {
    box: Box,
    star: Star,
    heart: Heart,
    flame: Flame,
    crown: Crown,
    shield: Shield,
    swords: Swords,
    skull: Skull,
    gem: Gem,
    leaf: Leaf,
};

// =================================
//  TYPES
// =================================
type CollectionIconProps = {
    name: string | null;
    color?: string | null;
};

// =================================
//  EXPORT
// =================================
export default function CollectionIcon({ name, color }: CollectionIconProps) {
    const Icon = COLLECTION_ICONS[name ?? "box"] ?? Box;

    return (
        <Icon
            className="size-5 shrink-0"
            style={{ color: color ?? undefined }}
        />
    );
}
