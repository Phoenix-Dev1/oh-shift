"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { CalendarDays, Clock3, Settings, Sun, Users } from "lucide-react";
import { clsx } from "clsx";
import Logo from "../Logo";
import ThemeToggle from "../ThemeToggle";

const SCHEDULE = { label: "Schedule", href: "/calendar", icon: CalendarDays };
const SETTINGS = { label: "Settings", href: "/dashboard/settings", icon: Settings };

const LINKS = {
  MANAGER: [
    SCHEDULE,
    { label: "Team", href: "/dashboard/manager/employees", icon: Users },
    { label: "Hours", href: "/dashboard/manager", icon: Clock3, exact: true },
    SETTINGS,
  ],
  EMPLOYEE: [
    SCHEDULE,
    { label: "My shifts", href: "/dashboard/employee", icon: Sun },
    SETTINGS,
  ],
};

const Navbar = () => {
  const pathname = usePathname();
  const { data: session } = useSession();

  // The sign-in page has its own header.
  if (pathname === "/") return null;

  const role = session?.user?.role;
  const links = (role ? LINKS[role === "MANAGER" ? "MANAGER" : "EMPLOYEE"] : []).map((link) => ({
    ...link,
    active: "exact" in link ? pathname === link.href : pathname.startsWith(link.href),
  }));

  return (
    <>
      <header className="sticky top-0 z-40 h-[--nav] bg-page">
        <div className="mx-auto flex h-full max-w-[1480px] items-center gap-8 px-4 sm:px-8">
          <Link href="/calendar" aria-label="Oh-Shift, schedule" className="flex">
            <Logo />
          </Link>
          <nav aria-label="Main" className="hidden gap-1 md:flex">
            {links.map(({ label, href, active }) => (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={clsx(
                  "inline-flex min-h-11 items-center rounded-full px-4 font-medium transition-colors hover:bg-pick",
                  active && "bg-pick"
                )}
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </div>
      </header>

      {links.length > 0 && (
        <nav
          aria-label="Main"
          className="fixed inset-x-0 bottom-0 z-40 flex border-t border-line bg-panel px-2 pb-[env(safe-area-inset-bottom)] md:hidden"
        >
          {links.map(({ label, href, icon: Icon, active }) => (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={clsx(
                "flex h-16 flex-1 flex-col items-center justify-center gap-1 text-[13px] font-medium",
                active ? "text-accent" : "text-soft"
              )}
            >
              <Icon className="h-5 w-5" aria-hidden="true" />
              {label}
            </Link>
          ))}
        </nav>
      )}
    </>
  );
};

export default Navbar;
