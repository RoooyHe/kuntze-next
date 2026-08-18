import BundleForm from "@/components/bundle-form";
import AdminShell from "@/components/admin-shell";

export default function NewBundlePage() {
  return (
    <AdminShell>
      <div className="mx-auto max-w-3xl">
        <h1 className="mb-6 text-2xl font-bold">新增套装</h1>
        <BundleForm />
      </div>
    </AdminShell>
  );
}
