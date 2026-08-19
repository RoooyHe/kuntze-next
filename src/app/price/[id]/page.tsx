import { createClient } from "@/lib/supabase/server";
import { fmtNum, formatTime } from "@/lib/format";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import AppShell from "@/components/app-shell";

export const dynamic = "force-dynamic";

export default async function PriceDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: price, error } = await supabase
    .from("price_monitor")
    .select(
      "*, sku:sku!price_monitor_sku_id_fkey(kind,name,series_id,list_price,series!left(name,year,gram_per_piece,piece_count))",
    )
    .eq("id", Number(id))
    .single();

  if (error || !price) {
    return (
      <AppShell>
        <h1 className="mb-4 text-2xl font-bold">价格记录</h1>
        <p className="text-destructive">加载失败</p>
        <Button variant="outline" asChild>
          <Link href="/price">返回列表</Link>
        </Button>
      </AppShell>
    );
  }

  const sku = price.sku;
  const skuName = sku?.name ?? `#${price.sku_id}`;
  const isBundle = sku?.kind === "bundle";

  let totalGram = 0;
  if (isBundle) {
    const { data: bundleItems } = await supabase
      .from("bundle_item")
      .select("piece_count,gram_per_piece,tea_sku:tea_sku_id(series!left(piece_count))")
      .eq("bundle_sku_id", price.sku_id);

    totalGram = (bundleItems ?? []).reduce((sum, r) => {
      const piecesPerBox = (r.tea_sku as { series?: { piece_count?: number } | null } | null)?.series?.piece_count ?? 1;
      return sum + (r.piece_count ?? 0) * (r.gram_per_piece ?? 0) * piecesPerBox;
    }, 0);
  } else {
    const se = sku?.series;
    totalGram = se ? (se.gram_per_piece ?? 0) * (se.piece_count ?? 0) : 0;
  }

  const gramPrice = totalGram > 0 ? price.total_price / totalGram : 0;
  const jinPrice = gramPrice * 500;

  const specLine = isBundle
    ? `共 ${fmtNum(totalGram)} g`
    : totalGram > 0
      ? `${sku?.series?.piece_count ?? 0} 份 · ${fmtNum(sku?.series?.gram_per_piece ?? 0)} g/份 · 共 ${fmtNum(totalGram)} g`
      : "—";

  const fields = [
    { label: "时间", value: formatTime(price.recorded_at) },
    { label: "型号", value: `${skuName}${isBundle ? " [套装]" : ""}` },
    { label: "规格", value: specLine },
    { label: "总价", value: `${fmtNum(price.total_price)} 元` },
    { label: "标价", value: sku?.list_price != null ? `${fmtNum(sku.list_price)} 元` : "—" },
    { label: "斤价", value: `${fmtNum(jinPrice)} 元/斤` },
    { label: "克价", value: `${fmtNum(gramPrice)} 元/g` },
  ];

  return (
    <AppShell>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
            价格
          </span>
          <h1 className="font-heading text-2xl font-bold tracking-tight">
            价格记录 #{price.id}
          </h1>
        </div>
        <Button asChild>
          <Link href={`/price/${price.id}/edit`}>编辑</Link>
        </Button>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>{skuName}{isBundle ? " [套装]" : ""}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {fields.map((f) => (
            <div key={f.label} className="flex">
              <dt className="w-20 font-medium text-muted-foreground">
                {f.label}
              </dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="mt-8">
        <Button variant="outline" asChild>
          <Link href="/price">返回列表</Link>
        </Button>
      </div>
    </AppShell>
  );
}
