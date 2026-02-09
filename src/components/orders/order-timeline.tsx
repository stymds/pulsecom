"use client";

import { cn } from "@/lib/utils";
import {
  Clock,
  CheckCircle2,
  Package,
  Truck,
  Home,
  XCircle,
  RotateCcw,
} from "lucide-react";
import type { OrderStatus } from "@/types/database";

interface TimelineEvent {
  status: OrderStatus;
  label: string;
  icon: React.ElementType;
  description: string;
}

const TIMELINE_EVENTS: TimelineEvent[] = [
  {
    status: "pending",
    label: "Order Placed",
    icon: Clock,
    description: "Order has been received",
  },
  {
    status: "confirmed",
    label: "Confirmed",
    icon: CheckCircle2,
    description: "Order has been confirmed",
  },
  {
    status: "processing",
    label: "Processing",
    icon: Package,
    description: "Order is being prepared",
  },
  {
    status: "shipped",
    label: "Shipped",
    icon: Truck,
    description: "Order is on its way",
  },
  {
    status: "delivered",
    label: "Delivered",
    icon: Home,
    description: "Order has been delivered",
  },
];

const STATUS_ORDER: OrderStatus[] = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
];

interface OrderTimelineProps {
  currentStatus: OrderStatus | string;
  createdAt: string;
  updatedAt: string;
  className?: string;
}

export function OrderTimeline({
  currentStatus,
  createdAt,
  updatedAt,
  className,
}: OrderTimelineProps) {
  const currentIndex = STATUS_ORDER.indexOf(currentStatus as OrderStatus);
  const isCancelled = currentStatus === "cancelled";
  const isRefunded = currentStatus === "refunded";

  if (isCancelled || isRefunded) {
    return (
      <div className={cn("space-y-4", className)}>
        <div className="flex items-start gap-4">
          <div className="flex flex-col items-center">
            <div
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-full",
                isCancelled ? "bg-red-500/10" : "bg-gray-500/10"
              )}
            >
              {isCancelled ? (
                <XCircle className="h-5 w-5 text-red-500" />
              ) : (
                <RotateCcw className="h-5 w-5 text-gray-500" />
              )}
            </div>
          </div>
          <div className="flex-1 pt-1">
            <p className="font-medium">
              {isCancelled ? "Order Cancelled" : "Order Refunded"}
            </p>
            <p className="text-sm text-muted-foreground">
              {isCancelled
                ? "This order has been cancelled"
                : "This order has been refunded"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {new Date(updatedAt).toLocaleString()}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn("space-y-4", className)}>
      {TIMELINE_EVENTS.map((event, index) => {
        const isCompleted = currentIndex >= index;
        const isCurrent = currentIndex === index;
        const Icon = event.icon;

        return (
          <div key={event.status} className="flex items-start gap-4">
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-full transition-colors",
                  isCompleted
                    ? "bg-purple-500/10"
                    : "bg-muted",
                  isCurrent && "ring-2 ring-purple-500 ring-offset-2 ring-offset-background"
                )}
              >
                <Icon
                  className={cn(
                    "h-5 w-5 transition-colors",
                    isCompleted ? "text-purple-500" : "text-muted-foreground"
                  )}
                />
              </div>
              {index < TIMELINE_EVENTS.length - 1 && (
                <div
                  className={cn(
                    "h-8 w-0.5 transition-colors",
                    isCompleted && currentIndex > index
                      ? "bg-purple-500"
                      : "bg-muted"
                  )}
                />
              )}
            </div>
            <div className="flex-1 pt-1">
              <p
                className={cn(
                  "font-medium",
                  isCompleted ? "text-foreground" : "text-muted-foreground"
                )}
              >
                {event.label}
              </p>
              <p className="text-sm text-muted-foreground">
                {event.description}
              </p>
              {isCurrent && (
                <p className="mt-1 text-xs text-muted-foreground">
                  {index === 0
                    ? new Date(createdAt).toLocaleString()
                    : new Date(updatedAt).toLocaleString()}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
