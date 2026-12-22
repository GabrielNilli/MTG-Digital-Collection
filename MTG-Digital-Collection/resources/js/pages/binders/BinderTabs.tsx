// =================================
//  IMPORTS
// =================================
import { Link } from "@inertiajs/react";

import { cn } from "@/lib/utils";
import { show } from "@/routes/binders";
import { type BinderTab } from "@/types";

import NewBinder from "./NewBinder";

// =================================
//  TYPES
// =================================
type BinderTabsProps = {
    binders: BinderTab[];
    currentId: number;
};

// =================================
//  EXPORT
// =================================
export default function BinderTabs({ binders, currentId }: BinderTabsProps) {
    // =================================
    //  RENDER
    // =================================
    return (
        <div className="flex items-center gap-4">
            {/* On small screens the tabs scroll sideways */}
            <nav
                aria-label="Binders"
                className="flex min-w-0 flex-1 gap-2 overflow-x-auto pb-1"
            >
                {binders.map((binder) => {
                    const isCurrent = binder.id === currentId;

                    return (
                        <Link
                            key={binder.id}
                            href={show(binder.id)}
                            aria-current={isCurrent ? "page" : undefined}
                            className={cn(
                                "flex shrink-0 items-center gap-2 rounded-sm border bg-card px-3 py-1.5 text-xs font-medium hover:bg-accent",
                                isCurrent &&
                                    "border-primary bg-primary text-primary-foreground hover:bg-primary",
                            )}
                        >
                            {binder.color && (
                                <span
                                    aria-hidden
                                    className="size-2 rounded-full"
                                    style={{ backgroundColor: binder.color }}
                                />
                            )}
                            {binder.name}
                        </Link>
                    );
                })}
            </nav>

            <NewBinder />
        </div>
    );
}
