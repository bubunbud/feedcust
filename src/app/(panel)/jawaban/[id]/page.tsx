import { notFound } from "next/navigation";
import { reviewSubmission } from "@/actions/submissions";
import { Badge, Button, Card, PageHeader, Select, Textarea, categoryTone } from "@/components/ui";
import { formatScore } from "@/lib/scoring";
import { loadSubmission, presentEvaluation } from "@/lib/report";
import { criteriaHeading, statusLabel } from "@/lib/labels";
import { can } from "@/lib/access";
import { requirePermission } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function AnswerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requirePermission("menu.feedback");
  const { id } = await params;
  const submission = await loadSubmission(id);
  if (!submission) notFound();
  const view = presentEvaluation(submission);
  const canReview = await can(user.role, "submissions.review");

  return (
    <>
      <PageHeader
        title={view.customer}
        description={`${submission.submissionCode} · ${view.questionnaire} · ${view.year} · ${statusLabel(submission.status)}`}
        action={view.evaluation.category ? <Badge tone={categoryTone(view.evaluation.category)}>{view.evaluation.category}</Badge> : null}
      />
      <div className="grid gap-4 lg:grid-cols-3">
        <Card>
          <p className="text-xs text-[#8aa0b8]">A. {criteriaHeading.quality.title}</p>
          <p className="text-2xl font-semibold">{formatScore(view.evaluation.quality.average, 2)}</p>
          <p className="text-xs text-[#8aa0b8]">{view.evaluation.quality.count} questions</p>
        </Card>
        <Card>
          <p className="text-xs text-[#8aa0b8]">B. {criteriaHeading.delivery.title}</p>
          <p className="text-2xl font-semibold">{formatScore(view.evaluation.delivery.average, 2)}</p>
          <p className="text-xs text-[#8aa0b8]">{view.evaluation.delivery.count} questions</p>
        </Card>
        <Card>
          <p className="text-xs text-[#8aa0b8]">C. {criteriaHeading.service.title}</p>
          <p className="text-2xl font-semibold">{formatScore(view.evaluation.service.average, 2)}</p>
          <p className="text-xs text-[#8aa0b8]">{view.evaluation.service.count} questions</p>
        </Card>
      </div>
      <Card className="mt-4">
        <p className="text-sm text-[#5c6b84]">
          Evaluasi ({view.weights.quality}% × {formatScore(view.evaluation.quality.average, 2)}) + ({view.weights.delivery}% × {formatScore(view.evaluation.delivery.average, 2)}) + ({view.weights.service}% × {formatScore(view.evaluation.service.average, 2)})
        </p>
        <p className="mt-1 text-3xl font-semibold">{formatScore(view.evaluation.evaluation, 3)}</p>
        {view.evaluation.renormalized ? <p className="mt-2 text-sm text-[#5c4a1a]">A criterion has no response, so the weights were recalculated.</p> : null}
      </Card>

      <div className="mt-4 space-y-4">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#2c3d72] text-xs text-white">A</span>
          {criteriaHeading.quality.title}
        </h2>
        {view.qualityBlocks.map((block) => (
          <Card key={block.name}>
            <h2 className="font-semibold">{block.name}</h2>
            {block.skipped ? <p className="mt-2 text-sm text-[#8aa0b8]">N/A, did not purchase this product.</p> : null}
            {!block.skipped ? (
              <ul className="mt-3 space-y-2 text-sm">
                {block.items.map((item) => (
                  <li key={item.text} className="flex justify-between gap-3 border-t border-[#eef3f8] pt-2">
                    <span>{item.text}</span>
                    <span className="font-medium">{item.na ? "N/A" : item.score}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </Card>
        ))}
        <AnswerList title={`B. ${criteriaHeading.delivery.title}`} items={view.deliveryItems} />
        <AnswerList title={`C. ${criteriaHeading.service.title}`} items={view.serviceItems} />
        {view.otherAnswers.length ? (
          <Card>
            <h2 className="font-semibold">Other response</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {view.otherAnswers.map((item) => (
                <li key={item.text}>
                  <span className="text-[#5c6b84]">{item.text}: </span>
                  {item.value}
                </li>
              ))}
            </ul>
          </Card>
        ) : null}
      </div>

      {canReview ? (
        <Card className="mt-4">
          <h2 className="mb-3 font-semibold">Internal review</h2>
          <form action={reviewSubmission} className="space-y-3">
            <input type="hidden" name="id" value={submission.id} />
            <Select name="status" defaultValue={submission.status}>
              <option value="submitted">Submitted</option>
              <option value="reviewed">Reviewed</option>
            </Select>
            <Textarea name="internalNote" defaultValue={submission.internalNote ?? ""} placeholder="Internal note" />
            <Button type="submit">Save review</Button>
          </form>
        </Card>
      ) : null}
      {submission.customerNote ? <p className="mt-4 text-sm text-[#5c6b84]">Customer comment: {submission.customerNote}</p> : null}
      {submission.contactName || submission.contactEmail ? (
        <p className="mt-1 text-sm text-[#5c6b84]">
          Contact: {submission.contactName} {submission.contactEmail}
        </p>
      ) : null}
    </>
  );
}

function AnswerList({ title, items }: { title: string; items: { text: string; score: number | null; na: boolean }[] }) {
  return (
    <Card>
      <h2 className="font-semibold">{title}</h2>
      <ul className="mt-3 space-y-2 text-sm">
        {items.map((item) => (
          <li key={item.text} className="flex justify-between gap-3 border-t border-[#eef3f8] pt-2">
            <span>{item.text}</span>
            <span className="font-medium">{item.na ? "N/A" : item.score}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
