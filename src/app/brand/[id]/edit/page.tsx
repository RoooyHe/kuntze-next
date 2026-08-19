import { createClient } from "@/lib/supabase/server";
import BrandForm from "@/components/brand-form";
import Link from "next/link";
import AppShell from "@/components/app-shell";

export const dynamic = "force-dynamic";

export default async function EditBrandPage({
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
        <h1 className="mb-4 text-2xl font-bold">编辑品牌</h1>
        <p className="text-red-600">加载失败</p>
        <Link href="/brand" className="text-blue-600 hover:underline">
          返回列表
        </Link>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="mx-auto max-w-2xl">
        <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
          品牌
        </span>
        <h1 className="mb-6 font-heading text-2xl font-bold tracking-tight">
          编辑品牌 #{brand.id}
        </h1>
        <BrandForm existing={brand} />
      </div>
    </AppShell>
  );
}
