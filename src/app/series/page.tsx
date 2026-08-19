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
import { DeleteButton } from "@/app/series/[id]/delete-button";

export const dynamic = "force-dynamic";

export default async function SeriesListPage() {
  const supabase = await createClient();
  const { data: series, error } = await supabase
    .from("series")
    .select(
      "id,name,origin,year,gram_per_piece,piece_count,list_price,brand(name),series_aroma(aroma_id)",
    )
    .order("name");

  if (error) {
    return (
      <AppShell>
        <h1 className="mb-4 text-2xl font-bold">系列列表</h1>
        <p className="text-destructive">加载失败：{error.message}</p>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
            系列
          </span>
          <h1 className="font-heading text-2xl font-bold tracking-tight">
            系列列表
          </h1>
        </div>
        <Button asChild>
          <Link href="/series/new">+ 新增</Link>
        </Button>
      </div>

      <div className="overflow-hidden rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>品牌</TableHead>
              <TableHead>系列</TableHead>
              <TableHead>产地</TableHead>
              <TableHead>年份</TableHead>
              <TableHead>规格</TableHead>
              <TableHead>标价</TableHead>
              <TableHead className="text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!series || series.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="py-8 text-center text-muted-foreground"
                >
                  暂无系列
                </TableCell>
              </TableRow>
            ) : (
              series.map((s) => {
                const pieces = s.piece_count ?? 0;
                const grams = s.gram_per_piece ?? 0;
                return (
                  <TableRow key={s.id}>
                    <TableCell>
                      {(s.brand as unknown as { name: string } | null)?.name ??
                        ""}
                    </TableCell>
                    <TableCell className="font-medium">{s.name}</TableCell>
                    <TableCell>{s.origin ?? ""}</TableCell>
                    <TableCell>{s.year ?? ""}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {pieces > 0 && grams > 0
                        ? `${pieces} 份 · ${grams} g/份`
                        : "—"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {s.list_price != null ? `${s.list_price} 元` : "—"}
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
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </AppShell>
  );
}
