"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useOrders } from "@/hooks";
import { DataTable, type Column } from "@/components/shared/data-table";
import { OrderStatusBadge, PaymentStatusBadge } from "./status-badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Calendar, Search, X } from "lucide-react";
import { ORDER_STATUSES } from "@/lib/constants";
import type { OrderWithDetails } from "@/types";
import type { OrderStatus } from "@/types/database";

interface OrdersTableProps {
  className?: string;
}

export function OrdersTable({ className }: OrdersTableProps) {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = React.useState<OrderStatus | "all">("all");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [dateRange, setDateRange] = React.useState<{ from: string; to: string }>({
    from: "",
    to: "",
  });

  const { orders, loading, error, refetch } = useOrders(
    statusFilter !== "all" ? { status: statusFilter } : {}
  );

  const filteredOrders = React.useMemo(() => {
    let result = orders;

    // Filter by search query (order number or customer name)
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (order) =>
          order.order_number.toLowerCase().includes(query) ||
          order.customer?.name.toLowerCase().includes(query) ||
          order.customer?.email.toLowerCase().includes(query)
      );
    }

    // Filter by date range
    if (dateRange.from) {
      const fromDate = new Date(dateRange.from);
      result = result.filter(
        (order) => new Date(order.created_at) >= fromDate
      );
    }
    if (dateRange.to) {
      const toDate = new Date(dateRange.to);
      toDate.setHours(23, 59, 59, 999);
      result = result.filter(
        (order) => new Date(order.created_at) <= toDate
      );
    }

    return result;
  }, [orders, searchQuery, dateRange]);

  const columns: Column<OrderWithDetails>[] = [
    {
      key: "order_number",
      header: "Order",
      sortable: true,
      cell: (row) => (
        <div>
          <p className="font-medium">#{row.order_number}</p>
          <p className="text-xs text-muted-foreground">
            {new Date(row.created_at).toLocaleDateString()}
          </p>
        </div>
      ),
    },
    {
      key: "customer",
      header: "Customer",
      cell: (row) => (
        <div>
          <p className="font-medium">{row.customer?.name ?? "Guest"}</p>
          <p className="text-xs text-muted-foreground">
            {row.customer?.email ?? "-"}
          </p>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => <OrderStatusBadge status={row.status} />,
    },
    {
      key: "payment_status",
      header: "Payment",
      cell: (row) => <PaymentStatusBadge status={row.payment_status} />,
    },
    {
      key: "items",
      header: "Items",
      cell: (row) => (
        <span className="text-muted-foreground">
          {row.order_items?.length ?? 0} items
        </span>
      ),
    },
    {
      key: "total",
      header: "Total",
      sortable: true,
      className: "text-right",
      cell: (row) => (
        <span className="font-medium">
          ${row.total.toLocaleString("en-US", { minimumFractionDigits: 2 })}
        </span>
      ),
    },
  ];

  const clearFilters = () => {
    setStatusFilter("all");
    setSearchQuery("");
    setDateRange({ from: "", to: "" });
  };

  const hasFilters =
    statusFilter !== "all" || searchQuery || dateRange.from || dateRange.to;

  if (error) {
    return (
      <Card className={className}>
        <CardContent className="pt-6">
          <div className="flex flex-col items-center justify-center py-8">
            <p className="text-destructive mb-4">
              Failed to load orders: {error.message}
            </p>
            <Button onClick={() => refetch()} variant="outline">
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={className}>
      {/* Filters */}
      <Card className="bg-card/50 backdrop-blur-sm border-border/50 mb-4">
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-end">
            {/* Search */}
            <div className="flex-1">
              <label className="text-sm font-medium mb-2 block">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by order # or customer..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            {/* Status Filter */}
            <div className="w-full md:w-48">
              <label className="text-sm font-medium mb-2 block">Status</label>
              <Select
                value={statusFilter}
                onValueChange={(value) =>
                  setStatusFilter(value as OrderStatus | "all")
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="All statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  {Object.entries(ORDER_STATUSES).map(([key, { label }]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Date Range */}
            <div className="flex gap-2">
              <div>
                <label className="text-sm font-medium mb-2 block">From</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="date"
                    value={dateRange.from}
                    onChange={(e) =>
                      setDateRange((prev) => ({ ...prev, from: e.target.value }))
                    }
                    className="pl-9 w-40"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium mb-2 block">To</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="date"
                    value={dateRange.to}
                    onChange={(e) =>
                      setDateRange((prev) => ({ ...prev, to: e.target.value }))
                    }
                    className="pl-9 w-40"
                  />
                </div>
              </div>
            </div>

            {/* Clear Filters */}
            {hasFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={clearFilters}
                className="h-9"
              >
                <X className="h-4 w-4 mr-1" />
                Clear
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardContent className="pt-6">
          <DataTable
            data={filteredOrders}
            columns={columns}
            loading={loading}
            pageSize={10}
            onRowClick={(row) => router.push(`/orders/${row.id}`)}
            emptyMessage="No orders found"
          />
        </CardContent>
      </Card>
    </div>
  );
}
