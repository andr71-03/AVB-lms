import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavGroup, type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import {
    BookCopy,
    BookOpen,
    ContactRound,
    FileClock,
    LayoutGrid,
    LibraryBig,
    SquareUser,
    Star,
    Tag,
    Upload,
    User2Icon,
    UsersRound,
} from 'lucide-react';
import AppLogo from './app-logo';

const adminNavGroups: NavGroup[] = [
    {
        title: 'Overview',
        items: [{ title: 'Dashboard', url: '/dashboard', icon: LayoutGrid }],
    },
    {
        title: 'Library',
        items: [
            { title: 'Books', url: '/books', icon: LibraryBig },
            { title: 'Authors', url: '/authors', icon: User2Icon },
            { title: 'Author profiles', url: '/authorprofiles', icon: ContactRound },
            { title: 'Publishers', url: '/publishers', icon: SquareUser },
            { title: 'Genres', url: '/genres', icon: Tag },
            { title: 'Reviews', url: '/reviews', icon: Star },
        ],
    },
    {
        title: 'My library',
        items: [
            { title: 'Saved books', url: '/library', icon: BookCopy },
            { title: 'Reading history', url: '/reading-history', icon: FileClock },
            { title: 'My uploads', url: '/my-books', icon: Upload },
            { title: 'My reviews', url: '/my-reviews', icon: BookCopy },
        ],
    },
    {
        title: 'Administration',
        items: [
            { title: 'User access', url: '/admin/users', icon: UsersRound },
            { title: 'User activity', url: '/admin/activities', icon: FileClock },
        ],
    },
];

const readerNavGroups: NavGroup[] = [
    {
        title: 'Discover',
        items: [
            { title: 'Home', url: '/dashboard', icon: LayoutGrid },
            { title: 'Browse books', url: '/catalog', icon: BookOpen },
        ],
    },
    {
        title: 'My library',
        items: [
            { title: 'Saved books', url: '/library', icon: BookCopy },
            { title: 'Reading history', url: '/reading-history', icon: FileClock },
            { title: 'My uploads', url: '/my-books', icon: Upload },
            { title: 'My reviews', url: '/my-reviews', icon: Star },
        ],
    },
];

export function AppSidebar() {
    const { auth } = usePage<SharedData>().props;
    const navGroups = auth.user.role === 'admin' ? adminNavGroups : readerNavGroups;
    const homeUrl = '/dashboard';

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" render={<Link href={homeUrl} prefetch />}>
                            <AppLogo />
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                {navGroups.map((group) => (
                    <NavMain key={group.title} {...group} />
                ))}
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
