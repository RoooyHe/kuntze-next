import BundleForm from "@/components/bundle-form";
import AppShell from "@/components/app-shell";

export default function NewBundlePage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-3xl">
        <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
          套装
        </span>
        <h1 className="mb-6 font-heading text-2xl font-bold tracking-tight">
          新增套装
        </h1>
        <BundleForm />
      </div>
    </AppShell>
  );
}
