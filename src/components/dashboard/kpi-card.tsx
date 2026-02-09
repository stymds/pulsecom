"use client";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface KPICardProps {
  title: string;
  value: string;
  change: number;
  icon: LucideIcon;
  prefix?: string;
  loading?: boolean;
}

export function KPICard({
  title,
  value,
  change,
  icon: Icon,
  prefix = "",
  loading = false,
}: KPICardProps) {
  const isPositive = change > 0;
  const isNegative = change < 0;
  const isNeutral = change === 0;

  if (loading) {
    return (
      <Card className="glass glass-hover">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-4 w-20 bg-muted/50 rounded animate-pulse" />
              <div className="h-8 w-28 bg-muted/50 rounded animate-pulse" />
              <div className="h-3 w-16 bg-muted/50 rounded animate-pulse" />
            </div>
            <div className="h-12 w-12 rounded-lg bg-muted/50 animate-pulse" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass glass-hover hover-lift card-hover">
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold tracking-tight">
              {prefix}
              {value}
            </p>
            <div className="flex items-center gap-1 text-xs">
              {isPositive && (
                <>
                  <TrendingUp className="h-3 w-3 text-emerald-500" />
                  <span className="font-medium text-emerald-500">
                    +{change.toFixed(1)}%
                  </span>
                </>
              )}
              {isNegative && (
                <>
                  <TrendingDown className="h-3 w-3 text-red-500" />
                  <span className="font-medium text-red-500">
                    {change.toFixed(1)}%
                  </span>
                </>
              )}
              {isNeutral && (
                <>
                  <Minus className="h-3 w-3 text-muted-foreground" />
                  <span className="font-medium text-muted-foreground">0%</span>
                </>
              )}
              <span className="text-muted-foreground">vs last period</span>
            </div>
          </div>
          <div
            className={cn(
              "rounded-lg p-3 transition-transform duration-200 group-hover:scale-110",
              "bg-primary/10 dark:bg-primary/20"
            )}
          >
            <Icon className="h-6 w-6 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface KPIGridProps {
  children: React.ReactNode;
}

export function KPIGrid({ children }: KPIGridProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{children}</div>
  );
}
