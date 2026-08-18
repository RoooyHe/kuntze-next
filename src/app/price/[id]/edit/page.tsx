import { createClient } from "@/lib/supabase/server";
import PriceForm from "@/components/price-form";
import Link from "next/link";
import AdminShell from "@/components/admin-shell";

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
    .select("*")
    .eq("id", Number(id))
    .single();

  if (error || !price) {
    return (
      <AdminShell>
        <h1 className="mb-4 text-2xl font-bold">编辑价格记录</h1>
        <p className="text-red-600">加载失败</p>
        <Link href="/price" className="text-blue-600 hover:underline">
          返回列表
        </Link>
      </AdminShell>
    );
  }

  const existing = {
    id: price.id,
    sku_id: price.sku_id,
    total_price: price.total_price,
    gram_per_piece: price.gram_per_piece,
    piece_count: price.piece_count,
  };

  return (
    <AdminShell>
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-6 text-2xl font-bold">
          编辑价格记录 #{price.id}
        </h1>
        <PriceForm existing={existing} />
      </div>
    </AdminShell>
  );
}
