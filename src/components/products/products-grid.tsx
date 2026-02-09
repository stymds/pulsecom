"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useProducts, useCategories } from "@/hooks";
import { ProductCard } from "./product-card";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { GridSkeleton } from "@/components/shared/loading-skeleton";
import { NoData, NoResults } from "@/components/shared/empty-state";
import { Grid3X3, List, Search, X, Package } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProductWithVariants } from "@/types";

interface ProductsGridProps {
  className?: string;
}

type ViewMode = "grid" | "list";
type StockFilter = "all" | "in_stock" | "low_stock" | "out_of_stock";

export function ProductsGrid({ className }: ProductsGridProps) {
  const [viewMode, setViewMode] = React.useState<ViewMode>("grid");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [categoryFilter, setCategoryFilter] = React.useState<string>("all");
  const [stockFilter, setStockFilter] = React.useState<StockFilter>("all");
  const [activeFilter, setActiveFilter] = React.useState<"all" | "active" | "inactive">("all");

  const { products, loading, error, refetch } = useProducts();
  const { categories } = useCategories();

  const filteredProducts = React.useMemo(() => {
    let result = products;

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (product) =>
          product.name.toLowerCase().includes(query) ||
          product.description?.toLowerCase().includes(query) ||
          product.sku?.toLowerCase().includes(query)
      );
    }

    // Category filter
    if (categoryFilter !== "all") {
      result = result.filter((product) => product.category_id === categoryFilter);
    }

    // Active filter
    if (activeFilter === "active") {
      result = result.filter((product) => product.is_active);
    } else if (activeFilter === "inactive") {
      result = result.filter((product) => !product.is_active);
    }

    // Stock filter
    if (stockFilter !== "all") {
      result = result.filter((product) => {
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

        switch (stockFilter) {
          case "in_stock":
            return totalStock > 0;
          case "low_stock":
            return hasLowStock;
          case "out_of_stock":
            return totalStock === 0;
          default:
            return true;
        }
      });
    }

    return result;
  }, [products, searchQuery, categoryFilter, stockFilter, activeFilter]);

  const clearFilters = () => {
    setSearchQuery("");
    setCategoryFilter("all");
    setStockFilter("all");
    setActiveFilter("all");
  };

  const hasFilters =
    searchQuery ||
    categoryFilter !== "all" ||
    stockFilter !== "all" ||
    activeFilter !== "all";

  if (error) {
    return (
      <Card className={className}>
        <CardContent className="pt-6">
          <div className="flex flex-col items-center justify-center py-8">
            <p className="text-destructive mb-4">
              Failed to load products: {error.message}
            </p>
            <Button onClick={() => refetch()} variant="outline">
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={className}>
      {/* Filters */}
      <Card className="bg-card/50 backdrop-blur-sm border-border/50 mb-6">
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
            {/* Search */}
            <div className="flex-1">
              <label className="text-sm font-medium mb-2 block">Search</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search products by name, SKU..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>

            {/* Category Filter */}
            <div className="w-full lg:w-48">
              <label className="text-sm font-medium mb-2 block">Category</label>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All categories</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Stock Filter */}
            <div className="w-full lg:w-40">
              <label className="text-sm font-medium mb-2 block">Stock</label>
              <Select
                value={stockFilter}
                onValueChange={(value) => setStockFilter(value as StockFilter)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="All stock" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All stock</SelectItem>
                  <SelectItem value="in_stock">In Stock</SelectItem>
                  <SelectItem value="low_stock">Low Stock</SelectItem>
                  <SelectItem value="out_of_stock">Out of Stock</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Active Filter */}
            <div className="w-full lg:w-36">
              <label className="text-sm font-medium mb-2 block">Status</label>
              <Select
                value={activeFilter}
                onValueChange={(value) =>
                  setActiveFilter(value as "all" | "active" | "inactive")
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="All status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* View Toggle & Clear */}
            <div className="flex items-center gap-2">
              {hasFilters && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                  className="h-9"
                >
                  <X className="h-4 w-4 mr-1" />
                  Clear
                </Button>
              )}
              <div className="flex items-center border rounded-md">
                <Button
                  variant={viewMode === "grid" ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("grid")}
                  className="rounded-r-none"
                >
                  <Grid3X3 className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === "list" ? "secondary" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("list")}
                  className="rounded-l-none"
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results Count */}
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {filteredProducts.length} of {products.length} products
        </p>
      </div>

      {/* Products Grid/List */}
      {loading ? (
        <GridSkeleton items={6} />
      ) : filteredProducts.length === 0 ? (
        searchQuery || hasFilters ? (
          <NoResults query={searchQuery} />
        ) : (
          <NoData entity="products" />
        )
      ) : (
        <div
          className={cn(
            viewMode === "grid"
              ? "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              : "flex flex-col gap-4"
          )}
        >
          {filteredProducts.map((product) =>
            viewMode === "grid" ? (
              <ProductCard key={product.id} product={product} />
            ) : (
              <ProductListItem key={product.id} product={product} />
            )
          )}
        </div>
      )}
    </div>
  );
}

// List view item component
function ProductListItem({ product }: { product: ProductWithVariants }) {
  const router = useRouter();

  const totalStock =
    product.product_variants?.reduce(
      (sum, variant) => sum + variant.stock_quantity,
      0
    ) ?? 0;

  const hasLowStock =
    product.product_variants?.some(
      (variant) => variant.stock_quantity <= variant.low_stock_threshold
    ) ?? false;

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
      className="bg-card/50 backdrop-blur-sm border-border/50 cursor-pointer transition-all hover:shadow-lg hover:shadow-purple-500/5 hover:border-purple-500/30"
      onClick={() => router.push(`/products/${product.id}`)}
    >
      <CardContent className="p-4">
        <div className="flex items-center gap-4">
          {/* Image */}
          <div className="h-16 w-16 rounded-lg bg-muted/50 shrink-0 flex items-center justify-center overflow-hidden">
            {product.image_url ? (
              <img
                src={product.image_url}
                alt={product.name}
                className="object-cover w-full h-full"
              />
            ) : (
              <Package className="h-8 w-8 text-muted-foreground/30" />
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold truncate">{product.name}</h3>
              {!product.is_active && (
                <span className="text-xs bg-gray-500/10 text-gray-500 px-2 py-0.5 rounded-full">
                  Inactive
                </span>
              )}
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
              {product.sku && <span>SKU: {product.sku}</span>}
              {product.category && <span>{product.category.name}</span>}
              <span>
                {product.product_variants?.length ?? 0} variant
                {(product.product_variants?.length ?? 0) !== 1 ? "s" : ""}
              </span>
            </div>
          </div>

          {/* Stock */}
          <div className="text-center px-4 hidden sm:block">
            <p
              className={cn(
                "font-medium",
                totalStock === 0
                  ? "text-red-500"
                  : hasLowStock
                  ? "text-orange-500"
                  : "text-green-500"
              )}
            >
              {totalStock}
            </p>
            <p className="text-xs text-muted-foreground">In Stock</p>
          </div>

          {/* Price */}
          <div className="text-right">
            <p className="font-bold text-lg">{priceDisplay}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
