import { ProductDetail } from "@/components/products";
import { ProductForm } from "@/components/products";

interface ProductDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { id } = await params;

  // Check if this is the "new" route
  if (id === "new") {
    return <ProductForm />;
  }

  return <ProductDetail productId={id} />;
}
