import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import AdminShell from "@/components/admin-shell";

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
      <AdminShell>
        <h1 className="mb-4 text-2xl font-bold">品牌详情</h1>
        <p className="text-destructive">加载失败</p>
        <Button variant="outline" asChild>
          <Link href="/brand">返回列表</Link>
        </Button>
      </AdminShell>
    );
  }

  return (
    <AdminShell>
      <Card>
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
      <div className="mt-8 flex gap-4">
        <Button asChild>
          <Link href={`/brand/${brand.id}/edit`}>编辑</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/brand">返回列表</Link>
        </Button>
      </div>
    </AdminShell>
  );
}
