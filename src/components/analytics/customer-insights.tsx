"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Users, TrendingUp, TrendingDown } from "lucide-react";

interface CustomerStats {
  total: number;
  vip: number;
  new: number;
  atRisk: number;
  regular: number;
}

interface CustomerInsightsProps {
  stats: CustomerStats | null;
}

export function CustomerInsights({ stats }: CustomerInsightsProps) {
  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/50 lg:col-span-2">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Customer Insights</CardTitle>
        <CardDescription>Key metrics and recommendations</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 md:grid-cols-3">
          <div className="p-4 rounded-lg border border-border/50 bg-purple-500/5">
            <div className="flex items-center gap-2 text-purple-500 mb-2">
              <Users className="h-5 w-5" />
              <span className="font-medium">VIP Rate</span>
            </div>
            <p className="text-2xl font-bold">
              {stats?.total
                ? ((stats.vip / stats.total) * 100).toFixed(1)
                : 0}%
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              of customers are VIP members
            </p>
          </div>

          <div className="p-4 rounded-lg border border-border/50 bg-blue-500/5">
            <div className="flex items-center gap-2 text-blue-500 mb-2">
              <TrendingUp className="h-5 w-5" />
              <span className="font-medium">New Customer Rate</span>
            </div>
            <p className="text-2xl font-bold">
              {stats?.total
                ? ((stats.new / stats.total) * 100).toFixed(1)
                : 0}%
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              customers made their first order
            </p>
          </div>

          <div className="p-4 rounded-lg border border-border/50 bg-orange-500/5">
            <div className="flex items-center gap-2 text-orange-500 mb-2">
              <TrendingDown className="h-5 w-5" />
              <span className="font-medium">At Risk Rate</span>
            </div>
            <p className="text-2xl font-bold">
              {stats?.total
                ? ((stats.atRisk / stats.total) * 100).toFixed(1)
                : 0}%
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              customers need re-engagement
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
