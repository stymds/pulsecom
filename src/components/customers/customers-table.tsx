"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useCustomers, useCustomerStats } from "@/hooks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable, Column } from "@/components/shared/data-table";
import { KPICardSkeleton } from "@/components/shared/loading-skeleton";
import { SegmentBadge } from "./segment-badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Users, Crown, Sparkles, AlertTriangle, MoreHorizontal, Mail, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { CustomerWithSegment } from "@/types";

function formatCurrency(value: number): string {
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

interface StatCardProps {
  title: string;
  value: number;
  icon: React.ElementType;
  color: string;
  loading?: boolean;
}

function StatCard({ title, value, icon: Icon, color, loading }: StatCardProps) {
  if (loading) {
    return <KPICardSkeleton />;
  }

  return (
    <Card className="glass glass-hover">
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold tracking-tight">
              {value.toLocaleString()}
            </p>
          </div>
          <div className={`rounded-lg p-3 ${color}`}>
            <Icon className="h-6 w-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Extended type with searchable field
interface CustomerWithSearch extends CustomerWithSegment {
  searchable: string;
}

export function CustomersTable() {
  const router = useRouter();
  const { customers, loading: customersLoading } = useCustomers();
  const { stats, loading: statsLoading } = useCustomerStats();

  // Add searchable field combining name and email
  const customersWithSearch: CustomerWithSearch[] = React.useMemo(
    () =>
      customers.map((customer) => ({
        ...customer,
        searchable: `${customer.name} ${customer.email}`.toLowerCase(),
      })),
    [customers]
  );

  const handleRowClick = (customer: CustomerWithSearch) => {
    router.push(`/customers/${customer.id}`);
  };

  const columns: Column<CustomerWithSearch>[] = [
    {
      key: "name",
      header: "Customer",
      sortable: true,
      cell: (customer) => (
        <div className="flex items-center gap-3">
          <Avatar className="h-9 w-9">
            <AvatarFallback className="bg-primary/10 text-primary text-xs">
              {getInitials(customer.name)}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="font-medium truncate">{customer.name}</p>
            <p className="text-sm text-muted-foreground truncate">
              {customer.email}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "segment",
      header: "Segment",
      sortable: true,
      cell: (customer) => <SegmentBadge segment={customer.segment} />,
      className: "hidden sm:table-cell",
    },
    {
      key: "total_orders",
      header: "Orders",
      sortable: true,
      cell: (customer) => (
        <span className="font-medium">{customer.total_orders}</span>
      ),
      className: "hidden md:table-cell text-center",
    },
    {
      key: "total_spent",
      header: "Total Spent",
      sortable: true,
      cell: (customer) => (
        <span className="font-semibold text-primary">
          {formatCurrency(customer.total_spent)}
        </span>
      ),
    },
    {
      key: "created_at",
      header: "Member Since",
      sortable: true,
      cell: (customer) => (
        <span className="text-muted-foreground">
          {formatDate(customer.created_at)}
        </span>
      ),
      className: "hidden lg:table-cell",
    },
    {
      key: "actions",
      header: "",
      cell: (customer) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={(e) => e.stopPropagation()}
            >
              <MoreHorizontal className="h-4 w-4" />
              <span className="sr-only">Open menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                router.push(`/customers/${customer.id}`);
              }}
            >
              <Eye className="h-4 w-4 mr-2" />
              View Details
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={(e) => {
                e.stopPropagation();
                window.location.href = `mailto:${customer.email}`;
              }}
            >
              <Mail className="h-4 w-4 mr-2" />
              Send Email
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
      className: "w-12.5",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Customers"
          value={stats.total}
          icon={Users}
          color="bg-primary/10 text-primary"
          loading={statsLoading}
        />
        <StatCard
          title="VIP Customers"
          value={stats.vip}
          icon={Crown}
          color="bg-purple-500/10 text-purple-500"
          loading={statsLoading}
        />
        <StatCard
          title="New Customers"
          value={stats.new}
          icon={Sparkles}
          color="bg-blue-500/10 text-blue-500"
          loading={statsLoading}
        />
        <StatCard
          title="At-Risk"
          value={stats.atRisk}
          icon={AlertTriangle}
          color="bg-orange-500/10 text-orange-500"
          loading={statsLoading}
        />
      </div>

      {/* Customers Table */}
      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            All Customers
          </CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            data={customersWithSearch}
            columns={columns}
            searchKey="searchable"
            searchPlaceholder="Search by name or email..."
            loading={customersLoading}
            pageSize={10}
            onRowClick={handleRowClick}
            emptyMessage="No customers found"
          />
        </CardContent>
      </Card>
    </div>
  );
}
