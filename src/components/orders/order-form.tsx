"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useUser, useCustomers, useProducts } from "@/hooks";
import { useCreateOrder } from "@/hooks/use-orders";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Loader2, Plus, Trash2, Search } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { PaymentStatus } from "@/types/database";

interface OrderItemFormData {
  product_id: string;
  variant_id: string;
  product_name: string;
  variant_name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

interface ShippingAddress {
  street: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
}

const PAYMENT_METHODS = [
  { value: "credit_card", label: "Credit Card" },
  { value: "debit_card", label: "Debit Card" },
  { value: "paypal", label: "PayPal" },
  { value: "bank_transfer", label: "Bank Transfer" },
  { value: "cash", label: "Cash" },
];

const PAYMENT_STATUSES: { value: PaymentStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "paid", label: "Paid" },
];

const TAX_RATE = 0.08; // 8% tax rate
const DEFAULT_SHIPPING = 9.99;

export function OrderForm() {
  const router = useRouter();
  const { canManage } = useUser();
  const { customers, loading: customersLoading } = useCustomers();
  const { products, loading: productsLoading } = useProducts({ activeOnly: true });
  const { createOrder, loading: creating } = useCreateOrder();

  const [customerId, setCustomerId] = React.useState<string>("");
  const [customerSearch, setCustomerSearch] = React.useState("");
  const [orderItems, setOrderItems] = React.useState<OrderItemFormData[]>([]);
  const [shippingAddress, setShippingAddress] = React.useState<ShippingAddress>({
    street: "",
    city: "",
    state: "",
    postal_code: "",
    country: "USA",
  });
  const [paymentMethod, setPaymentMethod] = React.useState<string>("credit_card");
  const [paymentStatus, setPaymentStatus] = React.useState<PaymentStatus>("pending");
  const [notes, setNotes] = React.useState("");
  const [discount, setDiscount] = React.useState<number>(0);
  const [shipping, setShipping] = React.useState<number>(DEFAULT_SHIPPING);

  // Calculate totals
  const subtotal = orderItems.reduce((sum, item) => sum + item.total_price, 0);
  const tax = subtotal * TAX_RATE;
  const total = subtotal + tax + shipping - discount;

  // Filter customers based on search
  const filteredCustomers = React.useMemo(() => {
    if (!customerSearch) return customers;
    const search = customerSearch.toLowerCase();
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(search) ||
        c.email.toLowerCase().includes(search)
    );
  }, [customers, customerSearch]);

  // Get selected customer
  const selectedCustomer = React.useMemo(
    () => customers.find((c) => c.id === customerId),
    [customers, customerId]
  );

  const handleAddItem = () => {
    setOrderItems((prev) => [
      ...prev,
      {
        product_id: "",
        variant_id: "",
        product_name: "",
        variant_name: "",
        quantity: 1,
        unit_price: 0,
        total_price: 0,
      },
    ]);
  };

  const handleRemoveItem = (index: number) => {
    setOrderItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleProductChange = (index: number, productId: string) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    const defaultVariant = product.product_variants?.[0];
    const price = defaultVariant?.price ?? product.base_price;

    setOrderItems((prev) => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        product_id: productId,
        product_name: product.name,
        variant_id: defaultVariant?.id ?? "",
        variant_name: defaultVariant?.name ?? "",
        unit_price: price,
        total_price: price * updated[index].quantity,
      };
      return updated;
    });
  };

  const handleVariantChange = (index: number, variantId: string) => {
    const item = orderItems[index];
    const product = products.find((p) => p.id === item.product_id);
    const variant = product?.product_variants?.find((v) => v.id === variantId);
    if (!variant) return;

    setOrderItems((prev) => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        variant_id: variantId,
        variant_name: variant.name,
        unit_price: variant.price,
        total_price: variant.price * updated[index].quantity,
      };
      return updated;
    });
  };

  const handleQuantityChange = (index: number, quantity: number) => {
    if (quantity < 1) return;

    // Get the selected variant to check stock
    const item = orderItems[index];
    const product = products.find((p) => p.id === item.product_id);
    const variant = product?.product_variants?.find((v) => v.id === item.variant_id);

    // Clamp quantity to available stock if a variant is selected
    const maxQuantity = variant?.stock_quantity ?? Infinity;
    const clampedQuantity = Math.min(quantity, maxQuantity);

    setOrderItems((prev) => {
      const updated = [...prev];
      updated[index] = {
        ...updated[index],
        quantity: clampedQuantity,
        total_price: updated[index].unit_price * clampedQuantity,
      };
      return updated;
    });
  };

  const handleAddressChange = (field: keyof ShippingAddress, value: string) => {
    setShippingAddress((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!customerId) {
      toast.error("Please select a customer");
      return;
    }
    if (orderItems.length === 0) {
      toast.error("Please add at least one item to the order");
      return;
    }
    if (orderItems.some((item) => !item.product_id)) {
      toast.error("Please select a product for all items");
      return;
    }
    if (!shippingAddress.street || !shippingAddress.city || !shippingAddress.country) {
      toast.error("Please fill in the required shipping address fields");
      return;
    }

    // Validate stock availability for all items
    const stockErrors: string[] = [];
    for (const item of orderItems) {
      const product = products.find((p) => p.id === item.product_id);
      const variant = product?.product_variants?.find((v) => v.id === item.variant_id);

      if (variant) {
        if (variant.stock_quantity === 0) {
          stockErrors.push(`${variant.name}: out of stock`);
        } else if (item.quantity > variant.stock_quantity) {
          stockErrors.push(
            `${variant.name}: requested ${item.quantity}, only ${variant.stock_quantity} available`
          );
        }
      }
    }

    if (stockErrors.length > 0) {
      toast.error("Insufficient stock", {
        description: stockErrors.join("; "),
      });
      return;
    }

    try {
      const orderId = await createOrder({
        customer_id: customerId,
        items: orderItems.map((item) => ({
          product_id: item.product_id || null,
          variant_id: item.variant_id || null,
          product_name: item.product_name,
          variant_name: item.variant_name || null,
          quantity: item.quantity,
          unit_price: item.unit_price,
          total_price: item.total_price,
        })),
        subtotal,
        tax,
        shipping,
        discount,
        total,
        payment_method: paymentMethod,
        payment_status: paymentStatus as "pending" | "paid",
        shipping_address: shippingAddress,
        notes: notes || null,
      });

      toast.success("Order created successfully");
      router.push(`/orders/${orderId}`);
    } catch (err) {
      toast.error("Failed to create order");
      console.error("Order creation error:", err);
    }
  };

  // Permission check
  if (!canManage) {
    return (
      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center justify-center py-8">
            <p className="text-muted-foreground mb-4">
              You don&apos;t have permission to create orders
            </p>
            <Button onClick={() => router.back()} variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Go Back
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => router.back()}
          className="h-9 w-9"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight">New Order</h1>
          <p className="text-muted-foreground">
            Create a new customer order
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            disabled={creating}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={creating}>
            {creating && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Create Order
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Customer Selection */}
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle>Customer</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="customer-search">Search Customer</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="customer-search"
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    placeholder="Search by name or email..."
                    className="pl-9"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="customer">Select Customer *</Label>
                <Select
                  value={customerId}
                  onValueChange={setCustomerId}
                  disabled={customersLoading}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={customersLoading ? "Loading..." : "Select a customer"} />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredCustomers.map((customer) => (
                      <SelectItem key={customer.id} value={customer.id}>
                        {customer.name} ({customer.email})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {selectedCustomer && (
                <div className="rounded-lg bg-muted/50 p-3 text-sm">
                  <p><span className="font-medium">Email:</span> {selectedCustomer.email}</p>
                  {selectedCustomer.phone && (
                    <p><span className="font-medium">Phone:</span> {selectedCustomer.phone}</p>
                  )}
                  <p><span className="font-medium">Total Orders:</span> {selectedCustomer.total_orders}</p>
                  <p><span className="font-medium">Total Spent:</span> ${selectedCustomer.total_spent.toFixed(2)}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Order Items */}
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Order Items</CardTitle>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddItem}
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Item
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {orderItems.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No items added yet</p>
                  <p className="text-sm">Click &quot;Add Item&quot; to start building the order</p>
                </div>
              ) : (
                orderItems.map((item, index) => {
                  const product = products.find((p) => p.id === item.product_id);
                  return (
                    <div key={index}>
                      {index > 0 && <Separator className="my-4" />}
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium">Item {index + 1}</h4>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveItem(index)}
                            className="text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div className="space-y-2">
                            <Label>Product *</Label>
                            <Select
                              value={item.product_id}
                              onValueChange={(value) => handleProductChange(index, value)}
                              disabled={productsLoading}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder={productsLoading ? "Loading..." : "Select product"} />
                              </SelectTrigger>
                              <SelectContent>
                                {products.map((product) => (
                                  <SelectItem key={product.id} value={product.id}>
                                    {product.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label>Variant</Label>
                            <Select
                              value={item.variant_id}
                              onValueChange={(value) => handleVariantChange(index, value)}
                              disabled={!product?.product_variants?.length}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select variant" />
                              </SelectTrigger>
                              <SelectContent>
                                {product?.product_variants?.map((variant) => (
                                  <SelectItem
                                    key={variant.id}
                                    value={variant.id}
                                    disabled={variant.stock_quantity === 0}
                                  >
                                    {variant.name} - ${variant.price.toFixed(2)}
                                    {variant.stock_quantity === 0 ? (
                                      <span className="text-red-500 ml-1">(Out of stock)</span>
                                    ) : variant.stock_quantity <= variant.low_stock_threshold ? (
                                      <span className="text-yellow-500 ml-1">({variant.stock_quantity} left)</span>
                                    ) : (
                                      <span className="text-muted-foreground ml-1">({variant.stock_quantity} in stock)</span>
                                    )}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-3">
                          <div className="space-y-2">
                            <Label>Quantity</Label>
                            {(() => {
                              const selectedVariant = product?.product_variants?.find(
                                (v) => v.id === item.variant_id
                              );
                              const maxStock = selectedVariant?.stock_quantity ?? 999;
                              const isOverStock = selectedVariant && item.quantity > selectedVariant.stock_quantity;
                              return (
                                <>
                                  <Input
                                    type="number"
                                    min="1"
                                    max={maxStock}
                                    value={item.quantity}
                                    onChange={(e) => handleQuantityChange(index, parseInt(e.target.value) || 1)}
                                    className={cn(isOverStock && "border-red-500")}
                                  />
                                  {selectedVariant && (
                                    <p className={cn(
                                      "text-xs",
                                      isOverStock ? "text-red-500" : "text-muted-foreground"
                                    )}>
                                      {selectedVariant.stock_quantity} available
                                    </p>
                                  )}
                                </>
                              );
                            })()}
                          </div>
                          <div className="space-y-2">
                            <Label>Unit Price</Label>
                            <div className="relative">
                              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                              <Input
                                type="text"
                                value={item.unit_price.toFixed(2)}
                                disabled
                                className="pl-7 bg-muted"
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label>Total</Label>
                            <div className="relative">
                              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                              <Input
                                type="text"
                                value={item.total_price.toFixed(2)}
                                disabled
                                className="pl-7 bg-muted font-medium"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>

          {/* Shipping Address */}
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle>Shipping Address</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="street">Street Address *</Label>
                <Input
                  id="street"
                  value={shippingAddress.street}
                  onChange={(e) => handleAddressChange("street", e.target.value)}
                  placeholder="123 Main St"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="city">City *</Label>
                  <Input
                    id="city"
                    value={shippingAddress.city}
                    onChange={(e) => handleAddressChange("city", e.target.value)}
                    placeholder="New York"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="state">State/Province</Label>
                  <Input
                    id="state"
                    value={shippingAddress.state}
                    onChange={(e) => handleAddressChange("state", e.target.value)}
                    placeholder="NY"
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="postal_code">Postal Code</Label>
                  <Input
                    id="postal_code"
                    value={shippingAddress.postal_code}
                    onChange={(e) => handleAddressChange("postal_code", e.target.value)}
                    placeholder="10001"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="country">Country *</Label>
                  <Input
                    id="country"
                    value={shippingAddress.country}
                    onChange={(e) => handleAddressChange("country", e.target.value)}
                    placeholder="USA"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Notes */}
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle>Order Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add any special instructions or notes..."
                rows={3}
              />
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Order Summary */}
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Tax (8%)</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm items-center">
                  <span className="text-muted-foreground">Shipping</span>
                  <div className="relative w-24">
                    <span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      value={shipping}
                      onChange={(e) => setShipping(parseFloat(e.target.value) || 0)}
                      className="pl-5 h-8 text-sm"
                    />
                  </div>
                </div>
                <div className="flex justify-between text-sm items-center">
                  <span className="text-muted-foreground">Discount</span>
                  <div className="relative w-24">
                    <span className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      value={discount}
                      onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                      className="pl-5 h-8 text-sm"
                    />
                  </div>
                </div>
                <Separator />
                <div className="flex justify-between font-medium text-lg">
                  <span>Total</span>
                  <span className="text-primary">${total.toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment */}
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle>Payment</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Payment Method</Label>
                <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PAYMENT_METHODS.map((method) => (
                      <SelectItem key={method.value} value={method.value}>
                        {method.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Payment Status</Label>
                <Select value={paymentStatus} onValueChange={(v) => setPaymentStatus(v as PaymentStatus)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PAYMENT_STATUSES.map((status) => (
                      <SelectItem key={status.value} value={status.value}>
                        {status.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
