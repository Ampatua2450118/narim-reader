import { Home, Compass, Library, BellDot, History, Settings, type LucideIcon } from "lucide-react";

export const NAV: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/browse", label: "Browse", icon: Compass },
  { href: "/library", label: "Library", icon: Library },
  { href: "/updates", label: "Updates", icon: BellDot },
  { href: "/history", label: "History", icon: History },
  { href: "/settings", label: "Settings", icon: Settings },
];
