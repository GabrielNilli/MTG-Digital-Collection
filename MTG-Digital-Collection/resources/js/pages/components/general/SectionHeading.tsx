// =================================
//  IMPORTS
// =================================
import { Link } from "@inertiajs/react";
import { ArrowRight } from "lucide-react";

import { type RouteDefinition } from "@/wayfinder";

// =================================
//  TYPES
// =================================
type SectionHeadingProps = {
    title: string;
    href?: RouteDefinition<"get">;
    linkLabel?: string;
};

// =================================
//  EXPORT
// =================================
export default function SectionHeading({
    title,
    href,
    linkLabel,
}: SectionHeadingProps) {
    // =================================
    //  RENDER
    // =================================
    return (
        <div className="mb-3 flex items-baseline justify-between gap-2">
            <h2 className="font-serif text-xl font-semibold">{title}</h2>
            {href && (
                <Link
                    href={href}
                    className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                >
                    {linkLabel}
                    <ArrowRight aria-hidden className="size-3" />
                </Link>
            )}
        </div>
    );
}
