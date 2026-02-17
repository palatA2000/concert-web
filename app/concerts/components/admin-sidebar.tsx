"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ComponentType } from "react";
import { History as HistoryIcon, House } from "lucide-react";
import { LogoutButton } from "@/app/auth/components/logout-button";
import { useAuthUser } from "@/app/auth/components/auth-user-provider";

type NavItem = {
  href: string;
  label: string;
  icon: ComponentType<{ className?: string; strokeWidth?: number }>;
};

const navItems: NavItem[] = [
  { href: "/concerts", label: "Home", icon: House },
  { href: "/concerts/history", label: "History", icon: HistoryIcon },
];

function isActivePath(pathname: string, href: string) {
  if (href === "/concerts") {
    return pathname === href;
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminSidebar() {
  const pathname = usePathname();
  const { user } = useAuthUser();
  const roleLabel = user?.role.toLowerCase() === "admin" ? "Admin" : "User";

  return (
    <aside className="flex flex-col border-b border-slate-300 px-3 py-5 md:border-r md:border-b-0">
      <div>
        <p className="mb-4 px-2 text-4xl font-bold text-slate-900">
          {roleLabel}
        </p>
        {roleLabel === "Admin" && (
          <nav className="space-y-2 text-base">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = isActivePath(pathname, item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex min-h-11 items-center gap-2 rounded-md px-2 text-slate-800 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700 ${
                    isActive ? "bg-slate-300/60" : "hover:bg-slate-300/40"
                  }`}
                >
                  <Icon
                    className="h-4 w-4"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        )}
      </div>

      <div className="mt-8 space-y-2 md:mt-auto">
        <LogoutButton className="flex min-h-11 cursor-pointer items-center gap-2 px-2 text-base text-slate-800 transition-colors duration-200 hover:text-cyan-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700" />
      </div>
    </aside>
  );
}
