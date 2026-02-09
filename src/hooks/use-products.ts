"use client";

import { useCallback, useEffect, useState, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { withTimeout, TIMEOUTS } from "@/lib/fetch-utils";
import { useLogActivity } from "./use-activity-log";
import type { Product, Category } from "@/types/database";
import type { ProductWithVariants } from "@/types";

interface UseProductsOptions {
  categoryId?: string;
  activeOnly?: boolean;
  limit?: number;
}

interface UseProductsReturn {
  products: ProductWithVariants[];
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

export function useProducts(options: UseProductsOptions = {}): UseProductsReturn {
  const [products, setProducts] = useState<ProductWithVariants[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const isMountedRef = useRef(true);

  const supabase = createClient();

  // Extract options for stable dependency array
  const categoryId = options.categoryId;
  const activeOnly = options.activeOnly;
  const limit = options.limit;

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      let query = supabase
        .from("products")
        .select(`
          *,
          category:categories(id, name, slug),
          product_variants(id, name, sku, price, stock_quantity, low_stock_threshold)
        `)
        .order("created_at", { ascending: false });

      if (categoryId) {
        query = query.eq("category_id", categoryId);
      }

      if (activeOnly) {
        query = query.eq("is_active", true);
      }

      if (limit) {
        query = query.limit(limit);
      }

      const { data, error: fetchError } = await withTimeout(
        query,
        TIMEOUTS.DEFAULT,
        "Fetch products timed out"
      );

      if (!isMountedRef.current) return;

      if (fetchError) throw fetchError;

      setProducts(data as ProductWithVariants[]);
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
  }, [categoryId, activeOnly, limit]);

  useEffect(() => {
    isMountedRef.current = true;
    fetchProducts();

    return () => {
      isMountedRef.current = false;
    };
  }, [fetchProducts]);

  return { products, loading, error, refetch: fetchProducts };
}

export function useProduct(id: string) {
  const [product, setProduct] = useState<ProductWithVariants | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const isMountedRef = useRef(true);
  const { logActivity } = useLogActivity();

  const supabase = createClient();

  const fetchProduct = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await withTimeout(
        supabase
          .from("products")
          .select(`
            *,
            category:categories(id, name, slug),
            product_variants(id, name, sku, price, stock_quantity, low_stock_threshold)
          `)
          .eq("id", id)
          .single(),
        TIMEOUTS.DEFAULT,
        "Fetch product timed out"
      );

      if (!isMountedRef.current) return;

      if (fetchError) throw fetchError;

      setProduct(data as ProductWithVariants);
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
    if (id) fetchProduct();

    return () => {
      isMountedRef.current = false;
    };
  }, [id, fetchProduct]);

  const updateProduct = async (updates: Partial<Product>) => {
    const result = await withTimeout(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (supabase as any)
        .from("products")
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq("id", id),
      TIMEOUTS.DEFAULT,
      "Update product timed out"
    ) as { error: Error | null };

    if (result.error) throw result.error;

    // Log activity
    logActivity("product_updated", "product", id, {
      name: product?.name,
      sku: product?.sku,
      fields: Object.keys(updates),
    });

    await fetchProduct();
  };

  return { product, loading, error, refetch: fetchProduct, updateProduct };
}

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const isMountedRef = useRef(true);

  const supabase = createClient();

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await withTimeout(
        supabase
          .from("categories")
          .select("*")
          .eq("is_active", true)
          .order("name"),
        TIMEOUTS.DEFAULT,
        "Fetch categories timed out"
      );

      if (!isMountedRef.current) return;

      if (fetchError) throw fetchError;

      setCategories(data);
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
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    fetchCategories();

    return () => {
      isMountedRef.current = false;
    };
  }, [fetchCategories]);

  return { categories, loading, error, refetch: fetchCategories };
}

export function useTopProducts(limit = 5) {
  const [topProducts, setTopProducts] = useState<{ name: string; revenue: number; quantity: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const isMountedRef = useRef(true);

  const supabase = createClient();

  const fetchTopProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Get order items with payment_status from orders
      // Revenue recognition: paid = add, refunded = deduct, pending/failed = skip
      const { data, error: fetchError } = await withTimeout(
        supabase
          .from("order_items")
          .select(`
            product_name,
            quantity,
            total_price,
            order:orders!inner(payment_status)
          `)
          .returns<{
            product_name: string;
            quantity: number;
            total_price: number;
            order: { payment_status: string };
          }[]>(),
        TIMEOUTS.DEFAULT,
        "Fetch top products timed out"
      );

      if (!isMountedRef.current) return;

      if (fetchError) throw fetchError;
      if (!data) throw new Error("No order items data");

      // Aggregate by product name, filtering by payment_status
      const productMap = new Map<string, { revenue: number; quantity: number }>();
      data.forEach((item) => {
        const paymentStatus = item.order.payment_status;
        // Skip pending and failed orders - no revenue recognition
        if (paymentStatus !== "paid" && paymentStatus !== "refunded") return;

        const existing = productMap.get(item.product_name) || { revenue: 0, quantity: 0 };
        // paid = add revenue/quantity, refunded = deduct revenue/quantity
        const revenueDelta = paymentStatus === "paid" ? item.total_price : -item.total_price;
        const quantityDelta = paymentStatus === "paid" ? item.quantity : -item.quantity;

        productMap.set(item.product_name, {
          revenue: existing.revenue + revenueDelta,
          quantity: existing.quantity + quantityDelta,
        });
      });

      // Convert to array and sort by revenue
      const sorted = Array.from(productMap.entries())
        .map(([name, stats]) => ({ name, ...stats }))
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, limit);

      if (!isMountedRef.current) return;

      setTopProducts(sorted);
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
  }, [limit]);

  useEffect(() => {
    isMountedRef.current = true;
    fetchTopProducts();

    return () => {
      isMountedRef.current = false;
    };
  }, [fetchTopProducts]);

  return { topProducts, loading, error, refetch: fetchTopProducts };
}
