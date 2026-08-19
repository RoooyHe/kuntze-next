import { createClient } from "@/lib/supabase/server";
import AppShell from "@/components/app-shell";
import QuickPriceEntry from "@/components/quick-price-entry";

export const dynamic = "force-dynamic";

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const greeting = user?.email ?? "用户";

  return (
    <AppShell>
      <div className="mb-8 flex flex-col gap-1">
        <span className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
          录价
        </span>
        <h1 className="font-heading text-3xl font-bold tracking-tight">
          欢迎回来，{greeting}
        </h1>
        <p className="text-sm text-muted-foreground">
          选一个系列或套装，输入价格，回车。规格自动带出。
        </p>
      </div>

      <QuickPriceEntry />
    </AppShell>
  );
}
