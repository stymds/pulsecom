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
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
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

interface ExpensesPieChartProps {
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

export function ExpensesPieChart({ data, loading }: ExpensesPieChartProps) {
  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/50">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Expenses by Category</CardTitle>
        <CardDescription>Breakdown of expenses across categories</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="h-75 flex items-center justify-center">
            <div className="h-48 w-48 rounded-full bg-muted/20 animate-pulse" />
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
              <PieChart>
                <Pie
                  data={data.map((d) => ({
                    name: getCategoryLabel(d.category),
                    value: d.amount,
                    category: d.category,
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
                      fill={CATEGORY_COLORS[entry.category] || CHART_COLORS.muted}
                    />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const chartData = payload[0].payload;
                      const total = data.reduce((sum, d) => sum + d.amount, 0);
                      const percentage = total > 0
                        ? ((chartData.value / total) * 100).toFixed(1)
                        : 0;
                      return (
                        <div className="rounded-lg border bg-card/95 backdrop-blur-sm p-3 shadow-lg">
                          <p className="text-sm font-medium">{chartData.name}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {formatCurrency(chartData.value)} ({percentage}%)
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
