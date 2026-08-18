import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DeleteButton } from "./delete-button";
import AdminShell from "@/components/admin-shell";

export const dynamic = "force-dynamic";

export default async function TeaDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: tea, error } = await supabase
    .from("tea")
    .select(
      "*, sku(name,kind), aroma:tea_class!tea_aroma_id_fkey(name), series(name), brand(name)",
    )
    .eq("id", Number(id))
    .single();

  if (error || !tea) {
    return (
      <AdminShell>
        <h1 className="mb-4 text-2xl font-bold">Tea 详情</h1>
        <p className="text-destructive">加载失败</p>
        <Button variant="outline" asChild>
          <Link href="/tea">返回列表</Link>
        </Button>
      </AdminShell>
    );
  }

  const fields = [
    { label: "name", value: tea.sku?.name ?? "" },
    { label: "品牌", value: tea.brand?.name ?? "" },
    { label: "系列", value: tea.series?.name ?? "" },
    { label: "香型", value: tea.aroma?.name ?? "" },
    { label: "年份", value: String(tea.year) },
    { label: "产地", value: tea.origin ?? "" },
  ];

  return (
    <AdminShell>
      <Card>
        <CardHeader>
          <CardTitle>
            Tea #{tea.id}{" "}
            {tea.sku?.kind === "bundle" ? "[套装]" : ""}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {fields.map((f) => (
            <div key={f.label} className="flex">
              <dt className="w-24 font-medium text-muted-foreground">
                {f.label}
              </dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="mt-8 flex gap-4">
        <Button asChild>
          <Link href={`/tea/${tea.id}/edit`}>编辑</Link>
        </Button>
        <DeleteButton id={tea.id} name={tea.sku?.name ?? `#${tea.id}`} />
        <Button variant="outline" asChild>
          <Link href="/tea">返回列表</Link>
        </Button>
      </div>
    </AdminShell>
  );
}
