"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
  {
    name: "Quote Requests",
    href: "/admin",
  },
  {
    name: "Manage Drivers",
    href: "/admin/drivers",
  },
  {
    name: "Manage Shipments",
    href: "/admin/shipments",
  },
];

export default function AdminNavigation() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Admin navigation"
      className="flex flex-wrap items-center gap-2"
    >

      {navigation.map(item => {
        const active = pathname === item.href;

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-lg px-4 py-3 text-sm font-semibold transition-colors ${
              active
                ? "bg-red-700 text-white"
                : "bg-neutral-900 text-gray-300 hover:bg-neutral-800 hover:text-white"
            }`}
          >
            {item.name}
          </Link>
        );
      })}

      <Link
        href="/"
        className="rounded-lg px-4 py-3 text-sm text-gray-400 hover:text-white"
      >
        Main Website
      </Link>

    </nav>
  );
}