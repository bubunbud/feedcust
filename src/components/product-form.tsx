"use client";

import { useState } from "react";
import { createProduct, updateProduct } from "@/actions/products";
import { Button, ErrorList, Field, Input, Select, Textarea } from "@/components/ui";
import { formatLabel } from "@/lib/labels";

export function ProductForm({
  id,
  initial,
}: {
  id?: string;
  initial?: { code: string; name: string; category: string; description: string; market: "lokal" | "global"; isActive: boolean };
}) {
  const [error, setError] = useState("");
  return (
    <form
      action={async (formData) => {
        const result = id ? await updateProduct(formData) : await createProduct(formData);
        if (result?.error) setError(result.error);
      }}
      className="space-y-4"
    >
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <ErrorList errors={error ? [error] : []} />
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Code" hint="Used as an identifier, not as a public link.">
          <Input name="code" defaultValue={initial?.code} required />
        </Field>
        <Field label="Name">
          <Input name="name" defaultValue={initial?.name} required />
        </Field>
        <Field label="Category">
          <Input name="category" defaultValue={initial?.category} />
        </Field>
        <Field label="Market">
          <Select name="market" defaultValue={initial?.market ?? "global"}>
            <option value="global">{formatLabel.global}</option>
            <option value="lokal">{formatLabel.lokal}</option>
          </Select>
        </Field>
      </div>
      <Field label="Description">
        <Textarea name="description" defaultValue={initial?.description} className="min-h-24" />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="isActive" defaultChecked={initial?.isActive ?? true} /> Active
      </label>
      <Button type="submit">{id ? "Save product" : "Create product"}</Button>
    </form>
  );
}
