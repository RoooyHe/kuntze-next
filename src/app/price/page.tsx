import { createClient } from "@/lib/supabase/server";
import PriceTrendChart from "@/components/price-trend-chart";
import { fmtNum, formatTime } from "@/lib/format";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DeleteButton } from "./delete-button";
import { SkuSelect, type Sku } from "./sku-select";
import AppShell from "@/components/app-shell";

export const dynamic = "force-dynamic";

export default async function PriceListPage({
  searchParams,
}: {
  searchParams: Promise<{ sku_id?: string }>;
}) {
  const { sku_id } = await searchParams;
  const skuId = Number(sku_id ?? "");

  const supabase = await createClient();

  const [{ data: skus, error: skusError }, { data: prices, error: pricesError }] = await Promise.all([
    supabase
      .from("sku")
      .select(
        "id,kind,name,code,series!left(name,year)",
      )
      .order("id"),
    supabase
      .from("price_monitor")
      .select("*, sku(kind,name,series!left(name,year))")
      .order("recorded_at", { ascending: false })
      .limit(50),
  ]);

  if (skusError) {
    return (
      <AppShell>
        <h1 className="mb-4 text-2xl font-bold">价格监控</h1>
        <p className="text-destructive">加载 SKU 失败：{skusError.message}</p>
      </AppShell>
    );
  }

  if (pricesError) {
    return (
      <AppShell>
        <h1 className="mb-4 text-2xl font-bold">价格监控</h1>
        <p className="text-destructive">加载价格失败：{pricesError.message}</p>
      </AppShell>
    );
  }

  const activeSkuId =
    Number.isFinite(skuId) && skuId > 0
      ? skuId
      : skus && skus.length > 0
        ? skus[0].id
        : null;

  const activeSkuName = (() => {
    const s = skus?.find((item) => item.id === activeSkuId);
    if (!s) return null;
    if (s.kind === "bundle") return s.name ?? `#${s.id}`;
    return s.name ?? s.series?.[0]?.name ?? `#${s.id}`;
  })();

  return (
    <AppShell>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
            价格
          </span>
          <h1 className="font-heading text-2xl font-bold tracking-tight">
            价格监控
          </h1>
        </div>
        <Button asChild>
          <Link href="/price/new">+ 新增</Link>
        </Button>
      </div>

      <div className="mb-6 max-w-md">
        <SkuSelect skus={(skus ?? []) as unknown as Sku[]} activeSkuId={activeSkuId} />
      </div>

      {activeSkuId != null && (
        <div className="mb-8">
          <PriceTrendChart
            skuId={activeSkuId}
            skuName={activeSkuName ?? `#${activeSkuId}`}
          />
        </div>
      )}

      <div className="overflow-hidden rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>时间</TableHead>
              <TableHead>型号</TableHead>
              <TableHead className="text-right">总价（元）</TableHead>
              <TableHead className="text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!prices || prices.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="py-6 text-center text-muted-foreground"
                >
                  暂无数据
                </TableCell>
              </TableRow>
            ) : (
              prices.map((p) => {
                const isBundle = p.sku?.kind === "bundle";
                return (
                  <TableRow key={p.id}>
                    <TableCell>{formatTime(p.recorded_at)}</TableCell>
                    <TableCell>
                      {p.sku?.name ?? `#${p.sku_id}`}
                      {isBundle ? " [套装]" : ""}
                    </TableCell>
                    <TableCell className="text-right">
                      {fmtNum(p.total_price)}
                    </TableCell>
                    <TableCell className="flex items-center justify-end gap-2">
                      <Button variant="link" size="sm" asChild>
                        <Link href={`/price/${p.id}`}>查看</Link>
                      </Button>
                      <Button variant="link" size="sm" asChild>
                        <Link href={`/price/${p.id}/edit`}>编辑</Link>
                      </Button>
                      <DeleteButton id={p.id} />
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </AppShell>
  );
}
