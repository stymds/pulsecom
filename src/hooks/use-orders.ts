"use client";

import { useCallback, useEffect, useState, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { withTimeout, TIMEOUTS } from "@/lib/fetch-utils";
import { useLogActivity } from "./use-activity-log";
import type { OrderStatus, PaymentStatus } from "@/types/database";
import type { OrderWithDetails } from "@/types";

interface UseOrdersOptions {
  status?: OrderStatus;
  customerId?: string;
  limit?: number;
}

interface UseOrdersReturn {
  orders: OrderWithDetails[];
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

export function useOrders(options: UseOrdersOptions = {}): UseOrdersReturn {
  const [orders, setOrders] = useState<OrderWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const isMountedRef = useRef(true);

  const supabase = createClient();

  // Extract options for stable dependency array
  const status = options.status;
  const customerId = options.customerId;
  const limit = options.limit;

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      let query = supabase
        .from("orders")
        .select(`
          *,
          customer:customers(id, name, email),
          order_items(id, product_name, variant_name, quantity, unit_price, total_price)
        `)
        .order("created_at", { ascending: false });

      if (status) {
        query = query.eq("status", status);
      }

      if (customerId) {
        query = query.eq("customer_id", customerId);
      }

      if (limit) {
        query = query.limit(limit);
      }

      const { data, error: fetchError } = await withTimeout(
        query,
        TIMEOUTS.DEFAULT,
        "Fetch orders timed out"
      );

      if (!isMountedRef.current) return;

      if (fetchError) throw fetchError;

      setOrders(data as OrderWithDetails[]);
    } catch (err) {
      if (isMountedRef.current) {
        setError(err as Error);
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, customerId, limit]);

  useEffect(() => {
    isMountedRef.current = true;
    fetchOrders();

    return () => {
      isMountedRef.current = false;
    };
  }, [fetchOrders]);

  return { orders, loading, error, refetch: fetchOrders };
}

export function useOrder(id: string) {
  const [order, setOrder] = useState<OrderWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const isMountedRef = useRef(true);
  const { logActivity } = useLogActivity();

  const supabase = createClient();

  const fetchOrder = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await withTimeout(
        supabase
          .from("orders")
          .select(`
            *,
            customer:customers(id, name, email, phone),
            order_items(id, product_name, variant_name, quantity, unit_price, total_price)
          `)
          .eq("id", id)
          .single(),
        TIMEOUTS.DEFAULT,
        "Fetch order timed out"
      );

      if (!isMountedRef.current) return;

      if (fetchError) throw fetchError;

      setOrder(data as OrderWithDetails);
    } catch (err) {
      if (isMountedRef.current) {
        setError(err as Error);
      }
    } finally {
      if (isMountedRef.current) {
        setLoading(false);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    isMountedRef.current = true;
    if (id) fetchOrder();

    return () => {
      isMountedRef.current = false;
    };
  }, [id, fetchOrder]);

  const updateStatus = async (status: OrderStatus) => {
    const previousStatus = order?.status;

    const result = await withTimeout(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (supabase as any)
        .from("orders")
        .update({ status, updated_at: new Date().toISOString() })
        .eq("id", id),
      TIMEOUTS.DEFAULT,
      "Update order status timed out"
    ) as { error: Error | null };

    if (result.error) throw result.error;

    // Log activity
    const action = status === "cancelled" ? "order_cancelled" : "order_status_changed";
    logActivity(action, "order", id, {
      order_number: order?.order_number,
      from: previousStatus,
      to: status,
    });

    await fetchOrder();
  };

  const updatePaymentStatus = async (paymentStatus: PaymentStatus) => {
    const result = await withTimeout(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (supabase as any)
        .from("orders")
        .update({ payment_status: paymentStatus, updated_at: new Date().toISOString() })
        .eq("id", id),
      TIMEOUTS.DEFAULT,
      "Update payment status timed out"
    ) as { error: Error | null };

    if (result.error) throw result.error;
    await fetchOrder();
  };

  return { order, loading, error, refetch: fetchOrder, updateStatus, updatePaymentStatus };
}

export function useRecentOrders(limit = 5) {
  return useOrders({ limit });
}

interface OrderItemInsert {
  product_id: string | null;
  variant_id: string | null;
  product_name: string;
  variant_name: string | null;
  quantity: number;
  unit_price: number;
  total_price: number;
}

interface ShippingAddressInput {
  street: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
}

interface CreateOrderInput {
  customer_id: string;
  items: OrderItemInsert[];
  subtotal: number;
  tax: number;
  shipping: number;
  discount: number;
  total: number;
  payment_method: string;
  payment_status: "pending" | "paid";
  shipping_address: ShippingAddressInput;
  notes: string | null;
}

export function useCreateOrder() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const { logActivity } = useLogActivity();

  const supabase = createClient();

  const createOrder = async (input: CreateOrderInput): Promise<string> => {
    try {
      setLoading(true);
      setError(null);

      // Step 1: Validate stock availability before creating order
      const variantIds = input.items
        .filter((item) => item.variant_id)
        .map((item) => item.variant_id as string);

      if (variantIds.length > 0) {
        const stockResult = await withTimeout(
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (supabase as any)
            .from("product_variants")
            .select("id, stock_quantity, name")
            .in("id", variantIds),
          TIMEOUTS.FAST,
          "Fetch stock timed out"
        ) as { data: Array<{ id: string; stock_quantity: number; name: string }> | null; error: Error | null };

        if (stockResult.error) throw stockResult.error;

        const stockMap = new Map(
          stockResult.data?.map((v) => [v.id, v]) || []
        );

        const insufficientStock = input.items.filter((item) => {
          if (!item.variant_id) return false;
          const stock = stockMap.get(item.variant_id);
          return stock && item.quantity > stock.stock_quantity;
        });

        if (insufficientStock.length > 0) {
          const details = insufficientStock.map((item) => {
            const stock = stockMap.get(item.variant_id!);
            return `${stock?.name}: need ${item.quantity}, have ${stock?.stock_quantity}`;
          });
          throw new Error(`Insufficient stock: ${details.join("; ")}`);
        }
      }

      // Generate order number (ORD-YYYYMMDD-XXXX format)
      const now = new Date();
      const dateStr = now.toISOString().slice(0, 10).replace(/-/g, "");
      const randomSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
      const orderNumber = `ORD-${dateStr}-${randomSuffix}`;

      // Insert the order
      const orderResult = await withTimeout(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (supabase as any)
          .from("orders")
          .insert({
            order_number: orderNumber,
            customer_id: input.customer_id,
            status: "pending",
            payment_status: input.payment_status,
            payment_method: input.payment_method,
            subtotal: input.subtotal,
            tax: input.tax,
            shipping: input.shipping,
            discount: input.discount,
            total: input.total,
            shipping_address: input.shipping_address,
            notes: input.notes,
          })
          .select("id")
          .single(),
        TIMEOUTS.DEFAULT,
        "Create order timed out"
      ) as { data: { id: string } | null; error: Error | null };

      if (orderResult.error) throw orderResult.error;

      const orderId = orderResult.data!.id;

      // Insert order items
      const orderItems = input.items.map((item) => ({
        order_id: orderId,
        product_id: item.product_id,
        variant_id: item.variant_id,
        product_name: item.product_name,
        variant_name: item.variant_name,
        quantity: item.quantity,
        unit_price: item.unit_price,
        total_price: item.total_price,
      }));

      const itemsResult = await withTimeout(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (supabase as any)
          .from("order_items")
          .insert(orderItems),
        TIMEOUTS.DEFAULT,
        "Insert order items timed out"
      ) as { error: Error | null };

      if (itemsResult.error) throw itemsResult.error;

      // Update customer stats (total_orders and total_spent)
      const customerResult = await withTimeout(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (supabase as any)
          .from("customers")
          .select("total_orders, total_spent")
          .eq("id", input.customer_id)
          .single(),
        TIMEOUTS.FAST,
        "Fetch customer timed out"
      ) as { data: { total_orders: number; total_spent: number } | null; error: Error | null };

      if (!customerResult.error && customerResult.data) {
        await withTimeout(
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (supabase as any)
            .from("customers")
            .update({
              total_orders: customerResult.data.total_orders + 1,
              total_spent: customerResult.data.total_spent + input.total,
              updated_at: new Date().toISOString(),
            })
            .eq("id", input.customer_id),
          TIMEOUTS.FAST,
          "Update customer stats timed out"
        );
      }

      // Update inventory for each variant
      for (const item of input.items) {
        if (item.variant_id) {
          const variantResult = await withTimeout(
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (supabase as any)
              .from("product_variants")
              .select("stock_quantity")
              .eq("id", item.variant_id)
              .single(),
            TIMEOUTS.FAST,
            "Fetch variant stock timed out"
          ) as { data: { stock_quantity: number } | null; error: Error | null };

          if (variantResult.data) {
            const newStock = Math.max(0, variantResult.data.stock_quantity - item.quantity);
            await withTimeout(
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              (supabase as any)
                .from("product_variants")
                .update({ stock_quantity: newStock })
                .eq("id", item.variant_id),
              TIMEOUTS.FAST,
              "Update variant stock timed out"
            );

            // Record inventory movement
            await withTimeout(
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              (supabase as any)
                .from("inventory_movements")
                .insert({
                  variant_id: item.variant_id,
                  type: "sale",
                  quantity: -item.quantity,
                  reference: orderNumber,
                  notes: `Order ${orderNumber}`,
                }),
              TIMEOUTS.FAST,
              "Record inventory movement timed out"
            );
          }
        }
      }

      // Log activity
      logActivity("order_created", "order", orderId, {
        order_number: orderNumber,
        total: input.total,
      });

      return orderId;
    } catch (err) {
      setError(err as Error);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { createOrder, loading, error };
}
