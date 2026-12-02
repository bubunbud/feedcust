"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { CriteriaGroup, QuestionType } from "@prisma/client";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";
import { codePattern } from "@/lib/utils";

const types: QuestionType[] = ["scale", "single_choice", "multiple_choice", "text_field", "text_area", "checkbox"];
const criteria: CriteriaGroup[] = ["quality", "delivery", "service", "general"];

type OptionInput = { text: string; value: string; score: number | null };

function readQuestion(formData: FormData) {
  const code = String(formData.get("code") ?? "").trim();
  const section = String(formData.get("section") ?? "").trim();
  const questionText = String(formData.get("questionText") ?? "").trim();
  const helpText = String(formData.get("helpText") ?? "").trim() || null;
  const type = String(formData.get("type") ?? "") as QuestionType;
  const group = String(formData.get("criteria") ?? "") as CriteriaGroup;
  const isRequired = formData.get("isRequired") === "on";
  const allowNa = formData.get("allowNa") === "on";
  const scored = formData.get("scored") === "on";
  const orderHint = Number(formData.get("orderHint") ?? 0) || 0;
  if (!codePattern(code)) return { error: "A question code may contain only letters, numbers, and hyphens." };
  if (!questionText) return { error: "The question text is required." };
  if (!types.includes(type)) return { error: "That answer type is not recognized." };
  if (!criteria.includes(group)) return { error: "That category is not recognized." };

  let options: OptionInput[] = [];
  if (type === "scale" || type === "single_choice" || type === "multiple_choice") {
    try {
      const parsed = JSON.parse(String(formData.get("optionsJson") ?? "[]")) as OptionInput[];
      options = parsed
        .map((option) => {
          const raw = option.score as number | string | null | undefined;
          const score = raw == null || raw === "" ? null : Number(raw);
          return {
            text: String(option.text ?? "").trim(),
            value: String(option.value ?? "").trim(),
            score,
          };
        })
        .filter((option) => option.text && option.value);
    } catch {
      return { error: "The choice list could not be read." };
    }
    if (!options.length) return { error: "Add at least one choice." };
    if (options.some((option) => option.score != null && Number.isNaN(option.score))) return { error: "A choice score must be a number." };
  }

  return { data: { code, section, questionText, helpText, type, criteria: group, isRequired, allowNa, scored, orderHint, options } };
}

async function writeOptions(questionId: string, options: OptionInput[]) {
  await prisma.questionOption.deleteMany({ where: { questionId } });
  if (!options.length) return;
  await prisma.questionOption.createMany({
    data: options.map((option, index) => ({
      questionId,
      optionText: option.text,
      optionValue: option.value,
      score: option.score,
      order: index + 1,
    })),
  });
}

export async function createQuestion(formData: FormData) {
  const user = await requirePermission("questions.write");
  const parsed = readQuestion(formData);
  if ("error" in parsed) return parsed;
  const { options, ...data } = parsed.data;
  const exists = await prisma.question.findUnique({ where: { code: data.code } });
  if (exists && !exists.deletedAt) return { error: "That question code is already in use." };
  const question = exists
    ? await prisma.question.update({ where: { id: exists.id }, data: { ...data, deletedAt: null, createdById: user.id } })
    : await prisma.question.create({ data: { ...data, createdById: user.id } });
  await writeOptions(question.id, options);
  await writeAudit(user.id, "Create question", "Question", question.id, { code: question.code });
  revalidatePath("/pertanyaan");
  redirect(`/pertanyaan/${question.id}`);
}

export async function updateQuestion(formData: FormData) {
  const user = await requirePermission("questions.write");
  const id = String(formData.get("id") ?? "");
  const parsed = readQuestion(formData);
  if ("error" in parsed) return parsed;
  const { options, ...data } = parsed.data;
  const clash = await prisma.question.findFirst({ where: { code: data.code, NOT: { id } } });
  if (clash) return { error: "That question code is already in use." };
  const question = await prisma.question.update({ where: { id }, data });
  await writeOptions(id, options);
  await writeAudit(user.id, "Update question", "Question", question.id, { code: question.code });
  revalidatePath("/pertanyaan");
  revalidatePath(`/pertanyaan/${id}`);
  redirect(`/pertanyaan/${id}`);
}

export async function archiveQuestion(formData: FormData) {
  const user = await requirePermission("questions.write");
  const id = String(formData.get("id") ?? "");
  const question = await prisma.question.update({ where: { id }, data: { deletedAt: new Date() } });
  await writeAudit(user.id, "Archive question", "Question", question.id, { code: question.code });
  revalidatePath("/pertanyaan");
  redirect("/pertanyaan");
}
