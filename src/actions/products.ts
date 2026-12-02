"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { MarketFormat } from "@prisma/client";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/session";
import { codePattern } from "@/lib/utils";

function readProduct(formData: FormData) {
  const code = String(formData.get("code") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const market = String(formData.get("market") ?? "") as MarketFormat;
  const isActive = formData.get("isActive") === "on";
  if (!codePattern(code)) return { error: "A product code may contain only letters, numbers, and hyphens." };
  if (!name) return { error: "The product name is required." };
  if (market !== "lokal" && market !== "global") return { error: "Choose a product market format." };
  return { data: { code, name, category, description, market, isActive } };
}

export async function createProduct(formData: FormData) {
  const user = await requirePermission("products.write");
  const parsed = readProduct(formData);
  if ("error" in parsed) return parsed;
  const exists = await prisma.product.findUnique({ where: { code: parsed.data.code } });
  if (exists && !exists.deletedAt) return { error: "That product code is already in use." };
  const product = exists
    ? await prisma.product.update({
        where: { id: exists.id },
        data: { ...parsed.data, deletedAt: null, createdById: user.id },
      })
    : await prisma.product.create({ data: { ...parsed.data, createdById: user.id } });
  await writeAudit(user.id, "Create product", "Product", product.id, { code: product.code, name: product.name });
  revalidatePath("/produk");
  redirect(`/produk/${product.id}`);
}

export async function updateProduct(formData: FormData) {
  const user = await requirePermission("products.write");
  const id = String(formData.get("id") ?? "");
  const parsed = readProduct(formData);
  if ("error" in parsed) return parsed;
  const clash = await prisma.product.findFirst({ where: { code: parsed.data.code, NOT: { id } } });
  if (clash) return { error: "That product code is already in use." };
  const product = await prisma.product.update({ where: { id }, data: parsed.data });
  await writeAudit(user.id, "Update product", "Product", product.id, { code: product.code, name: product.name });
  revalidatePath("/produk");
  revalidatePath(`/produk/${id}`);
  redirect(`/produk/${id}`);
}

export async function archiveProduct(formData: FormData) {
  const user = await requirePermission("products.write");
  const id = String(formData.get("id") ?? "");
  const product = await prisma.product.update({ where: { id }, data: { deletedAt: new Date(), isActive: false } });
  await writeAudit(user.id, "Archive product", "Product", product.id, { code: product.code });
  revalidatePath("/produk");
  redirect("/produk");
}

export async function saveProductQuestions(formData: FormData) {
  const user = await requirePermission("products.write");
  const productId = String(formData.get("productId") ?? "");
  const ids = formData.getAll("questionId").map(String);
  const unique = [...new Set(ids)];
  await prisma.$transaction(async (tx) => {
    await tx.productQuestion.deleteMany({ where: { productId } });
    if (!unique.length) return;
    await tx.productQuestion.createMany({
      data: unique.map((questionId) => ({
        productId,
        questionId,
        order: Number(formData.get(`order_${questionId}`) ?? 0) || 0,
        isRequired: formData.get(`required_${questionId}`) === "on",
        questionTextOverride: String(formData.get(`text_${questionId}`) ?? "").trim() || null,
      })),
    });
  });
  await writeAudit(user.id, "Assign product questions", "Product", productId, { questions: unique.length });
  revalidatePath(`/produk/${productId}`);
  redirect(`/produk/${productId}`);
}
