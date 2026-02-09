"use client";

import { useRouter } from "next/navigation";
import { useUser } from "@/hooks/use-user";
import { PageHeader } from "@/components/shared";
import { ProductsGrid } from "@/components/products";
import { Button } from "@/components/ui/button";
import { Plus, Download } from "lucide-react";

export default function ProductsPage() {
  const router = useRouter();
  const { canManage } = useUser();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products"
        description="Manage your product catalog and inventory."
      >
        <Button variant="outline" size="sm">
          <Download className="h-4 w-4 mr-2" />
          Export
        </Button>
        {canManage && (
          <Button size="sm" onClick={() => router.push("/products/new")}>
            <Plus className="h-4 w-4 mr-2" />
            Add Product
          </Button>
        )}
      </PageHeader>

      <ProductsGrid />
    </div>
  );
}
