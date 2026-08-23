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
  name: string | null;
  code: string | null;
  aroma_id: number | null;
  series:
    | {
        name: string | null;
        year: number | null;
        gram_per_piece: number;
        piece_count: number;
        series_aroma:
          | {
              aroma: { name: string | null }[];
            }[]
          | null;
      }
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
    listPrice: number | null;
    items: BundleItem[];
  } | null;
}

function teaSkuLabel(t: TeaSkuOption): string {
  const seriesName = t.series?.name ?? "";
  const aromaName = t.series?.series_aroma?.find(
    (sa: any) => sa.aroma_id === t.aroma_id,
  )?.aroma?.[0]?.name;
  const parts = [seriesName, aromaName, t.code && `[${t.code}]`].filter(Boolean);
  return parts.join(" ") || `#${t.id}`;
}

export default function BundleForm({ existing }: BundleFormProps) {
  const router = useRouter();
  const supabase = createClient();

  const [teaSkus, setTeaSkus] = useState<TeaSkuOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState(existing?.name ?? "");
  const [listPrice, setListPrice] = useState<number | "">(
    existing?.listPrice ?? "",
  );
  const [items, setItems] = useState<
    { teaSkuId: number; pieceCount: number }[]
  >(
    existing
      ? existing.items.map((i) => ({
          teaSkuId: i.tea_sku_id,
          pieceCount: i.piece_count,
        }))
      : [{ teaSkuId: 0, pieceCount: 1 }],
  );

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from("sku")
        .select(
          "id,kind,name,code,aroma_id,series!left(name,year,gram_per_piece,piece_count,series_aroma(aroma:tea_class(name)))",
        )
        .eq("kind", "tea")
        .order("id");
      if (error) {
        setError(`加载单品 SKU 失败：${error.message}`);
        setLoading(false);
        return;
      }
      setTeaSkus((data ?? []) as unknown as TeaSkuOption[]);
      // 默认选第一个
      if (!existing && (data ?? []).length > 0 && items[0].teaSkuId === 0) {
        setItems([{ teaSkuId: data![0].id, pieceCount: 1 }]);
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
      (i) => i.teaSkuId > 0 && i.pieceCount > 0,
    );

    if (validItems.length === 0) {
      setError("至少需要一条有效的套装条目");
      setSaving(false);
      return;
    }

    // 从单品关联的 series 自动读取 gram_per_piece
    const payload = validItems.map((i) => {
      const t = teaSkus.find((s) => s.id === i.teaSkuId);
      const gramPerPiece = t?.series?.gram_per_piece ?? 0;
      return {
        tea_sku_id: i.teaSkuId,
        piece_count: i.pieceCount,
        gram_per_piece: gramPerPiece,
      };
    });

    if (existing) {
      // 更新：改 sku.name + 全量替换 bundle_item
      const { error: skuErr } = await supabase
        .from("sku")
        .update({ name, list_price: listPrice === "" || listPrice <= 0 ? null : Number(listPrice) })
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
          payload.map((p) => ({
            bundle_sku_id: existing.skuId,
            ...p,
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
        .insert({ kind: "bundle", name, list_price: listPrice === "" || listPrice <= 0 ? null : Number(listPrice) })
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
          payload.map((p) => ({
            bundle_sku_id: skuData.id,
            ...p,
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

      <div className="space-y-2">
        <Label htmlFor="bundle-list-price">标价（元）</Label>
        <Input
          id="bundle-list-price"
          type="number"
          step="0.01"
          min="0"
          value={listPrice}
          onChange={(e) =>
            setListPrice(
              e.target.value === "" ? "" : Number(e.target.value),
            )
          }
          className="w-full max-w-md"
        />
      </div>

      <fieldset className="space-y-3">
        <legend className="text-sm font-medium">套装条目</legend>
        <div className="space-y-2">
          {items.map((item, index) => {
            const t = teaSkus.find((s) => s.id === item.teaSkuId);
            const gramPerPiece = t?.series?.gram_per_piece ?? 0;
            const piecesPerBox = t?.series?.piece_count ?? 1;
            const gramsPerBox = gramPerPiece * piecesPerBox;
            const subtotal = item.pieceCount * gramsPerBox;
            return (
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
                        return t ? teaSkuLabel(t) : `#${value}`;
                      }}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {teaSkus.map((t) => {
                      return (
                      <SelectItem key={t.id} value={String(t.id)}>
                        {teaSkuLabel(t)}
                      </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
                {t && (
                  <p className="text-xs text-muted-foreground">
                    每盒 {gramsPerBox} g
                  </p>
                )}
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
                <Label>小计 (g)</Label>
                <div className="flex h-8 items-center text-sm text-muted-foreground">
                  {subtotal}
                </div>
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
            );
          })}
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
