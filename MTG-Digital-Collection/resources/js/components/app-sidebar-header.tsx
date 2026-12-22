// =================================
//  IMPORTS
// =================================
import { Link, usePage } from "@inertiajs/react";
import { Menu } from "lucide-react";

import AppLogo from "@/components/app-logo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSidebar } from "@/components/ui/sidebar";
import { UserMenuContent } from "@/components/user-menu-content";
import { useInitials } from "@/hooks/use-initials";
import { dashboard } from "@/routes";

// =================================
//  EXPORT
// =================================
export function AppSidebarHeader() {
    // =================================
    //  CONSTS
    // =================================
    const { auth } = usePage().props;
    const { toggleSidebar } = useSidebar();
    const getInitials = useInitials();

    // =================================
    //  RENDER
    // =================================
    return (
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4 md:hidden">
            <Button
                variant="ghost"
                size="icon"
                className="-ml-2 size-9 cursor-pointer"
                aria-label="Open menu"
                onClick={toggleSidebar}
            >
                <Menu className="size-5" />
            </Button>

            <Link href={dashboard()} className="flex items-center gap-2">
                <AppLogo />
            </Link>

            {auth.user && (
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="ml-auto size-9 cursor-pointer rounded-full"
                            aria-label="Account menu"
                        >
                            <Avatar className="size-8 overflow-hidden rounded-full">
                                <AvatarImage
                                    src={auth.user.avatar}
                                    alt={auth.user.name}
                                />
                                <AvatarFallback className="bg-neutral-200 text-black dark:bg-neutral-700 dark:text-white">
                                    {getInitials(auth.user.name)}
                                </AvatarFallback>
                            </Avatar>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        className="min-w-56 rounded-lg"
                        align="end"
                    >
                        <UserMenuContent user={auth.user} />
                    </DropdownMenuContent>
                </DropdownMenu>
            )}
        </header>
    );
}
