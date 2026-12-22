// =================================
//  IMPORTS
// =================================
import { Link } from "@inertiajs/react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { show } from "@/routes/cards";
import { type HomeItem } from "@/types";

// =================================
//  TYPES
// =================================
type HomeCardProps = {
    item: HomeItem;
};

// =================================
//  EXPORT
// =================================
export default function HomeCard({ item }: HomeCardProps) {
    // =================================
    //  CONSTS
    // =================================
    const { card, placement } = item;
    const image = card.image_art_crop ?? card.image_normal;

    // In a binder: which one and which page, otherwise the collection
    const where = placement
        ? `${placement.binder} · p. ${placement.page}`
        : item.collection.name;

    // =================================
    //  RENDER
    // =================================
    return (
        <Link
            href={show(card.id)}
            className={cn(
                "flex w-full flex-col overflow-hidden rounded-md border bg-card text-left transition-colors hover:border-primary",
                !item.is_owned && "opacity-50 hover:opacity-100",
            )}
        >
            <div className="aspect-[4/3] w-full overflow-hidden bg-muted">
                {image && (
                    <img
                        src={image}
                        alt=""
                        loading="lazy"
                        className="size-full object-cover"
                    />
                )}
            </div>

            <div className="flex w-full flex-1 flex-col gap-1 p-3">
                <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-muted-foreground uppercase">
                    <span className="truncate">
                        {card.set_code} · #{card.collector_number}
                    </span>
                    <span className="flex shrink-0 gap-1">
                        {item.finish !== "nonfoil" && (
                            <Badge
                                variant="outline"
                                className="rounded-sm border-foil/40 bg-foil/10 px-1 py-0 text-[10px] text-foil"
                            >
                                {item.finish}
                            </Badge>
                        )}
                        <Badge
                            variant="outline"
                            className="rounded-sm px-1 py-0 text-[10px]"
                        >
                            {item.condition}
                        </Badge>
                    </span>
                </div>
                <p className="truncate text-sm font-medium">{card.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                    {where}
                </p>
            </div>

            <div className="flex w-full items-center justify-between border-t px-3 py-2 font-mono text-xs">
                <span>
                    {item.price !== null ? `€${item.price.toFixed(2)}` : "-"}
                </span>
                <span className="text-primary">
                    {item.quantity}× {item.is_owned ? "owned" : "missing"}
                </span>
            </div>
        </Link>
    );
}
