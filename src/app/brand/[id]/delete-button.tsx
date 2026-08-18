"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

export function DeleteButton({ id, name }: { id: number; name: string }) {
  const router = useRouter();
  const supabase = createClient();

  async function handleDelete() {
    if (!confirm(`删除品牌 ${name}?`)) return;
    await supabase.from("brand").delete().eq("id", id);
    router.push("/brand");
    router.refresh();
  }

  return (
    <Button variant="link" size="sm" className="text-destructive" onClick={handleDelete}>
      删除
    </Button>
  );
}
