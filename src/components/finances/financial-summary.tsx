"use client";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  TrendingDown,
  Percent,
} from "lucide-react";

interface FinancialSummary {
  totalRevenue: number;
  totalExpenses: number;
  netProfit: number;
  profitMargin: number;
}

interface FinancialSummaryProps {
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

export function FinancialSummary({ summary, loading }: FinancialSummaryProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {/* Revenue Card */}
      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Revenue</p>
              {loading ? (
                <div className="h-8 w-24 bg-muted/30 rounded animate-pulse mt-1" />
              ) : (
                <p className="text-2xl font-bold">{formatCurrency(summary.totalRevenue)}</p>
              )}
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-500/10">
              <ArrowUpRight className="h-6 w-6 text-green-500" />
            </div>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            All time earnings
          </p>
        </CardContent>
      </Card>

      {/* Expenses Card */}
      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total Expenses</p>
              {loading ? (
                <div className="h-8 w-24 bg-muted/30 rounded animate-pulse mt-1" />
              ) : (
                <p className="text-2xl font-bold">{formatCurrency(summary.totalExpenses)}</p>
              )}
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10">
              <ArrowDownRight className="h-6 w-6 text-red-500" />
            </div>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            All recorded expenses
          </p>
        </CardContent>
      </Card>

      {/* Net Profit Card */}
      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Net Profit</p>
              {loading ? (
                <div className="h-8 w-24 bg-muted/30 rounded animate-pulse mt-1" />
              ) : (
                <p className={cn(
                  "text-2xl font-bold",
                  summary.netProfit >= 0 ? "text-green-500" : "text-red-500"
                )}>
                  {formatCurrency(summary.netProfit)}
                </p>
              )}
            </div>
            <div className={cn(
              "flex h-12 w-12 items-center justify-center rounded-full",
              summary.netProfit >= 0 ? "bg-green-500/10" : "bg-red-500/10"
            )}>
              {summary.netProfit >= 0 ? (
                <TrendingUp className="h-6 w-6 text-green-500" />
              ) : (
                <TrendingDown className="h-6 w-6 text-red-500" />
              )}
            </div>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Revenue minus expenses
          </p>
        </CardContent>
      </Card>

      {/* Profit Margin Card */}
      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Profit Margin</p>
              {loading ? (
                <div className="h-8 w-24 bg-muted/30 rounded animate-pulse mt-1" />
              ) : (
                <p className={cn(
                  "text-2xl font-bold",
                  summary.profitMargin >= 0 ? "text-green-500" : "text-red-500"
                )}>
                  {summary.profitMargin.toFixed(1)}%
                </p>
              )}
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <Percent className="h-6 w-6 text-primary" />
            </div>
          </div>
          <div className="mt-2">
            <div className="h-2 w-full rounded-full bg-muted/30 overflow-hidden">
              <div
                className={cn(
                  "h-full rounded-full transition-all",
                  summary.profitMargin >= 50 ? "bg-green-500" :
                  summary.profitMargin >= 20 ? "bg-yellow-500" :
                  summary.profitMargin >= 0 ? "bg-orange-500" : "bg-red-500"
                )}
                style={{ width: `${Math.max(0, Math.min(100, summary.profitMargin))}%` }}
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
