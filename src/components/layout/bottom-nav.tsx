"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV } from "@/lib/nav";

export function BottomNav() {
  const path = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 flex justify-around border-t border-white/5 bg-bg-2 pb-[env(safe-area-inset-bottom)] md:hidden">
      {NAV.filter((n) => n.href !== "/history").map(({ href, label, icon: Icon }) => (
        <Link key={href} href={href} aria-label={label}
          className={`flex flex-col items-center gap-0.5 px-3 py-2 text-[10px] ${path.startsWith(href) ? "text-accent" : "text-muted"}`}>
          <Icon size={20} />{label}
        </Link>
      ))}
    </nav>
  );
}
