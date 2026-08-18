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

interface TeaSkuOption {
  id: number;
  series:
    | {
        name: string | null;
        year: number | null;
      }[]
    | null;
  series_aroma:
    | {
        aroma: { name: string | null }[];
      }[]
    | null;
}

interface BundleItem {
  id: number;
  tea_sku_id: number;
  piece_count: number;
  gram_per_piece: number;
  tea_sku?: { name: string | null } | null;
}

interface BundleFormProps {
  existing?: {
    skuId: number;
    name: string | null;
    items: BundleItem[];
  } | null;
}

export default function BundleForm({ existing }: BundleFormProps) {
  const router = useRouter();
  const supabase = createClient();

  const [teaSkus, setTeaSkus] = useState<TeaSkuOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState(existing?.name ?? "");
  const [items, setItems] = useState<
    { teaSkuId: number; pieceCount: number; gramPerPiece: number }[]
  >(
    existing
      ? existing.items.map((i) => ({
          teaSkuId: i.tea_sku_id,
          pieceCount: i.piece_count,
          gramPerPiece: i.gram_per_piece,
        }))
      : [{ teaSkuId: 0, pieceCount: 1, gramPerPiece: 8 }],
  );

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from("sku")
        .select(
          "id,kind,series(name,year),series_aroma(aroma:tea_class(name))",
        )
        .eq("kind", "tea")
        .order("id");
      if (error) {
        setError(`加载单品 SKU 失败：${error.message}`);
        setLoading(false);
        return;
      }
      setTeaSkus(data ?? []);
      // 默认选第一个
      if (!existing && (data ?? []).length > 0 && items[0].teaSkuId === 0) {
        setItems([{ teaSkuId: data![0].id, pieceCount: 1, gramPerPiece: 8 }]);
      }
      setLoading(false);
    })();
  }, [supabase, existing, items]);

  function addItem() {
    setItems([
      ...items,
      {
        teaSkuId: teaSkus[0]?.id ?? 0,
        pieceCount: 1,
        gramPerPiece: 8,
      },
    ]);
  }

  function removeItem(index: number) {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  }

  function updateItem(index: number, field: string, value: number) {
    setItems(
      items.map((item, i) =>
        i === index ? { ...item, [field]: value } : item,
      ),
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    const validItems = items.filter(
      (i) => i.teaSkuId > 0 && i.pieceCount > 0 && i.gramPerPiece > 0,
    );

    if (validItems.length === 0) {
      setError("至少需要一条有效的套装条目");
      setSaving(false);
      return;
    }

    if (existing) {
      // 更新：改 sku.name + 全量替换 bundle_item
      const { error: skuErr } = await supabase
        .from("sku")
        .update({ name })
        .eq("id", existing.skuId);
      if (skuErr) {
        setError(`更新 sku 失败：${skuErr.message}`);
        setSaving(false);
        return;
      }

      const { error: delErr } = await supabase
        .from("bundle_item")
        .delete()
        .eq("bundle_sku_id", existing.skuId);
      if (delErr) {
        setError(`删旧 bundle_item 失败：${delErr.message}`);
        setSaving(false);
        return;
      }

      const { error: itemErr } = await supabase
        .from("bundle_item")
        .insert(
          validItems.map((i) => ({
            bundle_sku_id: existing.skuId,
            tea_sku_id: i.teaSkuId,
            piece_count: i.pieceCount,
            gram_per_piece: i.gramPerPiece,
          })),
        );
      if (itemErr) {
        setError(`建新 bundle_item 失败：${itemErr.message}`);
        setSaving(false);
        return;
      }
    } else {
      // 新增：建 sku（kind='bundle'）→ trigger 自动建 bundle 行 → 批量建 bundle_item
      const { data: skuData, error: skuErr } = await supabase
        .from("sku")
        .insert({ kind: "bundle", name })
        .select()
        .single();
      if (skuErr) {
        setError(`建 sku (bundle) 失败：${skuErr.message}`);
        setSaving(false);
        return;
      }

      const { error: itemErr } = await supabase
        .from("bundle_item")
        .insert(
          validItems.map((i) => ({
            bundle_sku_id: skuData.id,
            tea_sku_id: i.teaSkuId,
            piece_count: i.pieceCount,
            gram_per_piece: i.gramPerPiece,
          })),
        );
      if (itemErr) {
        setError(`建 bundle_item 失败：${itemErr.message}`);
        setSaving(false);
        return;
      }
    }

    router.push("/bundle");
    router.refresh();
  }

  if (loading) return <p className="p-8">加载中...</p>;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="space-y-2">
        <Label htmlFor="bundle-name">名称</Label>
        <Input
          id="bundle-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full max-w-md"
        />
      </div>

      <fieldset className="space-y-3">
        <legend className="text-sm font-medium">套装条目</legend>
        <div className="space-y-2">
          {items.map((item, index) => (
            <div key={index} className="flex items-end gap-2">
              <div className="flex-1 space-y-1">
                <Label htmlFor={`bundle-item-tea-${index}`}>单品 SKU</Label>
                <Select
                  value={item.teaSkuId ? String(item.teaSkuId) : ""}
                  onValueChange={(v) => updateItem(index, "teaSkuId", Number(v))}
                >
                  <SelectTrigger id={`bundle-item-tea-${index}`}>
                    <SelectValue placeholder="请选择单品">
                      {(value) => {
                        const t = teaSkus.find((s) => String(s.id) === value);
                        const seriesName = t?.series?.[0]?.name;
                        const aromaName = t?.series_aroma?.[0]?.aroma?.[0]?.name;
                        const year = t?.series?.[0]?.year;
                        return (
                          [
                            seriesName,
                            aromaName,
                            year != null ? String(year) : null,
                          ]
                            .filter(Boolean)
                            .join(":") || `#${value}`
                        );
                      }}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {teaSkus.map((t) => {
                      const seriesName = t.series?.[0]?.name;
                      const aromaName = t.series_aroma?.[0]?.aroma?.[0]?.name;
                      const year = t.series?.[0]?.year;
                      return (
                      <SelectItem key={t.id} value={String(t.id)}>
                        {[
                          seriesName,
                          aromaName,
                          year != null ? String(year) : null,
                        ]
                          .filter(Boolean)
                          .join(":") || `#${t.id}`}
                      </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
              <div className="w-24 space-y-1">
                <Label htmlFor={`bundle-item-count-${index}`}>份数</Label>
                <Input
                  id={`bundle-item-count-${index}`}
                  type="number"
                  min={1}
                  step={1}
                  value={item.pieceCount}
                  onChange={(e) =>
                    updateItem(index, "pieceCount", Number(e.target.value))
                  }
                />
              </div>
              <div className="w-28 space-y-1">
                <Label htmlFor={`bundle-item-gram-${index}`}>单份克重 (g)</Label>
                <Input
                  id={`bundle-item-gram-${index}`}
                  type="number"
                  min={0.01}
                  step={0.01}
                  value={item.gramPerPiece}
                  onChange={(e) =>
                    updateItem(index, "gramPerPiece", Number(e.target.value))
                  }
                />
              </div>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => removeItem(index)}
                disabled={items.length <= 1}
                aria-label="删除条目"
              >
                ×
              </Button>
            </div>
          ))}
        </div>
        <Button type="button" variant="outline" size="sm" onClick={addItem}>
          + 添加条目
        </Button>
      </fieldset>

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
