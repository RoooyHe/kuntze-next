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
import PageHeader from "@/components/page-header";
import AdminShell from "@/components/admin-shell";

export const dynamic = "force-dynamic";

export default async function BundleListPage() {
  const supabase = await createClient();
  const { data: bundles, error } = await supabase
    .from("bundle")
    .select("sku_id, sku(name,kind)")
    .order("sku_id", { ascending: false });

  if (error) {
    return (
      <AdminShell>
        <h1 className="mb-4 text-2xl font-bold">套装列表</h1>
        <p className="text-destructive">加载失败：{error.message}</p>
      </AdminShell>
    );
  }

  return (
    <AdminShell>
      <PageHeader
        title="套装列表"
        action={
          <Button asChild>
            <Link href="/bundle/new">+ 新增套装</Link>
          </Button>
        }
      />

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>sku_id</TableHead>
              <TableHead>名称</TableHead>
              <TableHead className="text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!bundles || bundles.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={3}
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
    </AdminShell>
  );
}
