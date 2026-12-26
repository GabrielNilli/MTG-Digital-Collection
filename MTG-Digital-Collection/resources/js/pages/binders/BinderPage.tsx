// =================================
//  IMPORTS
// =================================
import {
    type BinderPosition,
    type BinderSlot,
    type BinderSummary,
} from "@/types";

import Pocket from "./Pocket";

// =================================
//  TYPES
// =================================
type BinderPageProps = {
    binder: BinderSummary;
    page: number;
    slots: BinderSlot[];
    found: Set<number>;
    moving: BinderSlot | null;
    onSelect: (position: BinderPosition, slot?: BinderSlot) => void;
    onMove: (slot: BinderSlot) => void;
};

// =================================
//  EXPORT
// =================================
export default function BinderPage({
    binder,
    page,
    slots,
    found,
    moving,
    onSelect,
    onMove,
}: BinderPageProps) {
    // =================================
    //  CONSTS
    // =================================
    const pockets = Array.from(
        { length: binder.rows * binder.columns },
        (_, index) => {
            const row = Math.floor(index / binder.columns) + 1;
            const column = (index % binder.columns) + 1;
            const slot = slots.find(
                (s) => s.row === row && s.column === column,
            );

            return { number: index + 1, row, column, slot };
        },
    );

    // =================================
    //  RENDER
    // =================================
    return (
        <section aria-label={`Page ${page}`}>
            <div
                className="grid gap-2 rounded-md border bg-muted/40 p-2 sm:p-3"
                style={{
                    gridTemplateColumns: `repeat(${binder.columns}, minmax(0, 1fr))`,
                    borderColor: binder.color ?? undefined,
                }}
            >
                {pockets.map(({ number, row, column, slot }) => (
                    <Pocket
                        key={number}
                        slot={slot}
                        number={number}
                        found={slot !== undefined && found.has(slot.id)}
                        label={`page ${page}, row ${row}, column ${column}`}
                        moving={moving}
                        onSelect={() => onSelect({ page, row, column }, slot)}
                        onMove={() => slot && onMove(slot)}
                    />
                ))}
            </div>
            <p className="mt-1 text-center font-mono text-xs text-muted-foreground">
                Page {page}
            </p>
        </section>
    );
}
