// =================================
//  IMPORTS
// =================================
import { type BreadcrumbItem } from "@/types";
import { dashboard } from "@/routes";

import Header from "./components/general/Header";

// =================================
//  BREADCRUMBS
// =================================
const breadcrumbs: BreadcrumbItem[] = [
    { title: "Dashboard", href: dashboard().url },
];

// =================================
//  EXPORT
// =================================
export default function Dashboard() {
    // =================================
    //  RENDER
    // =================================
    return (
        <>
            <Header page="home" />
        </>
    );
}
