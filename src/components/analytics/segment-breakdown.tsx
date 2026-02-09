"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface CustomerStats {
  total: number;
  vip: number;
  new: number;
  atRisk: number;
  regular: number;
}

interface SegmentBreakdownProps {
  stats: CustomerStats | null;
  loading: boolean;
}

const SEGMENTS = [
  { key: "vip", label: "VIP Customers", description: "Spent $2,000+ total", color: "bg-purple-500" },
  { key: "new", label: "New Customers", description: "1 or fewer orders", color: "bg-blue-500" },
  { key: "at-risk", label: "At Risk", description: "Low engagement", color: "bg-orange-500" },
  { key: "regular", label: "Regular", description: "Active customers", color: "bg-gray-500" },
];

export function SegmentBreakdown({ stats, loading }: SegmentBreakdownProps) {
  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/50">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Segment Breakdown</CardTitle>
        <CardDescription>Detailed metrics for each customer segment</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-20 bg-muted/20 rounded animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {SEGMENTS.map((segment) => {
              const value = segment.key === "vip" ? stats?.vip || 0 :
                           segment.key === "new" ? stats?.new || 0 :
                           segment.key === "at-risk" ? stats?.atRisk || 0 :
                           stats?.regular || 0;
              const percentage = stats?.total
                ? (value / stats.total) * 100
                : 0;
              return (
                <div key={segment.key} className="p-4 rounded-lg bg-muted/20 hover:bg-muted/30 transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className={cn("w-3 h-3 rounded-full", segment.color)} />
                      <div>
                        <p className="font-medium">{segment.label}</p>
                        <p className="text-xs text-muted-foreground">{segment.description}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold">{value}</p>
                      <p className="text-xs text-muted-foreground">{percentage.toFixed(1)}%</p>
                    </div>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className={cn("h-full rounded-full transition-all", segment.color)}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
