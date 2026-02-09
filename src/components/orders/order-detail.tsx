"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useOrder, useUser } from "@/hooks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { DetailsSkeleton } from "@/components/shared/loading-skeleton";
import { OrderStatusBadge, PaymentStatusBadge } from "./status-badge";
import { OrderTimeline } from "./order-timeline";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "@/lib/constants";
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Package,
  CreditCard,
  Loader2,
} from "lucide-react";
import type { OrderStatus, PaymentStatus } from "@/types/database";
import { toast } from "sonner";

interface OrderDetailProps {
  orderId: string;
}

export function OrderDetail({ orderId }: OrderDetailProps) {
  const router = useRouter();
  const { order, loading, error, updateStatus, updatePaymentStatus, refetch } = useOrder(orderId);
  const { canProcessOrders } = useUser();
  const [updating, setUpdating] = React.useState(false);
  const [updatingPayment, setUpdatingPayment] = React.useState(false);

  const handleStatusUpdate = async (newStatus: OrderStatus) => {
    if (!order) return;

    try {
      setUpdating(true);
      await updateStatus(newStatus);
      toast.success(`Order status updated to ${ORDER_STATUSES[newStatus].label}`);
    } catch (err) {
      toast.error("Failed to update order status");
      console.error("Status update error:", err);
    } finally {
      setUpdating(false);
    }
  };

  const handlePaymentStatusUpdate = async (newStatus: PaymentStatus) => {
    if (!order) return;

    try {
      setUpdatingPayment(true);
      await updatePaymentStatus(newStatus);
      toast.success(`Payment status updated to ${PAYMENT_STATUSES[newStatus].label}`);
    } catch (err) {
      toast.error("Failed to update payment status");
      console.error("Payment status update error:", err);
    } finally {
      setUpdatingPayment(false);
    }
  };

  if (loading) {
    return <DetailsSkeleton />;
  }

  if (error || !order) {
    return (
      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center justify-center py-8">
            <p className="text-destructive mb-4">
              {error?.message ?? "Order not found"}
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

  const shippingAddress = order.shipping_address as {
    street?: string;
    city?: string;
    state?: string;
    postal_code?: string;
    country?: string;
  } | null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.back()}
            className="h-9 w-9"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Order #{order.order_number}
            </h1>
            <p className="text-muted-foreground">
              Placed on {new Date(order.created_at).toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <OrderStatusBadge status={order.status} />
          <PaymentStatusBadge status={order.payment_status} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Items */}
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5 text-purple-500" />
                Order Items
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {order.order_items?.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between py-3 border-b last:border-0"
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center">
                        <Package className="h-6 w-6 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium">{item.product_name}</p>
                        {item.variant_name && (
                          <p className="text-sm text-muted-foreground">
                            {item.variant_name}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">
                        ${item.total_price.toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                        })}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {item.quantity} x ${item.unit_price.toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                        })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <Separator className="my-4" />

              {/* Order Summary */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>
                    ${order.subtotal.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                    })}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tax</span>
                  <span>
                    ${order.tax.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                    })}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Shipping</span>
                  <span>
                    ${order.shipping.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                    })}
                  </span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-sm text-green-500">
                    <span>Discount</span>
                    <span>
                      -${order.discount.toLocaleString("en-US", {
                        minimumFractionDigits: 2,
                      })}
                    </span>
                  </div>
                )}
                <Separator className="my-2" />
                <div className="flex justify-between font-semibold text-lg">
                  <span>Total</span>
                  <span>
                    ${order.total.toLocaleString("en-US", {
                      minimumFractionDigits: 2,
                    })}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Customer Info */}
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle>Customer Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2">
                {/* Contact */}
                <div className="space-y-3">
                  <h4 className="font-medium text-sm text-muted-foreground">
                    Contact Details
                  </h4>
                  {order.customer ? (
                    <>
                      <p className="font-medium">{order.customer.name}</p>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Mail className="h-4 w-4" />
                        {order.customer.email}
                      </div>
                      {(order.customer as { phone?: string }).phone && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Phone className="h-4 w-4" />
                          {(order.customer as { phone?: string }).phone}
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="text-muted-foreground">Guest checkout</p>
                  )}
                </div>

                {/* Shipping Address */}
                <div className="space-y-3">
                  <h4 className="font-medium text-sm text-muted-foreground">
                    Shipping Address
                  </h4>
                  {shippingAddress ? (
                    <div className="flex items-start gap-2">
                      <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground" />
                      <div className="text-sm">
                        <p>{shippingAddress.street}</p>
                        <p>
                          {shippingAddress.city}
                          {shippingAddress.state && `, ${shippingAddress.state}`}{" "}
                          {shippingAddress.postal_code}
                        </p>
                        <p>{shippingAddress.country}</p>
                      </div>
                    </div>
                  ) : (
                    <p className="text-muted-foreground">No shipping address</p>
                  )}
                </div>
              </div>

              {/* Payment Info */}
              <Separator className="my-4" />
              <div className="flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">
                  Payment Method:{" "}
                  <span className="font-medium capitalize">
                    {order.payment_method ?? "Not specified"}
                  </span>
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status Update */}
          {canProcessOrders && (
            <>
              <Card className="bg-card/50 backdrop-blur-sm border-border/50">
                <CardHeader>
                  <CardTitle>Update Status</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Select
                    value={order.status}
                    onValueChange={(value) =>
                      handleStatusUpdate(value as OrderStatus)
                    }
                    disabled={updating}
                  >
                    <SelectTrigger>
                      {updating ? (
                        <div className="flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Updating...
                        </div>
                      ) : (
                        <SelectValue />
                      )}
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(ORDER_STATUSES).map(([key, { label }]) => (
                        <SelectItem key={key} value={key}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Changing the status will notify the customer via email.
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-card/50 backdrop-blur-sm border-border/50">
                <CardHeader>
                  <CardTitle>Update Payment Status</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Select
                    value={order.payment_status}
                    onValueChange={(value) =>
                      handlePaymentStatusUpdate(value as PaymentStatus)
                    }
                    disabled={updatingPayment}
                  >
                    <SelectTrigger>
                      {updatingPayment ? (
                        <div className="flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Updating...
                        </div>
                      ) : (
                        <SelectValue />
                      )}
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(PAYMENT_STATUSES).map(([key, { label }]) => (
                        <SelectItem key={key} value={key}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Update when customer completes payment.
                  </p>
                </CardContent>
              </Card>
            </>
          )}

          {/* Order Timeline */}
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle>Order Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <OrderTimeline
                currentStatus={order.status}
                createdAt={order.created_at}
                updatedAt={order.updated_at}
              />
            </CardContent>
          </Card>

          {/* Notes */}
          {order.notes && (
            <Card className="bg-card/50 backdrop-blur-sm border-border/50">
              <CardHeader>
                <CardTitle>Order Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                  {order.notes}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
