"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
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

interface Brand {
  id: number;
  name: string;
}

interface SeriesFormProps {
  existing?: {
    id: number;
    brand_id: number;
    name: string;
  } | null;
}

export default function SeriesForm({ existing }: SeriesFormProps) {
  const router = useRouter();
  const supabase = createClient();

  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [brandId, setBrandId] = useState<number | null>(
    existing?.brand_id ?? null,
  );
  const [name, setName] = useState(existing?.name ?? "");

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from("brand")
        .select("id,name")
        .order("name");
      if (error) {
        setError(`加载品牌失败：${error.message}`);
        setLoading(false);
        return;
      }
      setBrands(data ?? []);
      if (!existing && (data ?? []).length > 0) {
        setBrandId(data![0].id);
      }
      setLoading(false);
    })();
  }, [supabase, existing]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    if (!brandId || !name.trim()) {
      setError("请填写所有必填字段");
      setSaving(false);
      return;
    }

    const payload = { brand_id: brandId, name: name.trim() };

    if (existing) {
      const { error: err } = await supabase
        .from("series")
        .update(payload)
        .eq("id", existing.id);
      if (err) {
        setError(`更新失败：${err.message}`);
        setSaving(false);
        return;
      }
    } else {
      const { error: err } = await supabase.from("series").insert(payload);
      if (err) {
        setError(`新增失败：${err.message}`);
        setSaving(false);
        return;
      }
    }

    router.push("/series");
    router.refresh();
  }

  if (loading) return <p className="p-8">加载中...</p>;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <p className="text-sm text-destructive">{error}</p>}
      <div className="space-y-2">
        <Label htmlFor="series-brand">品牌</Label>
        <Select
          value={brandId != null ? String(brandId) : ""}
          onValueChange={(v) => setBrandId(Number(v))}
        >
          <SelectTrigger id="series-brand" className="w-full max-w-md">
            <SelectValue placeholder="请选择品牌">
              {(value) => {
                const brand = brands.find((b) => String(b.id) === value);
                return brand?.name ?? `#${value}`;
              }}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {brands.map((b) => (
              <SelectItem key={b.id} value={String(b.id)}>
                {b.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="series-name">系列名</Label>
        <Input
          id="series-name"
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
