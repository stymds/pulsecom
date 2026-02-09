"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared";
import {
  FinancialSummary,
  ExpensesPieChart,
  ExpensesBarChart,
  AddExpenseDialog,
  ExpensesTable,
  ProfitSummary,
} from "@/components/finances";
import {
  useUser,
  useExpenses,
  useExpensesByCategory,
  useFinancialSummary,
} from "@/hooks";
import type { ExpenseCategory } from "@/types/database";

export default function FinancesPage() {
  const router = useRouter();
  const { canViewFinances, isOwner, role, loading: userLoading } = useUser();
  const [categoryFilter, setCategoryFilter] = useState<ExpenseCategory | "all">("all");

  const { summary, loading: summaryLoading } = useFinancialSummary({ role });
  const { expenses, loading: expensesLoading, refetch: refetchExpenses } = useExpenses(
    categoryFilter !== "all" ? { category: categoryFilter } : {}
  );
  const { data: expensesByCategory, loading: categoryLoading } = useExpensesByCategory();

  // Redirect if not authorized
  if (!userLoading && !canViewFinances) {
    router.push("/");
    return null;
  }

  if (userLoading) {
    return (
      <div className="flex h-100 items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!canViewFinances) {
    return null;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Finances"
        description="Track revenue, expenses, and financial metrics."
      >
        {isOwner && <AddExpenseDialog onSuccess={refetchExpenses} />}
      </PageHeader>

      <FinancialSummary summary={summary} loading={summaryLoading} />

      <div className="grid gap-6 lg:grid-cols-2">
        <ExpensesPieChart data={expensesByCategory} loading={categoryLoading} />
        <ExpensesBarChart data={expensesByCategory} loading={categoryLoading} />
      </div>

      <ExpensesTable
        expenses={expenses}
        loading={expensesLoading}
        filter={categoryFilter}
        onFilterChange={setCategoryFilter}
        isOwner={isOwner}
      />

      <ProfitSummary summary={summary} loading={summaryLoading} />
    </div>
  );
}
