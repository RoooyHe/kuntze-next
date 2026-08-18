"use client";

import { useRouter } from "next/navigation";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Sku = { id: number; name: string | null; kind: string | null };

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
            return sku?.name ?? `#${value}`;
          }}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">全部</SelectItem>
        {skus?.map((s) => (
          <SelectItem key={s.id} value={String(s.id)}>
            {s.name ?? `#${s.id}`}
            {s.kind === "bundle" ? " [套装]" : ""}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
