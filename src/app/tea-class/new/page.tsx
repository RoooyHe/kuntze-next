import { Suspense } from "react";
import TeaClassForm from "@/components/tea-class-form";
import AdminShell from "@/components/admin-shell";

export default function NewTeaClassPage() {
  return (
    <AdminShell>
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-6 text-2xl font-bold">新增分类节点</h1>
        <Suspense fallback={<p>加载中...</p>}>
          <TeaClassForm />
        </Suspense>
      </div>
    </AdminShell>
  );
}
