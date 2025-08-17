
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from '@/components/ui/sidebar';
import { CalendarDays, Wand2, Settings, School, ListTodo, LayoutDashboard, User, BookUser, GraduationCap } from 'lucide-react';

export function MainSidebar() {
  const pathname = usePathname();

  const menuItems = [
    { href: '/', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/timetable', label: 'Timetable', icon: CalendarDays },
    { href: '/tasks', label: 'Tasks', icon: ListTodo },
    { href: '/profile', label: 'Profile', icon: User },
    { href: '/teachers', label: 'Teachers', icon: BookUser },
    { href: '/grade', label: 'Grade', icon: GraduationCap },
    { href: '/optimize', label: 'AI Optimizer', icon: Wand2 },
    { href: '/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <>
      <SidebarHeader>
        <div className="flex items-center gap-2 p-2">
            <School className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold font-headline">Skedyul</h1>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {menuItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname === item.href}
                tooltip={{ children: item.label, side: 'right' }}
              >
                <Link href={item.href}>
                  <item.icon />
                  <span>{item.label}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter/>
    </>
  );
}
