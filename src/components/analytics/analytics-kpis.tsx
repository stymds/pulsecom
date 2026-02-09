"use client";

import { Card, CardContent } from "@/components/ui/card";
import {
  TrendingUp,
  TrendingDown,
  ShoppingCart,
  DollarSign,
  BarChart3,
  Users,
} from "lucide-react";

interface RevenueMetrics {
  total: number;
  average: number;
  trend: number;
}

interface CustomerStats {
  total: number;
  vip: number;
  new: number;
  atRisk: number;
  regular: number;
}

interface AnalyticsKPIsProps {
  dateRange: number;
  revenueMetrics: RevenueMetrics;
  totalOrders: number;
  customerStats: CustomerStats | null;
  canViewFinances?: boolean;
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function AnalyticsKPIs({
  dateRange,
  revenueMetrics,
  totalOrders,
  customerStats,
  canViewFinances = true,
}: AnalyticsKPIsProps) {
  return (
    <div className={`grid gap-4 ${canViewFinances ? "md:grid-cols-2 lg:grid-cols-4" : "md:grid-cols-2"}`}>
      {canViewFinances && (
        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Total Revenue ({dateRange}D)
                </p>
                <p className="text-2xl font-bold">{formatCurrency(revenueMetrics.total)}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                <DollarSign className="h-6 w-6 text-primary" />
              </div>
            </div>
            {revenueMetrics.trend !== 0 && (
              <div className="mt-2 flex items-center gap-1 text-sm">
                {revenueMetrics.trend >= 0 ? (
                  <TrendingUp className="h-4 w-4 text-green-500" />
                ) : (
                  <TrendingDown className="h-4 w-4 text-red-500" />
                )}
                <span className={revenueMetrics.trend >= 0 ? "text-green-500" : "text-red-500"}>
                  {Math.abs(revenueMetrics.trend).toFixed(1)}%
                </span>
                <span className="text-muted-foreground">vs previous period</span>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Orders</p>
              <p className="text-2xl font-bold">{totalOrders.toLocaleString()}</p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-500/10">
              <ShoppingCart className="h-6 w-6 text-blue-500" />
            </div>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            All time total
          </p>
        </CardContent>
      </Card>

      {canViewFinances && (
        <Card className="bg-card/50 backdrop-blur-sm border-border/50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg Daily Revenue</p>
                <p className="text-2xl font-bold">{formatCurrency(revenueMetrics.average)}</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-500/10">
                <BarChart3 className="h-6 w-6 text-purple-500" />
              </div>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Last {dateRange} days
            </p>
          </CardContent>
        </Card>
      )}

      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Customers</p>
              <p className="text-2xl font-bold">{customerStats?.total.toLocaleString() || 0}</p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-500/10">
              <Users className="h-6 w-6 text-green-500" />
            </div>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {customerStats?.vip || 0} VIP customers
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
