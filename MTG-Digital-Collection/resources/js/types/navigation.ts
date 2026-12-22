import type { InertiaLinkProps } from '@inertiajs/react';
import type { LucideIcon } from 'lucide-react';

export type BreadcrumbItem = {
    title: string;
    href: NonNullable<InertiaLinkProps['href']>;
};

export type NavItem = {
    title: string;
    href: NonNullable<InertiaLinkProps['href']>;
    icon?: LucideIcon | null;
    isActive?: boolean;
};

export type SidebarShortcuts = {
    collections: {
        id: number;
        name: string;
        icon: string | null;
        color: string | null;
        percent: number;
    }[];
    binders: {
        id: number;
        name: string;
        color: string | null;
        cards: number;
    }[];
};