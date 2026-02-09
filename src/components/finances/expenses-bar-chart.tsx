"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { EXPENSE_CATEGORIES, CHART_COLORS } from "@/lib/constants";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { Receipt } from "lucide-react";

const CATEGORY_COLORS: Record<string, string> = {
  rent: "#8B5CF6",
  utilities: "#3B82F6",
  marketing: "#10B981",
  shipping: "#F59E0B",
  payroll: "#EF4444",
  supplies: "#EC4899",
  software: "#06B6D4",
  other: "#6B7280",
};

interface ExpenseByCategory {
  category: string;
  amount: number;
}

interface ExpensesBarChartProps {
  data: ExpenseByCategory[];
  loading: boolean;
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

function getCategoryLabel(category: string) {
  const found = EXPENSE_CATEGORIES.find((c) => c.value === category);
  return found?.label || category;
}

export function ExpensesBarChart({ data, loading }: ExpensesBarChartProps) {
  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/50">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Category Comparison</CardTitle>
        <CardDescription>Expense amounts by category</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="h-75 flex items-center justify-center">
            <div className="h-50 w-full bg-muted/20 rounded animate-pulse" />
          </div>
        ) : data.length === 0 ? (
          <div className="flex h-75 items-center justify-center rounded-lg border border-dashed border-border/50 bg-muted/10">
            <div className="text-center">
              <Receipt className="h-12 w-12 mx-auto text-muted-foreground/50 mb-2" />
              <p className="text-sm text-muted-foreground">No expenses recorded yet</p>
            </div>
          </div>
        ) : (
          <div className="h-75">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={data.map((d) => ({
                  name: getCategoryLabel(d.category),
                  amount: d.amount,
                  category: d.category,
                }))}
                margin={{ top: 0, right: 0, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" className="stroke-border/30" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  interval={0}
                  angle={-45}
                  textAnchor="end"
                  height={60}
                />
                <YAxis
                  tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                  tick={{ fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                  width={50}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const chartData = payload[0].payload;
                      return (
                        <div className="rounded-lg border bg-card/95 backdrop-blur-sm p-3 shadow-lg">
                          <p className="text-sm font-medium">{chartData.name}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {formatCurrency(chartData.amount)}
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar
                  dataKey="amount"
                  radius={[4, 4, 0, 0]}
                >
                  {data.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={CATEGORY_COLORS[entry.category] || CHART_COLORS.muted}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
