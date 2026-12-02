import { notFound } from "next/navigation";
import { saveProductQuestions } from "@/actions/products";
import { Button, Card, PageHeader } from "@/components/ui";
import { criteriaHeading, criteriaOrder, typeLabel } from "@/lib/labels";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function AssignQuestionsPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("products.write");
  const { id } = await params;
  const product = await prisma.product.findFirst({
    where: { id, deletedAt: null },
    include: { questions: true },
  });
  if (!product) notFound();
  const questions = await prisma.question.findMany({ where: { deletedAt: null }, orderBy: [{ criteria: "asc" }, { orderHint: "asc" }, { code: "asc" }] });
  const assigned = new Map(product.questions.map((item) => [item.questionId, item]));

  return (
    <>
      <PageHeader title={`Questions for ${product.name}`} description="Check the A. PRODUCT questions for this product. Categories B and C are usually assigned once on the questionnaire, not repeated for every product." />
      <Card>
        <form action={saveProductQuestions} className="space-y-6">
          <input type="hidden" name="productId" value={product.id} />
          {criteriaOrder.map((criteria) => {
            const group = questions.filter((question) => question.criteria === criteria);
            if (group.length === 0) return null;
            const heading = criteriaHeading[criteria];
            return (
              <div key={criteria} className="space-y-3">
                <h2 className="flex items-center gap-2 text-sm font-semibold">
                  {heading.letter ? (
                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#2c3d72] text-xs text-white">{heading.letter}</span>
                  ) : null}
                  {heading.title}
                </h2>
                {group.map((question) => {
                  const current = assigned.get(question.id);
                  return (
                    <div key={question.id} className="grid gap-2 rounded-xl border border-[#e6eef8] p-3 md:grid-cols-[auto_1fr_7rem]">
                      <label className="flex items-start gap-2 text-sm md:col-span-2">
                        <input type="checkbox" name="questionId" value={question.id} defaultChecked={Boolean(current)} className="mt-1" />
                        <span>
                          <span className="font-medium">{question.questionText}</span>
                          <span className="mt-1 block text-xs text-[#8aa0b8]">
                            {question.code} · {typeLabel[question.type]}
                          </span>
                        </span>
                      </label>
                      <input name={`order_${question.id}`} type="number" defaultValue={current?.order ?? question.orderHint} className="h-10 rounded-lg border border-[#d9e2ef] px-3 text-sm" aria-label="Order" />
                      <label className="flex items-center gap-2 text-sm">
                        <input type="checkbox" name={`required_${question.id}`} defaultChecked={current?.isRequired ?? question.isRequired} /> Required
                      </label>
                      <input
                        name={`text_${question.id}`}
                        defaultValue={current?.questionTextOverride ?? ""}
                        placeholder="Custom text for this product"
                        className="rounded-lg border border-[#d9e2ef] px-3 py-2 text-sm md:col-span-2"
                      />
                    </div>
                  );
                })}
              </div>
            );
          })}
          <Button type="submit">Save arrangement</Button>
        </form>
      </Card>
    </>
  );
}
