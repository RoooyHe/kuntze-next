import PriceForm from "@/components/price-form";
import AppShell from "@/components/app-shell";

export default function NewPricePage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-2xl">
        <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
          价格
        </span>
        <h1 className="mb-6 font-heading text-2xl font-bold tracking-tight">
          新增价格记录
        </h1>
        <PriceForm />
      </div>
    </AppShell>
  );
}
