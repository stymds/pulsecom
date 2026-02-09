"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useProduct, useCategories, useUser } from "@/hooks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { DetailsSkeleton } from "@/components/shared/loading-skeleton";
import { ArrowLeft, Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface ProductFormProps {
  productId?: string; // If provided, edit mode
}

interface FormData {
  name: string;
  slug: string;
  description: string;
  base_price: string;
  cost_price: string;
  sku: string;
  category_id: string;
  is_active: boolean;
  image_url: string;
}

interface VariantFormData {
  id?: string;
  name: string;
  sku: string;
  price: string;
  stock_quantity: string;
  low_stock_threshold: string;
}

export function ProductForm({ productId }: ProductFormProps) {
  const router = useRouter();
  const { canManage } = useUser();
  const { categories } = useCategories();
  const isEditMode = !!productId;

  const {
    product,
    loading: productLoading,
    error: productError,
    updateProduct,
  } = useProduct(productId ?? "");

  const [saving, setSaving] = React.useState(false);
  const [formData, setFormData] = React.useState<FormData>({
    name: "",
    slug: "",
    description: "",
    base_price: "",
    cost_price: "",
    sku: "",
    category_id: "",
    is_active: true,
    image_url: "",
  });

  const [variants, setVariants] = React.useState<VariantFormData[]>([
    {
      name: "Default",
      sku: "",
      price: "",
      stock_quantity: "0",
      low_stock_threshold: "10",
    },
  ]);

  // Populate form when product loads (edit mode)
  React.useEffect(() => {
    if (product && isEditMode) {
      setFormData({
        name: product.name,
        slug: product.slug,
        description: product.description ?? "",
        base_price: product.base_price.toString(),
        cost_price: product.cost_price?.toString() ?? "",
        sku: product.sku ?? "",
        category_id: product.category_id ?? "",
        is_active: product.is_active,
        image_url: product.image_url ?? "",
      });

      if (product.product_variants && product.product_variants.length > 0) {
        setVariants(
          product.product_variants.map((v) => ({
            id: v.id,
            name: v.name,
            sku: v.sku ?? "",
            price: v.price.toString(),
            stock_quantity: v.stock_quantity.toString(),
            low_stock_threshold: v.low_stock_threshold.toString(),
          }))
        );
      }
    }
  }, [product, isEditMode]);

  // Auto-generate slug from name
  const handleNameChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      name: value,
      slug: value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, ""),
    }));
  };

  const handleInputChange = (
    field: keyof FormData,
    value: string | boolean
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleVariantChange = (
    index: number,
    field: keyof VariantFormData,
    value: string
  ) => {
    setVariants((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const addVariant = () => {
    setVariants((prev) => [
      ...prev,
      {
        name: "",
        sku: "",
        price: formData.base_price,
        stock_quantity: "0",
        low_stock_threshold: "10",
      },
    ]);
  };

  const removeVariant = (index: number) => {
    if (variants.length === 1) {
      toast.error("Product must have at least one variant");
      return;
    }
    setVariants((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!formData.name.trim()) {
      toast.error("Product name is required");
      return;
    }
    if (!formData.base_price || parseFloat(formData.base_price) <= 0) {
      toast.error("Valid base price is required");
      return;
    }
    if (variants.some((v) => !v.name.trim())) {
      toast.error("All variants must have a name");
      return;
    }
    if (variants.some((v) => !v.price || parseFloat(v.price) <= 0)) {
      toast.error("All variants must have a valid price");
      return;
    }

    try {
      setSaving(true);

      if (isEditMode && updateProduct) {
        // Update existing product
        await updateProduct({
          name: formData.name,
          slug: formData.slug,
          description: formData.description || null,
          base_price: parseFloat(formData.base_price),
          cost_price: formData.cost_price
            ? parseFloat(formData.cost_price)
            : null,
          sku: formData.sku || null,
          category_id: formData.category_id || null,
          is_active: formData.is_active,
          image_url: formData.image_url || null,
        });

        toast.success("Product updated successfully");
        router.push(`/products/${productId}`);
      } else {
        // Create new product (would need createProduct hook)
        toast.info("Create functionality would be implemented here");
        // For now, just redirect
        router.push("/products");
      }
    } catch (err) {
      toast.error(isEditMode ? "Failed to update product" : "Failed to create product");
      console.error("Form submission error:", err);
    } finally {
      setSaving(false);
    }
  };

  // Permission check
  if (!canManage) {
    return (
      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center justify-center py-8">
            <p className="text-muted-foreground mb-4">
              You don&apos;t have permission to edit products
            </p>
            <Button onClick={() => router.back()} variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Go Back
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Loading state for edit mode
  if (isEditMode && productLoading) {
    return <DetailsSkeleton />;
  }

  // Error state for edit mode
  if (isEditMode && (productError || !product)) {
    return (
      <Card className="bg-card/50 backdrop-blur-sm border-border/50">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center justify-center py-8">
            <p className="text-destructive mb-4">
              {productError?.message ?? "Product not found"}
            </p>
            <Button onClick={() => router.back()} variant="outline">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Go Back
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => router.back()}
          className="h-9 w-9"
        >
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold tracking-tight">
            {isEditMode ? "Edit Product" : "Add Product"}
          </h1>
          <p className="text-muted-foreground">
            {isEditMode
              ? "Update the product details below"
              : "Fill in the details to create a new product"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            disabled={saving}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={saving}>
            {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            {isEditMode ? "Save Changes" : "Create Product"}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Info */}
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Product Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder="Enter product name"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="slug">Slug</Label>
                  <Input
                    id="slug"
                    value={formData.slug}
                    onChange={(e) => handleInputChange("slug", e.target.value)}
                    placeholder="product-slug"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) =>
                    handleInputChange("description", e.target.value)
                  }
                  placeholder="Enter product description"
                  rows={4}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="sku">SKU</Label>
                  <Input
                    id="sku"
                    value={formData.sku}
                    onChange={(e) => handleInputChange("sku", e.target.value)}
                    placeholder="SKU-001"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={formData.category_id}
                    onValueChange={(value) =>
                      handleInputChange("category_id", value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="image_url">Image URL</Label>
                <Input
                  id="image_url"
                  type="url"
                  value={formData.image_url}
                  onChange={(e) =>
                    handleInputChange("image_url", e.target.value)
                  }
                  placeholder="https://example.com/image.jpg"
                />
              </div>
            </CardContent>
          </Card>

          {/* Variants */}
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Variants</CardTitle>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addVariant}
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Variant
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {variants.map((variant, index) => (
                <div key={index}>
                  {index > 0 && <Separator className="my-4" />}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="font-medium">Variant {index + 1}</h4>
                      {variants.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeVariant(index)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label>Variant Name *</Label>
                        <Input
                          value={variant.name}
                          onChange={(e) =>
                            handleVariantChange(index, "name", e.target.value)
                          }
                          placeholder="e.g., Small, Red, 1kg"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Variant SKU</Label>
                        <Input
                          value={variant.sku}
                          onChange={(e) =>
                            handleVariantChange(index, "sku", e.target.value)
                          }
                          placeholder="SKU-001-SM"
                        />
                      </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-3">
                      <div className="space-y-2">
                        <Label>Price *</Label>
                        <div className="relative">
                          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                            $
                          </span>
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            value={variant.price}
                            onChange={(e) =>
                              handleVariantChange(index, "price", e.target.value)
                            }
                            placeholder="0.00"
                            className="pl-7"
                            required
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Stock Quantity</Label>
                        <Input
                          type="number"
                          min="0"
                          value={variant.stock_quantity}
                          onChange={(e) =>
                            handleVariantChange(
                              index,
                              "stock_quantity",
                              e.target.value
                            )
                          }
                          placeholder="0"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Low Stock Alert</Label>
                        <Input
                          type="number"
                          min="0"
                          value={variant.low_stock_threshold}
                          onChange={(e) =>
                            handleVariantChange(
                              index,
                              "low_stock_threshold",
                              e.target.value
                            )
                          }
                          placeholder="10"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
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
              <div className="space-y-2">
                <Label htmlFor="base_price">Base Price *</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    $
                  </span>
                  <Input
                    id="base_price"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.base_price}
                    onChange={(e) =>
                      handleInputChange("base_price", e.target.value)
                    }
                    placeholder="0.00"
                    className="pl-7"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="cost_price">Cost Price</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    $
                  </span>
                  <Input
                    id="cost_price"
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.cost_price}
                    onChange={(e) =>
                      handleInputChange("cost_price", e.target.value)
                    }
                    placeholder="0.00"
                    className="pl-7"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Used to calculate profit margins
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Status */}
          <Card className="bg-card/50 backdrop-blur-sm border-border/50">
            <CardHeader>
              <CardTitle>Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Active</p>
                  <p className="text-sm text-muted-foreground">
                    Product visible to customers
                  </p>
                </div>
                <Button
                  type="button"
                  variant={formData.is_active ? "default" : "outline"}
                  size="sm"
                  onClick={() =>
                    handleInputChange("is_active", !formData.is_active)
                  }
                >
                  {formData.is_active ? "Active" : "Inactive"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
