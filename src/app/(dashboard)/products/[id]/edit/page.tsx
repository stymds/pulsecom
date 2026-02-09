import { ProductForm } from "@/components/products";

interface ProductEditPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductEditPage({ params }: ProductEditPageProps) {
  const { id } = await params;

  return <ProductForm productId={id} />;
}
