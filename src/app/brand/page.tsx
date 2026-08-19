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
import { DeleteButton } from "@/app/brand/[id]/delete-button";
import AppShell from "@/components/app-shell";

export const dynamic = "force-dynamic";

export default async function BrandListPage() {
  const supabase = await createClient();
  const { data: brands, error } = await supabase
    .from("brand")
    .select("id,name")
    .order("name");

  if (error) {
    return (
      <AppShell>
        <h1 className="mb-4 text-2xl font-bold">品牌列表</h1>
        <p className="text-destructive">加载失败：{error.message}</p>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
            品牌
          </span>
          <h1 className="font-heading text-2xl font-bold tracking-tight">
            品牌列表
          </h1>
        </div>
        <Button asChild>
          <Link href="/brand/new">+ 新增</Link>
        </Button>
      </div>

      <div className="overflow-hidden rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>id</TableHead>
              <TableHead>名称</TableHead>
              <TableHead className="text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!brands || brands.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={3}
                  className="py-6 text-center text-muted-foreground"
                >
                  暂无品牌
                </TableCell>
              </TableRow>
            ) : (
              brands.map((b) => (
                <TableRow key={b.id}>
                  <TableCell>{b.id}</TableCell>
                  <TableCell className="font-medium">{b.name}</TableCell>
                  <TableCell className="flex items-center justify-end gap-2">
                    <Button variant="link" size="sm" asChild>
                      <Link href={`/brand/${b.id}`}>查看</Link>
                    </Button>
                    <Button variant="link" size="sm" asChild>
                      <Link href={`/brand/${b.id}/edit`}>编辑</Link>
                    </Button>
                    <DeleteButton id={b.id} name={b.name} />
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
