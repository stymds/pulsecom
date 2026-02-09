"use client";

import Link from "next/link";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ArrowRight, User, Calendar, Package } from "lucide-react";
import { cn } from "@/lib/utils";
import type { OrderWithDetails } from "@/types";

interface RecentOrdersProps {
  orders: OrderWithDetails[];
  loading?: boolean;
  showAmounts?: boolean;
}

const STATUS_STYLES: Record<string, { className: string; label: string }> = {
  pending: {
    className: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 border-yellow-500/20",
    label: "Pending",
  },
  processing: {
    className: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
    label: "Processing",
  },
  shipped: {
    className: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    label: "Shipped",
  },
  delivered: {
    className: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    label: "Delivered",
  },
  cancelled: {
    className: "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20",
    label: "Cancelled",
  },
  refunded: {
    className: "bg-gray-500/10 text-gray-600 dark:text-gray-400 border-gray-500/20",
    label: "Refunded",
  },
};

export function RecentOrders({
  orders,
  loading = false,
  showAmounts = false,
}: RecentOrdersProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(value);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <Card className="glass glass-hover">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-5 w-32 bg-muted/50 rounded animate-pulse" />
              <div className="h-4 w-24 bg-muted/50 rounded animate-pulse" />
            </div>
            <div className="h-9 w-20 bg-muted/50 rounded animate-pulse" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center gap-4 p-3 rounded-lg bg-muted/10">
                <div className="h-10 w-10 rounded-full bg-muted/50 animate-pulse" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-32 bg-muted/50 rounded animate-pulse" />
                  <div className="h-3 w-24 bg-muted/50 rounded animate-pulse" />
                </div>
                <div className="h-6 w-20 bg-muted/50 rounded animate-pulse" />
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
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg font-semibold">
              Recent Orders
            </CardTitle>
            <CardDescription>Latest {orders.length} orders</CardDescription>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/orders">
              View all
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {orders.length === 0 ? (
          <div className="flex h-75 items-center justify-center rounded-lg border border-dashed border-border/50 bg-muted/10">
            <div className="text-center">
              <Package className="h-10 w-10 mx-auto text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">No orders yet</p>
            </div>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden md:block rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="w-[120px]">Order</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Status</TableHead>
                    {showAmounts && (
                      <TableHead className="text-right">Amount</TableHead>
                    )}
                    <TableHead className="text-right">Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders.map((order) => {
                    const statusStyle = STATUS_STYLES[order.status] || STATUS_STYLES.pending;
                    return (
                      <TableRow key={order.id}>
                        <TableCell className="font-medium">
                          <Link
                            href={`/orders/${order.id}`}
                            className="hover:text-primary transition-colors"
                          >
                            #{order.order_number}
                          </Link>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                              <User className="h-4 w-4 text-primary" />
                            </div>
                            <span className="truncate max-w-30">
                              {order.customer?.name || "Guest"}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={cn("border", statusStyle.className)}
                          >
                            {statusStyle.label}
                          </Badge>
                        </TableCell>
                        {showAmounts && (
                          <TableCell className="text-right font-medium">
                            {formatCurrency(order.total)}
                          </TableCell>
                        )}
                        <TableCell className="text-right text-muted-foreground">
                          {formatDate(order.created_at)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>

            {/* Mobile list */}
            <div className="md:hidden space-y-3">
              {orders.map((order) => {
                const statusStyle = STATUS_STYLES[order.status] || STATUS_STYLES.pending;
                return (
                  <Link
                    key={order.id}
                    href={`/orders/${order.id}`}
                    className="block p-3 rounded-lg bg-muted/20 hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                          <User className="h-5 w-5 text-primary" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium truncate">
                            #{order.order_number}
                          </p>
                          <p className="text-sm text-muted-foreground truncate">
                            {order.customer?.name || "Guest"}
                          </p>
                        </div>
                      </div>
                      <Badge
                        variant="outline"
                        className={cn("border shrink-0", statusStyle.className)}
                      >
                        {statusStyle.label}
                      </Badge>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-sm">
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Calendar className="h-3 w-3" />
                        {formatDate(order.created_at)}
                      </div>
                      {showAmounts && (
                        <span className="font-semibold">
                          {formatCurrency(order.total)}
                        </span>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
