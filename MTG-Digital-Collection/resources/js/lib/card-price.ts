import { type CardSummary } from "@/types";

export function cardPrice(card: CardSummary) {
    if (card.price_eur) return `€${card.price_eur}`;
    if (card.price_eur_foil) return `€${card.price_eur_foil} foil`;

    return "-";
}
