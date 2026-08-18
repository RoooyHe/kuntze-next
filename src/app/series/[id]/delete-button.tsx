"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

export function DeleteButton({ id, name }: { id: number; name: string }) {
  const router = useRouter();
  const supabase = createClient();

  async function handleDelete() {
    if (!confirm(`删除系列 ${name}?`)) return;
    await supabase.from("series").delete().eq("id", id);
    router.push("/series");
    router.refresh();
  }

  return (
    <Button variant="outline" onClick={handleDelete}>
      删除
    </Button>
  );
}
