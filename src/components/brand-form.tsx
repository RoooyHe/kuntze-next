"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface BrandFormProps {
  existing?: { id: number; name: string } | null;
}

export default function BrandForm({ existing }: BrandFormProps) {
  const router = useRouter();
  const supabase = createClient();
  const [name, setName] = useState(existing?.name ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    if (!name.trim()) {
      setError("名称不能为空");
      setSaving(false);
      return;
    }

    if (existing) {
      const { error: err } = await supabase
        .from("brand")
        .update({ name: name.trim() })
        .eq("id", existing.id);
      if (err) {
        setError(`更新失败：${err.message}`);
        setSaving(false);
        return;
      }
    } else {
      const { error: err } = await supabase
        .from("brand")
        .insert({ name: name.trim() });
      if (err) {
        setError(`新增失败：${err.message}`);
        setSaving(false);
        return;
      }
    }

    router.push("/brand");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div className="space-y-2">
        <Label htmlFor="brand-name">名称</Label>
        <Input
          id="brand-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full max-w-md"
        />
      </div>
      <div className="flex gap-4">
        <Button type="submit" disabled={saving}>
          {saving ? "保存中..." : "保存"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          取消
        </Button>
      </div>
    </form>
  );
}
