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
  name: string | null;
  code: string | null;
  series:
    | {
        name: string | null;
        year: number | null;
      }[]
    | null;
};

function skuLabel(s: Sku): string {
  const parts: string[] = [];
  if (s.kind === "bundle") {
    if (s.name) parts.push(s.name);
    parts.push("[套装]");
  } else {
    if (s.name) parts.push(s.name);
    else if (s.series?.[0]?.name) parts.push(s.series[0].name);
    if (s.code) parts.push(`(${s.code})`);
  }
  return parts.join(" ") || `#${s.id}`;
}

export function SkuSelect({ skus, activeSkuId }: { skus: Sku[]; activeSkuId: number | null }) {
  const router = useRouter();

  return (
    <Select
      value={activeSkuId != null ? String(activeSkuId) : "all"}
      onValueChange={(v) => {
        if (v === "all") {
          router.push(`/price`);
        } else {
          router.push(`/price?sku_id=${v}`);
        }
      }}
    >
      <SelectTrigger>
        <SelectValue placeholder="全部">
          {(value) => {
            if (!value || value === "all") return "全部";
            const sku = skus.find((s) => s.id === Number(value));
            return sku ? skuLabel(sku) : `#${value}`;
          }}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">全部</SelectItem>
        {skus?.map((s) => (
          <SelectItem key={s.id} value={String(s.id)}>
            {skuLabel(s)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
