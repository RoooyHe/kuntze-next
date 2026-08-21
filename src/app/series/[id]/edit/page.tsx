import { createClient } from "@/lib/supabase/server";
import SeriesForm from "@/components/series-form";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import AppShell from "@/components/app-shell";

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
    .select(
      "id,name,origin,year,gram_per_piece,piece_count,list_price,is_tracked,brand_id,series_aroma(aroma_id)",
    )
    .eq("id", Number(id))
    .single();

  if (error || !series) {
    return (
      <AppShell>
        <h1 className="mb-4 text-2xl font-bold">编辑系列</h1>
        <p className="text-destructive">加载失败</p>
        <Button variant="outline" asChild>
          <Link href="/series">返回列表</Link>
        </Button>
      </AppShell>
    );
  }

  const aromas: number[] = Array.isArray(series.series_aroma)
    ? series.series_aroma
        .map((sa: { aroma_id: number }) => sa.aroma_id)
        .filter((aid): aid is number => aid != null)
    : [];

  const existing = {
    id: series.id,
    brand_id: series.brand_id,
    name: series.name,
    origin: series.origin ?? null,
    year: series.year ?? null,
    gram_per_piece: series.gram_per_piece,
    piece_count: series.piece_count,
    list_price: series.list_price ?? null,
    is_tracked: series.is_tracked ?? false,
    aromas,
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-2xl">
        <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
          系列
        </span>
        <h1 className="mb-6 font-heading text-2xl font-bold tracking-tight">
          编辑系列 #{series.id}
        </h1>
        <SeriesForm existing={existing} />
      </div>
    </AppShell>
  );
}
