import type { CriteriaGroup, MarketFormat, QuestionType } from "@prisma/client";

export const formatLabel: Record<MarketFormat, string> = {
  lokal: "ABN / Local",
  global: "OEM",
};

export const publicFormatLabel: Record<MarketFormat, string> = formatLabel;

export const criteriaOrder: CriteriaGroup[] = ["quality", "delivery", "service", "general"];

export const criteriaHeading: Record<CriteriaGroup, { letter: string; title: string }> = {
  quality: { letter: "A", title: "PRODUCT" },
  delivery: { letter: "B", title: "DELIVERY TIME & SHIPPING DOCUMENTATION" },
  service: { letter: "C", title: "SERVICES" },
  general: { letter: "", title: "OTHER" },
};

export const criteriaLabel: Record<CriteriaGroup, string> = {
  quality: "A. PRODUCT",
  delivery: "B. DELIVERY TIME & SHIPPING DOCUMENTATION",
  service: "C. SERVICES",
  general: "Other",
};

export const criteriaTitle: Record<CriteriaGroup, string> = criteriaLabel;

export const typeLabel: Record<QuestionType, string> = {
  scale: "Rating scale",
  single_choice: "Single choice",
  multiple_choice: "Multiple choice",
  text_field: "Short text",
  text_area: "Long text",
  checkbox: "Checkbox",
};

export const scaleOptions = [
  { text: "Excellent", value: "A", score: 50 },
  { text: "Very Good", value: "B", score: 40 },
  { text: "Good", value: "C", score: 30 },
  { text: "Fair", value: "D", score: 20 },
  { text: "Poor", value: "E", score: 10 },
] as const;

export const scoreBands = [
  { label: "EXCELLENT", rule: "50 ≥ x ≥ 42" },
  { label: "VERY GOOD", rule: "42 > x ≥ 34" },
  { label: "GOOD", rule: "34 > x ≥ 26" },
  { label: "FAIR", rule: "26 > x ≥ 18" },
  { label: "POOR", rule: "18 > x ≥ 10" },
] as const;

export function statusLabel(status: string) {
  if (status === "reviewed") return "Reviewed";
  return "Submitted";
}
