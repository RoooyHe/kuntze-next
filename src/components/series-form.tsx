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

interface AromaNode {
  category_id: number;
  category_name: string;
  variety_id: number;
  variety_name: string;
  aroma_id: number;
  aroma_name: string;
}

interface SeriesFormProps {
  existing?: {
    id: number;
    brand_id: number;
    name: string;
    origin?: string | null;
    year?: number | null;
    gram_per_piece?: number;
    piece_count?: number;
    list_price?: number | null;
    is_tracked?: boolean;
    aromas?: number[]; // aroma ids
  } | null;
}

export default function SeriesForm({ existing }: SeriesFormProps) {
  const router = useRouter();
  const supabase = createClient();

  const [brands, setBrands] = useState<Brand[]>([]);
  const [tree, setTree] = useState<AromaNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [brandId, setBrandId] = useState<number | null>(
    existing?.brand_id ?? null,
  );
  const [name, setName] = useState(existing?.name ?? "");
  const [origin, setOrigin] = useState(existing?.origin ?? "");
  const [year, setYear] = useState<number | "">(
    existing?.year ?? "",
  );
  const [gramPerPiece, setGramPerPiece] = useState<number | "">(
    existing?.gram_per_piece ?? 8,
  );
  const [pieceCount, setPieceCount] = useState<number | "">(
    existing?.piece_count ?? 1,
  );
  const [listPrice, setListPrice] = useState<number | "">(
    existing?.list_price ?? "",
  );
  const [isTracked, setIsTracked] = useState<boolean>(
    existing?.is_tracked ?? false,
  );
  const [selectedAromas, setSelectedAromas] = useState<number[]>(
    existing?.aromas ?? [],
  );

  useEffect(() => {
    (async () => {
      const [brandRes, treeRes] = await Promise.all([
        supabase.from("brand").select("id,name").order("name"),
        supabase
          .from("tea_class_tree")
          .select("*")
          .order("category_name,variety_name,aroma_name"),
      ]);

      if (brandRes.error || treeRes.error) {
        setError("加载选项数据失败");
        setLoading(false);
        return;
      }

      setBrands(brandRes.data ?? []);
      setTree(treeRes.data ?? []);
      if (!existing && (brandRes.data ?? []).length > 0) {
        setBrandId(brandRes.data![0].id);
      }
      setLoading(false);
    })();
  }, [supabase, existing]);

  function toggleAroma(id: number) {
    setSelectedAromas((prev) =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id],
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    if (!brandId || !name.trim()) {
      setError("请填写品牌和系列名");
      setSaving(false);
      return;
    }

    const payload = {
      brand_id: brandId,
      name: name.trim(),
      origin: origin.trim() || null,
      year: year === "" ? null : Number(year),
      gram_per_piece:
        gramPerPiece === "" || gramPerPiece <= 0 ? 8 : Number(gramPerPiece),
      piece_count:
        pieceCount === "" || pieceCount <= 0 ? 1 : Number(pieceCount),
      list_price: listPrice === "" || listPrice <= 0 ? null : Number(listPrice),
      is_tracked: isTracked,
    };

    let seriesId: number;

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
      seriesId = existing.id;
    } else {
      const { data, error: err } = await supabase
        .from("series")
        .insert(payload)
        .select()
        .single();
      if (err) {
        setError(`新增失败：${err.message}`);
        setSaving(false);
        return;
      }
      seriesId = data.id;
    }

    // 全量替换 series_aroma
    const { error: delErr } = await supabase
      .from("series_aroma")
      .delete()
      .eq("series_id", seriesId);
    if (delErr) {
      setError(`更新香型失败：${delErr.message}`);
      setSaving(false);
      return;
    }

    if (selectedAromas.length > 0) {
      const { error: insErr } = await supabase
        .from("series_aroma")
        .insert(
          selectedAromas.map((aroma_id) => ({
            series_id: seriesId,
            aroma_id,
          })),
        );
      if (insErr) {
        setError(`绑定香型失败：${insErr.message}`);
        setSaving(false);
        return;
      }
    }

    // 自动同步单品 SKU：按香型拆分为多条
    const listPricePayload =
      listPrice === "" || listPrice <= 0 ? null : Number(listPrice);

    // 拉取该系列现有单品 SKU，按 aroma_id 分组
    const { data: existingSkus } = await supabase
      .from("sku")
      .select("id, aroma_id, code")
      .eq("series_id", seriesId)
      .eq("kind", "tea");

    const existingByAroma = new Map<number | null, { id: number; code: string }>();
    (existingSkus ?? []).forEach((s) => {
      existingByAroma.set(s.aroma_id ?? null, { id: s.id, code: s.code });
    });

    const aromaNodes = selectedAromas
      .map((aid) => tree.find((n) => n.aroma_id === aid))
      .filter((n): n is AromaNode => n != null);

    const targets = aromaNodes.length > 0
      ? aromaNodes
      : [{ aroma_id: null, aroma_name: null }];

    for (const aroma of targets) {
      const aromaId = aroma.aroma_id ?? null;
      const matched = existingByAroma.get(aromaId);
      const skuName = [
        name.trim(),
        aroma.aroma_name ?? null,
      ]
        .filter(Boolean)
        .join(" · ");

      if (matched) {
        // 更新已有 SKU
        await supabase
          .from("sku")
          .update({
            name: skuName,
            list_price: listPricePayload,
          })
          .eq("id", matched.id);
      } else {
        // 新建 SKU，随机编码
        const code = Math.random().toString(36).slice(2, 10).toUpperCase();
        await supabase.from("sku").insert({
          kind: "tea",
          series_id: seriesId,
          aroma_id: aromaId,
          code,
          name: skuName,
          list_price: listPricePayload,
        });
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

      <div className="space-y-2">
        <Label htmlFor="series-origin">产地</Label>
        <Input
          id="series-origin"
          value={origin}
          onChange={(e) => setOrigin(e.target.value)}
          className="w-full max-w-md"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="series-year">年份</Label>
        <Input
          id="series-year"
          type="number"
          value={year}
          onChange={(e) =>
            setYear(e.target.value === "" ? "" : Number(e.target.value))
          }
          className="w-full max-w-md"
        />
      </div>

      <div className="grid max-w-md gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="series-gram">单份克重（g）</Label>
          <Input
            id="series-gram"
            type="number"
            step="0.01"
            min="0.01"
            value={gramPerPiece}
            onChange={(e) =>
              setGramPerPiece(
                e.target.value === "" ? "" : Number(e.target.value),
              )
            }
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="series-piece">份数</Label>
          <Input
            id="series-piece"
            type="number"
            step="1"
            min="1"
            value={pieceCount}
            onChange={(e) =>
              setPieceCount(
                e.target.value === "" ? "" : Number(e.target.value),
              )
            }
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="series-list-price">标价（元）</Label>
        <Input
          id="series-list-price"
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

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="series-tracked"
          checked={isTracked}
          onChange={(e) => setIsTracked(e.target.checked)}
          className="size-4 rounded border-input accent-primary"
        />
        <Label htmlFor="series-tracked" className="cursor-pointer">
          追踪此系列（首页录价优先展示）
        </Label>
      </div>

      <div className="space-y-2">
        <Label>香型（可多选）</Label>
        <div className="flex flex-wrap gap-2 max-w-2xl">
          {tree.map((node) => {
            const checked = selectedAromas.includes(node.aroma_id);
            return (
              <label
                key={node.aroma_id}
                className={`cursor-pointer rounded border px-3 py-1 text-sm ${
                  checked
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-input bg-background"
                }`}
              >
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={checked}
                  onChange={() => toggleAroma(node.aroma_id)}
                />
                {node.aroma_name}
              </label>
            );
          })}
        </div>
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
