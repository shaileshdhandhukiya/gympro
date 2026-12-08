import { type NavItem } from '@/types';
import {
    Calendar,
    Dumbbell,
    LayoutGrid,
    Receipt,
    ShoppingCart,
    User,
} from 'lucide-react';

export const memberNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: '/member/dashboard',
        icon: LayoutGrid,
    },
    {
        title: 'My Attendance',
        href: '/member/attendance',
        icon: Calendar,
    },
    {
        title: 'Workout Plan',
        href: '/member/workout-plan',
        icon: Dumbbell,
    },
    {
        title: 'My Orders',
        href: '/member/orders',
        icon: Receipt,
    },
    {
        title: 'Plans',
        href: '/member/plans',
        icon: ShoppingCart,
    },
    {
        title: 'My Profile',
        href: '/settings/profile',
        icon: User,
    },
];
