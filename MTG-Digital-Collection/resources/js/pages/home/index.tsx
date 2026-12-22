// =================================
//  IMPORTS
// =================================
import { Link } from "@inertiajs/react";
import { BookOpenText, Euro, PlayingCards } from "lucide-react";

import { collections, search } from "@/routes";
import { type HomeItem, type HomeProgress, type HomeStats } from "@/types";

import Header from "../components/general/Header";
import SectionHeading from "../components/general/SectionHeading";
import HomeCard from "./HomeCard";
import ProgressCard from "./ProgressCard";
import StatTile from "./StatTile";

// =================================
//  TYPES
// =================================
type Props = {
    stats: HomeStats;
    recent: HomeItem[];
    valuable: HomeItem[];
    progress: HomeProgress[];
};

// =================================
//  CONSTS
// =================================
const euro = new Intl.NumberFormat("en", {
    style: "currency",
    currency: "EUR",
});

// =================================
//  EXPORT
// =================================
export default function Home({ stats, recent, valuable, progress }: Props) {
    // =================================
    //  RENDER
    // =================================
    return (
        <>
            <Header page="home" />

            <div className="space-y-8 p-4">
                <section className="grid gap-4 md:grid-cols-3">
                    <StatTile
                        label="Cards in the archive"
                        value={stats.cards.toLocaleString("en")}
                        icon={PlayingCards}
                    >
                        {stats.unique.toLocaleString("en")} different
                        {stats.week > 0 && (
                            <span className="text-success">
                                {" "}
                                · +{stats.week} this week
                            </span>
                        )}
                    </StatTile>
                    <StatTile
                        label="Estimated value"
                        value={euro.format(stats.value)}
                        icon={Euro}
                    >
                        Prices from when each card was added
                    </StatTile>
                    <StatTile
                        label="Binders"
                        value={`${stats.binders} ${stats.binders === 1 ? "binder" : "binders"}`}
                        icon={BookOpenText}
                    >
                        {stats.pages} pages · {stats.pockets} pockets filled
                    </StatTile>
                </section>

                <section>
                    <SectionHeading
                        title="Recently added"
                        href={search()}
                        linkLabel="Add cards"
                    />
                    {recent.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            No cards yet.{" "}
                            <Link href={search()} className="underline">
                                Search for cards
                            </Link>{" "}
                            to add them.
                        </p>
                    ) : (
                        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                            {recent.map((item) => (
                                <HomeCard key={item.id} item={item} />
                            ))}
                        </div>
                    )}
                </section>

                {valuable.length > 0 && (
                    <section>
                        <SectionHeading title="Most valuable" />
                        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                            {valuable.map((item) => (
                                <HomeCard key={item.id} item={item} />
                            ))}
                        </div>
                    </section>
                )}

                <section>
                    <SectionHeading
                        title="Collections in progress"
                        href={collections()}
                        linkLabel="All collections"
                    />
                    {progress.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            Nothing missing. Mark a card as Missing in a
                            collection to follow it here.
                        </p>
                    ) : (
                        <div className="grid gap-4 md:grid-cols-2">
                            {progress.map((collection) => (
                                <ProgressCard
                                    key={collection.id}
                                    collection={collection}
                                />
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}
