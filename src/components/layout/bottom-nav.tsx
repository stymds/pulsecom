"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Users,
  Warehouse,
  BarChart3,
  DollarSign,
  Settings,
  MoreHorizontal,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV_ITEMS } from "@/lib/constants";
import { useUser } from "@/hooks/use-user";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Icon mapping for navigation items
const iconMap = {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Users,
  Warehouse,
  BarChart3,
  DollarSign,
  Settings,
} as const;

type IconName = keyof typeof iconMap;

// Priority order for bottom nav (first 4 items shown directly)
const PRIORITY_ORDER = ["/", "/orders", "/products", "/settings"];

interface BottomNavProps {
  className?: string;
}

export function BottomNav({ className }: BottomNavProps) {
  const pathname = usePathname();
  const { role } = useUser();

  // Filter navigation items based on user role
  const filteredNavItems = NAV_ITEMS.filter((item) => {
    if (!role) return false;
    return (item.roles as readonly string[]).includes(role);
  });

  // Split items into primary (shown directly) and secondary (in overflow menu)
  const primaryItems = filteredNavItems
    .filter((item) => PRIORITY_ORDER.includes(item.href))
    .sort(
      (a, b) => PRIORITY_ORDER.indexOf(a.href) - PRIORITY_ORDER.indexOf(b.href)
    )
    .slice(0, 4);

  const secondaryItems = filteredNavItems.filter(
    (item) => !PRIORITY_ORDER.includes(item.href)
  );

  const isSecondaryActive = secondaryItems.some((item) =>
    item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
  );

  return (
    <nav
      className={cn(
        "fixed bottom-0 left-0 right-0 z-50",
        "bg-background/80 backdrop-blur-xl border-t border-border",
        "safe-area-bottom",
        className
      )}
    >
      <div className="flex items-center justify-around h-16 px-2">
        {/* Primary navigation items */}
        {primaryItems.map((item) => {
          const Icon = iconMap[item.icon as IconName];
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 min-w-16 py-2 rounded-lg transition-all duration-200",
                "hover:bg-accent/50 active:scale-95",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground"
              )}
            >
              <div
                className={cn(
                  "flex items-center justify-center rounded-lg p-1.5 transition-all duration-200",
                  isActive && "bg-primary/10 scale-110"
                )}
              >
                <Icon className={cn("h-5 w-5 transition-transform duration-200", isActive && "scale-105")} />
              </div>
              <span
                className={cn(
                  "text-2.5 font-medium transition-colors duration-200",
                  isActive && "text-primary"
                )}
              >
                {item.title}
              </span>
            </Link>
          );
        })}

        {/* Overflow menu for secondary items */}
        {secondaryItems.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className={cn(
                  "flex flex-col items-center justify-center gap-1 min-w-16 py-2 rounded-lg transition-all",
                  "hover:bg-accent/50 outline-none",
                  isSecondaryActive
                    ? "text-primary"
                    : "text-muted-foreground"
                )}
              >
                <div
                  className={cn(
                    "flex items-center justify-center rounded-lg p-1.5 transition-all",
                    isSecondaryActive && "bg-primary/10"
                  )}
                >
                  <MoreHorizontal className="h-5 w-5" />
                </div>
                <span
                  className={cn(
                    "text-2.5 font-medium",
                    isSecondaryActive && "text-primary"
                  )}
                >
                  More
                </span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              side="top"
              sideOffset={8}
              className="w-48 bg-popover/95 backdrop-blur-md border-border/50 mb-2"
            >
              {secondaryItems.map((item) => {
                const Icon = iconMap[item.icon as IconName];
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);

                return (
                  <DropdownMenuItem key={item.href} asChild>
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 cursor-pointer",
                        isActive && "text-primary bg-primary/10"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </nav>
  );
}
