// =================================
//  IMPORTS
// =================================
import { Link } from "@inertiajs/react";
import { House, BookOpenText, PlayingCards, Search } from "lucide-react";
import AppLogo from "@/components/app-logo";
import { NavMain } from "@/components/nav-main";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar";
import { binders, collections, dashboard, search } from "@/routes";
import type { NavItem } from "@/types";
import { NavUser } from "@/components/nav-user";

// =================================
//  CONSTS
// =================================
const mainNavItems: NavItem[] = [
    {
        title: "Home",
        href: dashboard(),
        icon: House,
    },
    {
        title: "Collections",
        href: collections(),
        icon: PlayingCards,
    },
    {
        title: "Binders",
        href: binders(),
        icon: BookOpenText,
    },
    {
        title: "Search",
        href: search(),
        icon: Search,
    },
];

// =================================
//  COMPONENT
// =================================
export function AppSidebar() {
    // =================================
    //  RENDER
    // =================================
    return (
        <Sidebar variant="sidebar">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>
            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter className="border-t">
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
