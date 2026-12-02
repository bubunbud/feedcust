import Link from "next/link";
import { Badge, PageHeader } from "@/components/ui";
import { formatLabel } from "@/lib/labels";
import { prisma } from "@/lib/prisma";
import { can } from "@/lib/access";
import { requirePermission } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function QuestionnairesPage() {
  const user = await requirePermission("menu.questionnaires");
  const canWrite = await can(user.role, "questionnaires.write");
  const rows = await prisma.questionnaire.findMany({
    where: { deletedAt: null },
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true, submissions: true } } },
  });

  return (
    <>
      <PageHeader
        title="Questionnaires"
        description="A questionnaire groups products with delivery and service questions. The format distinguishes ABN/Local and OEM."
        action={canWrite ? <Link href="/kuesioner/baru" className="inline-flex h-10 items-center rounded-lg bg-[#2c3d72] px-3 text-sm font-medium text-white">New questionnaire</Link> : null}
      />
      <div className="grid gap-3">
        {rows.map((row) => (
          <Link key={row.id} href={`/kuesioner/${row.id}`} className="rounded-2xl border border-[#e6eef8] bg-white p-4 hover:border-[#2c3d72]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold">{row.name}</h2>
              <Badge tone={row.isActive ? "good" : "warn"}>{row.isActive ? "Active" : "Inactive"}</Badge>
            </div>
            <p className="mt-1 text-sm text-[#5c6b84]">
              {formatLabel[row.format]} · {row._count.products} {row._count.products === 1 ? "product" : "products"} · {row._count.submissions} {row._count.submissions === 1 ? "response" : "responses"} · weights {row.weightQuality}/{row.weightDelivery}/{row.weightService}
            </p>
          </Link>
        ))}
      </div>
    </>
  );
}
