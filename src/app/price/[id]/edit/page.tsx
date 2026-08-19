import { createClient } from "@/lib/supabase/server";
import PriceForm from "@/components/price-form";
import Link from "next/link";
import AppShell from "@/components/app-shell";

export const dynamic = "force-dynamic";

export default async function EditPricePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: price, error } = await supabase
    .from("price_monitor")
    .select("id,sku_id,total_price")
    .eq("id", Number(id))
    .single();

  if (error || !price) {
    return (
      <AppShell>
        <h1 className="mb-4 text-2xl font-bold">编辑价格记录</h1>
        <p className="text-red-600">加载失败</p>
        <Link href="/price" className="text-blue-600 hover:underline">
          返回列表
        </Link>
      </AppShell>
    );
  }

  const existing = {
    id: price.id,
    sku_id: price.sku_id,
    total_price: price.total_price,
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-2xl">
        <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
          价格
        </span>
        <h1 className="mb-6 font-heading text-2xl font-bold tracking-tight">
          编辑价格记录 #{price.id}
        </h1>
        <PriceForm existing={existing} />
      </div>
    </AppShell>
  );
}
