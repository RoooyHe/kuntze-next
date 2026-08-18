import { createClient } from "@/lib/supabase/server";
import TeaForm from "@/components/tea-form";
import Link from "next/link";
import AdminShell from "@/components/admin-shell";

export const dynamic = "force-dynamic";

export default async function EditTeaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: tea, error } = await supabase
    .from("tea")
    .select(
      "*, sku(name,kind), aroma:tea_class!tea_aroma_id_fkey(name), series(name), brand(name)",
    )
    .eq("id", Number(id))
    .single();

  if (error || !tea) {
    return (
      <AdminShell>
        <h1 className="mb-4 text-2xl font-bold">编辑 Tea</h1>
        <p className="text-red-600">加载失败</p>
        <Link href="/tea" className="text-blue-600 hover:underline">
          返回列表
        </Link>
      </AdminShell>
    );
  }

  const existing = {
    id: tea.id,
    sku_id: tea.sku_id,
    name: tea.sku?.name ?? null,
    brand_id: tea.brand_id,
    series_id: tea.series_id,
    aroma_id: tea.aroma_id,
    year: tea.year,
    origin: tea.origin,
  };

  return (
    <AdminShell>
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-6 text-2xl font-bold">编辑 Tea #{tea.id}</h1>
        <TeaForm existing={existing} />
      </div>
    </AdminShell>
  );
}
