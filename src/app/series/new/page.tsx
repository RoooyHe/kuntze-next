import SeriesForm from "@/components/series-form";
import AppShell from "@/components/app-shell";

export default function NewSeriesPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-2xl">
        <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
          系列
        </span>
        <h1 className="mb-6 font-heading text-2xl font-bold tracking-tight">
          新增系列
        </h1>
        <SeriesForm />
      </div>
    </AppShell>
  );
}
