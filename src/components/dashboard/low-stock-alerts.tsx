"use client";

import Link from "next/link";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { AlertTriangle, ArrowRight, Package, BoxIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { InventoryItem } from "@/types";

interface LowStockAlertsProps {
  items: InventoryItem[];
  loading?: boolean;
}

export function LowStockAlerts({ items, loading = false }: LowStockAlertsProps) {
  const getStockLevel = (current: number, threshold: number) => {
    if (current === 0) return "out";
    if (current <= threshold / 2) return "critical";
    return "low";
  };

  const getStockPercentage = (current: number, threshold: number) => {
    // Show percentage relative to threshold (100% = at threshold)
    return Math.min(Math.max((current / threshold) * 100, 0), 100);
  };

  if (loading) {
    return (
      <Card className="glass glass-hover">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-5 w-32 bg-muted/50 rounded animate-pulse" />
              <div className="h-4 w-24 bg-muted/50 rounded animate-pulse" />
            </div>
            <div className="h-9 w-20 bg-muted/50 rounded animate-pulse" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="p-3 rounded-lg bg-muted/10 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="h-4 w-32 bg-muted/50 rounded animate-pulse" />
                  <div className="h-6 w-16 bg-muted/50 rounded animate-pulse" />
                </div>
                <div className="h-2 w-full bg-muted/50 rounded animate-pulse" />
                <div className="h-3 w-24 bg-muted/50 rounded animate-pulse" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass glass-hover">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <CardTitle className="text-lg font-semibold">
                Low Stock Alerts
              </CardTitle>
              {items.length > 0 && (
                <Badge
                  variant="outline"
                  className="bg-warning/10 text-warning border-warning/20"
                >
                  {items.length}
                </Badge>
              )}
            </div>
            <CardDescription>Items needing restock</CardDescription>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/inventory">
              View all
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <div className="flex h-50 items-center justify-center rounded-lg border border-dashed border-border/50 bg-muted/10">
            <div className="text-center">
              <Package className="h-10 w-10 mx-auto text-emerald-500 mb-2" />
              <p className="text-sm text-muted-foreground">
                All items well stocked
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item) => {
              const stockLevel = getStockLevel(
                item.stock_quantity,
                item.low_stock_threshold
              );
              const stockPercentage = getStockPercentage(
                item.stock_quantity,
                item.low_stock_threshold
              );

              return (
                <Link
                  key={item.id}
                  href={`/inventory?product=${item.product_id}`}
                  className={cn(
                    "block p-3 rounded-lg transition-colors",
                    "bg-muted/20 hover:bg-muted/30",
                    stockLevel === "out" && "border border-red-500/30 bg-red-500/5",
                    stockLevel === "critical" && "border border-warning/30 bg-warning/5"
                  )}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div
                        className={cn(
                          "h-8 w-8 rounded-lg flex items-center justify-center shrink-0",
                          stockLevel === "out"
                            ? "bg-red-500/10 text-red-500"
                            : stockLevel === "critical"
                            ? "bg-warning/10 text-warning"
                            : "bg-primary/10 text-primary"
                        )}
                      >
                        {stockLevel === "out" ? (
                          <AlertTriangle className="h-4 w-4" />
                        ) : (
                          <BoxIcon className="h-4 w-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-sm truncate">
                          {item.product_name}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          {item.variant_name}
                          {item.variant_sku && ` - ${item.variant_sku}`}
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant="outline"
                      className={cn(
                        "shrink-0 border text-xs",
                        stockLevel === "out" &&
                          "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
                        stockLevel === "critical" &&
                          "bg-warning/10 text-warning border-warning/20",
                        stockLevel === "low" &&
                          "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20"
                      )}
                    >
                      {stockLevel === "out"
                        ? "Out of Stock"
                        : stockLevel === "critical"
                        ? "Critical"
                        : "Low"}
                    </Badge>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">
                        {item.stock_quantity} in stock
                      </span>
                      <span className="text-muted-foreground">
                        Threshold: {item.low_stock_threshold}
                      </span>
                    </div>
                    <Progress
                      value={stockPercentage}
                      className={cn(
                        "h-1.5",
                        stockLevel === "out" && "[&>div]:bg-red-500",
                        stockLevel === "critical" && "[&>div]:bg-warning",
                        stockLevel === "low" && "[&>div]:bg-yellow-500"
                      )}
                    />
                  </div>
                </Link>
              );
            })}

            {items.length >= 5 && (
              <Button
                variant="ghost"
                className="w-full text-muted-foreground"
                asChild
              >
                <Link href="/inventory?filter=low-stock">
                  View all {items.length} low stock items
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
