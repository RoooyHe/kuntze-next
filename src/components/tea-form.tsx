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

interface Series {
  id: number;
  brand_id: number;
  name: string;
}

interface TeaClassTreeNode {
  category_id: number;
  category_name: string;
  variety_id: number;
  variety_name: string;
  aroma_id: number;
  aroma_name: string;
}

interface TeaFormProps {
  existing?: {
    id: number;
    sku_id: number;
    name: string | null;
    brand_id: number;
    series_id: number;
    aroma_id: number;
    year: number;
    origin: string | null;
  } | null;
}

export default function TeaForm({ existing }: TeaFormProps) {
  const router = useRouter();
  const supabase = createClient();

  const [brands, setBrands] = useState<Brand[]>([]);
  const [allSeries, setAllSeries] = useState<Series[]>([]);
  const [tree, setTree] = useState<TeaClassTreeNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // 表单状态
  const [name, setName] = useState(existing?.name ?? "");
  const [brandId, setBrandId] = useState<number | null>(
    existing?.brand_id ?? null,
  );
  const [seriesId, setSeriesId] = useState<number | null>(
    existing?.series_id ?? null,
  );
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [varietyId, setVarietyId] = useState<number | null>(null);
  const [aromaId, setAromaId] = useState<number | null>(
    existing?.aroma_id ?? null,
  );
  const [year, setYear] = useState(
    existing?.year ?? new Date().getFullYear(),
  );
  const [origin, setOrigin] = useState(existing?.origin ?? "");

  // 级联下拉的可用选项
  const [filteredSeries, setFilteredSeries] = useState<Series[]>([]);
  const [varieties, setVarieties] = useState<{ id: number; name: string }[]>(
    [],
  );
  const [aromas, setAromas] = useState<{ id: number; name: string }[]>([]);

  // 初始加载
  useEffect(() => {
    (async () => {
      const [brandRes, seriesRes, treeRes] = await Promise.all([
        supabase.from("brand").select("id,name").order("name"),
        supabase.from("series").select("id,brand_id,name").order("name"),
        supabase
          .from("tea_class_tree")
          .select("*")
          .order("category_name,variety_name,aroma_name"),
      ]);

      if (brandRes.error || seriesRes.error || treeRes.error) {
        setError("加载选项数据失败");
        setLoading(false);
        return;
      }

      setBrands(brandRes.data ?? []);
      setAllSeries(seriesRes.data ?? []);
      setTree(treeRes.data ?? []);
      setLoading(false);

      // 编辑时回填
      if (existing?.brand_id) {
        const filtered = (seriesRes.data ?? []).filter(
          (s) => s.brand_id === existing.brand_id,
        );
        setFilteredSeries(filtered);
      }
      if (existing?.aroma_id) {
        const node = (treeRes.data ?? []).find(
          (n) => n.aroma_id === existing.aroma_id,
        );
        if (node) {
          setCategoryId(node.category_id);
          setVarietyId(node.variety_id);
          // 填充品种和香型选项
          const vars: { id: number; name: string }[] = [];
          const seen = new Set<number>();
          for (const n of treeRes.data ?? []) {
            if (n.category_id === node.category_id && !seen.has(n.variety_id)) {
              seen.add(n.variety_id);
              vars.push({ id: n.variety_id, name: n.variety_name });
            }
          }
          setVarieties(vars);
          setAromas(
            (treeRes.data ?? [])
              .filter((n) => n.variety_id === node.variety_id)
              .map((n) => ({ id: n.aroma_id, name: n.aroma_name })),
          );
        }
      }
    })();
  }, [supabase, existing]);

  // 品类列表（去重）
  const categories: { id: number; name: string }[] = [];
  const seenCat = new Set<number>();
  for (const n of tree) {
    if (!seenCat.has(n.category_id)) {
      seenCat.add(n.category_id);
      categories.push({ id: n.category_id, name: n.category_name });
    }
  }

  // 选品牌 → 过滤系列
  function onBrandChange(value: string | null) {
    if (value == null) return;
    const id = Number(value);
    setBrandId(id);
    const filtered = allSeries.filter((s) => s.brand_id === id);
    setFilteredSeries(filtered);
    setSeriesId(filtered.length > 0 ? filtered[0].id : null);
  }

  // 选品类 → 过滤品种
  function onCategoryChange(value: string | null) {
    if (value == null) return;
    const id = Number(value);
    setCategoryId(id);
    const vars: { id: number; name: string }[] = [];
    const seen = new Set<number>();
    for (const n of tree) {
      if (n.category_id === id && !seen.has(n.variety_id)) {
        seen.add(n.variety_id);
        vars.push({ id: n.variety_id, name: n.variety_name });
      }
    }
    setVarieties(vars);
    setAromas([]);
    setVarietyId(null);
    setAromaId(null);
  }

  // 选品种 → 过滤香型
  function onVarietyChange(value: string | null) {
    if (value == null) return;
    const id = Number(value);
    setVarietyId(id);
    setAromas(
      tree
        .filter((n) => n.variety_id === id)
        .map((n) => ({ id: n.aroma_id, name: n.aroma_name })),
    );
    setAromaId(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    if (!brandId || !seriesId || !aromaId || !year) {
      setError("请填写所有必填字段");
      setSaving(false);
      return;
    }

    if (existing) {
      const { error: skuErr } = await supabase
        .from("sku")
        .update({ name })
        .eq("id", existing.sku_id);
      if (skuErr) {
        setError(`更新 sku 失败：${skuErr.message}`);
        setSaving(false);
        return;
      }
      const { error: teaErr } = await supabase
        .from("tea")
        .update({
          aroma_id: aromaId,
          series_id: seriesId,
          brand_id: brandId,
          year,
          origin: origin || null,
        })
        .eq("id", existing.id);
      if (teaErr) {
        setError(`更新 tea 失败：${teaErr.message}`);
        setSaving(false);
        return;
      }
    } else {
      const { data: skuData, error: skuErr } = await supabase
        .from("sku")
        .insert({ kind: "tea", name })
        .select()
        .single();
      if (skuErr) {
        setError(`建 sku 失败：${skuErr.message}`);
        setSaving(false);
        return;
      }
      const { error: teaErr } = await supabase.from("tea").insert({
        sku_id: skuData.id,
        aroma_id: aromaId,
        series_id: seriesId,
        brand_id: brandId,
        year,
        origin: origin || null,
      });
      if (teaErr) {
        setError(`建 tea 失败：${teaErr.message}`);
        setSaving(false);
        return;
      }
    }

    router.push("/tea");
    router.refresh();
  }

  if (loading) return <p className="p-8">加载中...</p>;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="space-y-2">
        <Label htmlFor="tea-name">name</Label>
        <Input id="tea-name" value={name} onChange={(e) => setName(e.target.value)} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="tea-brand">品牌</Label>
        <Select
          value={brandId != null ? String(brandId) : ""}
          onValueChange={onBrandChange}
        >
          <SelectTrigger id="tea-brand" className="w-full max-w-md">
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
        <Label htmlFor="tea-series">系列</Label>
        <Select
          value={seriesId != null ? String(seriesId) : ""}
          onValueChange={(v) => setSeriesId(Number(v))}
        >
          <SelectTrigger id="tea-series" className="w-full max-w-md">
            <SelectValue placeholder="请先选品牌">
              {(value) => {
                const series = filteredSeries.find((s) => String(s.id) === value);
                return series?.name ?? `#${value}`;
              }}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {filteredSeries.map((s) => (
              <SelectItem key={s.id} value={String(s.id)}>
                {s.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="tea-category">品类</Label>
        <Select
          value={categoryId != null ? String(categoryId) : ""}
          onValueChange={onCategoryChange}
        >
          <SelectTrigger id="tea-category" className="w-full max-w-md">
            <SelectValue placeholder="请选择品类">
              {(value) => {
                const category = categories.find((c) => String(c.id) === value);
                return category?.name ?? `#${value}`;
              }}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {categories.map((c) => (
              <SelectItem key={c.id} value={String(c.id)}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="tea-variety">品种</Label>
        <Select
          value={varietyId != null ? String(varietyId) : ""}
          onValueChange={onVarietyChange}
        >
          <SelectTrigger id="tea-variety" className="w-full max-w-md">
            <SelectValue placeholder="请先选品类">
              {(value) => {
                const variety = varieties.find((v) => String(v.id) === value);
                return variety?.name ?? `#${value}`;
              }}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {varieties.map((v) => (
              <SelectItem key={v.id} value={String(v.id)}>
                {v.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="tea-aroma">香型</Label>
        <Select
          value={aromaId != null ? String(aromaId) : ""}
          onValueChange={(v) => setAromaId(Number(v))}
        >
          <SelectTrigger id="tea-aroma" className="w-full max-w-md">
            <SelectValue placeholder="请先选品种">
              {(value) => {
                const aroma = aromas.find((a) => String(a.id) === value);
                return aroma?.name ?? `#${value}`;
              }}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {aromas.map((a) => (
              <SelectItem key={a.id} value={String(a.id)}>
                {a.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="tea-year">年份</Label>
        <Input
          id="tea-year"
          type="number"
          value={year}
          onChange={(e) => setYear(Number(e.target.value))}
          className="w-full max-w-md"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="tea-origin">产地</Label>
        <Input
          id="tea-origin"
          value={origin}
          onChange={(e) => setOrigin(e.target.value)}
          className="w-full max-w-md"
        />
      </div>

      <div className="flex gap-4">
        <Button type="submit" disabled={saving}>
          {saving ? "保存中..." : "保存"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
        >
          取消
        </Button>
      </div>
    </form>
  );
}
