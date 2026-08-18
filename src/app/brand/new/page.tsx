import BrandForm from "@/components/brand-form";
import AdminShell from "@/components/admin-shell";

export default function NewBrandPage() {
  return (
    <AdminShell>
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-6 text-2xl font-bold">新增品牌</h1>
        <BrandForm />
      </div>
    </AdminShell>
  );
}
