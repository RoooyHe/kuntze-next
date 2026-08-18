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

interface SkuOption {
  id: number;
  kind: string;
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

interface PriceFormProps {
  existing?: {
    id: number;
    sku_id: number;
    total_price: number;
    gram_per_piece: number | null;
    piece_count: number | null;
  } | null;
}

export default function PriceForm({ existing }: PriceFormProps) {
  const router = useRouter();
  const supabase = createClient();

  const [skus, setSkus] = useState<SkuOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [skuId, setSkuId] = useState<number | null>(
    existing?.sku_id ?? null,
  );
  const [totalPrice, setTotalPrice] = useState(existing?.total_price ?? 0);
  const [gramPerPiece, setGramPerPiece] = useState(
    existing?.gram_per_piece ?? 8,
  );
  const [pieceCount, setPieceCount] = useState(existing?.piece_count ?? 1);

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from("sku")
        .select(
          "id,kind,series(name,year),series_aroma(aroma:tea_class(name))",
        )
        .order("id");
      if (error) {
        setError(`加载 SKU 失败：${error.message}`);
        setLoading(false);
        return;
      }
      setSkus(data ?? []);
      if (!existing && (data ?? []).length > 0) {
        setSkuId(data![0].id);
      }
      setLoading(false);
    })();
  }, [supabase, existing]);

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
      gram_per_piece: gramPerPiece > 0 ? gramPerPiece : null,
      piece_count: pieceCount > 0 ? pieceCount : null,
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

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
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
                if (!s) return `#${value}`;
                return [
                  s.series?.[0]?.name,
                  s.series_aroma?.[0]?.aroma?.[0]?.name,
                  s.series?.[0]?.year != null
                    ? String(s.series[0].year)
                    : null,
                ]
                  .filter(Boolean)
                  .join(":") || `#${value}`;
              }}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {skus.map((s) => (
              <SelectItem key={s.id} value={String(s.id)}>
                {[
                  s.series?.[0]?.name,
                  s.series_aroma?.[0]?.aroma?.[0]?.name,
                  s.series?.[0]?.year != null
                    ? String(s.series[0].year)
                    : null,
                ]
                  .filter(Boolean)
                  .join(":") || `#${s.id}`}
                {s.kind === "bundle" ? " [套装]" : ""}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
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

      <div className="space-y-2">
        <Label htmlFor="price-gram">单份克重（g）</Label>
        <Input
          id="price-gram"
          type="number"
          step="0.01"
          min="0.01"
          value={gramPerPiece}
          onChange={(e) => setGramPerPiece(Number(e.target.value))}
          className="w-full max-w-md"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="price-count">份数</Label>
        <Input
          id="price-count"
          type="number"
          step="1"
          min="1"
          value={pieceCount}
          onChange={(e) => setPieceCount(Number(e.target.value))}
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
