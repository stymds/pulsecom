"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Package } from "lucide-react";

interface TopProduct {
  name: string;
  revenue: number;
  quantity: number;
}

interface ProductPerformanceTableProps {
  products: TopProduct[];
  loading: boolean;
  canViewFinances?: boolean;
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function ProductPerformanceTable({ products, loading, canViewFinances = true }: ProductPerformanceTableProps) {
  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/50 lg:col-span-2">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Product Performance Details</CardTitle>
        <CardDescription>Complete breakdown of product sales metrics</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-12 bg-muted/20 rounded animate-pulse" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="flex h-50 items-center justify-center rounded-lg border border-dashed border-border/50 bg-muted/10">
            <p className="text-sm text-muted-foreground">No product data available</p>
          </div>
        ) : (
          <div className="relative overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/50">
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground">Rank</th>
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground">Product</th>
                  {canViewFinances && (
                    <th className="text-right py-3 px-2 font-medium text-muted-foreground">Revenue</th>
                  )}
                  <th className="text-right py-3 px-2 font-medium text-muted-foreground">Qty Sold</th>
                  {canViewFinances && (
                    <th className="text-right py-3 px-2 font-medium text-muted-foreground">Avg Price</th>
                  )}
                </tr>
              </thead>
              <tbody>
                {products.map((product, index) => (
                  <tr key={product.name} className="border-b border-border/30 hover:bg-muted/30 transition-colors">
                    <td className="py-3 px-2">
                      <div className={cn(
                        "flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium",
                        index === 0 && "bg-yellow-500/20 text-yellow-500",
                        index === 1 && "bg-gray-400/20 text-gray-400",
                        index === 2 && "bg-orange-500/20 text-orange-500",
                        index > 2 && "bg-muted text-muted-foreground"
                      )}>
                        {index + 1}
                      </div>
                    </td>
                    <td className="py-3 px-2">
                      <div className="flex items-center gap-2">
                        <Package className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium">{product.name}</span>
                      </div>
                    </td>
                    {canViewFinances && (
                      <td className="py-3 px-2 text-right font-medium">{formatCurrency(product.revenue)}</td>
                    )}
                    <td className="py-3 px-2 text-right">{product.quantity}</td>
                    {canViewFinances && (
                      <td className="py-3 px-2 text-right text-muted-foreground">
                        {formatCurrency(product.revenue / product.quantity)}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
