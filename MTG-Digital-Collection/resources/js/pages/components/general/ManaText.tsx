// =================================
//  TYPES
// =================================
type ManaTextProps = {
    text: string;
    className?: string;
};

// =================================
//  EXPORT
// =================================
export default function ManaText({ text, className }: ManaTextProps) {
    // =================================
    //  CONSTS
    // =================================
    const parts = text.split(/(\{[^}]+\})/);

    // =================================
    //  RENDER
    // =================================
    return (
        <span className={className}>
            {parts.map((part, index) =>
                part.startsWith("{") ? (
                    <img
                        key={index}
                        src={`https://svgs.scryfall.io/card-symbols/${part.slice(1, -1).replaceAll("/", "")}.svg`}
                        alt={part}
                        className="mx-px inline size-[1em] align-[-0.125em]"
                    />
                ) : (
                    part
                ),
            )}
        </span>
    );
}
