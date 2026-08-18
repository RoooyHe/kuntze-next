"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

export function DeleteButton({ id, name }: { id: number; name: string }) {
  const router = useRouter();
  const supabase = createClient();

  async function handleDelete() {
    if (!confirm(`删除 ${name}?`)) return;

    const { data: tea } = await supabase
      .from("tea")
      .select("sku_id")
      .eq("id", id)
      .single();
    if (tea?.sku_id) {
      await supabase.from("sku").delete().eq("id", tea.sku_id);
    }
    router.push("/tea");
    router.refresh();
  }

  return (
    <Button variant="outline" onClick={handleDelete}>
      删除
    </Button>
  );
}
