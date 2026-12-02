"use client";

import { useEffect, useMemo, useState } from "react";
import { submitFeedback } from "@/actions/submissions";
import { Button, Card, ErrorList, Field, Input, Textarea } from "@/components/ui";
import { criteriaHeading, publicFormatLabel } from "@/lib/labels";
import { productScope, sharedScope, type FormQuestion, type FormSection, type PublicForm } from "@/lib/form-types";

type IndexEntry = { id: string; label: string; marker: string; nested: boolean };

export function SatisfactionForm({ form }: { form: PublicForm }) {
  const [error, setError] = useState("");
  const [skipped, setSkipped] = useState<Record<string, boolean>>({});
  const year = new Date().getFullYear();
  const qualitySection = form.sections.find((section) => section.criteria === "quality");
  const categorySections = form.sections.filter((section) => section.criteria !== "quality");
  const sections = useMemo(() => {
    const entries: IndexEntry[] = [{ id: "bagian-identitas", label: "Buyer details", marker: "", nested: false }];
    const hasQuality = form.products.length > 0 || form.sections.some((section) => section.criteria === "quality");
    if (hasQuality) {
      entries.push({ id: "bagian-quality", label: criteriaHeading.quality.title, marker: "A", nested: false });
      form.products.forEach((product, index) => {
        entries.push({ id: `bagian-produk-${product.productId}`, label: product.name, marker: String(index + 1), nested: true });
      });
    }
    for (const section of form.sections) {
      if (section.criteria === "quality") continue;
      const heading = publicCriteriaHeading(section.criteria);
      entries.push({ id: `bagian-${section.criteria}`, label: heading.title, marker: heading.letter, nested: false });
    }
    entries.push({ id: "bagian-catatan", label: "Comments", marker: "", nested: false });
    return entries;
  }, [form]);
  const [active, setActive] = useState(sections[0]?.id ?? "");

  useEffect(() => {
    const onScroll = () => {
      let current = sections[0]?.id ?? "";
      for (const section of sections) {
        const node = document.getElementById(section.id);
        if (node && node.getBoundingClientRect().top <= 140) current = section.id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [sections]);

  function jumpTo(id: string) {
    setActive(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="grid gap-6 md:grid-cols-[240px_1fr]">
      <aside className="h-fit max-h-[calc(100vh-2rem)] overflow-y-auto rounded-2xl border border-[#e6eef8] bg-white p-3 shadow-[0_8px_24px_rgba(44,61,114,0.08)] md:sticky md:top-4">
        <p className="border-b border-[#eef3f8] px-2 pb-2 text-xs font-medium text-[#8aa0b8]">Form sections</p>
        <nav className="mt-2 flex gap-2 overflow-x-auto md:block md:space-y-1">
          {sections.map((section) => {
            const current = active === section.id;
            const parentOfProduct = section.id === "bagian-quality" && active.startsWith("bagian-produk-");
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => jumpTo(section.id)}
                className={`flex min-w-fit items-start gap-2.5 rounded-lg px-2 py-2 text-left text-sm md:w-full md:min-w-0 ${
                  section.nested ? "md:pl-4" : ""
                } ${current ? "bg-[#e4e7f0] font-medium text-[#2c3d72]" : parentOfProduct ? "font-medium text-[#2c3d72]" : "text-[#5c6b84] hover:bg-[#f7f9fd]"}`}
              >
                {section.marker ? (
                  <span
                    className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                      current ? "bg-[#2c3d72] text-white" : "border border-[#d5deea] text-[#8aa0b8]"
                    }`}
                  >
                    {section.marker}
                  </span>
                ) : (
                  <span className="inline-flex h-6 w-6 shrink-0" />
                )}
                <span className="leading-5">{section.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>
    <form
      action={async (formData) => {
        const result = await submitFeedback(formData);
        if (result?.error) setError(result.error);
      }}
      className="min-w-0 space-y-5"
    >
      <input type="hidden" name="code" value={form.code} />
      <ErrorList errors={error ? [error] : []} />
      <Card id="bagian-identitas" className="scroll-mt-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">Buyer details</h2>
          <span className="rounded-full bg-[#e4e7f0] px-2 py-0.5 text-xs font-medium text-[#2c3d72]">{publicFormatLabel[form.format]}</span>
        </div>
        <Field label={form.buyerLabel}>
          <Input name="customerName" required placeholder="Company name" />
        </Field>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Country">
            <Input name="country" placeholder="e.g. Indonesia" required />
          </Field>
          <Field label="Period year">
            <Input name="periodYear" type="number" min={2000} max={2100} defaultValue={year} required />
          </Field>
          <Field label="Contact person">
            <Input name="contactName" />
          </Field>
          <Field label="Email">
            <Input name="contactEmail" type="email" />
          </Field>
        </div>
        <p className="text-sm text-[#5c6b84]">{form.instruction}</p>
      </Card>

      {form.products.length > 0 || qualitySection ? (
        <div className="space-y-4">
          <CategoryHeading id="bagian-quality" letter="A" title="PRODUCT" />
          {form.products.map((product, index) => {
            const isSkipped = Boolean(skipped[product.productId]);
            return (
              <Card id={`bagian-produk-${product.productId}`} key={product.productId} className="scroll-mt-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <h3 className="text-lg font-semibold">
                    {index + 1}. {product.name}
                  </h3>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      name="skip"
                      value={product.productId}
                      checked={isSkipped}
                      onChange={(event) => setSkipped((current) => ({ ...current, [product.productId]: event.target.checked }))}
                    />
                    N/A, did not purchase this product
                  </label>
                </div>
                <div className={isSkipped ? "pointer-events-none opacity-40" : "space-y-4"}>
                  {product.questions.map((question) => (
                    <QuestionFields key={question.id} question={question} scope={productScope(product.productId)} disabled={isSkipped} />
                  ))}
                </div>
              </Card>
            );
          })}
          {qualitySection ? <SharedQuestions section={qualitySection} /> : null}
        </div>
      ) : null}

      {categorySections.map((section) => (
        <div key={section.criteria} className="space-y-4">
          <CategoryHeading
            id={`bagian-${section.criteria}`}
            letter={publicCriteriaHeading(section.criteria).letter}
            title={publicCriteriaHeading(section.criteria).title}
          />
          <SharedQuestions section={section} />
        </div>
      ))}

      <Card id="bagian-catatan" className="scroll-mt-6">
        <Field label="Comments" hint="Optional.">
          <Textarea name="customerNote" className="min-h-24" />
        </Field>
      </Card>
      <Button type="submit">Submit questionnaire</Button>
    </form>
    </div>
  );
}

function publicCriteriaHeading(criteria: FormSection["criteria"]) {
  if (criteria === "general") return { letter: "", title: "OTHER" };
  return criteriaHeading[criteria];
}

function CategoryHeading({ id, letter, title }: { id: string; letter: string; title: string }) {
  return (
    <div id={id} className="scroll-mt-6 flex items-center gap-3 px-1">
      {letter ? (
        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#2c3d72] text-sm font-semibold text-white">{letter}</span>
      ) : null}
      <h2 className="text-sm font-semibold tracking-wide text-[#2c3d72]">{title}</h2>
    </div>
  );
}

function SharedQuestions({ section }: { section: FormSection }) {
  return (
    <Card className="space-y-4">
      {section.questions.map((question) => (
        <QuestionFields key={question.id} question={question} scope={sharedScope} />
      ))}
    </Card>
  );
}

function QuestionFields({ question, scope, disabled = false }: { question: FormQuestion; scope: string; disabled?: boolean }) {
  const key = `${scope}_${question.id}`;
  const required = question.required && !disabled;
  return (
    <fieldset className="space-y-2 border-t border-[#eef3f8] pt-3 first:border-0 first:pt-0" disabled={disabled}>
      <legend className="text-sm font-medium text-[#2c3d72]">
        {question.text}
        {question.required ? <span className="text-[#8a2b2b]"> *</span> : null}
      </legend>
      {question.help ? <p className="text-xs text-[#8aa0b8]">{question.help}</p> : null}
      {question.type === "scale" || question.type === "single_choice" ? (
        <div className="flex flex-wrap gap-2">
          {question.options.map((option, index) => (
            <label key={option.value} className="flex items-center gap-2 rounded-lg border border-[#d9e2ef] px-3 py-2 text-sm">
              <input type="radio" name={`choice_${key}`} value={option.value} required={required} />
              <span>
                {question.type === "scale" ? `${String.fromCharCode(97 + index)}. ` : ""}
                {option.text}
              </span>
            </label>
          ))}
          {question.allowNa ? (
            <label className="flex items-center gap-2 rounded-lg border border-[#d9e2ef] px-3 py-2 text-sm">
              <input type="radio" name={`choice_${key}`} value="__na__" required={required} />
              N/A
            </label>
          ) : null}
        </div>
      ) : null}
      {question.type === "multiple_choice" ? (
        <div className="flex flex-wrap gap-2">
          {question.options.map((option) => (
            <label key={option.value} className="flex items-center gap-2 rounded-lg border border-[#d9e2ef] px-3 py-2 text-sm">
              <input type="checkbox" name={`multi_${key}`} value={option.value} />
              {option.text}
            </label>
          ))}
        </div>
      ) : null}
      {question.type === "checkbox" ? (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name={`check_${key}`} required={required} /> Yes
        </label>
      ) : null}
      {question.type === "text_field" ? <Input name={`text_${key}`} required={required} /> : null}
      {question.type === "text_area" ? <Textarea name={`text_${key}`} required={required} className="min-h-24" /> : null}
    </fieldset>
  );
}
