import { createClient } from "@/lib/supabase/server";
import { fmtNum, formatTime } from "@/lib/format";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import AdminShell from "@/components/admin-shell";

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
    .select("*, sku(name,kind)")
    .eq("id", Number(id))
    .single();

  if (error || !price) {
    return (
      <AdminShell>
        <h1 className="mb-4 text-2xl font-bold">价格记录</h1>
        <p className="text-destructive">加载失败</p>
        <Button variant="outline" asChild>
          <Link href="/price">返回列表</Link>
        </Button>
      </AdminShell>
    );
  }

  let totalGram = 0;
  if (price.gram_per_piece != null && price.piece_count != null) {
    totalGram = price.gram_per_piece * price.piece_count;
  }
  const gramPrice = totalGram > 0 ? price.total_price / totalGram : 0;
  const jinPrice = gramPrice * 500;

  const fields = [
    { label: "时间", value: formatTime(price.recorded_at) },
    { label: "型号", value: price.sku?.name ?? `#${price.sku_id}` },
    { label: "总价", value: `${fmtNum(price.total_price)} 元` },
    {
      label: "单份克重",
      value:
        price.gram_per_piece != null
          ? `${fmtNum(price.gram_per_piece)} g`
          : "—",
    },
    {
      label: "份数",
      value: price.piece_count != null ? fmtNum(price.piece_count) : "—",
    },
    { label: "总克重", value: `${fmtNum(totalGram)} g` },
    { label: "斤价", value: `${fmtNum(jinPrice)} 元/斤` },
    { label: "克价", value: `${fmtNum(gramPrice)} 元/g` },
  ];

  return (
    <AdminShell>
      <Card>
        <CardHeader>
          <CardTitle>
            价格记录 #{price.id}
            {price.sku?.kind === "bundle" ? " [套装]" : ""}
          </CardTitle>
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
          <Link href={`/price/${price.id}/edit`}>编辑</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/price">返回列表</Link>
        </Button>
      </div>
    </AdminShell>
  );
}
