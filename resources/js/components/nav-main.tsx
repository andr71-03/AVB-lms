import { SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavGroup } from '@/types';
import { Link, usePage } from '@inertiajs/react';

export function NavMain({ title, items = [] }: NavGroup) {
    const page = usePage();
    const currentPath = page.url.split(/[?#]/, 1)[0];

    return (
        <SidebarGroup className="px-2 py-0">
            <SidebarGroupLabel>{title}</SidebarGroupLabel>
            <SidebarMenu>
                {items.map((item) => (
                    <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton
                            render={<Link href={item.url} prefetch />}
                            isActive={
                                item.url.includes('#')
                                    ? page.url.endsWith(item.url.slice(item.url.indexOf('#')))
                                    : currentPath === item.url || currentPath.startsWith(`${item.url}/`)
                            }
                        >
                            {item.icon && <item.icon />}
                            <span>{item.title}</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                ))}
            </SidebarMenu>
        </SidebarGroup>
    );
}
