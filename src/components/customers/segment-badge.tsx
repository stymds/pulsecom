"use client";

import { cn } from "@/lib/utils";
import { CUSTOMER_SEGMENTS } from "@/lib/constants";
import type { CustomerSegment } from "@/types";
import { Crown, Sparkles, AlertTriangle, User } from "lucide-react";

interface SegmentBadgeProps {
  segment: CustomerSegment;
  className?: string;
  showIcon?: boolean;
}

const SEGMENT_ICONS = {
  vip: Crown,
  new: Sparkles,
  "at-risk": AlertTriangle,
  regular: User,
} as const;

export function SegmentBadge({ segment, className, showIcon = true }: SegmentBadgeProps) {
  const config = CUSTOMER_SEGMENTS[segment] ?? {
    label: segment,
    color: "bg-gray-500/10 text-gray-500",
  };

  const Icon = SEGMENT_ICONS[segment];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium",
        config.color,
        className
      )}
    >
      {showIcon && Icon && <Icon className="h-3 w-3" />}
      {config.label}
    </span>
  );
}
