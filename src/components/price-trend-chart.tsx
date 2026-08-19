"use client";

import { useEffect, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface TrendRecord {
  recorded_at: string;
  total_price: number;
  jin_price: number;
  gram_price: number;
  price_5g: number;
  price_6g: number;
  price_7g: number;
  price_83g: number;
  list_price: number;
}

interface PriceTrendChartProps {
  skuId: number;
  skuName: string;
}

interface MiniChartProps {
  data: TrendRecord[];
  lines: { key: string; label: string; color: string }[];
  height?: number;
}

function formatXAxis(iso: string): string {
  const d = new Date(iso);
  return `${d.getMonth() + 1}-${d.getDate()} ${d.getHours()}:${d.getMinutes() < 10 ? "0" : ""}${d.getMinutes()}`;
}

function MiniChart({ data, lines, height = 220 }: MiniChartProps) {
  if (data.length === 0) return null;

  return (
    <div className={`w-full`} style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart
          data={data}
          margin={{ top: 8, right: 16, bottom: 8, left: 8 }}
        >
          <CartesianGrid stroke="#e5e5e5" strokeDasharray="3 3" />
          <XAxis
            dataKey="recorded_at"
            tickFormatter={formatXAxis}
            tick={{ fontSize: 11, fill: "#71717a" }}
            stroke="#e5e5e5"
          />
          <YAxis
            tick={{ fontSize: 11, fill: "#71717a" }}
            stroke="#e5e5e5"
            width={56}
          />
          <Tooltip
            labelFormatter={(label) =>
              typeof label === "string" ? formatXAxis(label) : ""
            }
            formatter={(value, name) => [
              Number(value).toFixed(2),
              String(name),
            ]}
            contentStyle={{
              borderRadius: 8,
              border: "1px solid #e5e5e5",
              fontSize: 12,
            }}
          />
          <Legend
            wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
          />
          {lines.map((m) => (
            <Line
              key={m.key}
              type="monotone"
              dataKey={m.key}
              name={m.label}
              stroke={m.color}
              strokeWidth={2}
              dot={{ r: 3, fill: m.color }}
              activeDot={{ r: 5 }}
              isAnimationActive
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default function PriceTrendChart({
  skuId,
  skuName,
}: PriceTrendChartProps) {
  const [data, setData] = useState<TrendRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const res = await fetch(`/api/price/trend?sku_id=${skuId}`);
      if (!res.ok) {
        setLoading(false);
        return;
      }
      const records: TrendRecord[] = await res.json();
      setData(records);
      setLoading(false);
    })();
  }, [skuId]);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{skuName} 价格走势</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex h-72 items-center justify-center text-muted-foreground">
            加载中…
          </div>
        </CardContent>
      </Card>
    );
  }

  if (data.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{skuName} 价格走势</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex h-72 items-center justify-center text-muted-foreground">
            暂无价格记录
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{skuName} 价格走势</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div>
            <h3 className="mb-3 text-sm font-medium text-muted-foreground">
              总价 & 标价
            </h3>
            <MiniChart
              data={data}
              lines={[
                { key: "total_price", label: "总价（元）", color: "#0f172a" },
                { key: "list_price", label: "标价（元）", color: "#f43f5e" },
              ]}
            />
          </div>
          <div>
            <h3 className="mb-3 text-sm font-medium text-muted-foreground">
              斤价
            </h3>
            <MiniChart
              data={data}
              lines={[
                { key: "jin_price", label: "斤价", color: "#0f172a" },
              ]}
            />
          </div>
          <div>
            <h3 className="mb-3 text-sm font-medium text-muted-foreground">
              常见规格价
            </h3>
            <MiniChart
              data={data}
              lines={[
                { key: "price_6g", label: "6g价", color: "#f59e0b" },
                { key: "price_7g", label: "7g价", color: "#ef4444" },
              ]}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
