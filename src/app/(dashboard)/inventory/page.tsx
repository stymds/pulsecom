"use client";

import { useState, useMemo } from "react";
import { Package, AlertTriangle, History, Search } from "lucide-react";

import { PageHeader } from "@/components/shared";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import {
  InventoryStats,
  StockAdjustmentModal,
  MovementHistoryTable,
  InventoryTable,
} from "@/components/inventory";

import { useInventory, useInventoryMovements, useUser } from "@/hooks";
import type { InventoryMovementType } from "@/types/database";

export default function InventoryPage() {
  const { canManage } = useUser();
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const { inventory, loading: inventoryLoading, error: inventoryError, refetch: refetchInventory, lowStockCount } = useInventory();
  const { inventory: lowStockInventory, loading: lowStockLoading } = useInventory({ lowStockOnly: true });
  const { movements, loading: movementsLoading, addMovement, refetch: refetchMovements } = useInventoryMovements({ limit: 50 });

  const filteredInventory = useMemo(() => {
    const source = activeTab === "low-stock" ? lowStockInventory : inventory;
    if (!searchQuery) return source;

    const query = searchQuery.toLowerCase();
    return source.filter(
      (item) =>
        item.product_name.toLowerCase().includes(query) ||
        item.variant_name.toLowerCase().includes(query) ||
        (item.variant_sku && item.variant_sku.toLowerCase().includes(query)) ||
        (item.product_sku && item.product_sku.toLowerCase().includes(query))
    );
  }, [inventory, lowStockInventory, activeTab, searchQuery]);

  const handleStockAdjust = async (
    variantId: string,
    type: InventoryMovementType,
    quantity: number,
    notes?: string
  ) => {
    await addMovement(variantId, type, quantity, notes);
    await refetchInventory();
    await refetchMovements();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory"
        description="Track stock levels and manage inventory movements."
      >
        {canManage && (
          <StockAdjustmentModal
            inventory={inventory}
            onAdjust={handleStockAdjust}
            disabled={inventoryLoading}
          />
        )}
      </PageHeader>

      <InventoryStats
        inventory={inventory}
        lowStockCount={lowStockCount}
        loading={inventoryLoading}
      />

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <TabsList>
            <TabsTrigger value="all" className="gap-2">
              <Package className="h-4 w-4" />
              All Items
              <Badge variant="secondary" className="ml-1 text-xs">
                {inventory.length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger value="low-stock" className="gap-2">
              <AlertTriangle className="h-4 w-4" />
              Low Stock
              {lowStockCount > 0 && (
                <Badge className="ml-1 text-xs bg-yellow-500/20 text-yellow-500 border-yellow-500/30">
                  {lowStockCount}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="history" className="gap-2">
              <History className="h-4 w-4" />
              History
            </TabsTrigger>
          </TabsList>

          {activeTab !== "history" && (
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name or SKU..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
          )}
        </div>

        <TabsContent value="all" className="mt-0">
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle>All Inventory</CardTitle>
              <CardDescription>
                Complete list of all product variants and their stock levels.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <InventoryTable
                inventory={filteredInventory}
                loading={inventoryLoading}
                error={!!inventoryError}
                emptyMessage={searchQuery ? "No items match your search" : "No inventory items found"}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="low-stock" className="mt-0">
          <Card className="bg-card/50 backdrop-blur-sm border-yellow-500/20">
            <CardHeader>
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-yellow-500" />
                <CardTitle>Low Stock Alerts</CardTitle>
              </div>
              <CardDescription>
                Items that are at or below their low stock threshold and need attention.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <InventoryTable
                inventory={filteredInventory}
                loading={lowStockLoading}
                emptyMessage={searchQuery ? "No low stock items match your search" : "No low stock alerts - all items are well stocked!"}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="mt-0">
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <div className="flex items-center gap-2">
                <History className="h-5 w-5 text-[#8B5CF6]" />
                <CardTitle>Movement History</CardTitle>
              </div>
              <CardDescription>
                Recent inventory changes including purchases, sales, and adjustments.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <MovementHistoryTable
                movements={movements}
                loading={movementsLoading}
                inventory={inventory}
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
