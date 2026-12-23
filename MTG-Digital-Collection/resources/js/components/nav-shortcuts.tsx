// =================================
//  IMPORTS
// =================================
import { Link, usePage } from "@inertiajs/react";

import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuBadge,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from "@/components/ui/sidebar";
import { useCurrentUrl } from "@/hooks/use-current-url";
import CollectionIcon from "@/pages/collections/CollectionIcon";
import { show as binderShow } from "@/routes/binders";
import { show as collectionShow } from "@/routes/collections";

// =================================
//  CONSTS
// =================================
const LABEL_CLASS = "font-mono text-[10px] tracking-wider uppercase";

// =================================
//  EXPORT
// =================================
/** A link to every collection and binder, with how far along each one is. */
export function NavShortcuts() {
    // =================================
    //  CONSTS
    // =================================
    const { shortcuts } = usePage().props;
    const { isCurrentUrl } = useCurrentUrl();
    const { isMobile, setOpenMobile } = useSidebar();

    // =================================
    //  FUNCTIONS
    // =================================
    // On phones the menu covers the page: close it after a choice
    function close() {
        if (isMobile) setOpenMobile(false);
    }

    // =================================
    //  RENDER
    // =================================
    if (!shortcuts) return null;

    return (
        <>
            {shortcuts.collections.length > 0 && (
                <SidebarGroup>
                    <SidebarGroupLabel className={LABEL_CLASS}>
                        Your collections
                    </SidebarGroupLabel>
                    <SidebarMenu>
                        {shortcuts.collections.map((collection) => (
                            <SidebarMenuItem key={collection.id}>
                                <SidebarMenuButton
                                    asChild
                                    size="sm"
                                    className="pr-10"
                                    isActive={isCurrentUrl(
                                        collectionShow(collection.id),
                                    )}
                                >
                                    <Link
                                        href={collectionShow(collection.id)}
                                        prefetch
                                        onClick={close}
                                    >
                                        <CollectionIcon
                                            name={collection.icon}
                                            color={collection.color}
                                        />
                                        <span>{collection.name}</span>
                                    </Link>
                                </SidebarMenuButton>
                                <SidebarMenuBadge
                                    className={
                                        collection.percent === 100
                                            ? "font-mono text-success"
                                            : "font-mono text-muted-foreground"
                                    }
                                >
                                    {collection.percent}%
                                </SidebarMenuBadge>
                            </SidebarMenuItem>
                        ))}
                    </SidebarMenu>
                </SidebarGroup>
            )}

            {shortcuts.binders.length > 0 && (
                <SidebarGroup>
                    <SidebarGroupLabel className={LABEL_CLASS}>
                        Your binders
                    </SidebarGroupLabel>
                    <SidebarMenu>
                        {shortcuts.binders.map((binder) => (
                            <SidebarMenuItem key={binder.id}>
                                <SidebarMenuButton
                                    asChild
                                    size="sm"
                                    className="pr-10"
                                    isActive={isCurrentUrl(
                                        binderShow(binder.id),
                                    )}
                                >
                                    <Link
                                        href={binderShow(binder.id)}
                                        prefetch
                                        onClick={close}
                                    >
                                        <span
                                            aria-hidden
                                            className="size-2.5 shrink-0 rounded-full bg-primary"
                                            style={{
                                                backgroundColor:
                                                    binder.color ?? undefined,
                                            }}
                                        />
                                        <span>{binder.name}</span>
                                    </Link>
                                </SidebarMenuButton>
                                <SidebarMenuBadge className="font-mono text-muted-foreground">
                                    {binder.cards}
                                </SidebarMenuBadge>
                            </SidebarMenuItem>
                        ))}
                    </SidebarMenu>
                </SidebarGroup>
            )}
        </>
    );
}
