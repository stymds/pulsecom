"use client";

import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { DataTable, TableSkeleton } from "@/components/shared";
import type { Column } from "@/components/shared/data-table";
import {
  TrendingDown,
  TrendingUp,
  ArrowUpDown,
  RefreshCw,
  Minus,
} from "lucide-react";
import type { InventoryItem } from "@/types";
import type { InventoryMovement, InventoryMovementType } from "@/types/database";

const movementTypeConfig: Record<
  InventoryMovementType,
  { label: string; color: string; icon: typeof TrendingUp }
> = {
  purchase: { label: "Purchase", color: "bg-green-500/20 text-green-500", icon: TrendingUp },
  sale: { label: "Sale", color: "bg-blue-500/20 text-blue-500", icon: TrendingDown },
  adjustment: { label: "Adjustment", color: "bg-yellow-500/20 text-yellow-500", icon: ArrowUpDown },
  return: { label: "Return", color: "bg-purple-500/20 text-purple-500", icon: RefreshCw },
  damaged: { label: "Damaged", color: "bg-red-500/20 text-red-500", icon: Minus },
};

function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(dateString));
}

interface MovementHistoryTableProps {
  movements: InventoryMovement[];
  loading: boolean;
  inventory: InventoryItem[];
}

export function MovementHistoryTable({
  movements,
  loading,
  inventory,
}: MovementHistoryTableProps) {
  const variantMap = useMemo(() => {
    const map = new Map<string, InventoryItem>();
    inventory.forEach((item) => map.set(item.id, item));
    return map;
  }, [inventory]);

  const columns: Column<InventoryMovement>[] = [
    {
      key: "created_at",
      header: "Date",
      cell: (row) => (
        <span className="text-sm">{formatDate(row.created_at)}</span>
      ),
      sortable: true,
    },
    {
      key: "variant",
      header: "Variant",
      cell: (row) => {
        const item = row.variant_id ? variantMap.get(row.variant_id) : null;
        return (
          <div>
            <p className="font-medium">{item?.product_name || "Unknown Product"}</p>
            <p className="text-sm text-muted-foreground">{item?.variant_name || "Unknown Variant"}</p>
          </div>
        );
      },
    },
    {
      key: "type",
      header: "Type",
      cell: (row) => {
        const config = movementTypeConfig[row.type];
        const Icon = config.icon;
        return (
          <Badge variant="outline" className={config.color}>
            <Icon className="h-3 w-3 mr-1" />
            {config.label}
          </Badge>
        );
      },
    },
    {
      key: "quantity",
      header: "Quantity",
      cell: (row) => (
        <span
          className={`font-medium ${
            row.quantity > 0 ? "text-green-500" : row.quantity < 0 ? "text-red-500" : ""
          }`}
        >
          {row.quantity > 0 ? "+" : ""}
          {row.quantity}
        </span>
      ),
      sortable: true,
    },
    {
      key: "notes",
      header: "Notes",
      cell: (row) => (
        <span className="text-sm text-muted-foreground truncate max-w-50 block">
          {row.notes || "-"}
        </span>
      ),
    },
  ];

  if (loading) {
    return <TableSkeleton rows={5} columns={5} />;
  }

  return (
    <DataTable
      data={movements}
      columns={columns}
      emptyMessage="No inventory movements recorded yet"
      pageSize={10}
    />
  );
}
