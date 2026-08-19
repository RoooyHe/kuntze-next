import BrandForm from "@/components/brand-form";
import AppShell from "@/components/app-shell";

export default function NewBrandPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-2xl">
        <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
          品牌
        </span>
        <h1 className="mb-6 font-heading text-2xl font-bold tracking-tight">
          新增品牌
        </h1>
        <BrandForm />
      </div>
    </AppShell>
  );
}
