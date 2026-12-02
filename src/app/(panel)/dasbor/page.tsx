import Link from "next/link";
import { CategoryChart } from "@/components/category-chart";
import { Badge, Card, PageHeader, categoryTone } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { evaluationOf } from "@/lib/report";
import { customerLabel } from "@/lib/utils";
import { requirePermission } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  await requirePermission("menu.dashboard");
  const year = new Date().getFullYear();
  const [products, questions, questionnaires, submissions, latest] = await Promise.all([
    prisma.product.count({ where: { deletedAt: null, isActive: true } }),
    prisma.question.count({ where: { deletedAt: null } }),
    prisma.questionnaire.count({ where: { deletedAt: null, isActive: true } }),
    prisma.submission.count({ where: { periodYear: year } }),
    prisma.submission.findMany({
      take: 6,
      orderBy: { submittedAt: "desc" },
      include: { questionnaire: true, answers: { include: { question: true } } },
    }),
  ]);

  const scored = latest.map((item) => evaluationOf(item).category).filter((item): item is string => Boolean(item));
  const counts = new Map<string, number>();
  for (const category of scored) counts.set(category, (counts.get(category) ?? 0) + 1);
  const chart = ["EXCELLENT", "VERY GOOD", "GOOD", "FAIR", "POOR"].map((name) => ({ name, jumlah: counts.get(name) ?? 0 }));

  return (
    <>
      <PageHeader title="Dashboard" description={`Customer satisfaction summary for ${year}.`} />
      <div className="grid gap-4 md:grid-cols-4">
        {[
          ["Responses this year", submissions],
          ["Active questionnaires", questionnaires],
          ["Active products", products],
          ["Questions", questions],
        ].map(([label, value]) => (
          <Card key={String(label)}>
            <p className="text-sm text-[#5c6b84]">{label}</p>
            <p className="mt-2 text-3xl font-semibold">{value}</p>
          </Card>
        ))}
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <Card>
          <h2 className="mb-4 text-sm font-semibold">Latest responses</h2>
          <div className="space-y-3">
            {latest.map((item) => {
              const category = evaluationOf(item).category;
              return (
                <Link key={item.id} href={`/jawaban/${item.id}`} className="flex items-center justify-between gap-3 rounded-xl border border-[#eef3f8] px-3 py-2 text-sm hover:bg-[#f7f9fd]">
                  <span>
                    <span className="block font-medium">{customerLabel(item.customerName, item.country)}</span>
                    <span className="text-xs text-[#8aa0b8]">
                      {item.submissionCode} · {item.questionnaire.name}
                    </span>
                  </span>
                  {category ? <Badge tone={categoryTone(category)}>{category}</Badge> : <Badge>Not scored</Badge>}
                </Link>
              );
            })}
            {latest.length === 0 ? <p className="text-sm text-[#8aa0b8]">No responses yet.</p> : null}
          </div>
        </Card>
        <Card>
          <h2 className="mb-4 text-sm font-semibold">Category of the latest six responses</h2>
          <CategoryChart data={chart} />
        </Card>
      </div>
    </>
  );
}
