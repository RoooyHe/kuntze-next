import PriceForm from "@/components/price-form";
import AdminShell from "@/components/admin-shell";

export default function NewPricePage() {
  return (
    <AdminShell>
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-6 text-2xl font-bold">新增价格记录</h1>
        <PriceForm />
      </div>
    </AdminShell>
  );
}
