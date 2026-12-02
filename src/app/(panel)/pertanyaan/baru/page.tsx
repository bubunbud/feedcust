import { QuestionEditor } from "@/components/question-editor";
import { Card, PageHeader } from "@/components/ui";
import { requirePermission } from "@/lib/session";

export default async function NewQuestionPage() {
  await requirePermission("questions.write");
  return (
    <>
      <PageHeader title="New question" description="The Excellent to Poor scale uses scores 50, 40, 30, 20, and 10, matching the official form." />
      <Card>
        <QuestionEditor />
      </Card>
    </>
  );
}
