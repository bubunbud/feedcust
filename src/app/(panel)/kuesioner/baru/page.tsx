import { QuestionnaireForm } from "@/components/questionnaire-form";
import { Card, PageHeader } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function NewQuestionnairePage() {
  await requirePermission("questionnaires.write");
  const [products, questions] = await Promise.all([
    prisma.product.findMany({ where: { deletedAt: null }, orderBy: { name: "asc" } }),
    prisma.question.findMany({ where: { deletedAt: null }, orderBy: [{ criteria: "asc" }, { orderHint: "asc" }] }),
  ]);
  return (
    <>
      <PageHeader title="New questionnaire" description="Assign products and shared questions. The public link uses the questionnaire code." />
      <Card>
        <QuestionnaireForm products={products} questions={questions} />
      </Card>
    </>
  );
}
