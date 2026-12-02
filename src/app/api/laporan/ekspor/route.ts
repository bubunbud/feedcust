import { buildReportWorkbook } from "@/lib/excel-report";
import { loadSubmission, loadSubmissions, presentEvaluation, toDistributionRow } from "@/lib/report";
import { requirePermission } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  await requirePermission("reports.read");
  const url = new URL(request.url);
  const questionnaireId = url.searchParams.get("kuesioner") || undefined;
  const yearValue = Number(url.searchParams.get("tahun") ?? new Date().getFullYear());
  const year = Number.isInteger(yearValue) ? yearValue : undefined;
  const submissions = await loadSubmissions({ questionnaireId, year });
  const rows = submissions.map(toDistributionRow);
  const sheets = [];
  for (const row of submissions) {
    const detailed = await loadSubmission(row.id);
    if (detailed) sheets.push(presentEvaluation(detailed));
  }
  const buffer = await buildReportWorkbook({
    title: `QUESTIONNAIRE DISTRIBUTION ${year ?? ""}`.trim(),
    rows,
    sheets,
  });
  return new Response(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="feedcust-distribusi-${year ?? "semua"}.xlsx"`,
    },
  });
}
