"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { MarketFormat } from "@prisma/client";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";
import { codePattern } from "@/lib/utils";

function readQuestionnaire(formData: FormData) {
  const code = String(formData.get("code") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const format = String(formData.get("format") ?? "") as MarketFormat;
  const buyerLabel = String(formData.get("buyerLabel") ?? "").trim() || "Buyer";
  const instruction = String(formData.get("instruction") ?? "").trim();
  const weightQuality = Number(formData.get("weightQuality") ?? 0);
  const weightDelivery = Number(formData.get("weightDelivery") ?? 0);
  const weightService = Number(formData.get("weightService") ?? 0);
  const isActive = formData.get("isActive") === "on";
  const productIds = [...new Set(formData.getAll("productId").map(String))];
  const questionIds = [...new Set(formData.getAll("questionId").map(String))];
  if (!codePattern(code)) return { error: "A questionnaire code may contain only letters, numbers, and hyphens." };
  if (!name || !instruction) return { error: "The questionnaire name and instructions are required." };
  if (format !== "lokal" && format !== "global") return { error: "Choose the ABN/Local or OEM format." };
  const weights = [weightQuality, weightDelivery, weightService];
  if (weights.some((weight) => !Number.isInteger(weight) || weight < 0 || weight > 100)) {
    return { error: "A weight must be a whole number from 0 to 100." };
  }
  if (weights.reduce((total, weight) => total + weight, 0) <= 0) return { error: "The total weight must be greater than zero." };
  return {
    data: { code, name, format, buyerLabel, instruction, weightQuality, weightDelivery, weightService, isActive, productIds, questionIds },
  };
}

async function saveLinks(
  questionnaireId: string,
  productIds: string[],
  questionIds: string[],
  formData: FormData,
) {
  await prisma.$transaction(async (tx) => {
    await tx.questionnaireProduct.deleteMany({ where: { questionnaireId } });
    await tx.questionnaireQuestion.deleteMany({ where: { questionnaireId } });
    if (productIds.length) {
      await tx.questionnaireProduct.createMany({
        data: productIds.map((productId) => ({
          questionnaireId,
          productId,
          order: Number(formData.get(`productOrder_${productId}`) ?? 0) || 0,
        })),
      });
    }
    if (questionIds.length) {
      await tx.questionnaireQuestion.createMany({
        data: questionIds.map((questionId) => ({
          questionnaireId,
          questionId,
          order: Number(formData.get(`questionOrder_${questionId}`) ?? 0) || 0,
        })),
      });
    }
  });
}

export async function createQuestionnaire(formData: FormData) {
  const user = await requirePermission("questionnaires.write");
  const parsed = readQuestionnaire(formData);
  if ("error" in parsed) return parsed;
  const { productIds, questionIds, ...data } = parsed.data;
  const exists = await prisma.questionnaire.findUnique({ where: { code: data.code } });
  if (exists && !exists.deletedAt) return { error: "That questionnaire code is already in use." };
  const questionnaire = exists
    ? await prisma.questionnaire.update({ where: { id: exists.id }, data: { ...data, deletedAt: null, createdById: user.id } })
    : await prisma.questionnaire.create({ data: { ...data, createdById: user.id } });
  await saveLinks(questionnaire.id, productIds, questionIds, formData);
  await writeAudit(user.id, "Create questionnaire", "Questionnaire", questionnaire.id, { code: questionnaire.code });
  revalidatePath("/kuesioner");
  redirect(`/kuesioner/${questionnaire.id}`);
}

export async function updateQuestionnaire(formData: FormData) {
  const user = await requirePermission("questionnaires.write");
  const id = String(formData.get("id") ?? "");
  const parsed = readQuestionnaire(formData);
  if ("error" in parsed) return parsed;
  const { productIds, questionIds, ...data } = parsed.data;
  const clash = await prisma.questionnaire.findFirst({ where: { code: data.code, NOT: { id } } });
  if (clash) return { error: "That questionnaire code is already in use." };
  const questionnaire = await prisma.questionnaire.update({ where: { id }, data });
  await saveLinks(id, productIds, questionIds, formData);
  await writeAudit(user.id, "Update questionnaire", "Questionnaire", questionnaire.id, { code: questionnaire.code });
  revalidatePath("/kuesioner");
  revalidatePath(`/kuesioner/${id}`);
  revalidatePath(`/f/${data.code}`);
  redirect(`/kuesioner/${id}`);
}

export async function archiveQuestionnaire(formData: FormData) {
  const user = await requirePermission("questionnaires.write");
  const id = String(formData.get("id") ?? "");
  const questionnaire = await prisma.questionnaire.update({ where: { id }, data: { deletedAt: new Date(), isActive: false } });
  await writeAudit(user.id, "Archive questionnaire", "Questionnaire", questionnaire.id, { code: questionnaire.code });
  revalidatePath("/kuesioner");
  redirect("/kuesioner");
}
