"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import type { OrdersByStatusData } from "@/types";

interface OrdersChartProps {
  data: OrdersByStatusData[];
  loading?: boolean;
}

const STATUS_COLORS: Record<string, string> = {
  pending: "#FBBF24", // Yellow/Amber
  processing: "#8B5CF6", // Purple (primary)
  shipped: "#3B82F6", // Blue
  delivered: "#10B981", // Green
  cancelled: "#EF4444", // Red
  refunded: "#6B7280", // Gray
};

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
};

export function OrdersChart({ data, loading = false }: OrdersChartProps) {
  const totalOrders = data.reduce((sum, d) => sum + d.count, 0);

  const chartData = data.map((item) => ({
    name: STATUS_LABELS[item.status] || item.status,
    value: item.count,
    status: item.status,
    percentage: totalOrders > 0 ? ((item.count / totalOrders) * 100).toFixed(1) : 0,
  }));

  if (loading) {
    return (
      <Card className="glass glass-hover lg:col-span-3">
        <CardHeader>
          <div className="h-5 w-36 bg-muted/50 rounded animate-pulse" />
          <div className="h-4 w-24 bg-muted/50 rounded animate-pulse" />
        </CardHeader>
        <CardContent>
          <div className="h-75 flex items-center justify-center">
            <div className="h-48 w-48 rounded-full bg-muted/20 animate-pulse" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass glass-hover lg:col-span-3">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Orders by Status</CardTitle>
        <CardDescription>{totalOrders} total orders</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-75">
          {data.length === 0 ? (
            <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-border/50 bg-muted/10">
              <p className="text-sm text-muted-foreground">No orders data available</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="45%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={STATUS_COLORS[entry.status] || "#8B5CF6"}
                      className="transition-opacity hover:opacity-80"
                    />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="rounded-lg border bg-card/95 backdrop-blur-sm p-3 shadow-lg">
                          <p className="text-sm font-medium">{data.name}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {data.value} orders ({data.percentage}%)
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  formatter={(value) => (
                    <span className="text-xs text-muted-foreground">{value}</span>
                  )}
                  iconType="circle"
                  iconSize={8}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Status summary */}
        {data.length > 0 && (
          <div className="mt-4 grid grid-cols-3 gap-2">
            {chartData.slice(0, 3).map((item) => (
              <div
                key={item.status}
                className="text-center p-2 rounded-lg bg-muted/20"
              >
                <div
                  className="w-2 h-2 rounded-full mx-auto mb-1"
                  style={{ backgroundColor: STATUS_COLORS[item.status] }}
                />
                <p className="text-xs text-muted-foreground">{item.name}</p>
                <p className="text-sm font-semibold">{item.value}</p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
