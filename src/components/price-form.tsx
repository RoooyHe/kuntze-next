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
import { fmtNum } from "@/lib/format";

interface SkuOption {
  id: number;
  kind: string;
  name: string | null;
  code: string | null;
  series:
    | {
        name: string | null;
        year: number | null;
        gram_per_piece: number;
        piece_count: number;
      }
    | null;
}

interface BundleSpec {
  total_pieces: number;
  total_grams: number;
}

interface PriceFormProps {
  existing?: {
    id: number;
    sku_id: number;
    total_price: number;
  } | null;
}

export default function PriceForm({ existing }: PriceFormProps) {
  const router = useRouter();
  const supabase = createClient();

  const [skus, setSkus] = useState<SkuOption[]>([]);
  const [bundleSpecs, setBundleSpecs] = useState<Map<number, BundleSpec>>(
    new Map(),
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [skuId, setSkuId] = useState<number | null>(
    existing?.sku_id ?? null,
  );
  const [totalPrice, setTotalPrice] = useState(existing?.total_price ?? 0);

  useEffect(() => {
    (async () => {
      const [{ data, error: skuErr }, { data: agg }] = await Promise.all([
        supabase
          .from("sku")
          .select(
            "id,kind,name,code,series!left(name,year,gram_per_piece,piece_count)",
          )
          .order("id"),
        supabase
          .from("bundle_item")
          .select(
            "bundle_sku_id,piece_count,gram_per_piece,tea_sku:tea_sku_id(series!left(piece_count))",
          ),
      ]);
      if (skuErr) {
        setError(`加载 SKU 失败：${skuErr.message}`);
        setLoading(false);
        return;
      }
      setSkus((data ?? []) as unknown as SkuOption[]);
      const m = new Map<number, BundleSpec>();
      (agg ?? []).forEach((r) => {
        const piecesPerBox = (r.tea_sku as { series?: { piece_count?: number } | null } | null)?.series?.piece_count ?? 1;
        const gramsPerBox = (r.piece_count ?? 0) * (r.gram_per_piece ?? 0) * piecesPerBox;
        const cur = m.get(r.bundle_sku_id);
        if (cur) {
          cur.total_pieces += r.piece_count ?? 0;
          cur.total_grams += gramsPerBox;
        } else {
          m.set(r.bundle_sku_id, {
            total_pieces: r.piece_count ?? 0,
            total_grams: gramsPerBox,
          });
        }
      });
      setBundleSpecs(m);
      if (!existing && (data ?? []).length > 0) {
        setSkuId(data![0].id);
      }
      setLoading(false);
    })();
  }, [supabase, existing]);

  function skuLabel(s: SkuOption): string {
    const parts: string[] = [];
    const se = s.series;
    if (se?.name) parts.push(se.name);
    if (s.kind === "bundle") {
      parts.push("[套装]");
      if (s.name) parts.push(s.name);
    }
    if (s.code) parts.push(`(${s.code})`);
    return parts.join(" ") || `#${s.id}`;
  }

  function specSummary(s: SkuOption): string {
    if (s.kind === "bundle") {
      const spec = bundleSpecs.get(s.id);
      if (spec) return `共 ${fmtNum(spec.total_grams)} g`;
      return "—";
    }
    const se = s.series;
    if (!se) return "—";
    return `${se.piece_count} 份 · ${se.gram_per_piece} g/份`;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);

    if (!skuId || totalPrice <= 0) {
      setError("请填写所有必填字段");
      setSaving(false);
      return;
    }

    const payload = {
      sku_id: skuId,
      total_price: totalPrice,
    };

    if (existing) {
      const { error: updErr } = await supabase
        .from("price_monitor")
        .update(payload)
        .eq("id", existing.id);
      if (updErr) {
        setError(`更新失败：${updErr.message}`);
        setSaving(false);
        return;
      }
    } else {
      const { error: insErr } = await supabase
        .from("price_monitor")
        .insert(payload);
      if (insErr) {
        setError(`新增失败：${insErr.message}`);
        setSaving(false);
        return;
      }
    }

    router.push("/price");
    router.refresh();
  }

  if (loading) return <p className="p-8">加载中...</p>;

  const selected = skus.find((s) => s.id === skuId);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="space-y-2">
        <Label htmlFor="price-sku">型号</Label>
        <Select
          value={skuId != null ? String(skuId) : ""}
          onValueChange={(v) => setSkuId(Number(v))}
        >
          <SelectTrigger id="price-sku" className="w-full max-w-md">
            <SelectValue placeholder="请选择型号">
              {(value) => {
                const s = skus.find((x) => String(x.id) === value);
                return s ? skuLabel(s) : `#${value}`;
              }}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {skus.map((s) => (
              <SelectItem key={s.id} value={String(s.id)}>
                {skuLabel(s)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {selected && (
          <p className="text-xs text-muted-foreground">
            规格自动读取：{specSummary(selected)}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="price-total">总价（元）</Label>
        <Input
          id="price-total"
          type="number"
          step="0.01"
          min="0.01"
          value={totalPrice}
          onChange={(e) => setTotalPrice(Number(e.target.value))}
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
