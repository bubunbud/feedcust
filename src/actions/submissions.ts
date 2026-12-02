"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { loadPublicForm } from "@/lib/report";
import { productScope, sharedScope, type FormQuestion } from "@/lib/form-types";
import { currentUser, requirePermission } from "@/lib/session";

type StoredAnswer = {
  questionId: string;
  productId: string | null;
  scopeKey: string;
  optionValue: string | null;
  answerText: string | null;
  answerJson: string[] | null;
  answerBoolean: boolean | null;
  isNa: boolean;
  score: number | null;
};

function readOne(formData: FormData, scope: string, question: FormQuestion): { error: string } | { answer: StoredAnswer | null } {
  const key = `${scope}_${question.id}`;
  const base = { questionId: question.id, productId: scope.startsWith("p_") ? scope.slice(2) : null, scopeKey: scope };

  if (question.type === "scale" || question.type === "single_choice") {
    const value = String(formData.get(`choice_${key}`) ?? "");
    if (value === "__na__") return { answer: { ...base, optionValue: null, answerText: null, answerJson: null, answerBoolean: null, isNa: true, score: null } };
    if (!value) {
      if (question.required) return { error: `Required question is not answered: ${question.text}` };
      return { answer: null };
    }
    const option = question.options.find((item) => item.value === value);
    if (!option) return { error: `Unknown option for: ${question.text}` };
    return { answer: { ...base, optionValue: option.value, answerText: null, answerJson: null, answerBoolean: null, isNa: false, score: option.score } };
  }

  if (question.type === "multiple_choice") {
    const values = formData.getAll(`multi_${key}`).map(String).filter(Boolean);
    if (!values.length) {
      if (question.required) return { error: `Select at least one answer: ${question.text}` };
      return { answer: null };
    }
    const known = new Set(question.options.map((option) => option.value));
    if (values.some((value) => !known.has(value))) return { error: `Unknown option for: ${question.text}` };
    return { answer: { ...base, optionValue: null, answerText: null, answerJson: values, answerBoolean: null, isNa: false, score: null } };
  }

  if (question.type === "checkbox") {
    const checked = formData.get(`check_${key}`) === "on";
    if (question.required && !checked) return { error: `This item must be checked: ${question.text}` };
    return { answer: { ...base, optionValue: null, answerText: null, answerJson: null, answerBoolean: checked, isNa: false, score: null } };
  }

  const text = String(formData.get(`text_${key}`) ?? "").trim();
  if (!text) {
    if (question.required) return { error: `This field is required: ${question.text}` };
    return { answer: null };
  }
  return { answer: { ...base, optionValue: null, answerText: text, answerJson: null, answerBoolean: null, isNa: false, score: null } };
}

export async function submitFeedback(formData: FormData) {
  const code = String(formData.get("code") ?? "");
  const form = await loadPublicForm(code);
  if (!form) return { error: "This questionnaire is not available." };

  const customerName = String(formData.get("customerName") ?? "").trim();
  const country = String(formData.get("country") ?? "").trim();
  const contactName = String(formData.get("contactName") ?? "").trim();
  const contactEmail = String(formData.get("contactEmail") ?? "").trim();
  const periodYear = Number(formData.get("periodYear") ?? 0);
  const customerNote = String(formData.get("customerNote") ?? "").trim() || null;
  if (customerName.length < 2) return { error: "Company or buyer name is required." };
  if (!country) return { error: "Country is required." };
  if (!Number.isInteger(periodYear) || periodYear < 2000 || periodYear > 2100) return { error: "The period year is required." };
  if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) return { error: "The contact email is not valid." };

  const skipped = new Set(formData.getAll("skip").map(String));
  const answers: StoredAnswer[] = [];
  for (const product of form.products) {
    if (skipped.has(product.productId)) continue;
    for (const question of product.questions) {
      const parsed = readOne(formData, productScope(product.productId), question);
      if ("error" in parsed) return parsed;
      if (parsed.answer) answers.push(parsed.answer);
    }
  }
  for (const section of form.sections) {
    for (const question of section.questions) {
      const parsed = readOne(formData, sharedScope, question);
      if ("error" in parsed) return parsed;
      if (parsed.answer) answers.push(parsed.answer);
    }
  }

  const user = await currentUser();
  const prefix = `CSQ-${periodYear}-`;
  const latest = await prisma.submission.findFirst({
    where: { submissionCode: { startsWith: prefix } },
    orderBy: { submissionCode: "desc" },
  });
  const sequence = latest ? Number(latest.submissionCode.slice(prefix.length)) : 0;
  const submissionCode = `${prefix}${String(sequence + 1).padStart(6, "0")}`;

  const created = await prisma.submission.create({
    data: {
      questionnaireId: form.id,
      submissionCode,
      customerName,
      country,
      contactName,
      contactEmail,
      periodYear,
      customerNote,
      submittedById: user?.id,
      answers: {
        create: answers.map((answer) => ({
          questionId: answer.questionId,
          productId: answer.productId,
          scopeKey: answer.scopeKey,
          optionValue: answer.optionValue,
          answerText: answer.answerText,
          answerJson: answer.answerJson ?? undefined,
          answerBoolean: answer.answerBoolean,
          isNa: answer.isNa,
          score: answer.score,
        })),
      },
      skips: { create: [...skipped].filter((productId) => form.products.some((product) => product.productId === productId)).map((productId) => ({ productId })) },
    },
  });

  await writeAudit(user?.id, "Submit questionnaire", "Submission", created.id, { code: created.submissionCode, customer: created.customerName });
  revalidatePath("/jawaban");
  revalidatePath("/laporan");
  revalidatePath("/dasbor");
  redirect(`/f/${code}/selesai?kode=${created.submissionCode}`);
}

export async function reviewSubmission(formData: FormData) {
  const user = await requirePermission("submissions.review");
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "") === "reviewed" ? "reviewed" : "submitted";
  const internalNote = String(formData.get("internalNote") ?? "").trim() || null;
  const submission = await prisma.submission.update({ where: { id }, data: { status, internalNote } });
  await writeAudit(user.id, "Review response", "Submission", submission.id, { code: submission.submissionCode, status });
  revalidatePath(`/jawaban/${id}`);
  revalidatePath("/laporan");
  redirect(`/jawaban/${id}`);
}
