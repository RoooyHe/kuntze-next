import { ReactNode } from "react";
import TopNav from "@/components/top-nav";

interface AppShellProps {
  children: ReactNode;
}

export default function AppShell({ children }: AppShellProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <TopNav />
      <main className="mx-auto w-full max-w-6xl flex-1 px-page-gutter py-8">
        {children}
      </main>
    </div>
  );
}
