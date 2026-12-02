import Link from "next/link";
import { Badge, Card, PageHeader, categoryTone } from "@/components/ui";
import { scoreBands } from "@/lib/labels";
import { prisma } from "@/lib/prisma";
import { loadSubmissions, toDistributionRow } from "@/lib/report";
import { formatScore, meanRounded, categoryOf } from "@/lib/scoring";
import { requirePermission } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function ReportPage({ searchParams }: { searchParams: Promise<{ kuesioner?: string; tahun?: string }> }) {
  await requirePermission("reports.read");
  const { kuesioner, tahun } = await searchParams;
  const year = tahun ? Number(tahun) : new Date().getFullYear();
  const [forms, submissions] = await Promise.all([
    prisma.questionnaire.findMany({ where: { deletedAt: null }, orderBy: { name: "asc" } }),
    loadSubmissions({ questionnaireId: kuesioner || undefined, year: Number.isInteger(year) ? year : undefined }),
  ]);
  const rows = submissions.map(toDistributionRow);
  const quality = meanRounded(rows.map((row) => row.quality).filter((value): value is number => value != null), 2);
  const delivery = meanRounded(rows.map((row) => row.delivery).filter((value): value is number => value != null), 2);
  const service = meanRounded(rows.map((row) => row.service).filter((value): value is number => value != null), 2);
  const evaluation = meanRounded(rows.map((row) => row.evaluation).filter((value): value is number => value != null), 3);
  const exportQuery = new URLSearchParams();
  if (kuesioner) exportQuery.set("kuesioner", kuesioner);
  if (Number.isInteger(year)) exportQuery.set("tahun", String(year));

  return (
    <>
      <PageHeader
        title="Distribution report"
        description="The final score is 40% quality + 30% delivery + 30% service, unless the questionnaire weights are changed. Criterion averages are rounded to two decimals before the weights are applied."
        action={
          <a href={`/api/laporan/ekspor?${exportQuery.toString()}`} className="inline-flex h-10 items-center rounded-lg bg-[#2c3d72] px-3 text-sm font-medium text-white">
            Download Excel
          </a>
        }
      />
      <form className="mb-4 flex flex-wrap gap-2">
        <select name="kuesioner" defaultValue={kuesioner ?? ""} className="h-10 rounded-lg border border-[#d9e2ef] px-3 text-sm">
          <option value="">All questionnaires</option>
          {forms.map((form) => (
            <option key={form.id} value={form.id}>
              {form.name}
            </option>
          ))}
        </select>
        <input name="tahun" defaultValue={Number.isInteger(year) ? year : ""} className="h-10 w-28 rounded-lg border border-[#d9e2ef] px-3 text-sm" />
        <button className="h-10 rounded-lg border border-[#d9e2ef] bg-white px-3 text-sm">Show</button>
      </form>
      <div className="overflow-x-auto rounded-2xl border border-[#e6eef8] bg-white">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-[#f7f9fd] text-[#5c6b84]">
            <tr>
              <th className="px-4 py-3 font-medium">No.</th>
              <th className="px-4 py-3 font-medium">Customer</th>
              <th className="px-4 py-3 font-medium">Quality (A)</th>
              <th className="px-4 py-3 font-medium">Delivery (B)</th>
              <th className="px-4 py-3 font-medium">Service (C)</th>
              <th className="px-4 py-3 font-medium">Evaluation</th>
              <th className="px-4 py-3 font-medium">Category</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row.id} className="border-t border-[#eef3f8]">
                <td className="px-4 py-3">{index + 1}</td>
                <td className="px-4 py-3">
                  <Link href={`/jawaban/${row.id}`} className="font-medium text-[#2c3d72]">
                    {row.customer}
                  </Link>
                  <p className="text-xs text-[#8aa0b8]">{row.questionnaire}</p>
                </td>
                <td className="px-4 py-3">{formatScore(row.quality, 2)}</td>
                <td className="px-4 py-3">{formatScore(row.delivery, 2)}</td>
                <td className="px-4 py-3">{formatScore(row.service, 2)}</td>
                <td className="px-4 py-3">{formatScore(row.evaluation, 3)}</td>
                <td className="px-4 py-3">{row.category ? <Badge tone={categoryTone(row.category)}>{row.category}</Badge> : "—"}</td>
              </tr>
            ))}
            <tr className="border-t border-[#e6eef8] bg-[#f7f9fd] font-semibold">
              <td className="px-4 py-3" />
              <td className="px-4 py-3">Average</td>
              <td className="px-4 py-3">{formatScore(quality, 2)}</td>
              <td className="px-4 py-3">{formatScore(delivery, 2)}</td>
              <td className="px-4 py-3">{formatScore(service, 2)}</td>
              <td className="px-4 py-3">{formatScore(evaluation, 3)}</td>
              <td className="px-4 py-3">{categoryOf(evaluation) ?? ""}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <Card className="mt-4">
        <h2 className="font-semibold">Score conclusion</h2>
        <ul className="mt-2 space-y-1 text-sm text-[#5c6b84]">
          {scoreBands.map((band) => (
            <li key={band.label}>
              {band.label} = {band.rule}
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}
