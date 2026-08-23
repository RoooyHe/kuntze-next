"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { TrendingUp, Check, AlertCircle } from "lucide-react";
import PriceTrendChart from "@/components/price-trend-chart";

type SkuRow = {
  id: number;
  kind: string | null;
  name: string | null;
  code: string | null;
  aroma_id: number | null;
  series_id: number | null;
  series:
    | {
        name: string | null;
        year: number | null;
        gram_per_piece: number;
        piece_count: number;
        is_tracked: boolean;
      }[]
    | null;
};

type BundleSpec = {
  bundle_sku_id: number;
  total_pieces: number;
  total_grams: number;
};

function skuDisplay(s: SkuRow): string {
  const label = s.name ?? s.series?.[0]?.name ?? `#${s.id}`;
  return s.kind === "bundle" ? `${label} [套装]` : label;
}

function skuSpecSummary(s: SkuRow, bundleSpec: BundleSpec | undefined): string {
  if (s.kind === "bundle" && bundleSpec) {
    return `共 ${bundleSpec.total_grams} g`;
  }
  const se = s.series?.[0];
  if (se && se.gram_per_piece > 0) {
    return `${se.piece_count} 份 · ${se.gram_per_piece} g/份`;
  }
  // SKU 未关联 series，规格未知
  return "规格未设置";
}

export default function QuickPriceEntry() {
  const router = useRouter();
  const supabase = createClient();

  const [skus, setSkus] = useState<SkuRow[]>([]);
  const [bundleSpecs, setBundleSpecs] = useState<Map<number, BundleSpec>>(
    new Map(),
  );
  const [trackedBundleIds, setTrackedBundleIds] = useState<Set<number>>(
    new Set(),
  );
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [totalPrice, setTotalPrice] = useState<string>("");
  const [saving, setSaving] = useState(false);
  const [flash, setFlash] = useState<"idle" | "ok" | "err">("idle");
  const [showTrackedOnly, setShowTrackedOnly] = useState(true);

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from("sku")
        .select(
          "id,kind,name,code,aroma_id,series_id,series!left(name,year,gram_per_piece,piece_count,is_tracked)",
        )
        .order("id");
      if (error) {
        setLoading(false);
        return;
      }
      setSkus(data ?? []);

      // 预取所有套装规格汇总 + 追踪状态
      const [{ data: agg }, { data: bundleTrack }] = await Promise.all([
        supabase
          .from("bundle_item")
          .select(
            "bundle_sku_id,piece_count,gram_per_piece,tea_sku:tea_sku_id(series!left(piece_count))",
          ),
        supabase
          .from("bundle_item")
          .select(
            "bundle_sku_id,tea_sku:tea_sku_id(series!left(is_tracked))",
          ),
      ]);
      const m = new Map<number, BundleSpec>();
      (agg ?? []).forEach((r) => {
        const piecesPerBox = (r.tea_sku as { series?: { piece_count?: number }[] | null } | null)?.series?.[0]?.piece_count ?? 1;
        const gramsPerBox = (r.piece_count ?? 0) * (r.gram_per_piece ?? 0) * piecesPerBox;
        const cur = m.get(r.bundle_sku_id);
        if (cur) {
          cur.total_pieces += r.piece_count ?? 0;
          cur.total_grams += gramsPerBox;
        } else {
          m.set(r.bundle_sku_id, {
            bundle_sku_id: r.bundle_sku_id,
            total_pieces: r.piece_count ?? 0,
            total_grams: gramsPerBox,
          });
        }
      });
      setBundleSpecs(m);

      const tracked = new Set<number>();
      (bundleTrack ?? []).forEach((r) => {
        const isTracked = (r.tea_sku as { series?: { is_tracked?: boolean }[] | null } | null)?.series?.[0]?.is_tracked;
        if (isTracked) {
          tracked.add(r.bundle_sku_id);
        }
      });
      setTrackedBundleIds(tracked);
      setLoading(false);
    })();
  }, [supabase]);

  const filtered = useMemo(() => {
    let result = skus;
    if (showTrackedOnly) {
      result = result.filter((s) => {
        if (s.kind === "bundle") {
          return trackedBundleIds.has(s.id);
        }
        return s.series?.[0]?.is_tracked ?? false;
      });
    }
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      result = result.filter((s) => skuDisplay(s).toLowerCase().includes(q));
    }
    return result;
  }, [skus, query, showTrackedOnly, trackedBundleIds]);

  const selected = useMemo(
    () => skus.find((s) => s.id === selectedId) ?? null,
    [skus, selectedId],
  );

  function pickSku(id: number) {
    setSelectedId(id);
    setFlash("idle");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedId || !totalPrice) return;
    const price = Number(totalPrice);
    if (!(price > 0)) return;

    setSaving(true);
    setFlash("idle");
    const { error } = await supabase
      .from("price_monitor")
      .insert({ sku_id: selectedId, total_price: price });
    setSaving(false);

    if (error) {
      setFlash("err");
      return;
    }
    setFlash("ok");
    setTotalPrice("");
    // 让价格列表页拿到新数据
    router.refresh();
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-muted-foreground">
        加载型号中…
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      {/* 左：选型号 */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-lg font-semibold">选型号</h2>
          <span className="text-xs text-muted-foreground">
            {showTrackedOnly ? "追踪中" : "全部"} · {filtered.length} 个
          </span>
        </div>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm cursor-pointer select-none">
            <input
              type="checkbox"
              checked={showTrackedOnly}
              onChange={(e) => setShowTrackedOnly(e.target.checked)}
              className="size-4 rounded border-input accent-primary"
            />
            <span>仅展示追踪系列</span>
          </label>
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索系列 / 套装…"
            className="h-10"
          />
        </div>
        <ul className="flex max-h-[60vh] flex-col gap-1 overflow-y-auto pr-1">
          {filtered.length === 0 ? (
            <li className="py-8 text-center text-sm text-muted-foreground">
              没有匹配的型号
            </li>
          ) : (
            filtered.map((s) => {
              const active = s.id === selectedId;
              const spec = bundleSpecs.get(s.id);
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => pickSku(s.id)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-lg border px-4 py-3 text-left transition-colors",
                      active
                        ? "border-primary bg-secondary"
                        : "border-border hover:border-primary/50 hover:bg-muted/50",
                    )}
                  >
                    <span className="flex flex-col gap-0.5">
                      <span className="font-medium">{skuDisplay(s)}</span>
                      <span className="text-xs text-muted-foreground">
                        {skuSpecSummary(s, spec)}
                      </span>
                    </span>
                    {active && <Check className="size-4 shrink-0" />}
                  </button>
                </li>
              );
            })
          )}
        </ul>
      </section>

      {/* 右：输价格 */}
      <section className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between">
          <h2 className="font-heading text-lg font-semibold">录入价格</h2>
          {selected && (
            <span className="text-xs text-muted-foreground">
              {skuSpecSummary(
                selected,
                bundleSpecs.get(selected.id),
              )}
            </span>
          )}
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-1 flex-col gap-4 rounded-lg border border-border bg-card p-6"
        >
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <TrendingUp className="size-4" />
            <span>
              {selected ? `已选：${skuDisplay(selected)}` : "先在左侧选一个型号"}
            </span>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">总价（元）</span>
            <Input
              type="number"
              step="0.01"
              min="0.01"
              value={totalPrice}
              onChange={(e) => setTotalPrice(e.target.value)}
              placeholder="0.00"
              disabled={!selected || saving}
              className="h-12 text-2xl font-semibold"
              inputMode="decimal"
            />
          </label>

          {flash === "ok" && (
            <p className="flex items-center gap-1.5 text-sm text-emerald-600">
              <Check className="size-4" /> 已记录，可继续录下一条
            </p>
          )}
          {flash === "err" && (
            <p className="flex items-center gap-1.5 text-sm text-destructive">
              <AlertCircle className="size-4" /> 保存失败，请重试
            </p>
          )}

          <div className="mt-auto flex gap-2">
            <Button
              type="submit"
              disabled={!selected || !totalPrice || saving}
              className="h-11 flex-1 text-base"
            >
              {saving ? "保存中…" : "记录价格"}
            </Button>
          </div>
        </form>

        {selected && (
          <PriceTrendChart skuId={selected.id} skuName={skuDisplay(selected)} />
        )}
      </section>
    </div>
  );
}
