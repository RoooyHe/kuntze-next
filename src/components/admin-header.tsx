"use client";

import LogoutButton from "@/components/logout-button";
import { Button } from "@/components/ui/button";

export default function AdminHeader() {
  return (
    <header className="flex h-14 items-center justify-between border-b bg-background px-6">
      <div className="text-sm text-muted-foreground">
        茶叶价格追踪器
      </div>
      <LogoutButton />
    </header>
  );
}
