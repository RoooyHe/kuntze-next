import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import AppShell from "@/components/app-shell";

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
      "id,name,origin,year,gram_per_piece,piece_count,list_price,brand(name),series_aroma(aroma_id)",
    )
    .eq("id", Number(id))
    .single();

  if (error || !series) {
    return (
      <AppShell>
        <h1 className="mb-4 text-2xl font-bold">系列详情</h1>
        <p className="text-destructive">加载失败</p>
        <Button variant="outline" asChild>
          <Link href="/series">返回列表</Link>
        </Button>
      </AppShell>
    );
  }

  const aromaCount = Array.isArray(series.series_aroma)
    ? series.series_aroma.length
    : 0;

  const fields = [
    {
      label: "品牌",
      value:
        (series.brand as unknown as { name: string } | null)?.name ?? "",
    },
    { label: "系列名", value: series.name },
    { label: "产地", value: series.origin ?? "" },
    { label: "年份", value: series.year != null ? String(series.year) : "" },
    {
      label: "规格",
      value: `${series.piece_count} 份 · ${series.gram_per_piece} g/份`,
    },
    {
      label: "标价",
      value: series.list_price != null ? `${series.list_price} 元` : "—",
    },
    { label: "香型数", value: String(aromaCount) },
  ];

  return (
    <AppShell>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
            系列
          </span>
          <h1 className="font-heading text-2xl font-bold tracking-tight">
            {series.name}
          </h1>
        </div>
        <Button asChild>
          <Link href={`/series/${series.id}/edit`}>编辑</Link>
        </Button>
      </div>

      <Card className="max-w-2xl">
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

      <div className="mt-8">
        <Button variant="outline" asChild>
          <Link href="/series">返回列表</Link>
        </Button>
      </div>
    </AppShell>
  );
}
