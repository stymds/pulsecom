"use client";

import { useState } from "react";
import {
  useUser,
  useDashboardKPIs,
  useTodaysPulse,
  useRevenueChart,
  useOrdersByStatus,
  useTopProducts,
  useRecentOrders,
  useLowStockAlerts,
} from "@/hooks";
import { KPICard, KPIGrid } from "@/components/dashboard/kpi-card";
import { TodaysPulse } from "@/components/dashboard/todays-pulse";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { OrdersChart } from "@/components/dashboard/orders-chart";
import { TopProductsChart } from "@/components/dashboard/top-products-chart";
import { RecentOrders } from "@/components/dashboard/recent-orders";
import { LowStockAlerts } from "@/components/dashboard/low-stock-alerts";
import {
  DollarSign,
  ShoppingCart,
  Users,
  TrendingUp,
} from "lucide-react";

export default function DashboardPage() {
  const { profile, role, canViewFinances, canManage, isOwner, isViewer } = useUser();
  const [chartDays, setChartDays] = useState(30);

  // Fetch all dashboard data
  // Pass role so viewer users get aggregated revenue data via secure RPC
  const { kpis, loading: kpisLoading } = useDashboardKPIs({ role });
  const { pulse, loading: pulseLoading } = useTodaysPulse({ role });
  const { data: revenueData, loading: revenueLoading } = useRevenueChart(chartDays, { role });
  const { data: ordersByStatus, loading: ordersStatusLoading } = useOrdersByStatus();
  const { topProducts, loading: topProductsLoading } = useTopProducts(5);
  const { orders: recentOrders, loading: recentOrdersLoading } = useRecentOrders(5);
  const { inventory: lowStockItems, loading: lowStockLoading } = useLowStockAlerts(5);

  const formatCurrency = (value: number) => {
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(2)}M`;
    }
    if (value >= 1000) {
      return `${(value / 1000).toFixed(1)}K`;
    }
    return value.toFixed(2);
  };

  const formatNumber = (value: number) => {
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(1)}M`;
    }
    if (value >= 1000) {
      return `${(value / 1000).toFixed(1)}K`;
    }
    return value.toLocaleString();
  };

  return (
    <div className="space-y-6">
      {/* Welcome section */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
          Welcome back, {profile?.name?.split(" ")[0] || "User"}
        </h1>
        <p className="text-muted-foreground">
          Here&apos;s what&apos;s happening with your store today.
        </p>
      </div>

      {/* KPI Cards */}
      <KPIGrid>
        {canViewFinances && (
          <KPICard
            title="Total Revenue"
            value={kpis ? formatCurrency(kpis.totalRevenue) : "0"}
            change={kpis?.revenueChange ?? 0}
            icon={DollarSign}
            prefix="$"
            loading={kpisLoading}
          />
        )}
        <KPICard
          title="Total Orders"
          value={kpis ? formatNumber(kpis.totalOrders) : "0"}
          change={kpis?.ordersChange ?? 0}
          icon={ShoppingCart}
          loading={kpisLoading}
        />
        {!isViewer && (
          <KPICard
            title="Total Customers"
            value={kpis ? formatNumber(kpis.totalCustomers) : "0"}
            change={kpis?.customersChange ?? 0}
            icon={Users}
            loading={kpisLoading}
          />
        )}
        {canViewFinances && (
          <KPICard
            title="Avg Order Value"
            value={kpis ? formatCurrency(kpis.averageOrderValue) : "0"}
            change={kpis?.aovChange ?? 0}
            icon={TrendingUp}
            prefix="$"
            loading={kpisLoading}
          />
        )}
      </KPIGrid>

      {/* Today's Pulse */}
      <TodaysPulse
        pulse={pulse}
        loading={pulseLoading}
        canViewFinances={canViewFinances}
        isViewer={isViewer}
      />

      {/* Charts row */}
      <div className="grid gap-4 lg:grid-cols-7">
        {/* Revenue chart - larger */}
        {canViewFinances && (
          <RevenueChart
            data={revenueData}
            loading={revenueLoading}
            onPeriodChange={setChartDays}
          />
        )}
        {/* Orders by status donut chart */}
        {canManage && (
          <OrdersChart
            data={ordersByStatus}
            loading={ordersStatusLoading}
          />
        )}
      </div>

      {/* Second row - Products and Recent Orders */}
      <div className="grid gap-4 lg:grid-cols-2">
        {/* Top Products */}
        {canManage && (
          <TopProductsChart
            data={topProducts}
            loading={topProductsLoading}
          />
        )}
        {/* Recent Orders */}
        {!isViewer && (
          <RecentOrders
            orders={recentOrders}
            loading={recentOrdersLoading}
            showAmounts={isOwner}
          />
        )}
      </div>

      {/* Low Stock Alerts - Full width */}
      {!isViewer && (
        <LowStockAlerts items={lowStockItems} loading={lowStockLoading} />
      )}
    </div>
  );
}
