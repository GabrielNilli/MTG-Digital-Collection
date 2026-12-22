import { Link } from "@inertiajs/react";
import AppLogo from "@/components/app-logo";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { dashboard } from "@/routes";

export function AppSidebarHeader() {
    return (
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4 md:hidden">
            <SidebarTrigger className="-ml-1" />
            <Link href={dashboard()} className="flex items-center gap-2">
                <AppLogo />
            </Link>
        </header>
    );
}
