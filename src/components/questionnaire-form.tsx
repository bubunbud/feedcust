"use client";

import { useState } from "react";
import { createQuestionnaire, updateQuestionnaire } from "@/actions/questionnaires";
import { Button, ErrorList, Field, Input, Select, Textarea } from "@/components/ui";
import { criteriaHeading, criteriaOrder, formatLabel } from "@/lib/labels";
import type { CriteriaGroup } from "@prisma/client";

type ProductChoice = { id: string; name: string; code: string; market: "lokal" | "global" };
type QuestionChoice = { id: string; code: string; questionText: string; criteria: CriteriaGroup };

export function QuestionnaireForm({
  id,
  products,
  questions,
  initial,
}: {
  id?: string;
  products: ProductChoice[];
  questions: QuestionChoice[];
  initial?: {
    code: string;
    name: string;
    format: "lokal" | "global";
    buyerLabel: string;
    instruction: string;
    weightQuality: number;
    weightDelivery: number;
    weightService: number;
    isActive: boolean;
    productIds: { id: string; order: number }[];
    questionIds: { id: string; order: number }[];
  };
}) {
  const [error, setError] = useState("");
  const selectedProducts = new Map(initial?.productIds.map((item) => [item.id, item.order]));
  const selectedQuestions = new Map(initial?.questionIds.map((item) => [item.id, item.order]));

  return (
    <form
      action={async (formData) => {
        const result = id ? await updateQuestionnaire(formData) : await createQuestionnaire(formData);
        if (result?.error) setError(result.error);
      }}
      className="space-y-6"
    >
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <ErrorList errors={error ? [error] : []} />
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Code" hint="Becomes part of the link /f/code.">
          <Input name="code" defaultValue={initial?.code} required placeholder="oem-global" />
        </Field>
        <Field label="Name">
          <Input name="name" defaultValue={initial?.name} required />
        </Field>
        <Field label="Format">
          <Select name="format" defaultValue={initial?.format ?? "global"}>
            <option value="global">{formatLabel.global}</option>
            <option value="lokal">{formatLabel.lokal}</option>
          </Select>
        </Field>
        <Field label="Buyer label">
          <Input name="buyerLabel" defaultValue={initial?.buyerLabel ?? "Buyer"} />
        </Field>
      </div>
      <Field label="Instructions for the respondent">
        <Textarea name="instruction" defaultValue={initial?.instruction} required className="min-h-28" />
      </Field>
      <div className="grid gap-4 md:grid-cols-3">
        <Field label="Weight A. Product (%)">
          <Input name="weightQuality" type="number" defaultValue={initial?.weightQuality ?? 40} />
        </Field>
        <Field label="Weight B. Delivery (%)">
          <Input name="weightDelivery" type="number" defaultValue={initial?.weightDelivery ?? 30} />
        </Field>
        <Field label="Weight C. Services (%)">
          <Input name="weightService" type="number" defaultValue={initial?.weightService ?? 30} />
        </Field>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="isActive" defaultChecked={initial?.isActive ?? true} /> Active and open for customers to fill in
      </label>

      <div>
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#2c3d72] text-xs text-white">A</span>
          PRODUCT
        </h2>
        <p className="mb-3 mt-2 text-xs text-[#8aa0b8]">Products scored under category A. Their questions come from the product master. Customers can mark N/A when they did not buy a product.</p>
        <div className="space-y-2">
          {products.map((product) => (
            <label key={product.id} className="grid items-center gap-2 rounded-lg border border-[#e6eef8] px-3 py-2 text-sm md:grid-cols-[auto_1fr_7rem_8rem]">
              <input type="checkbox" name="productId" value={product.id} defaultChecked={selectedProducts.has(product.id)} />
              <span>
                {product.name} <span className="text-[#8aa0b8]">({product.code})</span>
              </span>
              <span className="text-xs text-[#5c6b84]">{formatLabel[product.market]}</span>
              <Input name={`productOrder_${product.id}`} type="number" defaultValue={selectedProducts.get(product.id) ?? 0} aria-label={`Order ${product.name}`} />
            </label>
          ))}
        </div>
      </div>

      <div className="space-y-5">
        <div>
          <h2 className="text-sm font-semibold">Shared questions</h2>
          <p className="mt-1 text-xs text-[#8aa0b8]">Answered once for the whole questionnaire. Group them under categories B and C. Category A questions belong on the product, unless they are answered only once.</p>
        </div>
        {criteriaOrder.map((criteria) => {
          const group = questions.filter((question) => question.criteria === criteria);
          if (group.length === 0) return null;
          const heading = criteriaHeading[criteria];
          return (
            <div key={criteria}>
              <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold">
                {heading.letter ? (
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#2c3d72] text-xs text-white">{heading.letter}</span>
                ) : null}
                {heading.title}
              </h3>
              <div className="space-y-2">
                {group.map((question) => (
                  <label key={question.id} className="grid items-center gap-2 rounded-lg border border-[#e6eef8] px-3 py-2 text-sm md:grid-cols-[auto_1fr_8rem]">
                    <input type="checkbox" name="questionId" value={question.id} defaultChecked={selectedQuestions.has(question.id)} />
                    <span>
                      {question.questionText} <span className="text-[#8aa0b8]">({question.code})</span>
                    </span>
                    <Input name={`questionOrder_${question.id}`} type="number" defaultValue={selectedQuestions.get(question.id) ?? 0} aria-label={`Order ${question.code}`} />
                  </label>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <Button type="submit">{id ? "Save questionnaire" : "Create questionnaire"}</Button>
    </form>
  );
}
