import { createClient } from "@/lib/supabase/server";
import BundleForm from "@/components/bundle-form";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import AppShell from "@/components/app-shell";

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
      .select("sku_id, sku(name,kind,list_price)")
      .eq("sku_id", Number(sku_id))
      .single(),
    supabase
      .from("bundle_item")
      .select("id,bundle_sku_id,tea_sku_id,piece_count,gram_per_piece")
      .eq("bundle_sku_id", Number(sku_id))
      .order("id"),
  ]);

  if (bErr || !bundle || iErr) {
    return (
      <AppShell>
        <h1 className="mb-4 text-2xl font-bold">编辑套装</h1>
        <p className="text-red-600">加载失败</p>
        <Link href="/bundle" className="text-blue-600 hover:underline">
          返回列表
        </Link>
      </AppShell>
    );
  }

  const existing = {
    skuId: bundle.sku_id,
    name:
      (bundle.sku as unknown as { name: string | null } | null)?.name ?? null,
    listPrice:
      (bundle.sku as unknown as { list_price: number | null } | null)
        ?.list_price ?? null,
    items: items ?? [],
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl">
        <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
          套装
        </span>
        <h1 className="mb-6 font-heading text-2xl font-bold tracking-tight">
          编辑套装 #{bundle.sku_id}
        </h1>
        <BundleForm existing={existing} />
      </div>
    </AppShell>
  );
}
