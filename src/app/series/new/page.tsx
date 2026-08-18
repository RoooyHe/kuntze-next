import SeriesForm from "@/components/series-form";
import AdminShell from "@/components/admin-shell";

export default function NewSeriesPage() {
  return (
    <AdminShell>
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-6 text-2xl font-bold">新增系列</h1>
        <SeriesForm />
      </div>
    </AdminShell>
  );
}
