"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { adminNavItems } from "@/config/navigation";
import { cn } from "@/lib/utils";

// The links between the admin pages, under the Navbar
export function AdminNav() {
    const pathname = usePathname();

    return (
        <nav aria-label="Admin pages" className="border-b border-border">
            <div className="mx-auto flex max-w-3xl gap-6 px-4 sm:px-6">
                {adminNavItems.map((item) => {
                    const isActive = pathname.startsWith(item.href);

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            aria-current={isActive ? "page" : undefined}
                            className={cn(
                                "-mb-px border-b-2 border-transparent py-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
                                isActive && "border-primary text-foreground",
                            )}
                        >
                            {item.label}
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
