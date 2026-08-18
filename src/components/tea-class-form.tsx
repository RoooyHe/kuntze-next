"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Level = "category" | "variety" | "aroma";

interface TeaClassNode {
  id: number;
  name: string;
  level: Level;
}

export default function TeaClassForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();

  const level = (searchParams.get("level") ?? "category") as Level;
  const parentLabel =
    level === "variety" ? "所属品类" : level === "aroma" ? "所属品种" : "";

  const [parents, setParents] = useState<TeaClassNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [parentId, setParentId] = useState<number | null>(null);

  useEffect(() => {
    (async () => {
      if (level === "category") {
        setLoading(false);
        return;
      }
      const parentLevel = level === "variety" ? "category" : "variety";
      const { data, error } = await supabase
        .from("tea_class")
        .select("id,name,level")
        .eq("level", parentLevel)
        .order("name");
      if (error) {
        setError(`加载失败：${error.message}`);
        setLoading(false);
        return;
      }
      setParents(data ?? []);
      if ((data ?? []).length > 0) {
        setParentId(data![0].id);
      }
      setLoading(false);
    })();
  }, [level, supabase]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    if (!name.trim()) {
      setError("名称不能为空");
      setSaving(false);
      return;
    }

    if (level !== "category" && !parentId) {
      setError(`请选择${parentLabel}`);
      setSaving(false);
      return;
    }

    const payload = {
      level,
      name: name.trim(),
      parent_id: level === "category" ? null : parentId,
    };

    const { error: err } = await supabase.from("tea_class").insert(payload);
    if (err) {
      setError(`新增失败：${err.message}`);
      setSaving(false);
      return;
    }

    router.push("/tea-class");
    router.refresh();
  }

  if (loading) return <p className="p-8">加载中...</p>;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <p className="text-sm text-destructive">{error}</p>}

      {level !== "category" && (
        <div className="space-y-2">
          <Label htmlFor="tea-class-parent">{parentLabel}</Label>
          <Select
            value={parentId != null ? String(parentId) : ""}
            onValueChange={(v) => setParentId(Number(v))}
          >
            <SelectTrigger id="tea-class-parent" className="w-full max-w-md">
              <SelectValue placeholder={`请选择${parentLabel}`}>
                {(value) => {
                  const parent = parents.find((p) => String(p.id) === value);
                  return parent?.name ?? `#${value}`;
                }}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {parents.map((p) => (
                <SelectItem key={p.id} value={String(p.id)}>
                  {p.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="space-y-2">
        <Label htmlFor="tea-class-name">名称</Label>
        <Input
          id="tea-class-name"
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
