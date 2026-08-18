import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import AdminShell from "@/components/admin-shell";

export const dynamic = "force-dynamic";

export default async function SeriesDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: series, error } = await supabase
    .from("series")
    .select(
      "id,name,origin,year,brand(name),series_aroma(aroma_id)",
    )
    .eq("id", Number(id))
    .single();

  if (error || !series) {
    return (
      <AdminShell>
        <h1 className="mb-4 text-2xl font-bold">系列详情</h1>
        <p className="text-destructive">加载失败</p>
        <Button variant="outline" asChild>
          <Link href="/series">返回列表</Link>
        </Button>
      </AdminShell>
    );
  }

  const aromaCount = Array.isArray(series.series_aroma)
    ? series.series_aroma.length
    : 0;

  const fields = [
    { label: "品牌", value: (series.brand as unknown as { name: string } | null)?.name ?? "" },
    { label: "系列名", value: series.name },
    { label: "产地", value: series.origin ?? "" },
    { label: "年份", value: series.year != null ? String(series.year) : "" },
    { label: "香型数", value: String(aromaCount) },
  ];

  return (
    <AdminShell>
      <Card>
        <CardHeader>
          <CardTitle>系列 #{series.id}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {fields.map((f) => (
            <div key={f.label} className="flex">
              <dt className="w-24 font-medium text-muted-foreground">
                {f.label}
              </dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </CardContent>
      </Card>
      <div className="mt-8 flex gap-4">
        <Button asChild>
          <Link href={`/series/${series.id}/edit`}>编辑</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/series">返回列表</Link>
        </Button>
      </div>
    </AdminShell>
  );
}
