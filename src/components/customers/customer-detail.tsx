"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useCustomer } from "@/hooks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { DetailsSkeleton } from "@/components/shared/loading-skeleton";
import { SegmentBadge } from "./segment-badge";
import { ORDER_STATUSES } from "@/lib/constants";
import {
  ArrowLeft,
  Mail,
  Phone,
  Calendar,
  MapPin,
  Package,
  CreditCard,
  ShoppingCart,
  TrendingUp,
  DollarSign,
  Building,
  Home,
  Eye,
} from "lucide-react";
import type { OrderStatus } from "@/types/database";

interface CustomerDetailProps {
  customerId: string;
}

function formatCurrency(value: number): string {
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatShortDate(dateString: string): string {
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

function OrderStatusBadge({ status }: { status: string }) {
  const statusConfig = ORDER_STATUSES[status as OrderStatus] ?? {
    label: status,
    color: "bg-gray-500/10 text-gray-500",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${statusConfig.color}`}
    >
      {statusConfig.label}
    </span>
  );
}

interface StatItemProps {
  label: string;
  value: string;
  icon: React.ElementType;
}

function StatItem({ label, value, icon: Icon }: StatItemProps) {
  return (
    <div className="flex items-center gap-3 p-4 rounded-lg bg-muted/30">
      <div className="rounded-lg p-2 bg-primary/10">
        <Icon className="h-5 w-5 text-primary" />
      </div>
      <div>
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="text-lg font-semibold">{value}</p>
      </div>
    </div>
  );
}

export function CustomerDetail({ customerId }: CustomerDetailProps) {
  const router = useRouter();
  const { customer, loading, error, refetch } = useCustomer(customerId);

  if (loading) {
    return <DetailsSkeleton />;
  }

  if (error || !customer) {
    return (
      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center justify-center py-8">
            <p className="text-destructive mb-4">
              {error?.message ?? "Customer not found"}
            </p>
            <div className="flex gap-2">
              <Button onClick={() => router.back()} variant="outline">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Go Back
              </Button>
              <Button onClick={() => refetch()} variant="outline">
                Try Again
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const avgOrderValue =
    customer.total_orders > 0
      ? customer.total_spent / customer.total_orders
      : 0;

  const addresses = customer.customer_addresses ?? [];
  const orders = customer.orders ?? [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="flex items-start gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.back()}
            className="h-9 w-9 mt-1"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="bg-primary/10 text-primary text-xl">
                {getInitials(customer.name)}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold tracking-tight">
                  {customer.name}
                </h1>
                <SegmentBadge segment={customer.segment} />
              </div>
              <p className="text-muted-foreground">
                Customer since {formatDate(customer.created_at)}
              </p>
            </div>
          </div>
        </div>
        <Button
          variant="outline"
          onClick={() => (window.location.href = `mailto:${customer.email}`)}
        >
          <Mail className="h-4 w-4 mr-2" />
          Send Email
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Lifetime Stats */}
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                Lifetime Statistics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-3">
                <StatItem
                  label="Total Orders"
                  value={customer.total_orders.toString()}
                  icon={ShoppingCart}
                />
                <StatItem
                  label="Total Spent"
                  value={formatCurrency(customer.total_spent)}
                  icon={DollarSign}
                />
                <StatItem
                  label="Avg Order Value"
                  value={formatCurrency(avgOrderValue)}
                  icon={CreditCard}
                />
              </div>
            </CardContent>
          </Card>

          {/* Order History */}
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5 text-primary" />
                Order History
              </CardTitle>
            </CardHeader>
            <CardContent>
              {orders.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <Package className="h-12 w-12 text-muted-foreground/50 mb-4" />
                  <p className="text-muted-foreground">No orders yet</p>
                  <p className="text-sm text-muted-foreground/70">
                    This customer has not placed any orders.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {orders.map((order) => (
                    <div
                      key={order.id}
                      className="flex items-center justify-between p-4 rounded-lg border border-border/50 hover:bg-muted/30 transition-colors cursor-pointer"
                      onClick={() => router.push(`/orders/${order.id}`)}
                    >
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                          <Package className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="font-medium">#{order.order_number}</p>
                          <p className="text-sm text-muted-foreground">
                            {formatShortDate(order.created_at)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right hidden sm:block">
                          <p className="font-semibold">
                            {formatCurrency(order.total)}
                          </p>
                        </div>
                        <OrderStatusBadge status={order.status} />
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={(e) => {
                            e.stopPropagation();
                            router.push(`/orders/${order.id}`);
                          }}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Contact Information */}
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <a
                  href={`mailto:${customer.email}`}
                  className="text-sm hover:text-primary transition-colors"
                >
                  {customer.email}
                </a>
              </div>
              {customer.phone && (
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <a
                    href={`tel:${customer.phone}`}
                    className="text-sm hover:text-primary transition-colors"
                  >
                    {customer.phone}
                  </a>
                </div>
              )}
              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  Joined {formatDate(customer.created_at)}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Addresses */}
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle>Addresses</CardTitle>
            </CardHeader>
            <CardContent>
              {addresses.length === 0 ? (
                <div className="text-center py-4">
                  <MapPin className="h-8 w-8 text-muted-foreground/50 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">
                    No addresses saved
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {addresses.map((address) => (
                    <div
                      key={address.id}
                      className="p-3 rounded-lg border border-border/50"
                    >
                      <div className="flex items-start gap-2">
                        {address.type === "billing" ? (
                          <Building className="h-4 w-4 text-muted-foreground mt-0.5" />
                        ) : (
                          <Home className="h-4 w-4 text-muted-foreground mt-0.5" />
                        )}
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-medium uppercase text-muted-foreground">
                              {address.type}
                            </span>
                            {address.is_default && (
                              <span className="text-xs px-1.5 py-0.5 rounded bg-primary/10 text-primary">
                                Default
                              </span>
                            )}
                          </div>
                          <p className="text-sm">{address.street}</p>
                          <p className="text-sm text-muted-foreground">
                            {address.city}
                            {address.state && `, ${address.state}`}{" "}
                            {address.postal_code}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {address.country}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Segment Info */}
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle>Customer Segment</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3 mb-3">
                <SegmentBadge segment={customer.segment} showIcon />
              </div>
              <p className="text-sm text-muted-foreground">
                {customer.segment === "vip" &&
                  "High-value customer with significant purchase history."}
                {customer.segment === "new" &&
                  "Recently acquired customer with their first order."}
                {customer.segment === "at-risk" &&
                  "Customer showing reduced engagement. Consider re-engagement campaign."}
                {customer.segment === "regular" &&
                  "Active customer with consistent purchase behavior."}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
