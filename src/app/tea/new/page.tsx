import TeaForm from "@/components/tea-form";
import AdminShell from "@/components/admin-shell";

export default function NewTeaPage() {
  return (
    <AdminShell>
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-6 text-2xl font-bold">新增 Tea</h1>
        <TeaForm />
      </div>
    </AdminShell>
  );
}
