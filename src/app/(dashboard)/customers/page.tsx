"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/hooks/use-user";
import { PageHeader } from "@/components/shared";
import { CustomersTable, CustomerFormDialog } from "@/components/customers";
import { Button } from "@/components/ui/button";
import { Download, UserPlus } from "lucide-react";

export default function CustomersPage() {
  const router = useRouter();
  const { canManage } = useUser();
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleSuccess = () => {
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers"
        description="View and manage your customer relationships."
      >
        <Button variant="outline" size="sm">
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>
        {canManage && (
          <Button size="sm" onClick={() => setDialogOpen(true)}>
            <UserPlus className="h-4 w-4 mr-2" />
            Add Customer
          </Button>
        )}
      </PageHeader>

      <CustomersTable />

      <CustomerFormDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSuccess={handleSuccess}
      />
    </div>
  );
}
