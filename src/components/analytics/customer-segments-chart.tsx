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

const SEGMENT_COLORS: Record<string, string> = {
  vip: "#8B5CF6",
  new: "#3B82F6",
  "at-risk": "#F59E0B",
  regular: "#6B7280",
};

interface CustomerStats {
  total: number;
  vip: number;
  new: number;
  atRisk: number;
  regular: number;
}

interface CustomerSegmentsChartProps {
  stats: CustomerStats | null;
  loading: boolean;
}

export function CustomerSegmentsChart({ stats, loading }: CustomerSegmentsChartProps) {
  const segmentData = stats ? [
    { name: "VIP", value: stats.vip, segment: "vip" },
    { name: "New", value: stats.new, segment: "new" },
    { name: "At Risk", value: stats.atRisk, segment: "at-risk" },
    { name: "Regular", value: stats.regular, segment: "regular" },
  ].filter((d) => d.value > 0) : [];

  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/50">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Customer Segments</CardTitle>
        <CardDescription>Distribution of customers by segment</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="h-75 flex items-center justify-center">
            <div className="h-48 w-48 rounded-full bg-muted/20 animate-pulse" />
          </div>
        ) : segmentData.length === 0 ? (
          <div className="flex h-75 items-center justify-center rounded-lg border border-dashed border-border/50 bg-muted/10">
            <p className="text-sm text-muted-foreground">No customer data available</p>
          </div>
        ) : (
          <div className="h-75">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={segmentData}
                  cx="50%"
                  cy="45%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {segmentData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={SEGMENT_COLORS[entry.segment] || CHART_COLORS.primary}
                    />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      const percentage = stats?.total
                        ? ((data.value / stats.total) * 100).toFixed(1)
                        : 0;
                      return (
                        <div className="rounded-lg border bg-card/95 backdrop-blur-sm p-3 shadow-lg">
                          <p className="text-sm font-medium">{data.name}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {data.value} customers ({percentage}%)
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
