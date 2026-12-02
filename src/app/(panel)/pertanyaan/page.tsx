import Link from "next/link";
import { Badge, PageHeader } from "@/components/ui";
import { criteriaHeading, criteriaLabel, criteriaOrder, typeLabel } from "@/lib/labels";
import { prisma } from "@/lib/prisma";
import { can } from "@/lib/access";
import { requirePermission } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function QuestionsPage({ searchParams }: { searchParams: Promise<{ q?: string; criteria?: string }> }) {
  const user = await requirePermission("menu.questions");
  const { q, criteria } = await searchParams;
  const canWrite = await can(user.role, "questions.write");
  const questions = await prisma.question.findMany({
    where: {
      deletedAt: null,
      ...(criteria ? { criteria: criteria as "quality" } : {}),
      ...(q
        ? { OR: [{ questionText: { contains: q, mode: "insensitive" } }, { code: { contains: q, mode: "insensitive" } }] }
        : {}),
    },
    orderBy: [{ criteria: "asc" }, { orderHint: "asc" }],
    include: { _count: { select: { assignments: true } } },
  });

  return (
    <>
      <PageHeader
        title="Question bank"
        description="Each question belongs to one form category: A. PRODUCT, B. DELIVERY TIME & SHIPPING DOCUMENTATION, or C. SERVICES. Category A is assigned per product. Categories B and C are assigned once on the questionnaire."
        action={canWrite ? <Link href="/pertanyaan/baru" className="inline-flex h-10 items-center rounded-lg bg-[#2c3d72] px-3 text-sm font-medium text-white">New question</Link> : null}
      />
      <form className="mb-4 flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Search code or text" className="h-10 rounded-lg border border-[#d9e2ef] px-3 text-sm" />
        <select name="criteria" defaultValue={criteria ?? ""} className="h-10 rounded-lg border border-[#d9e2ef] px-3 text-sm">
          <option value="">All categories</option>
          {criteriaOrder.map((key) => (
            <option key={key} value={key}>
              {criteriaLabel[key]}
            </option>
          ))}
        </select>
        <button className="h-10 rounded-lg border border-[#d9e2ef] bg-white px-3 text-sm">Filter</button>
      </form>
      <div className="space-y-6">
        {criteriaOrder.map((key) => {
          const group = questions.filter((question) => question.criteria === key);
          if (group.length === 0) return null;
          const heading = criteriaHeading[key];
          return (
            <section key={key} className="space-y-2">
              <h2 className="flex items-center gap-2 text-sm font-semibold">
                {heading.letter ? (
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#2c3d72] text-xs text-white">{heading.letter}</span>
                ) : null}
                {heading.title}
              </h2>
              {group.map((question) => (
                <Link key={question.id} href={`/pertanyaan/${question.id}`} className="block rounded-2xl border border-[#e6eef8] bg-white px-4 py-3 hover:border-[#2c3d72]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium">{question.questionText}</p>
                    <Badge>{question._count.assignments} {question._count.assignments === 1 ? "product" : "products"}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-[#8aa0b8]">
                    {question.code} · {typeLabel[question.type]}
                    {question.scored ? " · scored" : ""}
                  </p>
                </Link>
              ))}
            </section>
          );
        })}
      </div>
    </>
  );
}
