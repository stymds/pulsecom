"use client";

import { useCallback, useEffect, useState, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { getRevenueSummary } from "@/lib/supabase/queries";
import { withTimeout, TIMEOUTS } from "@/lib/fetch-utils";
import type { Expense, ExpenseCategory, UserRole } from "@/types/database";

interface UseExpensesOptions {
  category?: ExpenseCategory;
  startDate?: Date;
  endDate?: Date;
  limit?: number;
}

interface UseExpensesReturn {
  expenses: Expense[];
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
  totalExpenses: number;
}

export function useExpenses(options: UseExpensesOptions = {}): UseExpensesReturn {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const isMountedRef = useRef(true);

  const supabase = createClient();

  // Extract options for stable dependency array
  const category = options.category;
  const startDate = options.startDate;
  const endDate = options.endDate;
  const limit = options.limit;

  const fetchExpenses = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      let query = supabase
        .from("expenses")
        .select("*")
        .order("date", { ascending: false });

      if (category) {
        query = query.eq("category", category);
      }

      if (startDate) {
        query = query.gte("date", startDate.toISOString().split("T")[0]);
      }

      if (endDate) {
        query = query.lte("date", endDate.toISOString().split("T")[0]);
      }

      if (limit) {
        query = query.limit(limit);
      }

      const { data, error: fetchError } = await withTimeout(
        query,
        TIMEOUTS.DEFAULT,
        "Fetch expenses timed out"
      );

      if (!isMountedRef.current) return;

      if (fetchError) throw fetchError;

      setExpenses(data);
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
  }, [category, startDate, endDate, limit]);

  useEffect(() => {
    isMountedRef.current = true;
    fetchExpenses();

    return () => {
      isMountedRef.current = false;
    };
  }, [fetchExpenses]);

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

  return { expenses, loading, error, refetch: fetchExpenses, totalExpenses };
}

export function useExpensesByCategory() {
  const [data, setData] = useState<{ category: string; amount: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const isMountedRef = useRef(true);

  const supabase = createClient();

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { data: expenses, error: fetchError } = await withTimeout(
        supabase
          .from("expenses")
          .select("category, amount")
          .returns<{ category: string; amount: number }[]>(),
        TIMEOUTS.DEFAULT,
        "Fetch expenses by category timed out"
      );

      if (!isMountedRef.current) return;

      if (fetchError) throw fetchError;
      if (!expenses) throw new Error("No expenses data");

      // Group by category
      const categoryMap = new Map<string, number>();
      expenses.forEach((expense) => {
        const current = categoryMap.get(expense.category) || 0;
        categoryMap.set(expense.category, current + expense.amount);
      });

      const chartData = Array.from(categoryMap.entries())
        .map(([category, amount]) => ({ category, amount }))
        .sort((a, b) => b.amount - a.amount);

      if (!isMountedRef.current) return;

      setData(chartData);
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
    fetchData();

    return () => {
      isMountedRef.current = false;
    };
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}

interface UseFinancialSummaryOptions {
  role?: UserRole | null;
  startDate?: Date;
  endDate?: Date;
}

export function useFinancialSummary(options: UseFinancialSummaryOptions = {}) {
  const { role, startDate, endDate } = options;
  const [summary, setSummary] = useState({
    totalRevenue: 0,
    totalExpenses: 0,
    netProfit: 0,
    profitMargin: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const isMountedRef = useRef(true);

  const supabase = createClient();

  const fetchSummary = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // For viewers, use the secure RPC function for revenue
      if (role === "viewer") {
        const revenueSummary = await getRevenueSummary(startDate, endDate);

        if (!isMountedRef.current) return;

        // Get expenses (viewers can access expenses table)
        let expensesQuery = supabase.from("expenses").select("amount");
        if (startDate) {
          expensesQuery = expensesQuery.gte("date", startDate.toISOString().split("T")[0]);
        }
        if (endDate) {
          expensesQuery = expensesQuery.lte("date", endDate.toISOString().split("T")[0]);
        }

        const { data: expenses, error: expensesError } = await withTimeout(
          expensesQuery.returns<{ amount: number }[]>(),
          TIMEOUTS.DEFAULT,
          "Fetch expenses for summary timed out"
        );

        if (!isMountedRef.current) return;

        if (expensesError) throw expensesError;

        const totalRevenue = revenueSummary.total_revenue;
        const totalExpenses = (expenses || []).reduce((sum, e) => sum + e.amount, 0);
        const netProfit = totalRevenue - totalExpenses;
        const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

        setSummary({
          totalRevenue,
          totalExpenses,
          netProfit,
          profitMargin,
        });
        return;
      }

      // For other roles, use direct query (existing code)
      let ordersQuery = supabase.from("orders").select("total, payment_status");
      if (startDate) {
        ordersQuery = ordersQuery.gte("created_at", startDate.toISOString());
      }
      if (endDate) {
        ordersQuery = ordersQuery.lte("created_at", endDate.toISOString());
      }

      const { data: orders, error: ordersError } = await withTimeout(
        ordersQuery.returns<{ total: number; payment_status: string }[]>(),
        TIMEOUTS.DEFAULT,
        "Fetch orders for summary timed out"
      );

      if (!isMountedRef.current) return;

      if (ordersError) throw ordersError;
      if (!orders) throw new Error("No orders data");

      // Get expenses
      let expensesQuery = supabase.from("expenses").select("amount");
      if (startDate) {
        expensesQuery = expensesQuery.gte("date", startDate.toISOString().split("T")[0]);
      }
      if (endDate) {
        expensesQuery = expensesQuery.lte("date", endDate.toISOString().split("T")[0]);
      }

      const { data: expenses, error: expensesError } = await withTimeout(
        expensesQuery.returns<{ amount: number }[]>(),
        TIMEOUTS.DEFAULT,
        "Fetch expenses for summary timed out"
      );

      if (!isMountedRef.current) return;

      if (expensesError) throw expensesError;
      if (!expenses) throw new Error("No expenses data");

      const totalRevenue = orders.reduce((sum, o) => {
        if (o.payment_status === "paid") return sum + o.total;
        if (o.payment_status === "refunded") return sum - o.total;
        return sum; // pending, failed = no revenue
      }, 0);
      const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
      const netProfit = totalRevenue - totalExpenses;
      const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

      if (!isMountedRef.current) return;

      setSummary({
        totalRevenue,
        totalExpenses,
        netProfit,
        profitMargin,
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
  }, [role, startDate, endDate]);

  useEffect(() => {
    isMountedRef.current = true;
    fetchSummary();

    return () => {
      isMountedRef.current = false;
    };
  }, [fetchSummary]);

  return { summary, loading, error, refetch: fetchSummary };
}

interface ExpenseInsert {
  category: ExpenseCategory;
  amount: number;
  description?: string;
  date: string;
}

export function useAddExpense() {
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const addExpense = async (expense: ExpenseInsert) => {
    try {
      setLoading(true);
      setError(null);

      const result = await withTimeout(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (supabase as any)
          .from("expenses")
          .insert(expense),
        TIMEOUTS.DEFAULT,
        "Add expense timed out"
      ) as { error: Error | null };

      if (result.error) throw result.error;
    } catch (err) {
      setError(err as Error);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { addExpense, loading, error };
}
