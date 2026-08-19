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

export default async function TeaClassListPage() {
  const supabase = await createClient();
  const { data: tree, error } = await supabase
    .from("tea_class_tree")
    .select("*")
    .order("category_name,variety_name,aroma_name");

  if (error) {
    return (
      <AppShell>
        <h1 className="mb-4 text-2xl font-bold">茶叶分类</h1>
        <p className="text-destructive">加载失败：{error.message}</p>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
            分类
          </span>
          <h1 className="font-heading text-2xl font-bold tracking-tight">
            茶叶分类
          </h1>
        </div>
        <div className="flex gap-2">
          <Button asChild size="sm">
            <Link href="/tea-class/new?level=category">+ 品类</Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link href="/tea-class/new?level=variety">+ 品种</Link>
          </Button>
          <Button asChild size="sm" variant="outline">
            <Link href="/tea-class/new?level=aroma">+ 香型</Link>
          </Button>
        </div>
      </div>

      <div className="overflow-hidden rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>品类</TableHead>
              <TableHead>品种</TableHead>
              <TableHead>香型</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!tree || tree.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={3}
                  className="py-6 text-center text-muted-foreground"
                >
                  暂无分类数据
                </TableCell>
              </TableRow>
            ) : (
              tree.map((n) => (
                <TableRow key={n.aroma_id}>
                  <TableCell>{n.category_name}</TableCell>
                  <TableCell>{n.variety_name}</TableCell>
                  <TableCell>{n.aroma_name}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </AppShell>
  );
}
