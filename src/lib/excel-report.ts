import ExcelJS from "exceljs";
import { scoreBands } from "@/lib/labels";
import { formatScore, letterOf, meanRounded, type Evaluation } from "@/lib/scoring";
import type { DistributionRow } from "@/lib/report";

type EvalSheet = {
  customer: string;
  year: number;
  questionnaire: string;
  formatLabel: string;
  evaluation: Evaluation;
  qualityBlocks: { name: string; skipped: boolean; items: { text: string; score: number | null; na: boolean }[] }[];
  deliveryItems: { text: string; score: number | null; na: boolean }[];
  serviceItems: { text: string; score: number | null; na: boolean }[];
  weights: { quality: number; delivery: number; service: number };
};

const navy = "12306C";
const headerFill: ExcelJS.Fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF12306C" } };
const bandFill: ExcelJS.Fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFE7F1FD" } };

function title(cell: ExcelJS.Cell, value: string) {
  cell.value = value;
  cell.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 14 };
  cell.fill = headerFill;
  cell.alignment = { vertical: "middle", horizontal: "left" };
}

export async function buildReportWorkbook(input: {
  title: string;
  rows: DistributionRow[];
  sheets: EvalSheet[];
}) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Feedcust";
  const distribution = workbook.addWorksheet("Distribution table");
  distribution.mergeCells("A1:H2");
  title(distribution.getCell("A1"), input.title);
  distribution.getRow(1).height = 22;
  distribution.getRow(3).values = ["No.", "Customer", "Quality (A)", "Delivery Time (B)", "Service (C)", "Evaluation", "Category", "Remarks"];
  distribution.getRow(3).font = { bold: true, color: { argb: "FFFFFFFF" } };
  distribution.getRow(3).eachCell((cell) => {
    cell.fill = headerFill;
    cell.alignment = { wrapText: true, vertical: "middle" };
  });
  input.rows.forEach((row, index) => {
    const line = distribution.addRow([
      index + 1,
      row.customer,
      row.quality,
      row.delivery,
      row.service,
      row.evaluation,
      row.category ?? "",
      row.remarks,
    ]);
    line.getCell(3).numFmt = "0.00";
    line.getCell(4).numFmt = "0.00";
    line.getCell(5).numFmt = "0.00";
    line.getCell(6).numFmt = "0.000";
  });
  const average = distribution.addRow([
    "",
    "Average",
    meanRounded(input.rows.map((row) => row.quality).filter((value): value is number => value != null), 2),
    meanRounded(input.rows.map((row) => row.delivery).filter((value): value is number => value != null), 2),
    meanRounded(input.rows.map((row) => row.service).filter((value): value is number => value != null), 2),
    meanRounded(input.rows.map((row) => row.evaluation).filter((value): value is number => value != null), 3),
    "",
    "",
  ]);
  average.font = { bold: true };
  average.getCell(3).numFmt = "0.00";
  average.getCell(4).numFmt = "0.00";
  average.getCell(5).numFmt = "0.00";
  average.getCell(6).numFmt = "0.000";

  const noteRow = distribution.rowCount + 2;
  distribution.getCell(`B${noteRow}`).value = "Score conclusion";
  distribution.getCell(`B${noteRow}`).font = { bold: true };
  distribution.getCell(`B${noteRow + 1}`).value =
    "Customer satisfaction is measured from the final evaluation using the categories below. Formula: (quality weight × A) + (delivery weight × B) + (service weight × C).";
  scoreBands.forEach((band, index) => {
    distribution.getCell(`B${noteRow + 2 + index}`).value = `${index + 1}. ${band.label} = ${band.rule}`;
  });
  distribution.columns = [
    { width: 8 },
    { width: 42 },
    { width: 16 },
    { width: 20 },
    { width: 16 },
    { width: 16 },
    { width: 16 },
    { width: 36 },
  ];

  const criteria = workbook.addWorksheet("Criteria");
  criteria.mergeCells("A1:F2");
  title(criteria.getCell("A1"), "CUSTOMER SATISFACTION SCORING CRITERIA");
  criteria.getCell("A4").value = "1. Method: Questionnaire";
  criteria.getCell("A6").value = "2. Choice scores";
  criteria.getCell("A7").value = "A = 50";
  criteria.getCell("B7").value = "B = 40";
  criteria.getCell("C7").value = "C = 30";
  criteria.getCell("D7").value = "D = 20";
  criteria.getCell("E7").value = "E = 10";
  criteria.getCell("A9").value = "3. Final evaluation = (quality weight × quality average) + (delivery weight × delivery average) + (service weight × service average)";
  criteria.getCell("A11").value = "Criterion averages are rounded to 2 decimals before the weights are applied. N/A answers and products the customer did not buy are excluded.";
  criteria.getCell("A13").value = "Conclusion";
  scoreBands.forEach((band, index) => {
    criteria.getCell(`A${14 + index}`).value = `${band.label} = ${band.rule}`;
  });
  criteria.columns = [{ width: 36 }, { width: 16 }, { width: 16 }, { width: 16 }, { width: 16 }, { width: 16 }];

  const used = new Set<string>(["Distribution table", "Criteria"]);
  for (const sheet of input.sheets) {
    const name = uniqueSheetName(sheet.customer, used);
    const ws = workbook.addWorksheet(name);
    writeEvaluationSheet(ws, sheet);
  }

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}

function writeEvaluationSheet(ws: ExcelJS.Worksheet, sheet: EvalSheet) {
  ws.mergeCells("A1:F2");
  title(ws.getCell("A1"), "PT. SUGIH INSTRUMENDO ABADI — CUSTOMER SATISFACTION EVALUATION");
  ws.getCell("A4").value = "Customer";
  ws.getCell("B4").value = sheet.customer;
  ws.getCell("A5").value = "Period";
  ws.getCell("B5").value = sheet.year;
  ws.getCell("D4").value = sheet.questionnaire;
  ws.getCell("D5").value = sheet.formatLabel;
  let row = 7;
  row = writeBlock(ws, row, "I. Quality products criteria", sheet.qualityBlocks.flatMap((block) => {
    if (block.skipped) return [{ text: `${block.name} — N/A`, score: null, na: true, heading: true }];
    return [{ text: block.name, score: null, na: false, heading: true }, ...block.items.map((item) => ({ ...item, heading: false }))];
  }));
  row = writeSummary(ws, row, sheet.evaluation.quality);
  row += 1;
  row = writeBlock(ws, row, "II. Delivery time and shipping documentation criteria", sheet.deliveryItems.map((item) => ({ ...item, heading: false })));
  row = writeSummary(ws, row, sheet.evaluation.delivery);
  row += 1;
  row = writeBlock(ws, row, "III. Services criteria", sheet.serviceItems.map((item) => ({ ...item, heading: false })));
  row = writeSummary(ws, row, sheet.evaluation.service);
  row += 2;
  ws.getCell(`A${row}`).value = "Total score";
  ws.getCell(`B${row}`).value = `(${sheet.weights.quality}% × ${formatScore(sheet.evaluation.quality.average, 2)}) + (${sheet.weights.delivery}% × ${formatScore(sheet.evaluation.delivery.average, 2)}) + (${sheet.weights.service}% × ${formatScore(sheet.evaluation.service.average, 2)})`;
  row += 1;
  ws.getCell(`A${row}`).value = "Evaluation";
  ws.getCell(`B${row}`).value = sheet.evaluation.evaluation;
  ws.getCell(`B${row}`).numFmt = "0.000";
  ws.getCell(`B${row}`).font = { bold: true };
  row += 1;
  ws.getCell(`A${row}`).value = "Conclusion";
  ws.getCell(`B${row}`).value = sheet.evaluation.category ?? "—";
  ws.getCell(`B${row}`).font = { bold: true };
  if (sheet.evaluation.renormalized) {
    row += 1;
    ws.getCell(`A${row}`).value = "Note: a criterion has no response, so the weights were recalculated from the criteria that were answered.";
  }
  ws.columns = [{ width: 62 }, { width: 18 }, { width: 12 }, { width: 28 }, { width: 18 }, { width: 18 }];
}

function writeBlock(
  ws: ExcelJS.Worksheet,
  start: number,
  heading: string,
  items: { text: string; score: number | null; na: boolean; heading: boolean }[],
) {
  ws.mergeCells(`A${start}:F${start}`);
  ws.getCell(`A${start}`).value = heading;
  ws.getCell(`A${start}`).font = { bold: true, color: { argb: "FF12306C" } };
  ws.getCell(`A${start}`).fill = bandFill;
  const header = start + 1;
  ws.getRow(header).values = ["Question", "Score", "Letter", "", "", ""];
  ws.getRow(header).font = { bold: true };
  let row = header + 1;
  let number = 1;
  for (const item of items) {
    if (item.heading) {
      ws.getCell(`A${row}`).value = item.text;
      ws.getCell(`A${row}`).font = { bold: true };
    } else {
      ws.getCell(`A${row}`).value = `${number}. ${item.text}`;
      number += 1;
      ws.getCell(`B${row}`).value = item.na ? "N/A" : item.score;
      ws.getCell(`C${row}`).value = item.na ? "" : letterOf(item.score) ?? "";
    }
    row += 1;
  }
  return row;
}

function writeSummary(ws: ExcelJS.Worksheet, row: number, result: Evaluation["quality"]) {
  ws.getCell(`A${row}`).value = "Questions scored";
  ws.getCell(`B${row}`).value = result.count;
  ws.getCell(`A${row + 1}`).value = "Average";
  ws.getCell(`B${row + 1}`).value = result.average;
  ws.getCell(`B${row + 1}`).numFmt = "0.00";
  ws.getCell(`C${row + 1}`).value = `A ${result.tally.A} · B ${result.tally.B} · C ${result.tally.C} · D ${result.tally.D} · E ${result.tally.E}`;
  return row + 2;
}

function uniqueSheetName(name: string, used: Set<string>) {
  const clean = name.replace(/[\\/?*[\]:]/g, " ").trim().slice(0, 28) || "Customer";
  let candidate = clean;
  let index = 2;
  while (used.has(candidate)) {
    const suffix = ` ${index++}`;
    candidate = `${clean.slice(0, 31 - suffix.length)}${suffix}`;
  }
  used.add(candidate);
  return candidate;
}

export type { EvalSheet };
