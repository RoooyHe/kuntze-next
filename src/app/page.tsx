import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import AdminShell from "@/components/admin-shell";

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const links = [
    {
      href: "/tea",
      title: "单品管理",
      desc: "单品 SKU 管理",
    },
    {
      href: "/bundle",
      title: "套装管理",
      desc: "组合装 SKU 管理",
    },
    {
      href: "/price",
      title: "价格监控",
      desc: "买入记录 + 走势图",
    },
    {
      href: "/tea-class",
      title: "茶叶分类",
      desc: "品类/品种/香型 树管理",
    },
    {
      href: "/brand",
      title: "品牌管理",
      desc: "品牌 CRUD",
    },
    {
      href: "/series",
      title: "系列管理",
      desc: "品牌下的系列 CRUD",
    },
  ];

  return (
    <AdminShell>
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold">欢迎，{user?.email ?? "用户"}</h1>
          <p className="text-muted-foreground">Kuntze 茶叶价格追踪器</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {links.map((l) => (
            <Link key={l.href} href={l.href}>
              <Card className="transition-colors hover:border-primary/50 hover:shadow-sm">
                <CardHeader>
                  <CardTitle>{l.title}</CardTitle>
                  <CardDescription>{l.desc}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
