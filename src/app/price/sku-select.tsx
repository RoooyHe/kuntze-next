"use client";

import { useRouter } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Sku = {
  id: number;
  kind: string | null;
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
};

function skuLabel(s: Sku): string {
  return [
    s.series?.[0]?.name,
    s.series_aroma?.[0]?.aroma?.[0]?.name,
    s.series?.[0]?.year != null ? String(s.series[0].year) : null,
  ]
    .filter(Boolean)
    .join(":") || `#${s.id}`;
}

export function SkuSelect({ skus, activeSkuId }: { skus: Sku[]; activeSkuId: number | null }) {
  const router = useRouter();

  return (
    <Select
      value={activeSkuId != null ? String(activeSkuId) : ""}
      onValueChange={(v) => {
        router.push(`/price?sku_id=${v}`);
      }}
    >
      <SelectTrigger>
        <SelectValue placeholder="全部">
          {(value) => {
            if (value === "all") return "全部";
            const sku = skus.find((s) => String(s.id) === value);
            return sku ? skuLabel(sku) : `#${value}`;
          }}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">全部</SelectItem>
        {skus?.map((s) => (
          <SelectItem key={s.id} value={String(s.id)}>
            {skuLabel(s)}
            {s.kind === "bundle" ? " [套装]" : ""}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
