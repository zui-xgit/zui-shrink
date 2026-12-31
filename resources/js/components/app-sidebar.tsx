import { Link } from '@inertiajs/react';
import {
    Activity,
    ArrowLeftRight,
    LayoutDashboard,
    Settings,
    ShieldAlert,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import {
    abuseLimits,
    conversions,
    health,
    overview,
    settings,
} from '@/routes/admin';
import type { NavItem } from '@/types';

const mainNavItems: NavItem[] = [
    {
        title: 'Overview',
        href: overview(),
        icon: LayoutDashboard,
    },
    {
        title: 'Conversions',
        href: conversions(),
        icon: ArrowLeftRight,
    },
    {
        title: 'Health',
        href: health(),
        icon: Activity,
    },
    {
        title: 'Abuse & Limits',
        href: abuseLimits(),
        icon: ShieldAlert,
    },
    {
        title: 'Settings',
        href: settings(),
        icon: Settings,
    },
];

export function AppSidebar() {
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={overview()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
