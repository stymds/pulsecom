"use client";

import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { ChevronLeft, ChevronRight, Activity } from "lucide-react";
import { useActivityLogs } from "@/hooks";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { ActivityEntityType, ActivityAction } from "@/types";

const ITEMS_PER_PAGE = 20;

interface ActivityLogSectionProps {
  userRole: "owner" | "admin" | "staff";
}

const entityTypeLabels: Record<ActivityEntityType | "all", string> = {
  all: "All Types",
  order: "Orders",
  product: "Products",
  customer: "Customers",
  product_variant: "Inventory",
};

const actionLabels: Record<string, string> = {
  order_created: "Order Created",
  order_status_changed: "Status Changed",
  order_cancelled: "Order Cancelled",
  product_created: "Product Created",
  product_updated: "Product Updated",
  product_deleted: "Product Deleted",
  customer_created: "Customer Created",
  customer_updated: "Customer Updated",
  inventory_adjusted: "Stock Adjusted",
  inventory_restocked: "Stock Restocked",
};

const actionBadgeVariant: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  order_created: "default",
  order_status_changed: "secondary",
  order_cancelled: "destructive",
  product_created: "default",
  product_updated: "secondary",
  product_deleted: "destructive",
  customer_created: "default",
  customer_updated: "secondary",
  inventory_adjusted: "outline",
  inventory_restocked: "default",
};

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

function formatDetails(action: string, details: Record<string, unknown> | null): string {
  if (!details) return "-";

  switch (action) {
    case "order_created":
      return `${details.order_number || ""} - $${details.total || 0}`;
    case "order_status_changed":
      return `${details.from || "?"} -> ${details.to || "?"}`;
    case "order_cancelled":
      return details.order_number as string || "-";
    case "product_created":
    case "product_updated":
    case "product_deleted":
      return details.name as string || details.sku as string || "-";
    case "customer_created":
    case "customer_updated":
      return details.name as string || details.email as string || "-";
    case "inventory_adjusted":
    case "inventory_restocked":
      const qty = details.quantity as number;
      return `${qty > 0 ? "+" : ""}${qty} units`;
    default:
      return "-";
  }
}

export function ActivityLogSection({ userRole }: ActivityLogSectionProps) {
  const [entityFilter, setEntityFilter] = useState<ActivityEntityType | "all">("all");
  const [page, setPage] = useState(0);

  const { logs, loading, totalCount } = useActivityLogs({
    entityType: entityFilter,
    limit: ITEMS_PER_PAGE,
    offset: page * ITEMS_PER_PAGE,
  });

  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);

  const handleFilterChange = (value: string) => {
    setEntityFilter(value as ActivityEntityType | "all");
    setPage(0);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="size-5 text-primary" />
            <CardTitle>Activity Log</CardTitle>
          </div>
          <Select value={entityFilter} onValueChange={handleFilterChange}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(entityTypeLabels).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <CardDescription>
          {userRole === "owner"
            ? "Track all changes made by your team."
            : userRole === "admin"
            ? "Track your and your staff's activity."
            : "Track your activity history."}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton className="size-8 rounded-full" />
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-20" />
              </div>
            ))}
          </div>
        ) : logs.length === 0 ? (
          <div className="py-8 text-center text-muted-foreground">
            No activity logs found.
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Entity</TableHead>
                  <TableHead>Details</TableHead>
                  <TableHead>Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar size="sm">
                          {log.user?.avatar_url ? (
                            <AvatarImage src={log.user.avatar_url} alt={log.user.name} />
                          ) : null}
                          <AvatarFallback>
                            {log.user ? getInitials(log.user.name) : "?"}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm">
                          {log.user?.name || "System"}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={actionBadgeVariant[log.action] || "secondary"}>
                        {actionLabels[log.action] || log.action}
                      </Badge>
                    </TableCell>
                    <TableCell className="capitalize">
                      {log.entity_type?.replace("_", " ") || "-"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDetails(log.action, log.details)}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDistanceToNow(new Date(log.created_at), { addSuffix: true })}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {totalPages > 1 && (
              <div className="mt-4 flex items-center justify-between">
                <div className="text-sm text-muted-foreground">
                  Showing {page * ITEMS_PER_PAGE + 1} -{" "}
                  {Math.min((page + 1) * ITEMS_PER_PAGE, totalCount)} of {totalCount}
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon-sm"
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                    disabled={page === 0}
                  >
                    <ChevronLeft className="size-4" />
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    Page {page + 1} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="icon-sm"
                    onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                    disabled={page >= totalPages - 1}
                  >
                    <ChevronRight className="size-4" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
