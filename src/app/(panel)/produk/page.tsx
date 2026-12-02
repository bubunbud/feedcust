import Link from "next/link";
import { Badge, PageHeader } from "@/components/ui";
import { formatLabel } from "@/lib/labels";
import { prisma } from "@/lib/prisma";
import { can } from "@/lib/access";
import { requirePermission } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const user = await requirePermission("menu.products");
  const canWrite = await can(user.role, "products.write");
  const products = await prisma.product.findMany({
    where: { deletedAt: null },
    orderBy: [{ market: "asc" }, { name: "asc" }],
    include: { _count: { select: { questions: true } } },
  });

  return (
    <>
      <PageHeader
        title="Product master"
        description="Each product carries its own questions. The same question from the bank can be assigned to many products."
        action={canWrite ? <Link href="/produk/baru" className="inline-flex h-10 items-center rounded-lg bg-[#2c3d72] px-3 text-sm font-medium text-white">New product</Link> : null}
      />
      <div className="overflow-hidden rounded-2xl border border-[#e6eef8] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#f7f9fd] text-[#5c6b84]">
            <tr>
              <th className="px-4 py-3 font-medium">Product</th>
              <th className="px-4 py-3 font-medium">Market</th>
              <th className="px-4 py-3 font-medium">Questions</th>
              <th className="px-4 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} className="border-t border-[#eef3f8]">
                <td className="px-4 py-3">
                  <Link href={`/produk/${product.id}`} className="font-medium text-[#2c3d72]">
                    {product.name}
                  </Link>
                  <p className="text-xs text-[#8aa0b8]">{product.code}</p>
                </td>
                <td className="px-4 py-3">{formatLabel[product.market]}</td>
                <td className="px-4 py-3">{product._count.questions}</td>
                <td className="px-4 py-3">{product.isActive ? <Badge tone="good">Active</Badge> : <Badge tone="warn">Inactive</Badge>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
