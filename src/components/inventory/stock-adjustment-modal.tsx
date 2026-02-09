"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowUpDown, Plus, Minus } from "lucide-react";
import type { InventoryItem } from "@/types";
import type { InventoryMovementType } from "@/types/database";

interface StockAdjustmentModalProps {
  inventory: InventoryItem[];
  onAdjust: (variantId: string, type: InventoryMovementType, quantity: number, notes?: string) => Promise<void>;
  disabled?: boolean;
}

export function StockAdjustmentModal({
  inventory,
  onAdjust,
  disabled = false,
}: StockAdjustmentModalProps) {
  const [open, setOpen] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState<string>("");
  const [adjustmentType, setAdjustmentType] = useState<"add" | "remove">("add");
  const [quantity, setQuantity] = useState<string>("");
  const [reason, setReason] = useState<InventoryMovementType>("purchase");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const selectedItem = inventory.find((item) => item.id === selectedVariant);

  const handleSubmit = async () => {
    if (!selectedVariant || !quantity || Number(quantity) <= 0) return;

    setSubmitting(true);
    try {
      const qty = adjustmentType === "add" ? Number(quantity) : -Number(quantity);
      await onAdjust(selectedVariant, reason, qty, notes || undefined);
      setOpen(false);
      resetForm();
    } catch (error) {
      console.error("Failed to adjust stock:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSelectedVariant("");
    setAdjustmentType("add");
    setQuantity("");
    setReason("purchase");
    setNotes("");
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) resetForm(); }}>
      <DialogTrigger asChild>
        <Button size="sm" disabled={disabled}>
          <ArrowUpDown className="h-4 w-4 mr-2" />
          Adjust Stock
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md bg-card/95 backdrop-blur-sm border-border/50">
        <DialogHeader>
          <DialogTitle>Stock Adjustment</DialogTitle>
          <DialogDescription>
            Add or remove inventory stock for a product variant.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Variant Selection */}
          <div className="space-y-2">
            <Label htmlFor="variant">Product Variant</Label>
            <Select value={selectedVariant} onValueChange={setSelectedVariant}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a variant" />
              </SelectTrigger>
              <SelectContent>
                {inventory.map((item) => (
                  <SelectItem key={item.id} value={item.id}>
                    <div className="flex items-center gap-2">
                      <span>{item.product_name}</span>
                      <span className="text-muted-foreground">- {item.variant_name}</span>
                      <Badge variant="outline" className="ml-2 text-xs">
                        {item.stock_quantity} in stock
                      </Badge>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Adjustment Type Toggle */}
          <div className="space-y-2">
            <Label>Adjustment Type</Label>
            <div className="flex gap-2">
              <Button
                type="button"
                variant={adjustmentType === "add" ? "default" : "outline"}
                size="sm"
                className={adjustmentType === "add" ? "bg-green-600 hover:bg-green-700" : ""}
                onClick={() => {
                  setAdjustmentType("add");
                  setReason("purchase");
                }}
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Stock
              </Button>
              <Button
                type="button"
                variant={adjustmentType === "remove" ? "default" : "outline"}
                size="sm"
                className={adjustmentType === "remove" ? "bg-red-600 hover:bg-red-700" : ""}
                onClick={() => {
                  setAdjustmentType("remove");
                  setReason("adjustment");
                }}
              >
                <Minus className="h-4 w-4 mr-1" />
                Remove Stock
              </Button>
            </div>
          </div>

          {/* Reason Selection */}
          <div className="space-y-2">
            <Label htmlFor="reason">Reason</Label>
            <Select value={reason} onValueChange={(v) => setReason(v as InventoryMovementType)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {adjustmentType === "add" ? (
                  <>
                    <SelectItem value="purchase">Purchase / Restock</SelectItem>
                    <SelectItem value="return">Customer Return</SelectItem>
                    <SelectItem value="adjustment">Inventory Correction</SelectItem>
                  </>
                ) : (
                  <>
                    <SelectItem value="adjustment">Inventory Correction</SelectItem>
                    <SelectItem value="damaged">Damaged / Defective</SelectItem>
                    <SelectItem value="sale">Manual Sale</SelectItem>
                  </>
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Quantity Input */}
          <div className="space-y-2">
            <Label htmlFor="quantity">Quantity</Label>
            <Input
              id="quantity"
              type="number"
              min="1"
              max={adjustmentType === "remove" && selectedItem ? selectedItem.stock_quantity : undefined}
              placeholder="Enter quantity"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
            {adjustmentType === "remove" && selectedItem && Number(quantity) > selectedItem.stock_quantity && (
              <p className="text-sm text-red-500">
                Cannot remove more than current stock ({selectedItem.stock_quantity})
              </p>
            )}
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes (optional)</Label>
            <Textarea
              id="notes"
              placeholder="Add any notes about this adjustment..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="min-h-20"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={
              submitting ||
              !selectedVariant ||
              !quantity ||
              Number(quantity) <= 0 ||
              (adjustmentType === "remove" && selectedItem && Number(quantity) > selectedItem.stock_quantity)
            }
            className="bg-[#8B5CF6] hover:bg-[#7C3AED]"
          >
            {submitting ? "Saving..." : "Save Adjustment"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
