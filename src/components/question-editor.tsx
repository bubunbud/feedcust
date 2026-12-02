"use client";

import { useState } from "react";
import { createQuestion, updateQuestion } from "@/actions/questions";
import { Button, ErrorList, Field, Input, Select, Textarea } from "@/components/ui";
import { criteriaLabel, scaleOptions, typeLabel } from "@/lib/labels";

type OptionRow = { text: string; value: string; score: string };

const choiceTypes = new Set(["scale", "single_choice", "multiple_choice"]);

export function QuestionEditor({
  id,
  initial,
}: {
  id?: string;
  initial?: {
    code: string;
    section: string;
    questionText: string;
    helpText: string;
    type: string;
    criteria: string;
    isRequired: boolean;
    allowNa: boolean;
    scored: boolean;
    orderHint: number;
    options: { text: string; value: string; score: number | null }[];
  };
}) {
  const [error, setError] = useState("");
  const [type, setType] = useState(initial?.type ?? "scale");
  const [options, setOptions] = useState<OptionRow[]>(
    initial?.options.map((option) => ({ text: option.text, value: option.value, score: option.score == null ? "" : String(option.score) })) ??
      scaleOptions.map((option) => ({ text: option.text, value: option.value, score: String(option.score) })),
  );

  function updateOption(index: number, patch: Partial<OptionRow>) {
    setOptions((rows) => rows.map((row, rowIndex) => (rowIndex === index ? { ...row, ...patch } : row)));
  }

  return (
    <form
      action={async (formData) => {
        formData.set(
          "optionsJson",
          JSON.stringify(
            options.map((option) => ({
              text: option.text,
              value: option.value,
              score: option.score === "" ? null : Number(option.score),
            })),
          ),
        );
        const result = id ? await updateQuestion(formData) : await createQuestion(formData);
        if (result?.error) setError(result.error);
      }}
      className="space-y-4"
    >
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <ErrorList errors={error ? [error] : []} />
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Code">
          <Input name="code" defaultValue={initial?.code} required placeholder="Q-APPEAR" />
        </Field>
        <Field label="Section">
          <Input name="section" defaultValue={initial?.section} placeholder="Product" />
        </Field>
        <Field label="Answer type">
          <Select
            name="type"
            value={type}
            onChange={(event) => {
              const next = event.target.value;
              setType(next);
              if (next === "scale" && options.length === 0) {
                setOptions(scaleOptions.map((option) => ({ text: option.text, value: option.value, score: String(option.score) })));
              }
            }}
          >
            {Object.entries(typeLabel).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Category" hint="A. PRODUCT is scored per product. B and C are answered once on the questionnaire.">
          <Select name="criteria" defaultValue={initial?.criteria ?? "quality"}>
            {Object.entries(criteriaLabel).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <Field label="Question text">
        <Textarea name="questionText" defaultValue={initial?.questionText} required className="min-h-20" />
      </Field>
      <Field label="Help text" hint="Shown under the question. Can be left empty.">
        <Input name="helpText" defaultValue={initial?.helpText} />
      </Field>
      <div className="grid gap-4 md:grid-cols-3">
        <Field label="Suggested order">
          <Input name="orderHint" type="number" defaultValue={initial?.orderHint ?? 0} />
        </Field>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="isRequired" defaultChecked={initial?.isRequired ?? true} /> Required
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="allowNa" defaultChecked={initial?.allowNa ?? true} /> Allow N/A
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="scored" defaultChecked={initial?.scored ?? type === "scale"} /> Include in the score
        </label>
      </div>
      {choiceTypes.has(type) ? (
        <div className="space-y-2">
          <p className="text-sm font-medium">Answer choices</p>
          {options.map((option, index) => (
            <div key={index} className="grid gap-2 md:grid-cols-[1fr_8rem_6rem_auto]">
              <Input value={option.text} onChange={(event) => updateOption(index, { text: event.target.value })} placeholder="Choice text" />
              <Input value={option.value} onChange={(event) => updateOption(index, { value: event.target.value })} placeholder="Value" />
              <Input value={option.score} onChange={(event) => updateOption(index, { score: event.target.value })} placeholder="Score" />
              <Button type="button" variant="ghost" onClick={() => setOptions((rows) => rows.filter((_, rowIndex) => rowIndex !== index))}>
                Remove
              </Button>
            </div>
          ))}
          <Button type="button" variant="secondary" onClick={() => setOptions((rows) => [...rows, { text: "", value: "", score: "" }])}>
            Add choice
          </Button>
        </div>
      ) : null}
      <Button type="submit">{id ? "Save question" : "Create question"}</Button>
    </form>
  );
}
