"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import PageHeader from "../../../components/PageHeader";

const TABS = [
  { label: "People", href: "/dashboard/manager/employees" },
  { label: "Logins", href: "/dashboard/manager/employees/assign" },
  { label: "Sharing", href: "/dashboard/manager/employees/share" },
];

export default function TeamLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <>
      <PageHeader title="Team">
        <nav aria-label="Team" className="segments">
          {TABS.map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className="segment inline-flex items-center aria-[current=page]:bg-action aria-[current=page]:text-on-action"
            >
              {label}
            </Link>
          ))}
        </nav>
      </PageHeader>
      {children}
    </>
  );
}
