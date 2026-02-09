"use client";

import { useCallback, useEffect, useState, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { withTimeout, TIMEOUTS } from "@/lib/fetch-utils";
import { useLogActivity } from "./use-activity-log";
import type { InventoryMovement, InventoryMovementType } from "@/types/database";
import type { InventoryItem } from "@/types";

interface UseInventoryOptions {
  lowStockOnly?: boolean;
  productId?: string;
  limit?: number;
}

interface UseInventoryReturn {
  inventory: InventoryItem[];
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
  lowStockCount: number;
}

export function useInventory(options: UseInventoryOptions = {}): UseInventoryReturn {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const isMountedRef = useRef(true);

  const supabase = createClient();

  // Extract options for stable dependency array
  const lowStockOnly = options.lowStockOnly;
  const productId = options.productId;
  const limit = options.limit;

  const fetchInventory = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      let query = supabase
        .from("product_variants")
        .select(`
          id,
          name,
          sku,
          price,
          stock_quantity,
          low_stock_threshold,
          product:products(id, name, sku, category:categories(name))
        `);

      if (productId) {
        query = query.eq("product_id", productId);
      }

      // Only apply DB limit when NOT filtering for low stock
      // When filtering, we need all items to find low stock ones, then slice
      if (limit && !lowStockOnly) {
        query = query.limit(limit);
      }

      interface VariantResult {
        id: string;
        name: string;
        sku: string | null;
        price: number;
        stock_quantity: number;
        low_stock_threshold: number;
        product: { id: string; name: string; sku: string | null; category: { name: string } | null } | null;
      }

      const { data, error: fetchError } = await withTimeout(
        query.returns<VariantResult[]>(),
        TIMEOUTS.DEFAULT,
        "Fetch inventory timed out"
      );

      if (!isMountedRef.current) return;

      if (fetchError) throw fetchError;
      if (!data) throw new Error("No inventory data");

      let items: InventoryItem[] = data.map((variant) => {
        const product = variant.product;
        return {
          id: variant.id,
          variant_name: variant.name,
          variant_sku: variant.sku,
          product_id: product?.id || "",
          product_name: product?.name || "",
          product_sku: product?.sku || null,
          category_name: product?.category?.name || null,
          price: variant.price,
          stock_quantity: variant.stock_quantity,
          low_stock_threshold: variant.low_stock_threshold,
          is_low_stock: variant.stock_quantity <= variant.low_stock_threshold,
        };
      });

      if (lowStockOnly) {
        items = items.filter((item) => item.is_low_stock);
      }

      // Sort by stock quantity (lowest first)
      items.sort((a, b) => a.stock_quantity - b.stock_quantity);

      // Apply limit after filtering when lowStockOnly is true
      if (lowStockOnly && limit) {
        items = items.slice(0, limit);
      }

      if (!isMountedRef.current) return;

      setInventory(items);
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
  }, [lowStockOnly, productId, limit]);

  useEffect(() => {
    isMountedRef.current = true;
    fetchInventory();

    return () => {
      isMountedRef.current = false;
    };
  }, [fetchInventory]);

  const lowStockCount = inventory.filter((item) => item.is_low_stock).length;

  return { inventory, loading, error, refetch: fetchInventory, lowStockCount };
}

export function useLowStockAlerts(limit = 5) {
  return useInventory({ lowStockOnly: true, limit });
}

interface UseInventoryMovementsOptions {
  variantId?: string;
  limit?: number;
}

export function useInventoryMovements(options: UseInventoryMovementsOptions = {}) {
  const [movements, setMovements] = useState<InventoryMovement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const isMountedRef = useRef(true);
  const { logActivity } = useLogActivity();

  const supabase = createClient();

  // Extract options for stable dependency array
  const variantId = options.variantId;
  const limit = options.limit;

  const fetchMovements = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      let query = supabase
        .from("inventory_movements")
        .select("*")
        .order("created_at", { ascending: false });

      if (variantId) {
        query = query.eq("variant_id", variantId);
      }

      if (limit) {
        query = query.limit(limit);
      }

      const { data, error: fetchError } = await withTimeout(
        query.returns<InventoryMovement[]>(),
        TIMEOUTS.DEFAULT,
        "Fetch inventory movements timed out"
      );

      if (!isMountedRef.current) return;

      if (fetchError) throw fetchError;
      if (!data) throw new Error("No movements data");

      setMovements(data);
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
  }, [variantId, limit]);

  useEffect(() => {
    isMountedRef.current = true;
    fetchMovements();

    return () => {
      isMountedRef.current = false;
    };
  }, [fetchMovements]);

  const addMovement = async (
    variantId: string,
    type: InventoryMovementType,
    quantity: number,
    notes?: string
  ) => {
    const { data: { user } } = await withTimeout(
      supabase.auth.getUser(),
      TIMEOUTS.AUTH,
      "Get user timed out"
    );

    // Create movement record
    const movementResult = await withTimeout(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (supabase as any)
        .from("inventory_movements")
        .insert({
          variant_id: variantId,
          type,
          quantity,
          notes,
          created_by: user?.id,
        }),
      TIMEOUTS.DEFAULT,
      "Create inventory movement timed out"
    ) as { error: Error | null };

    if (movementResult.error) throw movementResult.error;

    // Update variant stock
    const variantResult = await withTimeout(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (supabase as any)
        .from("product_variants")
        .select("stock_quantity")
        .eq("id", variantId)
        .single(),
      TIMEOUTS.FAST,
      "Fetch variant stock timed out"
    ) as { data: { stock_quantity: number } | null; error: Error | null };

    if (variantResult.error) throw variantResult.error;
    if (!variantResult.data) throw new Error("Variant not found");

    const newQuantity = variantResult.data.stock_quantity + quantity;

    const updateResult = await withTimeout(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (supabase as any)
        .from("product_variants")
        .update({ stock_quantity: newQuantity })
        .eq("id", variantId),
      TIMEOUTS.FAST,
      "Update variant stock timed out"
    ) as { error: Error | null };

    if (updateResult.error) throw updateResult.error;

    // Log activity
    const action = type === "purchase" ? "inventory_restocked" : "inventory_adjusted";
    logActivity(action, "product_variant", variantId, {
      quantity,
      type,
      notes,
    });

    await fetchMovements();
  };

  return { movements, loading, error, refetch: fetchMovements, addMovement };
}
