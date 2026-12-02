import { ProductForm } from "@/components/product-form";
import { Card, PageHeader } from "@/components/ui";
import { requirePermission } from "@/lib/session";

export default async function NewProductPage() {
  await requirePermission("products.write");
  return (
    <>
      <PageHeader title="New product" description="This product can later be added to an ABN/Local or OEM questionnaire." />
      <Card>
        <ProductForm />
      </Card>
    </>
  );
}
