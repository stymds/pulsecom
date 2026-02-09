import { CustomerDetail } from "@/components/customers";

interface CustomerDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function CustomerDetailPage({ params }: CustomerDetailPageProps) {
  const { id } = await params;

  return <CustomerDetail customerId={id} />;
}
