"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { cn } from "@/lib/utils";
import type { RevenueChartData } from "@/types";

interface RevenueChartProps {
  data: RevenueChartData[];
  loading?: boolean;
  onPeriodChange?: (days: number) => void;
}

const periods = [
  { label: "7D", value: 7 },
  { label: "14D", value: 14 },
  { label: "30D", value: 30 },
];

export function RevenueChart({
  data,
  loading = false,
  onPeriodChange,
}: RevenueChartProps) {
  const [activePeriod, setActivePeriod] = useState(30);

  const handlePeriodChange = (days: number) => {
    setActivePeriod(days);
    onPeriodChange?.(days);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const totalRevenue = data.reduce((sum, d) => sum + d.revenue, 0);
  const avgRevenue = data.length > 0 ? totalRevenue / data.length : 0;

  if (loading) {
    return (
      <Card className="glass glass-hover lg:col-span-4">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-5 w-32 bg-muted/50 rounded animate-pulse" />
              <div className="h-4 w-48 bg-muted/50 rounded animate-pulse" />
            </div>
            <div className="flex gap-2">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-8 w-12 bg-muted/50 rounded animate-pulse"
                />
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-75 bg-muted/20 rounded animate-pulse" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="glass glass-hover lg:col-span-4">
      <CardHeader>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-lg font-semibold">
              Revenue Overview
            </CardTitle>
            <CardDescription>
              Total: {formatCurrency(totalRevenue)} | Avg:{" "}
              {formatCurrency(avgRevenue)}/day
            </CardDescription>
          </div>
          <div className="flex gap-1">
            {periods.map((period) => (
              <Button
                key={period.value}
                variant={activePeriod === period.value ? "default" : "outline"}
                size="sm"
                onClick={() => handlePeriodChange(period.value)}
                className={cn(
                  "h-8 px-3",
                  activePeriod === period.value && "bg-primary text-primary-foreground"
                )}
              >
                {period.label}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-75">
          {data.length === 0 ? (
            <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-border/50 bg-muted/10">
              <p className="text-sm text-muted-foreground">No revenue data available</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={data}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  className="stroke-border/30"
                  vertical={false}
                />
                <XAxis
                  dataKey="date"
                  tickFormatter={formatDate}
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                  className="text-muted-foreground"
                  dy={10}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                  className="text-muted-foreground"
                  dx={-10}
                  width={50}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="rounded-lg border bg-card/95 backdrop-blur-sm p-3 shadow-lg">
                          <p className="text-xs text-muted-foreground mb-1">
                            {formatDate(payload[0].payload.date)}
                          </p>
                          <p className="text-sm font-semibold">
                            {formatCurrency(payload[0].value as number)}
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#8B5CF6"
                  strokeWidth={2}
                  fill="url(#revenueGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
