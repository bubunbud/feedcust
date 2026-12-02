import Link from "next/link";
import { Badge, PageHeader, categoryTone } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { evaluationOf, loadSubmissions } from "@/lib/report";
import { statusLabel } from "@/lib/labels";
import { requirePermission } from "@/lib/session";
import { customerLabel } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AnswersPage({ searchParams }: { searchParams: Promise<{ q?: string; kuesioner?: string; tahun?: string }> }) {
  await requirePermission("menu.feedback");
  const { q, kuesioner, tahun } = await searchParams;
  const year = tahun ? Number(tahun) : undefined;
  const [rows, forms] = await Promise.all([
    loadSubmissions({ query: q, questionnaireId: kuesioner, year: Number.isInteger(year) ? year : undefined }),
    prisma.questionnaire.findMany({ where: { deletedAt: null }, orderBy: { name: "asc" } }),
  ]);

  return (
    <>
      <PageHeader title="Responses" description="Questionnaire results. Each response stores the buyer details and the answers for each product. The score ignores N/A answers." />
      <form className="mb-4 flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Customer or code" className="h-10 rounded-lg border border-[#d9e2ef] px-3 text-sm" />
        <select name="kuesioner" defaultValue={kuesioner ?? ""} className="h-10 rounded-lg border border-[#d9e2ef] px-3 text-sm">
          <option value="">All questionnaires</option>
          {forms.map((form) => (
            <option key={form.id} value={form.id}>
              {form.name}
            </option>
          ))}
        </select>
        <input name="tahun" defaultValue={tahun} placeholder="Year" className="h-10 w-28 rounded-lg border border-[#d9e2ef] px-3 text-sm" />
        <button className="h-10 rounded-lg border border-[#d9e2ef] bg-white px-3 text-sm">Filter</button>
      </form>
      <div className="overflow-hidden rounded-2xl border border-[#e6eef8] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#f7f9fd] text-[#5c6b84]">
            <tr>
              <th className="px-4 py-3 font-medium">Code</th>
              <th className="px-4 py-3 font-medium">Customer</th>
              <th className="px-4 py-3 font-medium">Period</th>
              <th className="px-4 py-3 font-medium">Score</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const score = evaluationOf(row);
              return (
                <tr key={row.id} className="border-t border-[#eef3f8]">
                  <td className="px-4 py-3">
                    <Link href={`/jawaban/${row.id}`} className="font-medium text-[#2c3d72]">
                      {row.submissionCode}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    {customerLabel(row.customerName, row.country)}
                    <p className="text-xs text-[#8aa0b8]">{row.questionnaire.name}</p>
                  </td>
                  <td className="px-4 py-3">{row.periodYear}</td>
                  <td className="px-4 py-3">{score.category ? <Badge tone={categoryTone(score.category)}>{score.category}</Badge> : "—"}</td>
                  <td className="px-4 py-3">{statusLabel(row.status)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
