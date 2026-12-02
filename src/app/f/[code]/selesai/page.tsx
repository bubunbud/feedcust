import Link from "next/link";

export default async function DonePage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ kode?: string }>;
}) {
  const { code } = await params;
  const { kode } = await searchParams;
  return (
    <main className="min-h-screen bg-[#f3f6fb] px-4 py-16 text-[#2c3d72]">
      <div className="mx-auto max-w-lg rounded-2xl border border-[#e6eef8] bg-white p-8 text-center shadow-[0_8px_24px_rgba(44,61,114,0.06)]">
        <p className="text-sm text-[#2c3d72]">Thank you</p>
        <h1 className="mt-2 text-2xl font-semibold">Questionnaire submitted</h1>
        <p className="mt-3 text-sm text-[#5c6b84]">Your response code:</p>
        <p className="mt-1 text-xl font-semibold">{kode || "—"}</p>
        <Link href={`/f/${code}`} className="mt-6 inline-flex text-sm font-medium text-[#2c3d72]">
          Fill in another questionnaire
        </Link>
      </div>
    </main>
  );
}
