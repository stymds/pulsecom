"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Package, AlertTriangle } from "lucide-react";
import type { ProductWithVariants } from "@/types";

interface ProductCardProps {
  product: ProductWithVariants;
  className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const router = useRouter();

  // Calculate total stock and check for low stock
  const totalStock =
    product.product_variants?.reduce(
      (sum, variant) => sum + variant.stock_quantity,
      0
    ) ?? 0;

  const hasLowStock =
    product.product_variants?.some(
      (variant) => variant.stock_quantity <= variant.low_stock_threshold
    ) ?? false;

  const variantCount = product.product_variants?.length ?? 0;

  // Get price range
  const prices = product.product_variants?.map((v) => v.price) ?? [
    product.base_price,
  ];
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const priceDisplay =
    minPrice === maxPrice
      ? `$${minPrice.toFixed(2)}`
      : `$${minPrice.toFixed(2)} - $${maxPrice.toFixed(2)}`;

  return (
    <Card
      className={cn(
        "bg-card/50 backdrop-blur-sm border-border/50 cursor-pointer transition-all hover:shadow-lg hover:shadow-purple-500/5 hover:border-purple-500/30 group overflow-hidden",
        className
      )}
      onClick={() => router.push(`/products/${product.id}`)}
    >
      {/* Image Placeholder */}
      <div className="relative aspect-square bg-muted/50">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="object-cover w-full h-full"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <Package className="h-16 w-16 text-muted-foreground/30" />
          </div>
        )}

        {/* Status Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {!product.is_active && (
            <Badge variant="secondary" className="bg-gray-500/90 text-white">
              Inactive
            </Badge>
          )}
          {hasLowStock && (
            <Badge
              variant="secondary"
              className="bg-orange-500/90 text-white flex items-center gap-1"
            >
              <AlertTriangle className="h-3 w-3" />
              Low Stock
            </Badge>
          )}
        </div>

        {/* Category Badge */}
        {product.category && (
          <div className="absolute bottom-2 right-2">
            <Badge variant="secondary" className="bg-purple-500/90 text-white">
              {product.category.name}
            </Badge>
          </div>
        )}
      </div>

      <CardContent className="pt-4">
        <div className="space-y-2">
          <h3 className="font-semibold line-clamp-1 group-hover:text-purple-500 transition-colors">
            {product.name}
          </h3>

          {product.description && (
            <p className="text-sm text-muted-foreground line-clamp-2">
              {product.description}
            </p>
          )}

          <div className="flex items-center justify-between pt-2">
            <div>
              <p className="font-bold text-lg">{priceDisplay}</p>
              <p className="text-xs text-muted-foreground">
                {variantCount} variant{variantCount !== 1 ? "s" : ""}
              </p>
            </div>
            <div className="text-right">
              <p
                className={cn(
                  "text-sm font-medium",
                  totalStock === 0
                    ? "text-red-500"
                    : hasLowStock
                    ? "text-orange-500"
                    : "text-green-500"
                )}
              >
                {totalStock} in stock
              </p>
              {product.sku && (
                <p className="text-xs text-muted-foreground">
                  SKU: {product.sku}
                </p>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
