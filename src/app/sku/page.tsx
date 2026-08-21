import { createClient } from "@/lib/supabase/server";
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
import AppShell from "@/components/app-shell";

export const dynamic = "force-dynamic";

export default async function SkuListPage() {
  const supabase = await createClient();
  const { data: skus, error } = await supabase
    .from("sku")
    .select(
      "id,kind,name,code,list_price,series_id,series!left(name,brand(name)),aroma:aroma_id(name)",
    )
    .order("id");

  if (error) {
    return (
      <AppShell>
        <h1 className="mb-4 text-2xl font-bold">SKU 管理</h1>
        <p className="text-destructive">加载失败</p>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
            SKU
          </span>
          <h1 className="font-heading text-2xl font-bold tracking-tight">
            SKU 管理
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            每个单品 SKU 对应「品牌 · 系列 · 香型」，套装 SKU 由多个单品组成。
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>编码</TableHead>
              <TableHead>名称</TableHead>
              <TableHead>类型</TableHead>
              <TableHead>品牌</TableHead>
              <TableHead>系列</TableHead>
              <TableHead>香型</TableHead>
              <TableHead>标价</TableHead>
              <TableHead className="text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!skus || skus.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="py-6 text-center text-muted-foreground"
                >
                  暂无 SKU
                </TableCell>
              </TableRow>
            ) : (
              skus.map((sku) => {
                const series = (sku.series as any)?.[0] as
                  | { name: string | null; brand?: { name: string } | null }
                  | null
                  | undefined;
                const aroma = (sku as any).aroma as
                  | { name: string | null }
                  | null
                  | undefined;
                const brandName = series?.brand?.name ?? "—";
                const seriesName = series?.name ?? `系列 #${sku.series_id}`;
                const aromaName = aroma?.name ?? "—";
                const skuName =
                  sku.kind === "bundle"
                    ? sku.name ?? `套装 #${sku.id}`
                    : sku.name ?? seriesName;

                return (
                  <TableRow key={sku.id}>
                    <TableCell className="font-mono text-xs">
                      {sku.code ?? `#${sku.id}`}
                    </TableCell>
                    <TableCell>{skuName}</TableCell>
                    <TableCell>
                      {sku.kind === "bundle" ? "套装" : "单品"}
                    </TableCell>
                    <TableCell>{brandName}</TableCell>
                    <TableCell>{seriesName}</TableCell>
                    <TableCell>{aromaName}</TableCell>
                    <TableCell>
                      {sku.list_price != null ? `${sku.list_price} 元` : "—"}
                    </TableCell>
                    <TableCell className="flex items-center justify-end gap-2">
                      {sku.kind === "bundle" ? (
                        <Button variant="link" size="sm" asChild>
                          <Link href={`/bundle/${sku.id}`}>
                            查看套装
                          </Link>
                        </Button>
                      ) : sku.series_id ? (
                        <Button variant="link" size="sm" asChild>
                          <Link href={`/series/${sku.series_id}`}>
                            查看系列
                          </Link>
                        </Button>
                      ) : null}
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
