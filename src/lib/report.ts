import type { CriteriaGroup, QuestionType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { criteriaTitle, formatLabel } from "@/lib/labels";
import { evaluate, type Evaluation, type ScoredAnswer } from "@/lib/scoring";
import { customerLabel } from "@/lib/utils";
import { productScope, sharedScope, type FormOption, type FormQuestion, type FormSection, type PublicForm } from "@/lib/form-types";

const questionInclude = {
  options: { orderBy: { order: "asc" as const } },
};

export async function loadPublicForm(code: string): Promise<PublicForm | null> {
  const questionnaire = await prisma.questionnaire.findFirst({
    where: { code, isActive: true, deletedAt: null },
    include: {
      products: {
        orderBy: { order: "asc" },
        include: {
          product: {
            include: {
              questions: {
                orderBy: { order: "asc" },
                include: { question: { include: questionInclude } },
              },
            },
          },
        },
      },
      questions: {
        orderBy: { order: "asc" },
        include: { question: { include: questionInclude } },
      },
    },
  });
  if (!questionnaire) return null;

  const products = questionnaire.products
    .filter((item) => item.product.isActive && !item.product.deletedAt)
    .map((item) => ({
      productId: item.product.id,
      name: item.product.name,
      questions: item.product.questions
        .filter((link) => !link.question.deletedAt)
        .map((link) => toFormQuestion(link.question, link.questionTextOverride, link.isRequired)),
    }))
    .filter((item) => item.questions.length > 0);

  const shared = questionnaire.questions
    .filter((link) => !link.question.deletedAt)
    .map((link) => toFormQuestion(link.question, null, null));

  const sectionOrder: CriteriaGroup[] = ["delivery", "service", "quality", "general"];
  const sections: FormSection[] = sectionOrder
    .map((criteria) => ({
      criteria,
      title: criteriaTitle[criteria],
      questions: shared.filter((question) => question.criteria === criteria),
    }))
    .filter((section) => section.questions.length > 0);

  return {
    id: questionnaire.id,
    code: questionnaire.code,
    name: questionnaire.name,
    format: questionnaire.format,
    buyerLabel: questionnaire.buyerLabel,
    instruction: questionnaire.instruction,
    products,
    sections,
  };
}

function toFormQuestion(
  question: {
    id: string;
    questionText: string;
    helpText: string | null;
    type: QuestionType;
    criteria: CriteriaGroup;
    isRequired: boolean;
    allowNa: boolean;
    options: { optionText: string; optionValue: string; score: number | null }[];
  },
  textOverride: string | null,
  requiredOverride: boolean | null,
): FormQuestion {
  const options: FormOption[] = question.options.map((option) => ({
    value: option.optionValue,
    text: option.optionText,
    score: option.score,
  }));
  return {
    id: question.id,
    text: textOverride?.trim() || question.questionText,
    help: question.helpText,
    type: question.type,
    criteria: question.criteria,
    required: requiredOverride ?? question.isRequired,
    allowNa: question.allowNa,
    options,
  };
}

const submissionInclude = {
  questionnaire: true,
  submittedBy: true,
  answers: { include: { question: { include: questionInclude }, product: true } },
  skips: { include: { product: true } },
} as const;

export type SubmissionRecord = Awaited<ReturnType<typeof loadSubmissions>>[number];

export async function loadSubmissions(filters: { questionnaireId?: string; year?: number; query?: string }) {
  return prisma.submission.findMany({
    where: {
      ...(filters.questionnaireId ? { questionnaireId: filters.questionnaireId } : {}),
      ...(filters.year ? { periodYear: filters.year } : {}),
      ...(filters.query
        ? {
            OR: [
              { customerName: { contains: filters.query, mode: "insensitive" } },
              { country: { contains: filters.query, mode: "insensitive" } },
              { submissionCode: { contains: filters.query, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    include: submissionInclude,
    orderBy: [{ periodYear: "desc" }, { customerName: "asc" }],
  });
}

export async function loadSubmission(id: string) {
  return prisma.submission.findUnique({
    where: { id },
    include: {
      ...submissionInclude,
      questionnaire: {
        include: {
          products: {
            orderBy: { order: "asc" },
            include: {
              product: {
                include: {
                  questions: {
                    orderBy: { order: "asc" },
                    include: { question: true },
                  },
                },
              },
            },
          },
          questions: { orderBy: { order: "asc" }, include: { question: true } },
        },
      },
    },
  });
}

export function answersForScore(
  answers: { isNa: boolean; score: number | null; question: { criteria: CriteriaGroup; scored: boolean } }[],
): ScoredAnswer[] {
  return answers.map((answer) => ({
    criteria: answer.question.criteria,
    score: answer.score,
    isNa: answer.isNa,
    scored: answer.question.scored,
  }));
}

export function evaluationOf(submission: {
  answers: { isNa: boolean; score: number | null; question: { criteria: CriteriaGroup; scored: boolean } }[];
  questionnaire: { weightQuality: number; weightDelivery: number; weightService: number };
}): Evaluation {
  return evaluate({
    answers: answersForScore(submission.answers),
    weightQuality: submission.questionnaire.weightQuality,
    weightDelivery: submission.questionnaire.weightDelivery,
    weightService: submission.questionnaire.weightService,
  });
}

export type DistributionRow = {
  id: string;
  code: string;
  customer: string;
  year: number;
  questionnaire: string;
  quality: number | null;
  delivery: number | null;
  service: number | null;
  evaluation: number | null;
  category: string | null;
  remarks: string;
  renormalized: boolean;
};

export function toDistributionRow(submission: SubmissionRecord): DistributionRow {
  const score = evaluationOf(submission);
  return {
    id: submission.id,
    code: submission.submissionCode,
    customer: customerLabel(submission.customerName, submission.country),
    year: submission.periodYear,
    questionnaire: submission.questionnaire.name,
    quality: score.quality.average,
    delivery: score.delivery.average,
    service: score.service.average,
    evaluation: score.evaluation,
    category: score.category,
    remarks: submission.internalNote?.trim() || submission.customerNote?.trim() || "",
    renormalized: score.renormalized,
  };
}

export type PresentedEvaluation = {
  customer: string;
  year: number;
  questionnaire: string;
  formatLabel: string;
  evaluation: Evaluation;
  qualityBlocks: { name: string; skipped: boolean; items: { text: string; score: number | null; na: boolean }[] }[];
  deliveryItems: { text: string; score: number | null; na: boolean }[];
  serviceItems: { text: string; score: number | null; na: boolean }[];
  weights: { quality: number; delivery: number; service: number };
  otherAnswers: { text: string; value: string }[];
};

type DetailedSubmission = NonNullable<Awaited<ReturnType<typeof loadSubmission>>>;

export function presentEvaluation(submission: DetailedSubmission): PresentedEvaluation {
  const skipped = new Set(submission.skips.map((skip) => skip.productId));
  const qualityBlocks = submission.questionnaire.products.map((link) => {
    const items = link.product.questions
      .filter((item) => item.question.criteria === "quality")
      .map((item) => {
        const answer = submission.answers.find((row) => row.questionId === item.question.id && row.productId === link.product.id);
        return {
          text: item.questionTextOverride?.trim() || item.question.questionText,
          score: answer?.score ?? null,
          na: !answer || answer.isNa,
        };
      });
    return { name: link.product.name, skipped: skipped.has(link.product.id), items };
  });

  const shared = (criteria: "delivery" | "service") =>
    submission.questionnaire.questions
      .filter((item) => item.question.criteria === criteria)
      .map((item) => {
        const answer = submission.answers.find((row) => row.questionId === item.question.id && row.scopeKey === sharedScope);
        return {
          text: item.question.questionText,
          score: answer?.score ?? null,
          na: !answer || answer.isNa,
        };
      });

  const otherAnswers = submission.answers
    .filter((answer) => answer.question.criteria === "general" || !answer.question.scored)
    .map((answer) => ({
      text: answer.product ? `${answer.product.name}: ${answer.question.questionText}` : answer.question.questionText,
      value: displayAnswer(answer),
    }));

  return {
    customer: customerLabel(submission.customerName, submission.country),
    year: submission.periodYear,
    questionnaire: submission.questionnaire.name,
    formatLabel: formatLabel[submission.questionnaire.format],
    evaluation: evaluationOf(submission),
    qualityBlocks,
    deliveryItems: shared("delivery"),
    serviceItems: shared("service"),
    weights: {
      quality: submission.questionnaire.weightQuality,
      delivery: submission.questionnaire.weightDelivery,
      service: submission.questionnaire.weightService,
    },
    otherAnswers,
  };
}

export function displayAnswer(answer: {
  isNa: boolean;
  optionValue: string | null;
  answerText: string | null;
  answerBoolean: boolean | null;
  answerJson: unknown;
  score: number | null;
  question: { type: QuestionType; options: { optionValue: string; optionText: string }[] };
}) {
  if (answer.isNa) return "N/A";
  if (answer.question.type === "checkbox") return answer.answerBoolean ? "Yes" : "No";
  if (answer.question.type === "multiple_choice") {
    const values = Array.isArray(answer.answerJson) ? answer.answerJson.map(String) : [];
    const labels = values.map((value) => answer.question.options.find((option) => option.optionValue === value)?.optionText ?? value);
    return labels.join(", ") || "—";
  }
  if (answer.question.type === "text_field" || answer.question.type === "text_area") return answer.answerText?.trim() || "—";
  const option = answer.question.options.find((item) => item.optionValue === answer.optionValue);
  const label = option?.optionText ?? answer.optionValue ?? "—";
  return answer.score != null ? `${label} (${answer.score})` : label;
}

export { productScope, sharedScope };
