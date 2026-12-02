import type { CriteriaGroup, QuestionType } from "@prisma/client";

export type FormOption = {
  value: string;
  text: string;
  score: number | null;
};

export type FormQuestion = {
  id: string;
  text: string;
  help: string | null;
  type: QuestionType;
  criteria: CriteriaGroup;
  required: boolean;
  allowNa: boolean;
  options: FormOption[];
};

export type FormProductBlock = {
  productId: string;
  name: string;
  questions: FormQuestion[];
};

export type FormSection = {
  criteria: CriteriaGroup;
  title: string;
  questions: FormQuestion[];
};

export type PublicForm = {
  id: string;
  code: string;
  name: string;
  format: "lokal" | "global";
  buyerLabel: string;
  instruction: string;
  products: FormProductBlock[];
  sections: FormSection[];
};

export function productScope(productId: string) {
  return `p_${productId}`;
}

export const sharedScope = "shared";
