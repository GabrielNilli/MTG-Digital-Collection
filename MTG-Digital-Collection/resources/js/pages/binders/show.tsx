// =================================
//  IMPORTS
// =================================
import { Link, router } from "@inertiajs/react";
import { ChevronLeft, ChevronRight, Trash2 } from "lucide-react";
import { type ReactNode, useState } from "react";

import InputError from "@/components/input-error";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { destroy, show } from "@/routes/binders";
import { show as cardShow } from "@/routes/cards";
import { update } from "@/routes/binders/cards";
import {
    type BinderMatch,
    type BinderPosition,
    type BinderSlot,
    type BinderSummary,
    type BinderTab,
} from "@/types";

import Header from "../components/general/Header";
import LocalSearch from "../components/general/LocalSearch";
import BinderPage from "./BinderPage";
import BinderTabs from "./BinderTabs";
import CardPicker from "./CardPicker";
import EditBinder from "./EditBinder";
import ConfirmDialog from "../components/general/ConfirmDialog";

// =================================
//  TYPES
// =================================
type Props = {
    binder: BinderSummary;
    slots: BinderSlot[];
    page: number;
    lastPage: number;
    search: string;
    matches: BinderMatch[];
    matchCount: number;
    binders: BinderTab[];
};

// =================================
//  FUNCTIONS
// =================================
function firstPageOf(spread: number) {
    return spread === 1 ? 1 : (spread - 1) * 2;
}

// =================================
//  EXPORT
// =================================
export default function BinderShow({
    binder,
    slots,
    page,
    lastPage,
    search,
    matches,
    matchCount,
    binders,
}: Props) {
    // =================================
    //  CONSTS
    // =================================
    const [picking, setPicking] = useState<BinderPosition | null>(null);

    const [moving, setMoving] = useState<BinderSlot | null>(null);
    const [moveError, setMoveError] = useState<string>();

    const left = page - (page % 2);
    const right = left + 1;
    const spread = left / 2 + 1;
    const spreads = Math.floor(lastPage / 2) + 1;

    const pageTitle =
        left === 0
            ? `Page 1 of ${lastPage}`
            : right > lastPage
              ? `Page ${left} of ${lastPage}`
              : `Pages ${left}-${right} of ${lastPage}`;

    const openPages = [left, right].filter((p) => p >= 1 && p <= lastPage);
    const pockets = openPages.length * binder.rows * binder.columns;
    const value = slots.reduce((sum, slot) => sum + (slot.price ?? 0), 0);

    // The pockets of the open pages to light up
    const found = new Set(matches.map((match) => match.id));

    // =================================
    //  FUNCTIONS
    // =================================
    function select(position: BinderPosition, slot?: BinderSlot) {
        if (moving) {
            if (slot?.id === moving.id) {
                stopMoving();
            } else {
                moveTo(moving, position);
            }

            return;
        }

        if (slot) {
            // The card page, with this binder ready in "Add copy"
            router.visit(
                cardShow(slot.card.id, { query: { binder: binder.id } }),
            );
        } else {
            setPicking(position);
        }
    }

    function moveTo(card: BinderSlot, position: BinderPosition) {
        router.patch(update(card.id), position, {
            preserveScroll: true,
            onSuccess: stopMoving,
            onError: (errors) => setMoveError(Object.values(errors)[0]),
        });
    }

    function stopMoving() {
        setMoving(null);
        setMoveError(undefined);
    }

    function pageLink(target: number) {
        return show(binder.id, {
            query: { page: target, q: search || undefined },
        });
    }

    function searchFor(query: string) {
        router.visit(
            show(binder.id, { query: { page, q: query || undefined } }),
            { preserveState: true, preserveScroll: true, replace: true },
        );
    }

    function deleteBinder() {
        router.delete(destroy(binder.id));
    }

    function renderPage(number: number) {
        if (number < 1 || number > lastPage) {
            return (
                <div aria-hidden className="hidden flex-col lg:flex">
                    <div className="flex-1 rounded-md border border-dashed" />
                    <p className="invisible mt-1 font-mono text-xs">Page</p>
                </div>
            );
        }

        return (
            <BinderPage
                binder={binder}
                page={number}
                slots={slots.filter((slot) => slot.page === number)}
                found={found}
                moving={moving}
                onSelect={select}
                onMove={setMoving}
            />
        );
    }

    function renderArrow(target: number, label: string, icon: ReactNode) {
        if (target < 1 || target > spreads) {
            return (
                <Button
                    variant="outline"
                    size="icon"
                    className="size-8"
                    aria-label={label}
                    disabled
                >
                    {icon}
                </Button>
            );
        }

        return (
            <Button variant="outline" size="icon" className="size-8" asChild>
                <Link
                    href={pageLink(firstPageOf(target))}
                    preserveState
                    preserveScroll
                    aria-label={label}
                >
                    {icon}
                </Link>
            </Button>
        );
    }

    // =================================
    //  RENDER
    // =================================
    return (
        <>
            <Header page="binders" />

            <div className="space-y-4 p-4">
                <BinderTabs binders={binders} currentId={binder.id} />

                <div className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-md border bg-card px-4 py-3">
                    <div className="min-w-0 flex-1 basis-60">
                        <h2 className="truncate font-medium">{binder.name}</h2>
                        {binder.description && (
                            <p className="line-clamp-2 text-xs whitespace-pre-line text-muted-foreground">
                                {binder.description}
                            </p>
                        )}
                        <p className="mt-1 flex flex-wrap gap-x-4 font-mono text-xs text-muted-foreground">
                            <span>
                                {slots.length} / {pockets} pockets filled
                            </span>
                            <span className="text-success">
                                Value €{value.toFixed(2)}
                            </span>
                            <span>{binder.total} cards in total</span>
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <EditBinder binder={binder} />
                        <ConfirmDialog
                            title={`Delete "${binder.name}"?`}
                            description="Its cards stay in your collections: only their place in this binder is lost."
                            onConfirm={deleteBinder}
                        >
                            <Button
                                variant="ghost"
                                size="icon"
                                className="size-8 cursor-pointer text-destructive"
                                aria-label="Delete binder"
                            >
                                <Trash2 />
                            </Button>
                        </ConfirmDialog>
                    </div>

                    <nav
                        aria-label="Binder pages"
                        className="flex items-center gap-2"
                    >
                        {renderArrow(
                            spread - 1,
                            "Previous page",
                            <ChevronLeft />,
                        )}
                        <span className="min-w-28 text-center font-mono text-xs">
                            {pageTitle}
                        </span>
                        {renderArrow(spread + 1, "Next page", <ChevronRight />)}
                    </nav>
                </div>

                <div className="space-y-2">
                    <LocalSearch
                        value={search}
                        placeholder="Search this binder..."
                        onSearch={searchFor}
                        className="w-full sm:max-w-xs"
                    />

                    {search && (
                        <div className="rounded-md border bg-card p-3">
                            <p className="font-mono text-xs text-muted-foreground">
                                {matchCount === 0
                                    ? `No cards match "${search}" in this binder.`
                                    : matchCount > matches.length
                                      ? `${matchCount} found, the first ${matches.length} listed`
                                      : `${matchCount} found`}
                            </p>
                            {matches.length > 0 && (
                                <div className="mt-2 flex flex-wrap gap-2">
                                    {matches.map((match) => (
                                        <Link
                                            key={match.id}
                                            href={pageLink(match.page)}
                                            preserveState
                                            preserveScroll
                                            className={cn(
                                                "flex max-w-full items-center gap-1.5 rounded-md border px-2 py-1 text-xs hover:border-primary",
                                                openPages.includes(
                                                    match.page,
                                                ) &&
                                                    "border-primary bg-primary/5",
                                            )}
                                        >
                                            <span className="shrink-0 font-mono text-muted-foreground">
                                                p.{match.page}
                                            </span>
                                            <span className="truncate">
                                                {match.name}
                                            </span>
                                            <span className="shrink-0 font-mono text-muted-foreground uppercase">
                                                {match.set} #{match.number}
                                            </span>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {moving && (
                    <div
                        role="status"
                        className="flex flex-wrap items-center gap-2 rounded-md border border-primary bg-primary/5 p-2 text-sm"
                    >
                        <span className="flex-1">
                            Moving {moving.card.name}: choose an empty pocket,
                            or a card to swap with. You can change page too.
                        </span>
                        <Button
                            variant="ghost"
                            size="sm"
                            className="cursor-pointer"
                            onClick={stopMoving}
                        >
                            Cancel
                        </Button>
                        <InputError className="w-full" message={moveError} />
                    </div>
                )}

                <div
                    className="grid gap-4 lg:grid-cols-2"
                    style={{ maxWidth: binder.columns * 2 * 200 }}
                >
                    {renderPage(left)}
                    {renderPage(right)}
                </div>
            </div>

            {picking && (
                <CardPicker
                    binderId={binder.id}
                    page={picking.page}
                    row={picking.row}
                    column={picking.column}
                    onClose={() => setPicking(null)}
                />
            )}
        </>
    );
}
