"use client";

import { useRouter } from "next/navigation";
import { useUser } from "@/hooks/use-user";
import { PageHeader } from "@/components/shared";
import { OrdersTable } from "@/components/orders";
import { Button } from "@/components/ui/button";
import { Plus, Download } from "lucide-react";

export default function OrdersPage() {
  const router = useRouter();
  const { canManage } = useUser();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Orders"
        description="View and manage all customer orders."
      >
        <Button variant="outline" size="sm">
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>
        {canManage && (
          <Button size="sm" onClick={() => router.push("/orders/new")}>
            <Plus className="h-4 w-4 mr-2" />
            New Order
          </Button>
        )}
      </PageHeader>

      <OrdersTable />
    </div>
  );
}
