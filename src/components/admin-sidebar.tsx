"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  Coffee,
  Package,
  TrendingUp,
  FolderTree,
  Building2,
  Layers,
  Settings2,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/tea", label: "单品管理", icon: Coffee },
  { href: "/bundle", label: "套装管理", icon: Package },
  { href: "/price", label: "价格监控", icon: TrendingUp },
  { href: "/tea-class", label: "茶叶分类", icon: FolderTree },
  { href: "/brand", label: "品牌管理", icon: Building2 },
  { href: "/series", label: "系列管理", icon: Layers },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <aside className="flex h-full w-full flex-col border-r bg-background">
      <div className="flex h-14 items-center border-b px-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-lg font-bold tracking-tight">Kuntze</span>
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto p-2">
        <ul className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-muted text-foreground"
                      : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                  )}
                >
                  <Icon className="size-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t p-2">
        <Link
          href="/marketing"
          className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
        >
          <Settings2 className="size-4 shrink-0" />
          <span>官网</span>
        </Link>
      </div>
    </aside>
  );
}
