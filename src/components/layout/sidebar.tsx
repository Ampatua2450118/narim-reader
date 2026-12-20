"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight, LogOut } from "lucide-react";
import { NAV } from "@/lib/nav";
import { signOut } from "@/app/(auth)/actions";

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const path = usePathname();
  return (
    <aside className={`hidden md:flex flex-col gap-1 border-r border-white/5 bg-bg-2 p-3 transition-[width] ${collapsed ? "w-16" : "w-56"}`}>
      <button onClick={() => setCollapsed((c) => !c)} aria-label="Toggle sidebar" className="mb-2 self-end rounded p-1 text-muted hover:text-fg">
        {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
      </button>
      {NAV.map(({ href, label, icon: Icon }) => (
        <Link key={href} href={href} title={label}
          className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm ${path.startsWith(href) ? "bg-accent/20 text-fg" : "text-muted hover:text-fg"}`}>
          <Icon size={18} />{!collapsed && label}
        </Link>
      ))}
      <form action={signOut} className="mt-auto">
        <button className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted hover:text-fg">
          <LogOut size={18} />{!collapsed && "Sign out"}
        </button>
      </form>
    </aside>
  );
}
