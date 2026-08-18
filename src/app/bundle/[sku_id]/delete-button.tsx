"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

export function DeleteButton({ skuId, name }: { skuId: number; name: string }) {
  const router = useRouter();
  const supabase = createClient();

  async function handleDelete() {
    if (!confirm(`删除套装 ${name}?`)) return;
    await supabase.from("sku").delete().eq("id", skuId);
    router.push("/bundle");
    router.refresh();
  }

  return (
    <Button variant="outline" onClick={handleDelete}>
      删除
    </Button>
  );
}
