"use client";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EXPENSE_CATEGORIES } from "@/lib/constants";
import { Filter, Receipt } from "lucide-react";
import type { ExpenseCategory } from "@/types/database";

const CATEGORY_COLORS: Record<string, string> = {
  rent: "#8B5CF6",
  utilities: "#3B82F6",
  marketing: "#10B981",
  shipping: "#F59E0B",
  payroll: "#EF4444",
  supplies: "#EC4899",
  software: "#06B6D4",
  other: "#6B7280",
};

interface Expense {
  id: string;
  category: ExpenseCategory;
  amount: number;
  description: string | null;
  date: string;
}

interface ExpensesTableProps {
  expenses: Expense[];
  loading: boolean;
  filter: ExpenseCategory | "all";
  onFilterChange: (value: ExpenseCategory | "all") => void;
  isOwner: boolean;
  onAddClick?: () => void;
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getCategoryLabel(category: string) {
  const found = EXPENSE_CATEGORIES.find((c) => c.value === category);
  return found?.label || category;
}

export function ExpensesTable({
  expenses,
  loading,
  filter,
  onFilterChange,
  isOwner,
  onAddClick,
}: ExpensesTableProps) {
  return (
    <Card className="bg-card/50 backdrop-blur-sm border-border/50">
      <CardHeader>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-lg font-semibold">Recent Expenses</CardTitle>
            <CardDescription>
              {expenses.length} expense{expenses.length !== 1 ? "s" : ""} recorded
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-muted-foreground" />
            <Select
              value={filter}
              onValueChange={(value) => onFilterChange(value as ExpenseCategory | "all")}
            >
              <SelectTrigger className="w-45">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {EXPENSE_CATEGORIES.map((cat) => (
                  <SelectItem key={cat.value} value={cat.value}>
                    {cat.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-12 bg-muted/20 rounded animate-pulse" />
            ))}
          </div>
        ) : expenses.length === 0 ? (
          <div className="flex h-50 items-center justify-center rounded-lg border border-dashed border-border/50 bg-muted/10">
            <div className="text-center">
              <Receipt className="h-12 w-12 mx-auto text-muted-foreground/50 mb-2" />
              <p className="text-sm text-muted-foreground">
                {filter !== "all"
                  ? `No expenses in ${getCategoryLabel(filter)} category`
                  : "No expenses recorded yet"}
              </p>
              {isOwner && onAddClick && (
                <Button
                  variant="link"
                  className="mt-2 text-primary"
                  onClick={onAddClick}
                >
                  Add your first expense
                </Button>
              )}
            </div>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {expenses.map((expense) => (
                <TableRow key={expense.id}>
                  <TableCell className="font-medium">
                    {formatDate(expense.date)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="secondary"
                      className="font-normal"
                      style={{
                        backgroundColor: `${CATEGORY_COLORS[expense.category]}20`,
                        color: CATEGORY_COLORS[expense.category],
                      }}
                    >
                      {getCategoryLabel(expense.category)}
                    </Badge>
                  </TableCell>
                  <TableCell className="max-w-50 truncate text-muted-foreground">
                    {expense.description || "-"}
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {formatCurrency(expense.amount)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
