import { notFound } from "next/navigation";
import Link from "next/link";
import { SatisfactionForm } from "@/components/satisfaction-form";
import { publicFormatLabel } from "@/lib/labels";
import { loadPublicForm } from "@/lib/report";

export const dynamic = "force-dynamic";

export default async function PublicFormPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const form = await loadPublicForm(code);
  if (!form) notFound();

  return (
    <main className="min-h-screen bg-[#f3f6fb] text-[#2c3d72]">
      <header className="bg-[#2c3d72] text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 md:px-6">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-lg bg-white px-1.5 py-0.5">
              <img src="/sugih-logo.png" alt="Sugih" className="h-4 w-auto" />
              <span className="text-xs font-semibold tracking-tight text-[#2c3d72]">Feedcust</span>
            </div>
            <p className="mt-2 text-xs uppercase tracking-wide text-white/70">PT. Sugih Instrumendo Abadi</p>
            <h1 className="text-2xl font-semibold">{form.name}</h1>
            <p className="text-sm text-white/75">{publicFormatLabel[form.format]}</p>
          </div>
          <Link href="/" className="text-sm text-white/80 hover:text-white">
            All questionnaires
          </Link>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-4 py-8 md:px-6">
        <SatisfactionForm form={form} />
      </div>
    </main>
  );
}
