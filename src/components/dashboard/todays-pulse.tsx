"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Clock,
  DollarSign,
  ShoppingCart,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { TodaysPulse as TodaysPulseData } from "@/types";

interface TodaysPulseProps {
  pulse: TodaysPulseData | null;
  loading?: boolean;
  canViewFinances?: boolean;
  isViewer?: boolean;
}

export function TodaysPulse({
  pulse,
  loading = false,
  canViewFinances = true,
  isViewer = false,
}: TodaysPulseProps) {
  if (loading) {
    return (
      <Card className="glass glass-hover">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="h-6 w-32 bg-muted/50 rounded animate-pulse" />
            <div className="h-6 w-16 bg-muted/50 rounded animate-pulse" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="p-4 rounded-lg bg-muted/20 space-y-2">
                <div className="h-4 w-20 bg-muted/50 rounded animate-pulse" />
                <div className="h-6 w-24 bg-muted/50 rounded animate-pulse" />
                <div className="h-3 w-16 bg-muted/50 rounded animate-pulse" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!pulse) {
    return null;
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatChange = (change: number) => {
    if (change === 0) return "0%";
    const sign = change > 0 ? "+" : "";
    return `${sign}${change.toFixed(1)}%`;
  };

  const stats = [
    // Revenue Today - only if canViewFinances (Owner, Viewer)
    ...(canViewFinances
      ? [
          {
            label: "Revenue Today",
            value: formatCurrency(pulse.revenueToday),
            subtext: `vs ${formatCurrency(pulse.revenueYesterday)} yesterday`,
            change: pulse.revenueChange,
            icon: DollarSign,
          },
        ]
      : []),
    // Orders Today - hide from Viewer
    ...(!isViewer
      ? [
          {
            label: "Orders Today",
            value: pulse.ordersToday.toString(),
            subtext: `vs ${pulse.ordersYesterday} yesterday`,
            change: pulse.ordersChange,
            icon: ShoppingCart,
          },
        ]
      : []),
    // Pending Orders - hide from Viewer
    ...(!isViewer
      ? [
          {
            label: "Pending Orders",
            value: pulse.pendingOrders.toString(),
            subtext: "Awaiting fulfillment",
            change: null,
            icon: Clock,
            isWarning: pulse.pendingOrders > 10,
          },
        ]
      : []),
    // Low Stock Items - hide from Viewer
    ...(!isViewer
      ? [
          {
            label: "Low Stock Items",
            value: pulse.lowStockCount.toString(),
            subtext: "Need attention",
            change: null,
            icon: AlertTriangle,
            isWarning: pulse.lowStockCount > 0,
          },
        ]
      : []),
  ];

  return (
    <Card className="glass glass-hover">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">
            Today&apos;s Pulse
          </CardTitle>
          <Badge variant="outline" className="text-xs font-normal">
            Live
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 sm:grid-cols-2">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className={cn(
                "p-4 rounded-lg transition-colors",
                "bg-muted/30 dark:bg-muted/20",
                "border border-transparent",
                stat.isWarning && "border-warning/50 bg-warning/5"
              )}
            >
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="text-xl font-bold">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.subtext}</p>
                </div>
                <div
                  className={cn(
                    "rounded-lg p-2",
                    stat.isWarning
                      ? "bg-warning/10 text-warning"
                      : "bg-primary/10 text-primary"
                  )}
                >
                  <stat.icon className="h-4 w-4" />
                </div>
              </div>
              {stat.change !== null && (
                <div className="mt-2 flex items-center gap-1">
                  {stat.change > 0 ? (
                    <TrendingUp className="h-3 w-3 text-emerald-500" />
                  ) : stat.change < 0 ? (
                    <TrendingDown className="h-3 w-3 text-red-500" />
                  ) : null}
                  <span
                    className={cn(
                      "text-xs font-medium",
                      stat.change > 0 && "text-emerald-500",
                      stat.change < 0 && "text-red-500",
                      stat.change === 0 && "text-muted-foreground"
                    )}
                  >
                    {formatChange(stat.change)} vs yesterday
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
