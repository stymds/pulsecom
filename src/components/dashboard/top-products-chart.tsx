"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import type { TopProductData } from "@/types";

interface TopProductsChartProps {
  data: TopProductData[];
  loading?: boolean;
}

export function TopProductsChart({
  data,
  loading = false,
}: TopProductsChartProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  // Truncate long product names for display
  const chartData = data.map((product) => ({
    ...product,
    displayName:
      product.name.length > 20
        ? product.name.substring(0, 20) + "..."
        : product.name,
  }));

  if (loading) {
    return (
      <Card className="glass glass-hover">
        <CardHeader>
          <div className="h-5 w-32 bg-muted/50 rounded animate-pulse" />
          <div className="h-4 w-24 bg-muted/50 rounded animate-pulse" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="h-4 w-24 bg-muted/50 rounded animate-pulse" />
                <div className="flex-1 h-8 bg-muted/20 rounded animate-pulse" />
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
        <CardTitle className="text-lg font-semibold">Top Products</CardTitle>
        <CardDescription>By revenue</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-75">
          {data.length === 0 ? (
            <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-border/50 bg-muted/10">
              <p className="text-sm text-muted-foreground">
                No product data available
              </p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
              >
                <XAxis
                  type="number"
                  tickFormatter={(value) => value >= 1000 ? `$${(value / 1000).toFixed(1)}k` : `$${value}`}
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  className="text-muted-foreground"
                />
                <YAxis
                  type="category"
                  dataKey="displayName"
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  width={100}
                  className="text-muted-foreground"
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="rounded-lg border bg-card/95 backdrop-blur-sm p-3 shadow-lg">
                          <p className="text-sm font-medium">{data.name}</p>
                          <div className="mt-2 space-y-1">
                            <p className="text-xs text-muted-foreground">
                              Revenue:{" "}
                              <span className="font-medium text-foreground">
                                {formatCurrency(data.revenue)}
                              </span>
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Quantity:{" "}
                              <span className="font-medium text-foreground">
                                {data.quantity} units
                              </span>
                            </p>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar dataKey="revenue" radius={[0, 4, 4, 0]} maxBarSize={32}>
                  {chartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill="#8B5CF6"
                      fillOpacity={1 - index * 0.15}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Top 3 summary cards */}
        {data.length > 0 && (
          <div className="mt-4 grid gap-2">
            {data.slice(0, 3).map((product, index) => (
              <div
                key={product.name}
                className="flex items-center justify-between p-2 rounded-lg bg-muted/20"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                    style={{
                      backgroundColor:
                        index === 0
                          ? "#8B5CF6"
                          : index === 1
                          ? "#A78BFA"
                          : "#C4B5FD",
                      color: "white",
                    }}
                  >
                    {index + 1}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate max-w-37.5">
                      {product.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {product.quantity} sold
                    </p>
                  </div>
                </div>
                <p className="text-sm font-semibold">
                  {formatCurrency(product.revenue)}
                </p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
