import type { Auth } from "@/types/auth";
import type { SidebarShortcuts } from "@/types/navigation";

declare module "react" {
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

declare module "@inertiajs/core" {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            auth: Auth;
            sidebarOpen: boolean;
            cardCount: number;
            shortcuts: SidebarShortcuts | null;
            [key: string]: unknown;
        };
    }
}
