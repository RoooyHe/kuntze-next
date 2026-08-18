import { createClient } from "@/lib/supabase/server";
import BundleForm from "@/components/bundle-form";
import Link from "next/link";
import AdminShell from "@/components/admin-shell";

export const dynamic = "force-dynamic";

export default async function EditBundlePage({
  params,
}: {
  params: Promise<{ sku_id: string }>;
}) {
  const { sku_id } = await params;
  const supabase = await createClient();

  const [
    { data: bundle, error: bErr },
    { data: items, error: iErr },
  ] = await Promise.all([
    supabase
      .from("bundle")
      .select("sku_id, sku(name,kind)")
      .eq("sku_id", Number(sku_id))
      .single(),
    supabase
      .from("bundle_item")
      .select(
        "id,bundle_sku_id,tea_sku_id,piece_count,gram_per_piece,tea_sku:sku!bundle_item_tea_sku_id_fkey(name)",
      )
      .eq("bundle_sku_id", Number(sku_id))
      .order("id"),
  ]);

  if (bErr || !bundle || iErr) {
    return (
      <AdminShell>
        <h1 className="mb-4 text-2xl font-bold">编辑套装</h1>
        <p className="text-red-600">加载失败</p>
        <Link href="/bundle" className="text-blue-600 hover:underline">
          返回列表
        </Link>
      </AdminShell>
    );
  }

  const existing = {
    skuId: bundle.sku_id,
    name: (bundle.sku as unknown as { name: string | null } | null)?.name ?? null,
    items: (items ?? []).map((i) => ({
      ...i,
      tea_sku: (i.tea_sku as unknown as unknown as { name: string | null } | null) ?? null,
    })),
  };

  return (
    <AdminShell>
      <div className="mx-auto max-w-3xl">
        <h1 className="mb-6 text-2xl font-bold">
          编辑套装 #{bundle.sku_id}
        </h1>
        <BundleForm existing={existing} />
      </div>
    </AdminShell>
  );
}
