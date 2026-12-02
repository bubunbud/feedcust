"use client";

import { useState } from "react";
import Link from "next/link";
import { loginAction } from "@/actions/auth";
import { Button, ErrorList, Field, Input } from "@/components/ui";

export default function LoginPage() {
  const [error, setError] = useState("");
  return (
    <main className="min-h-screen bg-[#f3f6fb] text-[#2c3d72]">
      <header className="bg-[#2c3d72] text-white">
        <div className="mx-auto flex max-w-sm flex-col items-center px-4 pb-16 pt-10">
          <div className="inline-flex items-center gap-2 rounded-lg bg-white px-2 py-1">
            <img src="/sugih-logo.png" alt="Sugih" className="h-5 w-auto md:h-6" />
            <span className="text-xs font-semibold tracking-tight text-[#2c3d72] md:text-sm">Feedcust</span>
          </div>
          <p className="mt-2 text-sm tracking-wide text-white/75">PT. Sugih Instrumendo Abadi</p>
          <p className="mt-3 text-sm text-white/75">Sign in to the management panel</p>
        </div>
      </header>
      <form
        action={async (formData) => {
          const result = await loginAction(formData);
          if (result?.error) setError(result.error);
        }}
        className="mx-auto -mt-8 w-full max-w-sm space-y-4 rounded-2xl border border-[#e6eef8] bg-white p-6 shadow-[0_8px_24px_rgba(44,61,114,0.08)]"
      >
        <ErrorList errors={error ? [error] : []} />
        <Field label="Email">
          <Input name="email" type="email" required autoComplete="username" />
        </Field>
        <Field label="Password">
          <Input name="password" type="password" required autoComplete="current-password" />
        </Field>
        <Button type="submit" className="w-full">
          Sign in
        </Button>
      </form>
      <p className="mx-auto mt-4 max-w-sm text-center text-sm text-[#5c6b84]">
        <Link href="/" className="text-[#2c3d72]">
          Fill in a questionnaire without signing in
        </Link>
      </p>
    </main>
  );
}
