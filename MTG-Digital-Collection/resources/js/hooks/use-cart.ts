// =================================
//  IMPORTS
// =================================
import { useSyncExternalStore } from "react";

import { type CardFinish, type CardSummary } from "@/types";

// =================================
//  TYPES
// =================================
export type CartItem = {
    card: CardSummary;
    finish: CardFinish;
    quantity: number;
};

// =================================
//  STORE
// =================================
// Lives outside React, so it survives page changes. sessionStorage keeps it
// after a reload too, until the tab is closed.
const STORAGE_KEY = "search-cart";
const EMPTY: CartItem[] = [];
const listeners = new Set<() => void>();

let items: CartItem[] | null = null;

function getItems(): CartItem[] {
    if (items === null) {
        try {
            items = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "[]");
        } catch {
            items = EMPTY;
        }
    }

    return items ?? EMPTY;
}

function setItems(next: CartItem[]) {
    items = next;

    try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
        // Storage full or blocked: the cart still works until a reload
    }

    listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
    listeners.add(listener);

    return () => {
        listeners.delete(listener);
    };
}

// =================================
//  FUNCTIONS
// =================================
/** Adds a card, or one more copy if it is already in the cart. */
function add(card: CardSummary) {
    const current = getItems().find((item) => item.card.id === card.id);

    if (current) {
        update(card.id, { quantity: Math.min(999, current.quantity + 1) });

        return;
    }

    setItems([
        ...getItems(),
        { card, finish: card.finishes[0] ?? "nonfoil", quantity: 1 },
    ]);
}

/** Adds the cards not in the cart yet, one copy each: the others stay as they are. */
function addMany(cards: CardSummary[]) {
    const ids = new Set(getItems().map((item) => item.card.id));

    setItems([
        ...getItems(),
        ...cards
            .filter((card) => !ids.has(card.id))
            .map((card) => ({
                card,
                finish: card.finishes[0] ?? "nonfoil",
                quantity: 1,
            })),
    ]);
}

function update(cardId: string, changes: Partial<Omit<CartItem, "card">>) {
    setItems(
        getItems().map((item) =>
            item.card.id === cardId ? { ...item, ...changes } : item,
        ),
    );
}

function remove(cardId: string) {
    setItems(getItems().filter((item) => item.card.id !== cardId));
}

function removeMany(cardIds: string[]) {
    setItems(getItems().filter((item) => !cardIds.includes(item.card.id)));
}

function clear() {
    setItems([]);
}

// =================================
//  EXPORT
// =================================
export function useCart() {
    const current = useSyncExternalStore(subscribe, getItems, () => EMPTY);

    return {
        items: current,
        add,
        addMany,
        update,
        remove,
        removeMany,
        clear,
    };
}