"use client"

import React from 'react'
import type { ComponentType, ReactNode, SVGProps } from "react";
import { LayoutDashboard, ShoppingCart, History, Package, Boxes, UserIcon, LogOut } from "lucide-react";
import { Button } from "@/src/components/ui/button";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { NavItem } from '@/src/lib/types';
import { useStore } from '@/src/lib/store';


const nav: NavItem[] = [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/sales", label: "New Sale", icon: ShoppingCart },
    { to: "/history", label: "Sales History", icon: History },
    { to: "/inventory", label: "Inventory", icon: Package },
];


export const Sidebar = () => {
    const { logoutUser, userInfo } = useStore();

    const pathname = usePathname() ?? "/";

    return (
        <>
            <header className="md:hidden flex items-center justify-between p-4 border-b">
                <div className="flex items-center gap-2"><Boxes className="size-5 text-primary" /><span className="font-bold">Mummy Dara Store</span></div>
                <Button variant="ghost" size="sm" onClick={logoutUser}><LogOut className="size-4" /></Button>
            </header>
            <nav className="md:hidden flex overflow-x-auto border-b bg-card">
                {nav.map(n => {
                    const active = pathname.startsWith(n.to);
                    return (
                        <Link
                            key={n.to}
                            href={n.to}
                            className={`px-4 py-3 text-xs whitespace-nowrap border-b-2 ${active ? "border-primary text-primary font-semibold" : "border-transparent text-muted-foreground"}`}
                        >
                            {n.label}
                        </Link>
                    );
                })}
            </nav>
        </>
    )
}

export const SidebarDesktop = () => {

    const { logoutUser, userInfo } = useStore();

    const pathname = usePathname() ?? "/";
    return (
        <>
            <aside className="hidden md:flex w-64 h-screen fixed flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border">
                <div className="px-6 py-6 flex items-center gap-3">
                    <div className="size-10 grid place-items-center rounded-xl bg-gradient-accent text-accent-foreground shadow-glow">
                        <Boxes className="size-5" />
                    </div>
                    <div>
                        <div className="font-bold tracking-tight">Mummy Dara Store</div>
                        <div className="text-[11px] text-sidebar-foreground/60">Drinks Inventory</div>
                    </div>
                </div>
                <nav className="px-3 py-2 space-y-1 flex-1">
                    {nav.map(n => {
                        const active = pathname.startsWith(n.to);
                        const Icon = n.icon;
                        return (
                            <Link
                                key={n.to}
                                href={n.to}
                                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition
                  ${active ? "bg-sidebar-accent text-sidebar-primary font-semibold" : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60"}`}
                            >
                                <Icon className="size-4" /> {n.label}
                                {active && <span className="ml-auto size-1.5 rounded-full bg-sidebar-primary" />}
                            </Link>
                        );
                    })}
                </nav>
                <div className="p-4 border-t border-sidebar-border">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="size-9 rounded-full bg-sidebar-accent grid place-items-center"><UserIcon className="size-4" /></div>
                        <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium truncate">{userInfo?.fullname ?? "Demo User"}</div>
                            <div className="text-[11px] text-sidebar-foreground/60 truncate">{userInfo?.username ?? "mummydara.app"}</div>
                        </div>
                    </div>
                    <Button
                        variant="outline"
                        size="sm"
                        className="w-full bg-transparent border-sidebar-border text-sidebar-foreground hover:bg-sidebar-accent"
                        onClick={logoutUser}
                    >
                        <LogOut className="size-4 mr-2" /> Sign out
                    </Button>
                </div>
            </aside>
        </>
    )
}