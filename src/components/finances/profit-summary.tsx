"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface FinancialSummary {
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  profitMargin: number;
}

interface ProfitSummaryProps {
  summary: FinancialSummary;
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

export function ProfitSummary({ summary, loading }: ProfitSummaryProps) {
  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/50">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Profit & Loss Overview</CardTitle>
        <CardDescription>Summary of your business financial health</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="h-37.5 bg-muted/20 rounded animate-pulse" />
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Revenue</span>
                <span className="font-medium text-green-500">
                  +{formatCurrency(summary.totalRevenue)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Expenses</span>
                <span className="font-medium text-red-500">
                  -{formatCurrency(summary.totalExpenses)}
                </span>
              </div>
              <div className="h-px bg-border my-2" />
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Net Profit</span>
                <span className={cn(
                  "font-bold",
                  summary.netProfit >= 0 ? "text-green-500" : "text-red-500"
                )}>
                  {summary.netProfit >= 0 ? "+" : ""}{formatCurrency(summary.netProfit)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-center">
              <div className="text-center">
                <div className={cn(
                  "text-4xl font-bold",
                  summary.profitMargin >= 30 ? "text-green-500" :
                  summary.profitMargin >= 10 ? "text-yellow-500" :
                  summary.profitMargin >= 0 ? "text-orange-500" : "text-red-500"
                )}>
                  {summary.profitMargin.toFixed(1)}%
                </div>
                <p className="text-sm text-muted-foreground mt-1">Profit Margin</p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium">Financial Health</p>
              <div className={cn(
                "p-3 rounded-lg",
                summary.profitMargin >= 30 ? "bg-green-500/10" :
                summary.profitMargin >= 10 ? "bg-yellow-500/10" :
                summary.profitMargin >= 0 ? "bg-orange-500/10" : "bg-red-500/10"
              )}>
                <p className={cn(
                  "text-sm font-medium",
                  summary.profitMargin >= 30 ? "text-green-500" :
                  summary.profitMargin >= 10 ? "text-yellow-500" :
                  summary.profitMargin >= 0 ? "text-orange-500" : "text-red-500"
                )}>
                  {summary.profitMargin >= 30 ? "Excellent" :
                   summary.profitMargin >= 10 ? "Good" :
                   summary.profitMargin >= 0 ? "Fair" : "Needs Attention"}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {summary.profitMargin >= 30
                    ? "Your business is performing very well financially."
                    : summary.profitMargin >= 10
                    ? "Your profit margin is healthy but could be improved."
                    : summary.profitMargin >= 0
                    ? "Consider reviewing expenses to improve margins."
                    : "Revenue is not covering expenses. Review costs immediately."}
                </p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
