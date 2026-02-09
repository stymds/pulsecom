"use client";

import { cn } from "@/lib/utils";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "@/lib/constants";
import type { OrderStatus, PaymentStatus } from "@/types/database";

interface StatusBadgeProps {
  status: OrderStatus | string;
  className?: string;
}

export function OrderStatusBadge({ status, className }: StatusBadgeProps) {
  const statusConfig = ORDER_STATUSES[status as OrderStatus] ?? {
    label: status,
    color: "bg-gray-500/10 text-gray-500",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        statusConfig.color,
        className
      )}
    >
      {statusConfig.label}
    </span>
  );
}

interface PaymentBadgeProps {
  status: PaymentStatus | string;
  className?: string;
}

export function PaymentStatusBadge({ status, className }: PaymentBadgeProps) {
  const statusConfig = PAYMENT_STATUSES[status as PaymentStatus] ?? {
    label: status,
    color: "bg-gray-500/10 text-gray-500",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        statusConfig.color,
        className
      )}
    >
      {statusConfig.label}
    </span>
  );
}
