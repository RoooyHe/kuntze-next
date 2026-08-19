import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { DeleteButton } from "@/app/bundle/[sku_id]/delete-button";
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

export default async function BundleListPage() {
  const supabase = await createClient();
  const { data: bundles, error } = await supabase
    .from("bundle")
    .select("sku_id, sku(name,kind,list_price)")
    .order("sku_id", { ascending: false });

  if (error) {
    return (
      <AppShell>
        <h1 className="mb-4 text-2xl font-bold">套装列表</h1>
        <p className="text-destructive">加载失败：{error.message}</p>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
            套装
          </span>
          <h1 className="font-heading text-2xl font-bold tracking-tight">
            套装列表
          </h1>
        </div>
        <Button asChild>
          <Link href="/bundle/new">+ 新增套装</Link>
        </Button>
      </div>

      <div className="overflow-hidden rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>sku_id</TableHead>
              <TableHead>名称</TableHead>
              <TableHead>标价</TableHead>
              <TableHead className="text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!bundles || bundles.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={4}
                  className="py-6 text-center text-muted-foreground"
                >
                  暂无套装
                </TableCell>
              </TableRow>
            ) : (
              bundles.map((b) => (
                <TableRow key={b.sku_id}>
                  <TableCell>{b.sku_id}</TableCell>
                  <TableCell>
                    {(b.sku as unknown as { name: string | null } | null)
                      ?.name ?? `#${b.sku_id}`}
                  </TableCell>
                  <TableCell>
                    {(b.sku as unknown as { list_price: number | null } | null)
                      ?.list_price != null
                      ? `${(b.sku as unknown as { list_price: number }).list_price} 元`
                      : "—"}
                  </TableCell>
                  <TableCell className="flex items-center justify-end gap-2">
                    <Button variant="link" size="sm" asChild>
                      <Link href={`/bundle/${b.sku_id}`}>查看</Link>
                    </Button>
                    <Button variant="link" size="sm" asChild>
                      <Link href={`/bundle/${b.sku_id}/edit`}>编辑</Link>
                    </Button>
                    <DeleteButton
                      skuId={b.sku_id}
                      name={
                        (b.sku as unknown as { name: string | null } | null)
                          ?.name ?? `#${b.sku_id}`
                      }
                    />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </AppShell>
  );
}
