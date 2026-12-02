import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmArchive } from "@/components/confirm-archive";
import { QuestionnaireForm } from "@/components/questionnaire-form";
import { Card, PageHeader } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { can } from "@/lib/access";
import { requirePermission } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function QuestionnaireDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePermission("menu.questionnaires");
  const { id } = await params;
  const [current, products, questions] = await Promise.all([
    prisma.questionnaire.findFirst({
      where: { id, deletedAt: null },
      include: { products: true, questions: true },
    }),
    prisma.product.findMany({ where: { deletedAt: null }, orderBy: { name: "asc" } }),
    prisma.question.findMany({ where: { deletedAt: null }, orderBy: [{ criteria: "asc" }, { orderHint: "asc" }] }),
  ]);
  if (!current) notFound();
  const canWrite = await can(user.role, "questionnaires.write");

  return (
    <>
      <PageHeader
        title={current.name}
        description={`Customer link: /f/${current.code}`}
        action={
          <Link href={`/f/${current.code}`} className="inline-flex h-10 items-center rounded-lg border border-[#d9e2ef] bg-white px-3 text-sm font-medium">
            Open form
          </Link>
        }
      />
      <div className="grid gap-4">
        <Card>
          {canWrite ? (
            <QuestionnaireForm
              id={current.id}
              products={products}
              questions={questions}
              initial={{
                code: current.code,
                name: current.name,
                format: current.format,
                buyerLabel: current.buyerLabel,
                instruction: current.instruction,
                weightQuality: current.weightQuality,
                weightDelivery: current.weightDelivery,
                weightService: current.weightService,
                isActive: current.isActive,
                productIds: current.products.map((item) => ({ id: item.productId, order: item.order })),
                questionIds: current.questions.map((item) => ({ id: item.questionId, order: item.order })),
              }}
            />
          ) : (
            <p className="text-sm">{current.instruction}</p>
          )}
        </Card>
        {canWrite ? <ConfirmArchive kind="questionnaire" id={current.id} /> : null}
      </div>
    </>
  );
}
