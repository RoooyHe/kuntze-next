"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

export function DeleteButton({ id }: { id: number }) {
  const router = useRouter();
  const supabase = createClient();

  async function handleDelete() {
    if (!confirm(`删除价格记录 #${id}?`)) return;
    await supabase.from("price_monitor").delete().eq("id", id);
    router.refresh();
  }

  return (
    <Button
      variant="link"
      size="sm"
      className="text-destructive"
      onClick={handleDelete}
    >
      删除
    </Button>
  );
}
