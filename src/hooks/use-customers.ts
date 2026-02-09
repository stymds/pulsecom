"use client";

import { useCallback, useEffect, useState, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { withTimeout, TIMEOUTS } from "@/lib/fetch-utils";
import { useLogActivity } from "./use-activity-log";
import type { Customer } from "@/types/database";
import type { CustomerWithDetails, CustomerSegment, CustomerWithSegment } from "@/types";

interface UseCustomersOptions {
  segment?: CustomerSegment;
  limit?: number;
}

function getCustomerSegment(customer: Customer): CustomerSegment {
  // VIP: total spent >= $2000
  if (customer.total_spent >= 2000) return "vip";

  // New: 1 or fewer orders
  if (customer.total_orders <= 1) return "new";

  // At-risk: Would need order date check, simplified here
  // For now, customers with low engagement
  if (customer.total_orders <= 3 && customer.total_spent < 500) return "at-risk";

  return "regular";
}

function addSegmentToCustomer(customer: CustomerWithDetails): CustomerWithSegment {
  return {
    ...customer,
    segment: getCustomerSegment(customer),
  };
}

interface UseCustomersReturn {
  customers: CustomerWithSegment[];
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

export function useCustomers(options: UseCustomersOptions = {}): UseCustomersReturn {
  const [customers, setCustomers] = useState<CustomerWithSegment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const isMountedRef = useRef(true);

  const supabase = createClient();

  // Extract options for stable dependency array
  const segment = options.segment;
  const limit = options.limit;

  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      let query = supabase
        .from("customers")
        .select("*")
        .order("total_spent", { ascending: false });

      if (limit) {
        query = query.limit(limit);
      }

      const { data, error: fetchError } = await withTimeout(
        query,
        TIMEOUTS.DEFAULT,
        "Fetch customers timed out"
      );

      if (!isMountedRef.current) return;

      if (fetchError) throw fetchError;

      let customersWithSegments = (data as CustomerWithDetails[]).map(addSegmentToCustomer);

      // Filter by segment if specified
      if (segment) {
        customersWithSegments = customersWithSegments.filter(
          (c) => c.segment === segment
        );
      }

      setCustomers(customersWithSegments);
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
  }, [segment, limit]);

  useEffect(() => {
    isMountedRef.current = true;
    fetchCustomers();

    return () => {
      isMountedRef.current = false;
    };
  }, [fetchCustomers]);

  return { customers, loading, error, refetch: fetchCustomers };
}

export function useCustomer(id: string) {
  const [customer, setCustomer] = useState<CustomerWithSegment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const isMountedRef = useRef(true);

  const supabase = createClient();

  const fetchCustomer = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await withTimeout(
        supabase
          .from("customers")
          .select(`
            *,
            customer_addresses(*),
            orders(id, order_number, status, total, created_at)
          `)
          .eq("id", id)
          .single(),
        TIMEOUTS.DEFAULT,
        "Fetch customer timed out"
      );

      if (!isMountedRef.current) return;

      if (fetchError) throw fetchError;

      setCustomer(addSegmentToCustomer(data as CustomerWithDetails));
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
    if (id) fetchCustomer();

    return () => {
      isMountedRef.current = false;
    };
  }, [id, fetchCustomer]);

  return { customer, loading, error, refetch: fetchCustomer };
}

export function useCustomerStats() {
  const [stats, setStats] = useState({
    total: 0,
    vip: 0,
    new: 0,
    atRisk: 0,
    regular: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const isMountedRef = useRef(true);

  const supabase = createClient();

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await withTimeout(
        supabase
          .from("customers")
          .select("total_orders, total_spent"),
        TIMEOUTS.DEFAULT,
        "Fetch customer stats timed out"
      );

      if (!isMountedRef.current) return;

      if (fetchError) throw fetchError;

      const customers = data as Customer[];
      const segments = customers.map(getCustomerSegment);

      setStats({
        total: customers.length,
        vip: segments.filter((s) => s === "vip").length,
        new: segments.filter((s) => s === "new").length,
        atRisk: segments.filter((s) => s === "at-risk").length,
        regular: segments.filter((s) => s === "regular").length,
      });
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
    fetchStats();

    return () => {
      isMountedRef.current = false;
    };
  }, [fetchStats]);

  return { stats, loading, error, refetch: fetchStats };
}

interface CreateCustomerInput {
  name: string;
  email: string;
  phone?: string | null;
}

export function useCreateCustomer() {
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const { logActivity } = useLogActivity();

  const createCustomer = async (input: CreateCustomerInput) => {
    try {
      setLoading(true);
      setError(null);

      const result = await withTimeout(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (supabase as any)
          .from("customers")
          .insert({
            name: input.name,
            email: input.email,
            phone: input.phone || null,
            total_orders: 0,
            total_spent: 0,
          })
          .select("id")
          .single(),
        TIMEOUTS.DEFAULT,
        "Create customer timed out"
      ) as { data: { id: string } | null; error: Error | null };

      if (result.error) throw result.error;

      const customerId = result.data!.id;

      // Log activity
      logActivity("customer_created", "customer", customerId, {
        name: input.name,
        email: input.email,
      });

      return customerId;
    } catch (err) {
      setError(err as Error);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { createCustomer, loading, error };
}
