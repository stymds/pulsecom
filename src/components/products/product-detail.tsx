"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useProduct, useUser } from "@/hooks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { DetailsSkeleton } from "@/components/shared/loading-skeleton";
import { cn } from "@/lib/utils";
import {
  ArrowLeft,
  Package,
  Tag,
  AlertTriangle,
  Edit,
  Archive,
  CheckCircle,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";

interface ProductDetailProps {
  productId: string;
}

export function ProductDetail({ productId }: ProductDetailProps) {
  const router = useRouter();
  const { product, loading, error, refetch, updateProduct } =
    useProduct(productId);
  const { canManage } = useUser();
  const [updating, setUpdating] = React.useState(false);

  const handleToggleActive = async () => {
    if (!product) return;

    try {
      setUpdating(true);
      await updateProduct({ is_active: !product.is_active });
      toast.success(
        product.is_active
          ? "Product deactivated successfully"
          : "Product activated successfully"
      );
    } catch (err) {
      toast.error("Failed to update product status");
      console.error("Update error:", err);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return <DetailsSkeleton />;
  }

  if (error || !product) {
    return (
      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center justify-center py-8">
            <p className="text-destructive mb-4">
              {error?.message ?? "Product not found"}
            </p>
            <div className="flex gap-2">
              <Button onClick={() => router.back()} variant="outline">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Go Back
              </Button>
              <Button onClick={() => refetch()} variant="outline">
                Try Again
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Calculate totals
  const totalStock =
    product.product_variants?.reduce(
      (sum, variant) => sum + variant.stock_quantity,
      0
    ) ?? 0;

  const hasLowStock =
    product.product_variants?.some(
      (variant) =>
        variant.stock_quantity > 0 &&
        variant.stock_quantity <= variant.low_stock_threshold
    ) ?? false;

  const outOfStockVariants =
    product.product_variants?.filter((v) => v.stock_quantity === 0).length ?? 0;

  // Price range
  const prices = product.product_variants?.map((v) => v.price) ?? [
    product.base_price,
  ];
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="flex items-start gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.back()}
            className="h-9 w-9 mt-1"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight">
                {product.name}
              </h1>
              {!product.is_active && (
                <Badge variant="secondary">Inactive</Badge>
              )}
            </div>
            <div className="flex items-center gap-3 mt-2 text-muted-foreground">
              {product.sku && (
                <span className="text-sm">SKU: {product.sku}</span>
              )}
              {product.category && (
                <Badge variant="outline" className="text-xs">
                  {product.category.name}
                </Badge>
              )}
            </div>
          </div>
        </div>

        {canManage && (
          <div className="flex items-center gap-2 ml-auto md:ml-0">
            <Button
              variant="outline"
              onClick={handleToggleActive}
              disabled={updating}
            >
              {updating ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : product.is_active ? (
                <Archive className="h-4 w-4 mr-2" />
              ) : (
                <CheckCircle className="h-4 w-4 mr-2" />
              )}
              {product.is_active ? "Deactivate" : "Activate"}
            </Button>
            <Button
              onClick={() => router.push(`/products/${product.id}/edit`)}
            >
              <Edit className="h-4 w-4 mr-2" />
              Edit Product
            </Button>
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Product Image */}
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardContent className="pt-6">
              <div className="aspect-video bg-muted/50 rounded-lg flex items-center justify-center overflow-hidden">
                {product.image_url ? (
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="object-contain w-full h-full"
                  />
                ) : (
                  <Package className="h-24 w-24 text-muted-foreground/30" />
                )}
              </div>
            </CardContent>
          </Card>

          {/* Description */}
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              {product.description ? (
                <p className="text-muted-foreground whitespace-pre-wrap">
                  {product.description}
                </p>
              ) : (
                <p className="text-muted-foreground italic">
                  No description available
                </p>
              )}
            </CardContent>
          </Card>

          {/* Variants */}
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Tag className="h-5 w-5 text-purple-500" />
                Product Variants
              </CardTitle>
            </CardHeader>
            <CardContent>
              {product.product_variants && product.product_variants.length > 0 ? (
                <div className="space-y-3">
                  {product.product_variants.map((variant) => {
                    const isLowStock =
                      variant.stock_quantity > 0 &&
                      variant.stock_quantity <= variant.low_stock_threshold;
                    const isOutOfStock = variant.stock_quantity === 0;

                    return (
                      <div
                        key={variant.id}
                        className="flex items-center justify-between p-4 rounded-lg border bg-muted/20"
                      >
                        <div>
                          <p className="font-medium">{variant.name}</p>
                          {variant.sku && (
                            <p className="text-sm text-muted-foreground">
                              SKU: {variant.sku}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-6">
                          <div className="text-center">
                            <p
                              className={cn(
                                "font-medium",
                                isOutOfStock
                                  ? "text-red-500"
                                  : isLowStock
                                  ? "text-orange-500"
                                  : "text-green-500"
                              )}
                            >
                              {variant.stock_quantity}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {isOutOfStock
                                ? "Out of Stock"
                                : isLowStock
                                ? "Low Stock"
                                : "In Stock"}
                            </p>
                          </div>
                          <div className="text-right min-w-20">
                            <p className="font-bold">
                              ${variant.price.toFixed(2)}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-muted-foreground italic">
                  No variants configured
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Pricing */}
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle>Pricing</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Price Range</p>
                <p className="text-2xl font-bold">
                  {minPrice === maxPrice
                    ? `$${minPrice.toFixed(2)}`
                    : `$${minPrice.toFixed(2)} - $${maxPrice.toFixed(2)}`}
                </p>
              </div>
              <Separator />
              <div>
                <p className="text-sm text-muted-foreground">Base Price</p>
                <p className="font-medium">${product.base_price.toFixed(2)}</p>
              </div>
              {product.cost_price && (
                <div>
                  <p className="text-sm text-muted-foreground">Cost Price</p>
                  <p className="font-medium">
                    ${product.cost_price.toFixed(2)}
                  </p>
                </div>
              )}
              {product.cost_price && (
                <div>
                  <p className="text-sm text-muted-foreground">Profit Margin</p>
                  <p className="font-medium text-green-500">
                    {(
                      ((product.base_price - product.cost_price) /
                        product.base_price) *
                      100
                    ).toFixed(1)}
                    %
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Inventory Summary */}
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                Inventory
                {hasLowStock && (
                  <AlertTriangle className="h-4 w-4 text-orange-500" />
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Total Stock</p>
                <p
                  className={cn(
                    "text-2xl font-bold",
                    totalStock === 0
                      ? "text-red-500"
                      : hasLowStock
                      ? "text-orange-500"
                      : "text-green-500"
                  )}
                >
                  {totalStock} units
                </p>
              </div>
              <Separator />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Variants</p>
                  <p className="font-medium">
                    {product.product_variants?.length ?? 0}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Out of Stock</p>
                  <p
                    className={cn(
                      "font-medium",
                      outOfStockVariants > 0 && "text-red-500"
                    )}
                  >
                    {outOfStockVariants}
                  </p>
                </div>
              </div>
              {hasLowStock && (
                <>
                  <Separator />
                  <div className="flex items-center gap-2 text-sm text-orange-500">
                    <AlertTriangle className="h-4 w-4" />
                    <span>Some variants are running low</span>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Product Info */}
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle>Product Info</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status</span>
                <span
                  className={cn(
                    "font-medium",
                    product.is_active ? "text-green-500" : "text-gray-500"
                  )}
                >
                  {product.is_active ? "Active" : "Inactive"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Created</span>
                <span>
                  {new Date(product.created_at).toLocaleDateString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Last Updated</span>
                <span>
                  {new Date(product.updated_at).toLocaleDateString()}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
