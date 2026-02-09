"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useRevenueChart,
  useOrdersByStatus,
  useTopProducts,
  useCustomerStats,
  useUser,
} from "@/hooks";
import { cn } from "@/lib/utils";
import {
  AnalyticsKPIs,
  RevenueTrendsChart,
  OrdersStatusChart,
  TopProductsRevenueChart,
  TopProductsQuantityChart,
  ProductPerformanceTable,
  CustomerSegmentsChart,
  SegmentBreakdown,
  CustomerInsights,
} from "@/components/analytics";

type DateRange = 7 | 30 | 90;

const DATE_RANGES: { label: string; value: DateRange }[] = [
  { label: "7D", value: 7 },
  { label: "30D", value: 30 },
  { label: "90D", value: 90 },
];

export default function AnalyticsPage() {
  const [dateRange, setDateRange] = useState<DateRange>(30);
  const router = useRouter();
  const { role, canViewFinances, loading: userLoading } = useUser();

  const canAccessAnalytics = role === "owner" || role === "admin";

  const { data: revenueData, loading: revenueLoading } = useRevenueChart(dateRange, { role });
  const { data: ordersData, loading: ordersLoading } = useOrdersByStatus();
  const { topProducts, loading: productsLoading } = useTopProducts(10);
  const { stats: customerStats, loading: customerLoading } = useCustomerStats();

  const revenueMetrics = useMemo(() => {
    if (!revenueData || revenueData.length === 0) {
      return { total: 0, average: 0, trend: 0 };
    }
    const total = revenueData.reduce((sum, d) => sum + d.revenue, 0);
    const average = total / revenueData.length;

    const midpoint = Math.floor(revenueData.length / 2);
    const firstHalf = revenueData.slice(0, midpoint).reduce((sum, d) => sum + d.revenue, 0);
    const secondHalf = revenueData.slice(midpoint).reduce((sum, d) => sum + d.revenue, 0);
    const trend = firstHalf > 0 ? ((secondHalf - firstHalf) / firstHalf) * 100 : 0;

    return { total, average, trend };
  }, [revenueData]);

  useEffect(() => {
    if (!userLoading && !canAccessAnalytics) {
      router.push("/");
    }
  }, [userLoading, canAccessAnalytics, router]);

  if (userLoading || !canAccessAnalytics) {
    return null;
  }

  const totalOrders = ordersData?.reduce((sum, d) => sum + d.count, 0) || 0;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Analytics</h1>
          <p className="text-muted-foreground">
            View detailed analytics and insights for your business.
          </p>
        </div>

        <div className="flex gap-1 rounded-lg bg-muted/50 p-1">
          {DATE_RANGES.map((range) => (
            <Button
              key={range.value}
              variant={dateRange === range.value ? "default" : "ghost"}
              size="sm"
              onClick={() => setDateRange(range.value)}
              className={cn(
                "h-8 px-4",
                dateRange === range.value && "bg-primary text-primary-foreground"
              )}
            >
              {range.label}
            </Button>
          ))}
        </div>
      </div>

      <AnalyticsKPIs
        dateRange={dateRange}
        revenueMetrics={revenueMetrics}
        totalOrders={totalOrders}
        customerStats={customerStats}
        canViewFinances={canViewFinances}
      />

      <Tabs defaultValue="sales" className="space-y-6">
        <TabsList className="bg-muted/50">
          <TabsTrigger value="sales">Sales Analytics</TabsTrigger>
          <TabsTrigger value="products">Product Performance</TabsTrigger>
          <TabsTrigger value="customers">Customer Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="sales" className="space-y-6">
          <div className={`grid gap-6 ${canViewFinances ? "lg:grid-cols-7" : ""}`}>
            {canViewFinances && (
              <RevenueTrendsChart
                data={revenueData}
                loading={revenueLoading}
                dateRange={dateRange}
              />
            )}
            <OrdersStatusChart
              data={ordersData}
              loading={ordersLoading}
              totalOrders={totalOrders}
            />
          </div>
        </TabsContent>

        <TabsContent value="products" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {canViewFinances && (
              <TopProductsRevenueChart products={topProducts} loading={productsLoading} />
            )}
            <TopProductsQuantityChart products={topProducts} loading={productsLoading} canViewFinances={canViewFinances} />
            <ProductPerformanceTable products={topProducts} loading={productsLoading} canViewFinances={canViewFinances} />
          </div>
        </TabsContent>

        <TabsContent value="customers" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <CustomerSegmentsChart stats={customerStats} loading={customerLoading} />
            <SegmentBreakdown stats={customerStats} loading={customerLoading} />
            <CustomerInsights stats={customerStats} />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
