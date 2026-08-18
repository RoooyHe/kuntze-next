import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { DeleteButton } from "@/app/tea/[id]/delete-button";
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

export default async function TeaListPage() {
  const supabase = await createClient();
  const { data: teas, error } = await supabase
    .from("tea")
    .select(
      "*, sku(name,kind), aroma:tea_class!tea_aroma_id_fkey(name), series(name), brand(name)",
    )
    .order("id", { ascending: false });

  if (error) {
    return (
      <AdminShell>
        <h1 className="mb-4 text-2xl font-bold">Tea 列表</h1>
        <p className="text-destructive">加载失败：{error.message}</p>
      </AdminShell>
    );
  }

  return (
    <AdminShell>
      <PageHeader
        title="Tea 列表"
        action={
          <Button asChild>
            <Link href="/tea/new">+ 新增</Link>
          </Button>
        }
      />

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>id</TableHead>
              <TableHead>name</TableHead>
              <TableHead>品牌</TableHead>
              <TableHead>系列</TableHead>
              <TableHead>香型</TableHead>
              <TableHead>年份</TableHead>
              <TableHead>产地</TableHead>
              <TableHead className="text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!teas || teas.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="py-6 text-center text-muted-foreground"
                >
                  暂无数据
                </TableCell>
              </TableRow>
            ) : (
              teas.map((t) => (
                <TableRow key={t.id}>
                  <TableCell>{t.id}</TableCell>
                  <TableCell>{t.sku?.name ?? `#${t.id}`}</TableCell>
                  <TableCell>{t.brand?.name ?? ""}</TableCell>
                  <TableCell>{t.series?.name ?? ""}</TableCell>
                  <TableCell>{t.aroma?.name ?? ""}</TableCell>
                  <TableCell>{t.year}</TableCell>
                  <TableCell>{t.origin ?? ""}</TableCell>
                  <TableCell className="flex items-center justify-end gap-2">
                    <Button variant="link" size="sm" asChild>
                      <Link href={`/tea/${t.id}`}>查看</Link>
                    </Button>
                    <Button variant="link" size="sm" asChild>
                      <Link href={`/tea/${t.id}/edit`}>编辑</Link>
                    </Button>
                    <DeleteButton
                      id={t.id}
                      name={t.sku?.name ?? `#${t.id}`}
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
