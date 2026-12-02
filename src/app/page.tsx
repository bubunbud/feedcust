import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { publicFormatLabel } from "@/lib/labels";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const forms = await prisma.questionnaire.findMany({
    where: { isActive: true, deletedAt: null },
    orderBy: [{ format: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: true } } },
  });

  return (
    <main className="min-h-screen bg-[#f3f6fb] text-[#2c3d72]">
      <header className="bg-[#2c3d72] text-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-5 md:px-6">
          <div className="flex items-center gap-3">
            <span className="rounded-lg bg-white px-2 py-1">
              <img src="/sugih-logo.png" alt="Sugih" className="h-6 w-auto" />
            </span>
            <div>
              <p className="text-base font-semibold">Feedcust</p>
              <p className="text-sm text-white/75">PT. Sugih Instrumendo Abadi</p>
            </div>
          </div>
          <Link href="/masuk" className="rounded-lg border border-white/30 px-3 py-1.5 text-sm hover:bg-white/10">
            Staff sign in
          </Link>
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-4 py-10 md:px-6">
        <h1 className="text-3xl font-semibold tracking-tight">Customer satisfaction questionnaire</h1>
        <p className="mt-2 max-w-2xl text-sm text-[#5c6b84]">
          Choose the questionnaire for the products you purchased. ABN/Local and OEM each use their own questions, and the answers are scored into a satisfaction report.
        </p>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {forms.map((form) => (
            <Link key={form.id} href={`/f/${form.code}`} className="rounded-2xl border border-[#e6eef8] bg-white p-5 shadow-[0_8px_24px_rgba(44,61,114,0.06)] hover:border-[#2c3d72]">
              <p className="text-xs font-medium uppercase tracking-wide text-[#2c3d72]">{publicFormatLabel[form.format]}</p>
              <h2 className="mt-2 text-xl font-semibold">{form.name}</h2>
              <p className="mt-2 text-sm text-[#5c6b84]">{form.instruction}</p>
              <p className="mt-4 text-sm font-medium text-[#2c3d72]">
                {form._count.products} {form._count.products === 1 ? "product" : "products"} · Fill in the questionnaire
              </p>
            </Link>
          ))}
          {forms.length === 0 ? <p className="text-sm text-[#8aa0b8]">No active questionnaire yet.</p> : null}
        </div>
      </div>
    </main>
  );
}
