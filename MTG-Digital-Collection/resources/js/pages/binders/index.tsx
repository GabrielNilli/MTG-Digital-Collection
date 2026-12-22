// =================================
//  IMPORTS
// =================================
import { type BinderSummary } from "@/types";

import Header from "../components/general/Header";
import BinderTile from "./BinderTile";
import NewBinder from "./NewBinder";

// =================================
//  TYPES
// =================================
type Props = {
    binders: BinderSummary[];
};

// =================================
//  EXPORT
// =================================
export default function BindersIndex({ binders }: Props) {
    // =================================
    //  RENDER
    // =================================
    return (
        <>
            <Header page="binders" />

            <div className="space-y-4 p-4">
                <div className="flex items-center justify-between gap-4">
                    <h2 className="font-serif text-xl font-semibold">
                        Your binders
                    </h2>
                    <NewBinder />
                </div>

                {binders.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        No binders yet. Create one to start placing your cards.
                    </p>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {binders.map((binder) => (
                            <BinderTile key={binder.id} binder={binder} />
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}
