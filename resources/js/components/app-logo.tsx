import AppLogoIcon from './app-logo-icon';

export default function AppLogo({ compact = false }: { compact?: boolean }) {
    return (
        <>
            <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-md">
                <AppLogoIcon className="size-5 fill-current text-white dark:text-black" />
            </div>
            <div className={`ml-1 grid flex-1 text-left text-sm ${compact ? 'max-sm:hidden' : ''}`}>
                <span className="mb-0.5 truncate leading-none font-semibold">AVB Library</span>
            </div>
        </>
    );
}
