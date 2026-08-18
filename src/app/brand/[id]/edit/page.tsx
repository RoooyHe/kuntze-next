import { createClient } from "@/lib/supabase/server";
import BrandForm from "@/components/brand-form";
import Link from "next/link";
import AdminShell from "@/components/admin-shell";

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
      <AdminShell>
        <h1 className="mb-4 text-2xl font-bold">编辑品牌</h1>
        <p className="text-red-600">加载失败</p>
        <Link href="/brand" className="text-blue-600 hover:underline">
          返回列表
        </Link>
      </AdminShell>
    );
  }

  return (
    <AdminShell>
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-6 text-2xl font-bold">编辑品牌 #{brand.id}</h1>
        <BrandForm existing={brand} />
      </div>
    </AdminShell>
  );
}
