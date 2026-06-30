"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Tv, Film, TrendingUp } from "lucide-react";

const navLinks = [
  { href: "/", label: "Home", icon: Home },
  { href: "/movies-thriller", label: "Movies Thriller", icon: Tv },
  { href: "/trending", label: "Trending", icon: Film },
  { href: "/about", label: "About us", icon: TrendingUp },
];

export function Navigation() {
  const pathname = usePathname();
  return (
    <nav className="fixed top-0 z-50 w-full bg-black/80 backdrop-blur-sm">
      <div className="relative mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-7">
        <Link
          href="/"
          className="whitespace-nowrap font-display text-xl text-cream"
        >
          Movie <span className="text-purple-400">Finder</span>
        </Link>
        <ul className="absolute left-1/2 hidden -translate-x-1/2 item-center gap-8 md:flex">
          {navLinks.map(({ href, label }) => (
            <li key={href}>
              <Link
                href={href}
                className={`text-sm uppercase tracking-wide transition-colors`}
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
export function BottomTabBar() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 z-50 w-full border-t border-white/10 bg-black/95 backdrop-blur-sm md:hidden">
      <ul className="flex items-center justify-around py-2">
        {navLinks.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <li key={href}>
              <Link
                href={href}
                className={`flex flex-col items-center gap-1 px-3 py-1 text-xs ${
                  active ? "text-purple-400" : "text-cream/60"
                }`}
              >
                <Icon size={20} strokeWidth={active ? 2.5 : 2} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
