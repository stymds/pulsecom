"use client";

import { Badge } from "@/components/ui/badge";
import { DataTable, TableSkeleton } from "@/components/shared";
import type { Column } from "@/components/shared/data-table";
import type { InventoryItem } from "@/types";

function getStockStatus(item: InventoryItem): {
  status: "good" | "low" | "critical" | "out";
  label: string;
  color: string;
} {
  if (item.stock_quantity === 0) {
    return { status: "out", label: "Out of Stock", color: "bg-red-500/20 text-red-500 border-red-500/30" };
  }
  if (item.stock_quantity <= item.low_stock_threshold * 0.5) {
    return { status: "critical", label: "Critical", color: "bg-orange-500/20 text-orange-500 border-orange-500/30" };
  }
  if (item.is_low_stock) {
    return { status: "low", label: "Low Stock", color: "bg-yellow-500/20 text-yellow-500 border-yellow-500/30" };
  }
  return { status: "good", label: "In Stock", color: "bg-green-500/20 text-green-500 border-green-500/30" };
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

interface InventoryTableProps {
  inventory: InventoryItem[];
  loading: boolean;
  error?: boolean;
  emptyMessage?: string;
}

export function InventoryTable({
  inventory,
  loading,
  error,
  emptyMessage = "No inventory items found",
}: InventoryTableProps) {
  const columns: Column<InventoryItem>[] = [
    {
      key: "product_name",
      header: "Product",
      cell: (row) => (
        <div>
          <p className="font-medium">{row.product_name}</p>
          {row.category_name && (
            <p className="text-xs text-muted-foreground">{row.category_name}</p>
          )}
        </div>
      ),
      sortable: true,
    },
    {
      key: "variant_name",
      header: "Variant",
      cell: (row) => <span className="text-sm">{row.variant_name}</span>,
      sortable: true,
    },
    {
      key: "variant_sku",
      header: "SKU",
      cell: (row) => (
        <code className="text-xs bg-muted px-1.5 py-0.5 rounded">
          {row.variant_sku || row.product_sku || "-"}
        </code>
      ),
    },
    {
      key: "price",
      header: "Price",
      cell: (row) => <span className="font-medium">{formatCurrency(row.price)}</span>,
      sortable: true,
    },
    {
      key: "stock_quantity",
      header: "Stock",
      cell: (row) => (
        <div className="flex items-center gap-2">
          <span className="font-medium">{row.stock_quantity}</span>
          <span className="text-xs text-muted-foreground">/ {row.low_stock_threshold}</span>
        </div>
      ),
      sortable: true,
    },
    {
      key: "status",
      header: "Status",
      cell: (row) => {
        const { label, color } = getStockStatus(row);
        return (
          <Badge variant="outline" className={color}>
            {label}
          </Badge>
        );
      },
    },
  ];

  if (error) {
    return (
      <div className="text-center py-8 text-red-500">
        Failed to load inventory. Please try again.
      </div>
    );
  }

  if (loading) {
    return <TableSkeleton rows={10} columns={6} />;
  }

  return (
    <DataTable
      data={inventory}
      columns={columns}
      emptyMessage={emptyMessage}
      pageSize={15}
    />
  );
}
