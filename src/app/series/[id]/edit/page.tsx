import { createClient } from "@/lib/supabase/server";
import SeriesForm from "@/components/series-form";
import Link from "next/link";
import AdminShell from "@/components/admin-shell";

export const dynamic = "force-dynamic";

export default async function EditSeriesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: series, error } = await supabase
    .from("series")
    .select("id,name,brand_id")
    .eq("id", Number(id))
    .single();

  if (error || !series) {
    return (
      <AdminShell>
        <h1 className="mb-4 text-2xl font-bold">编辑系列</h1>
        <p className="text-red-600">加载失败</p>
        <Link href="/series" className="text-blue-600 hover:underline">
          返回列表
        </Link>
      </AdminShell>
    );
  }

  return (
    <AdminShell>
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-6 text-2xl font-bold">编辑系列 #{series.id}</h1>
        <SeriesForm existing={series} />
      </div>
    </AdminShell>
  );
}
