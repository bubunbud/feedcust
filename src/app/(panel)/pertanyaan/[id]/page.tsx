import { notFound } from "next/navigation";
import { ConfirmArchive } from "@/components/confirm-archive";
import { QuestionEditor } from "@/components/question-editor";
import { Card, PageHeader } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { can } from "@/lib/access";
import { requirePermission } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function QuestionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePermission("menu.questions");
  const { id } = await params;
  const question = await prisma.question.findFirst({
    where: { id, deletedAt: null },
    include: { options: { orderBy: { order: "asc" } }, assignments: { include: { product: true } } },
  });
  if (!question) notFound();
  const canWrite = await can(user.role, "questions.write");

  return (
    <>
      <PageHeader title={question.code} description={`Assigned to ${question.assignments.length} ${question.assignments.length === 1 ? "product" : "products"}.`} />
      <div className="grid gap-4 lg:grid-cols-[1fr_260px]">
        <Card>
          {canWrite ? (
            <QuestionEditor
              id={question.id}
              initial={{
                code: question.code,
                section: question.section,
                questionText: question.questionText,
                helpText: question.helpText ?? "",
                type: question.type,
                criteria: question.criteria,
                isRequired: question.isRequired,
                allowNa: question.allowNa,
                scored: question.scored,
                orderHint: question.orderHint,
                options: question.options.map((option) => ({ text: option.optionText, value: option.optionValue, score: option.score })),
              }}
            />
          ) : (
            <p>{question.questionText}</p>
          )}
        </Card>
        <Card className="space-y-3">
          <h2 className="text-sm font-semibold">Used by products</h2>
          <ul className="space-y-1 text-sm">
            {question.assignments.map((item) => (
              <li key={item.id}>{item.product.name}</li>
            ))}
            {question.assignments.length === 0 ? <li className="text-[#8aa0b8]">Not assigned yet.</li> : null}
          </ul>
          {canWrite ? <ConfirmArchive kind="question" id={question.id} /> : null}
        </Card>
      </div>
    </>
  );
}
