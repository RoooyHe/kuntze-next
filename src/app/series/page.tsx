import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { DeleteButton } from "@/app/series/[id]/delete-button";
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

export default async function SeriesListPage() {
  const supabase = await createClient();
  const { data: series, error } = await supabase
    .from("series")
    .select("id,name,origin,year,brand(name),series_aroma(aroma_id)")
    .order("name");

  if (error) {
    return (
      <AdminShell>
        <h1 className="mb-4 text-2xl font-bold">系列列表</h1>
        <p className="text-destructive">加载失败：{error.message}</p>
      </AdminShell>
    );
  }

  return (
    <AdminShell>
      <PageHeader
        title="系列列表"
        action={
          <Button asChild>
            <Link href="/series/new">+ 新增</Link>
          </Button>
        }
      />

      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>id</TableHead>
              <TableHead>品牌</TableHead>
              <TableHead>系列</TableHead>
              <TableHead>产地</TableHead>
              <TableHead>年份</TableHead>
              <TableHead>香型</TableHead>
              <TableHead className="text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!series || series.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="py-6 text-center text-muted-foreground"
                >
                  暂无系列
                </TableCell>
              </TableRow>
            ) : (
              series.map((s) => (
                <TableRow key={s.id}>
                  <TableCell>{s.id}</TableCell>
                  <TableCell>
                    {(s.brand as unknown as { name: string } | null)?.name ??
                      ""}
                  </TableCell>
                  <TableCell>{s.name}</TableCell>
                  <TableCell>{s.origin ?? ""}</TableCell>
                  <TableCell>{s.year ?? ""}</TableCell>
                  <TableCell>
                    {Array.isArray(s.series_aroma)
                      ? s.series_aroma.length
                      : 0}
                  </TableCell>
                  <TableCell className="flex items-center justify-end gap-2">
                    <Button variant="link" size="sm" asChild>
                      <Link href={`/series/${s.id}`}>查看</Link>
                    </Button>
                    <Button variant="link" size="sm" asChild>
                      <Link href={`/series/${s.id}/edit`}>编辑</Link>
                    </Button>
                    <DeleteButton id={s.id} name={s.name} />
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
