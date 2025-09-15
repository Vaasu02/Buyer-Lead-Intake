"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { SimpleButton } from "@/components/ui/simple-button";
import { cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  const navItems = [
    {
      name: "Buyers",
      href: "/buyers",
    },
    {
      name: "New Lead",
      href: "/buyers/new",
    },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-6 md:gap-10">
          <Link href="/buyers" className="flex items-center space-x-2">
            <span className="font-bold">Buyer Lead Intake</span>
          </Link>
          <nav className="hidden gap-6 md:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center text-sm font-medium transition-colors hover:text-foreground/80",
                  pathname === item.href
                    ? "text-foreground"
                    : "text-foreground/60"
                )}
              >
                {item.name}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-4">
          {session?.user && (
            <div className="flex items-center gap-4">
              <span className="hidden text-sm text-muted-foreground md:block">
                {session.user.email}
              </span>
              <SimpleButton
                variant="outline"
                size="sm"
                onClick={() => signOut({ callbackUrl: "/auth/signin" })}
              >
                Sign Out
              </SimpleButton>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
