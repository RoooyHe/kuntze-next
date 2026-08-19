import { Suspense } from "react";
import TeaClassForm from "@/components/tea-class-form";
import AppShell from "@/components/app-shell";

export default function NewTeaClassPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-2xl">
        <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
          分类
        </span>
        <h1 className="mb-6 font-heading text-2xl font-bold tracking-tight">
          新增分类节点
        </h1>
        <Suspense fallback={<p>加载中...</p>}>
          <TeaClassForm />
        </Suspense>
      </div>
    </AppShell>
  );
}
