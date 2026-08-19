import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import AppShell from "@/components/app-shell";

export const dynamic = "force-dynamic";

export default async function BrandDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: brand, error } = await supabase
    .from("brand")
    .select("id,name")
    .eq("id", Number(id))
    .single();

  if (error || !brand) {
    return (
      <AppShell>
        <h1 className="mb-4 text-2xl font-bold">品牌详情</h1>
        <p className="text-destructive">加载失败</p>
        <Button variant="outline" asChild>
          <Link href="/brand">返回列表</Link>
        </Button>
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
            {brand.name}
          </h1>
        </div>
        <Button asChild>
          <Link href={`/brand/${brand.id}/edit`}>编辑</Link>
        </Button>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>品牌 #{brand.id}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex">
            <dt className="w-24 font-medium text-muted-foreground">名称</dt>
            <dd>{brand.name}</dd>
          </div>
        </CardContent>
      </Card>

      <div className="mt-8">
        <Button variant="outline" asChild>
          <Link href="/brand">返回列表</Link>
        </Button>
      </div>
    </AppShell>
  );
}
