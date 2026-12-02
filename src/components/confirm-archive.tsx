"use client";

import { useState } from "react";
import { archiveProduct } from "@/actions/products";
import { archiveQuestion } from "@/actions/questions";
import { archiveQuestionnaire } from "@/actions/questionnaires";
import { Button } from "@/components/ui";

export function ConfirmArchive({
  kind,
  id,
}: {
  kind: "product" | "question" | "questionnaire";
  id: string;
}) {
  const [pending, setPending] = useState(false);
  const action = kind === "product" ? archiveProduct : kind === "question" ? archiveQuestion : archiveQuestionnaire;
  const label = kind === "product" ? "product" : kind === "question" ? "question" : "questionnaire";
  return (
    <form
      action={async (formData) => {
        if (!confirm(`Archive this ${label}? Existing data stays stored, but it will no longer be used.`)) return;
        setPending(true);
        await action(formData);
      }}
    >
      <input type="hidden" name="id" value={id} />
      <Button type="submit" variant="danger" disabled={pending}>
        Archive
      </Button>
    </form>
  );
}
