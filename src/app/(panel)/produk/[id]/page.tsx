import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmArchive } from "@/components/confirm-archive";
import { ProductForm } from "@/components/product-form";
import { Badge, Card, PageHeader } from "@/components/ui";
import { formatLabel } from "@/lib/labels";
import { prisma } from "@/lib/prisma";
import { can } from "@/lib/access";
import { requirePermission } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePermission("menu.products");
  const { id } = await params;
  const product = await prisma.product.findFirst({
    where: { id, deletedAt: null },
    include: { questions: { orderBy: { order: "asc" }, include: { question: true } } },
  });
  if (!product) notFound();
  const canWrite = await can(user.role, "products.write");

  return (
    <>
      <PageHeader
        title={product.name}
        description={`${product.code} · ${formatLabel[product.market]}`}
        action={
          canWrite ? (
            <Link href={`/produk/${product.id}/pertanyaan`} className="inline-flex h-10 items-center rounded-lg bg-[#2c3d72] px-3 text-sm font-medium text-white">
              Assign questions
            </Link>
          ) : null
        }
      />
      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
        <Card>{canWrite ? <ProductForm id={product.id} initial={product} /> : <p className="text-sm">{product.description || "No description."}</p>}</Card>
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Assigned questions</h2>
            <Badge>{product.questions.length}</Badge>
          </div>
          <ol className="space-y-2 text-sm">
            {product.questions.map((item) => (
              <li key={item.id}>
                {item.order}. {item.questionTextOverride || item.question.questionText}
              </li>
            ))}
            {product.questions.length === 0 ? <li className="text-[#8aa0b8]">No questions yet.</li> : null}
          </ol>
          {canWrite ? <ConfirmArchive kind="product" id={product.id} /> : null}
        </Card>
      </div>
    </>
  );
}
