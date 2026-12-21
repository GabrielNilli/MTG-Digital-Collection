// =================================
//  IMPORTS
// =================================
import { Link } from "@inertiajs/react";
import {
    House,
    BookOpenText,
    PlayingCards,
    Search,
    Settings,
} from "lucide-react";
import AppLogo from "@/components/app-logo";
import { NavMain } from "@/components/nav-main";
import {
    Sidebar,
    SidebarContent,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar";
import { binders, collections, dashboard, search } from "@/routes";
import { edit as editProfile } from "@/routes/profile";
import type { NavItem } from "@/types";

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
    {
        title: "Settings",
        href: editProfile(),
        icon: Settings,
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
        <Sidebar collapsible="icon" variant="inset">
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
        </Sidebar>
    );
}
