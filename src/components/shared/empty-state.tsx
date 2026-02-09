import { cn } from "@/lib/utils";
import {
  Package,
  ShoppingCart,
  Users,
  BarChart3,
  FileText,
  Search,
  Inbox,
  type LucideIcon
} from "lucide-react";
import { Button } from "@/components/ui/button";

const ICONS: Record<string, LucideIcon> = {
  package: Package,
  cart: ShoppingCart,
  users: Users,
  chart: BarChart3,
  file: FileText,
  search: Search,
  inbox: Inbox,
};

interface EmptyStateProps {
  icon?: keyof typeof ICONS;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

export function EmptyState({
  icon = "inbox",
  title,
  description,
  action,
  className
}: EmptyStateProps) {
  const Icon = ICONS[icon] || Inbox;

  return (
    <div className={cn(
      "flex flex-col items-center justify-center py-12 px-4 text-center",
      className
    )}>
      <div className="rounded-full bg-muted p-4 mb-4">
        <Icon className="h-8 w-8 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold mb-1">{title}</h3>
      {description && (
        <p className="text-sm text-muted-foreground max-w-sm mb-4">
          {description}
        </p>
      )}
      {action && (
        <Button onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </div>
  );
}

export function NoResults({
  query,
  className
}: {
  query?: string;
  className?: string;
}) {
  return (
    <EmptyState
      icon="search"
      title="No results found"
      description={
        query
          ? `No results found for "${query}". Try adjusting your search.`
          : "Try adjusting your filters to find what you're looking for."
      }
      className={className}
    />
  );
}

export function NoData({
  entity,
  action,
  className
}: {
  entity: string;
  action?: { label: string; onClick: () => void };
  className?: string;
}) {
  return (
    <EmptyState
      icon="inbox"
      title={`No ${entity} yet`}
      description={`Get started by adding your first ${entity.toLowerCase()}.`}
      action={action}
      className={className}
    />
  );
}
