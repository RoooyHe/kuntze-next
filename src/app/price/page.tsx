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
import { SkuSelect } from "./sku-select";
import PageHeader from "@/components/page-header";
import AdminShell from "@/components/admin-shell";

export const dynamic = "force-dynamic";

export default async function PriceListPage({
  searchParams,
}: {
  searchParams: Promise<{ sku_id?: string }>;
}) {
  const { sku_id } = await searchParams;
  const skuId = Number(sku_id ?? "");

  const supabase = await createClient();

  const [{ data: skus }, { data: prices, error }] = await Promise.all([
    supabase
      .from("sku")
      .select(
        "id,kind,series(name,year),series_aroma(aroma:tea_class(name))",
      )
      .order("id"),
    supabase
      .from("price_monitor")
      .select("*, sku(kind)")
      .order("recorded_at", { ascending: false })
      .limit(50),
  ]);

  if (error) {
    return (
      <AdminShell>
        <h1 className="mb-4 text-2xl font-bold">价格监控</h1>
        <p className="text-destructive">加载失败：{error.message}</p>
      </AdminShell>
    );
  }

  const activeSkuId =
    Number.isFinite(skuId) && skuId > 0
      ? skuId
      : skus && skus.length > 0
        ? skus[0].id
        : null;

  const activeSkuName =
    skus?.find((s) => s.id === activeSkuId)
      ? [
          skus.find((s) => s.id === activeSkuId)?.series?.[0]?.name,
          skus.find((s) => s.id === activeSkuId)?.series_aroma?.[0]?.aroma?.[0]?.name,
          skus.find((s) => s.id === activeSkuId)?.series?.[0]?.year != null
            ? String(skus.find((s) => s.id === activeSkuId)!.series![0].year)
            : null,
        ]
          .filter(Boolean)
          .join(":")
      : null;

  return (
    <AdminShell>
      <PageHeader
        title="价格监控"
        action={
          <Button asChild>
            <Link href="/price/new">+ 新增</Link>
          </Button>
        }
      />

      <div className="mb-6 max-w-md">
        <SkuSelect skus={skus ?? []} activeSkuId={activeSkuId} />
      </div>

      {activeSkuId != null && (
        <div className="mb-8">
          <PriceTrendChart
            skuId={activeSkuId}
            skuName={activeSkuName ?? `#${activeSkuId}`}
          />
        </div>
      )}

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>时间</TableHead>
              <TableHead>型号</TableHead>
              <TableHead className="text-right">总价</TableHead>
              <TableHead className="text-right">单份克重</TableHead>
              <TableHead className="text-right">份数</TableHead>
              <TableHead className="text-right">总克重</TableHead>
              <TableHead className="text-right">斤价</TableHead>
              <TableHead className="text-right">克价</TableHead>
              <TableHead className="text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!prices || prices.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={9}
                  className="py-6 text-center text-muted-foreground"
                >
                  暂无数据
                </TableCell>
              </TableRow>
            ) : (
              prices.map((p) => {
                let totalGram = 0;
                if (p.gram_per_piece != null && p.piece_count != null) {
                  totalGram = p.gram_per_piece * p.piece_count;
                }
                const gramPrice =
                  totalGram > 0 ? p.total_price / totalGram : 0;
                const jinPrice = gramPrice * 500;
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
                    <TableCell className="text-right">
                      {p.gram_per_piece != null ? fmtNum(p.gram_per_piece) : "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      {p.piece_count != null ? fmtNum(p.piece_count) : "—"}
                    </TableCell>
                    <TableCell className="text-right">{fmtNum(totalGram)}</TableCell>
                    <TableCell className="text-right">{fmtNum(jinPrice)}</TableCell>
                    <TableCell className="text-right">{fmtNum(gramPrice)}</TableCell>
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
    </AdminShell>
  );
}
