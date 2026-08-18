"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface TrendPoint {
  t: string;
  v: number;
}

interface TrendSeries {
  label: string;
  points: TrendPoint[];
}

interface PriceTrendChartProps {
  skuId: number;
  skuName: string;
}

const SERIES_META = [
  { key: "jin_price", label: "斤价" },
  { key: "gram_price", label: "克价" },
  { key: "price_5g", label: "5g价" },
  { key: "price_6g", label: "6g价" },
  { key: "price_7g", label: "7g价" },
  { key: "price_83g", label: "8.3g价" },
];

const COLORS = [
  "#1f77b4",
  "#ff7f0e",
  "#2ca02c",
  "#d62728",
  "#9467bd",
  "#8c564b",
];

export default function PriceTrendChart({
  skuId,
  skuName,
}: PriceTrendChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [series, setSeries] = useState<TrendSeries[]>([]);
  const [visible, setVisible] = useState<boolean[]>([]);

  // 加载数据
  useEffect(() => {
    (async () => {
      const res = await fetch(`/api/price/trend?sku_id=${skuId}`);
      if (!res.ok) return;
      const records = await res.json();

      const next: TrendSeries[] = SERIES_META.map((m) => ({
        label: m.label,
        points: records.map((r: Record<string, number | string>) => ({
          t: r.recorded_at as string,
          v: (r as Record<string, number>)[m.key],
        })),
      }));
      setSeries(next);
      setVisible(next.map(() => true));
    })();
  }, [skuId]);

  // 绘制图表
  const draw = useCallback(
    (seriesData: TrendSeries[], visibleFlags: boolean[]) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const W = canvas.width;
      const H = canvas.height;
      const padL = 58;
      const padR = 16;
      const padT = 16;
      const padB = 40;

      ctx.clearRect(0, 0, W, H);

      const all: TrendPoint[] = [];
      seriesData.forEach((s, i) => {
        if (visibleFlags[i]) all.push(...s.points);
      });
      if (all.length === 0) return;

      let minV = Infinity;
      let maxV = -Infinity;
      for (const p of all) {
        if (p.v < minV) minV = p.v;
        if (p.v > maxV) maxV = p.v;
      }
      if (minV === maxV) {
        minV -= 1;
        maxV += 1;
      }

      const times: string[] = [];
      for (const p of all) {
        if (!times.includes(p.t)) times.push(p.t);
      }
      times.sort();

      function xAt(t: string): number {
        if (times.length === 1) return padL + (W - padL - padR) / 2;
        return (
          padL + ((W - padL - padR) * times.indexOf(t)) / (times.length - 1)
        );
      }
      function yAt(v: number): number {
        return H - padB - ((H - padT - padB) * (v - minV)) / (maxV - minV);
      }

      // 网格 + Y 轴标签
      ctx.strokeStyle = "#e5e5e5";
      ctx.fillStyle = "#71717a";
      ctx.font = "11px sans-serif";
      ctx.textAlign = "right";
      for (let g = 0; g <= 4; g++) {
        const v = minV + ((maxV - minV) * g) / 4;
        const yy = yAt(v);
        ctx.beginPath();
        ctx.moveTo(padL, yy);
        ctx.lineTo(W - padR, yy);
        ctx.stroke();
        ctx.fillText(v.toFixed(2), padL - 6, yy + 4);
      }

      // X 轴时间标签
      ctx.textAlign = "center";
      times.forEach((t) => {
        const d = new Date(t);
        const label = `${d.getMonth() + 1}-${d.getDate()} ${d.getHours()}:${d.getMinutes() < 10 ? "0" : ""}${d.getMinutes()}`;
        ctx.fillText(label, xAt(t), H - padB + 16);
      });

      // 画各系列
      seriesData.forEach((s, si) => {
        if (!visibleFlags[si]) return;
        ctx.strokeStyle = COLORS[si % COLORS.length];
        ctx.lineWidth = 2;
        ctx.beginPath();
        s.points.forEach((p, k) => {
          const px = xAt(p.t);
          const py = yAt(p.v);
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();

        ctx.fillStyle = COLORS[si % COLORS.length];
        s.points.forEach((p) => {
          ctx.beginPath();
          ctx.arc(xAt(p.t), yAt(p.v), 3, 0, Math.PI * 2);
          ctx.fill();
        });
      });
    },
    [],
  );

  // 数据或可见性变化时重绘
  useEffect(() => {
    draw(series, visible);
  }, [series, visible, draw]);

  function toggleSeries(i: number) {
    setVisible((prev) => prev.map((v, idx) => (idx === i ? !v : v)));
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{skuName} 价格走势</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="mb-2 flex flex-wrap gap-2">
          {series.map((s, i) => (
            <Button
              key={s.label}
              type="button"
              variant={visible[i] ? "default" : "outline"}
              size="sm"
              style={
                visible[i]
                  ? { backgroundColor: COLORS[i % COLORS.length] }
                  : undefined
              }
              onClick={() => toggleSeries(i)}
            >
              {s.label}
            </Button>
          ))}
        </div>
        <canvas
          ref={canvasRef}
          width={900}
          height={320}
          style={{ maxWidth: "100%", border: "1px solid #e5e5e5" }}
        ></canvas>
      </CardContent>
    </Card>
  );
}
