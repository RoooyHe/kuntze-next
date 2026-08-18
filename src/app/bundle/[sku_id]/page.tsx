import { createClient } from "@/lib/supabase/server";
import { fmtNum } from "@/lib/format";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import AdminShell from "@/components/admin-shell";

export const dynamic = "force-dynamic";

export default async function BundleDetailPage({
  params,
}: {
  params: Promise<{ sku_id: string }>;
}) {
  const { sku_id } = await params;
  const supabase = await createClient();

  const [{ data: bundle, error: bErr }, { data: items, error: iErr }] =
    await Promise.all([
      supabase
        .from("bundle")
        .select("sku_id, sku(name,kind)")
        .eq("sku_id", Number(sku_id))
        .single(),
      supabase
        .from("bundle_item")
        .select(
          "id,bundle_sku_id,tea_sku_id,piece_count,gram_per_piece,tea:sku!bundle_item_tea_sku_id_fkey(series(name,year),series_aroma(aroma:tea_class(name)))",
        )
        .eq("bundle_sku_id", Number(sku_id))
        .order("id"),
    ]);

  if (bErr || !bundle) {
    return (
      <AdminShell>
        <h1 className="mb-4 text-2xl font-bold">套装详情</h1>
        <p className="text-destructive">加载失败</p>
        <Button variant="outline" asChild>
          <Link href="/bundle">返回列表</Link>
        </Button>
      </AdminShell>
    );
  }

  return (
    <AdminShell>
      <Card>
        <CardHeader>
          <CardTitle>套装 #{bundle.sku_id}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex">
            <dt className="w-24 font-medium text-muted-foreground">名称</dt>
            <dd>
              {(bundle.sku as unknown as { name: string | null } | null)
                ?.name ?? ""}
            </dd>
          </div>
        </CardContent>
      </Card>

      <h2 className="mb-2 mt-6 text-lg font-semibold">套装条目</h2>
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>id</TableHead>
              <TableHead>单品 SKU</TableHead>
              <TableHead className="text-right">份数</TableHead>
              <TableHead className="text-right">单份克重 (g)</TableHead>
              <TableHead className="text-right">小计克重 (g)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!items || items.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="py-4 text-center text-muted-foreground"
                >
                  暂无条目
                </TableCell>
              </TableRow>
            ) : (
              items.map((i) => {
                const teaSku = i.tea as unknown as
                  | {
                      series?: { name: string | null } | null;
                      year?: number | null;
                      series_aroma?: { aroma?: { name: string | null } | null }[];
                    }
                  | null
                  | undefined;
                const displayName =
                  [
                    teaSku?.series?.name,
                    teaSku?.series_aroma?.[0]?.aroma?.name,
                    teaSku?.year != null ? String(teaSku.year) : null,
                  ]
                    .filter(Boolean)
                    .join(":") || `#${i.tea_sku_id}`;
                return (
                <TableRow key={i.id}>
                  <TableCell>{i.id}</TableCell>
                  <TableCell>{displayName}</TableCell>
                  <TableCell className="text-right">{i.piece_count}</TableCell>
                  <TableCell className="text-right">
                    {fmtNum(i.gram_per_piece)}
                  </TableCell>
                  <TableCell className="text-right">
                    {fmtNum(i.gram_per_piece * i.piece_count)}
                  </TableCell>
                </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <div className="mt-8 flex gap-4">
        <Button asChild>
          <Link href={`/bundle/${bundle.sku_id}/edit`}>编辑</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/bundle">返回列表</Link>
        </Button>
      </div>
    </AdminShell>
  );
}
