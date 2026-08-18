import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import AdminShell from "@/components/admin-shell";

export const dynamic = "force-dynamic";

export default async function SeriesDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: series, error } = await supabase
    .from("series")
    .select("id,name,brand(name)")
    .eq("id", Number(id))
    .single();

  if (error || !series) {
    return (
      <AdminShell>
        <h1 className="mb-4 text-2xl font-bold">系列详情</h1>
        <p className="text-destructive">加载失败</p>
        <Button variant="outline" asChild>
          <Link href="/series">返回列表</Link>
        </Button>
      </AdminShell>
    );
  }

  return (
    <AdminShell>
      <Card>
        <CardHeader>
          <CardTitle>系列 #{series.id}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex">
            <dt className="w-24 font-medium text-muted-foreground">品牌</dt>
            <dd>
              {(series.brand as unknown as { name: string } | null)?.name ??
                ""}
            </dd>
          </div>
          <div className="flex">
            <dt className="w-24 font-medium text-muted-foreground">系列名</dt>
            <dd>{series.name}</dd>
          </div>
        </CardContent>
      </Card>
      <div className="mt-8 flex gap-4">
        <Button asChild>
          <Link href={`/series/${series.id}/edit`}>编辑</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/series">返回列表</Link>
        </Button>
      </div>
    </AdminShell>
  );
}
