"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { CHART_COLORS } from "@/lib/constants";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";

const STATUS_COLORS: Record<string, string> = {
  pending: "#FBBF24",
  confirmed: "#3B82F6",
  processing: "#8B5CF6",
  shipped: "#6366F1",
  delivered: "#10B981",
  cancelled: "#EF4444",
  refunded: "#6B7280",
};

interface OrderStatusData {
  status: string;
  count: number;
}

interface OrdersStatusChartProps {
  data: OrderStatusData[];
  loading: boolean;
  totalOrders: number;
}

export function OrdersStatusChart({ data, loading, totalOrders }: OrdersStatusChartProps) {
  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/50 lg:col-span-3">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Orders by Status</CardTitle>
        <CardDescription>{totalOrders} total orders</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="h-75 flex items-center justify-center">
            <div className="h-48 w-48 rounded-full bg-muted/20 animate-pulse" />
          </div>
        ) : data.length === 0 ? (
          <div className="flex h-75 items-center justify-center rounded-lg border border-dashed border-border/50 bg-muted/10">
            <p className="text-sm text-muted-foreground">No orders data available</p>
          </div>
        ) : (
          <div className="h-75">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.map((d) => ({
                    name: d.status.charAt(0).toUpperCase() + d.status.slice(1),
                    value: d.count,
                    status: d.status,
                  }))}
                  cx="50%"
                  cy="45%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {data.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={STATUS_COLORS[entry.status] || CHART_COLORS.primary}
                    />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const chartData = payload[0].payload;
                      const percentage = totalOrders > 0
                        ? ((chartData.value / totalOrders) * 100).toFixed(1)
                        : 0;
                      return (
                        <div className="rounded-lg border bg-card/95 backdrop-blur-sm p-3 shadow-lg">
                          <p className="text-sm font-medium">{chartData.name}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {chartData.value} orders ({percentage}%)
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
          </div>
        )}
      </CardContent>
    </Card>
  );
}
