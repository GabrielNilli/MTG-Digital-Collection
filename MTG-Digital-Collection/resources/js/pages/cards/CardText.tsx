// =================================
//  IMPORTS
// =================================
import { type CardDetails, type CardSummary } from "@/types";

import ManaText from "../components/general/ManaText";

// =================================
//  TYPES
// =================================
type CardTextProps = {
    card: CardSummary;
    details: CardDetails;
};

// =================================
//  EXPORT
// =================================
export default function CardText({ card, details }: CardTextProps) {
    // =================================
    //  RENDER
    // =================================
    return (
        <div className="divide-y rounded-md border bg-card text-sm">
            {details.faces.map((face) => (
                <div key={face.name} className="space-y-2 p-4">
                    <div className="flex items-start justify-between gap-2">
                        <p className="font-medium">{face.name}</p>
                        {face.mana_cost && (
                            <ManaText
                                text={face.mana_cost}
                                className="shrink-0"
                            />
                        )}
                    </div>
                    {face.type_line && (
                        <p className="text-xs text-muted-foreground">
                            {face.type_line}
                        </p>
                    )}
                    {face.oracle_text && (
                        <p className="whitespace-pre-line">
                            <ManaText text={face.oracle_text} />
                        </p>
                    )}
                    {face.flavor_text && (
                        <p className="whitespace-pre-line text-muted-foreground italic">
                            {face.flavor_text}
                        </p>
                    )}
                    {face.stats && (
                        <p className="text-right font-mono text-xs">
                            {face.stats}
                        </p>
                    )}
                </div>
            ))}

            <p className="flex justify-between gap-2 px-4 py-2 font-mono text-[11px] text-muted-foreground">
                <span className="uppercase">
                    {card.set_code} · #{card.collector_number}
                </span>
                {details.artist && (
                    <span className="truncate">{details.artist}</span>
                )}
            </p>
        </div>
    );
}
