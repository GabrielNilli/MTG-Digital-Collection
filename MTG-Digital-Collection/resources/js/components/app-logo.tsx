import AppLogoIcon from "@/components/app-logo-icon";

export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square size-8 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
                <AppLogoIcon className="size-5 fill-current text-white dark:text-black" />
            </div>
            <div className="ml-1 grid flex-1 text-left">
                <span className="truncate text-sm leading-tight font-semibold">
                    MTG Digital Collection
                </span>
                <span className="truncate font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
                    Card archive
                </span>
            </div>
        </>
    );
}
