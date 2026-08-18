import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const skuId = Number(request.nextUrl.searchParams.get("sku_id") ?? "");
  if (!Number.isFinite(skuId) || skuId <= 0) {
    return NextResponse.json([]);
  }

  const supabase = await createClient();
  const { data: records, error } = await supabase
    .from("price_monitor")
    .select("*")
    .eq("sku_id", skuId)
    .order("recorded_at", { ascending: true })
    .limit(1000);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // 计算斤价等派生字段（不落库）
  const result = (records ?? []).map((r: Record<string, number | string | null>) => {
    let totalGram = 0;
    if (r.gram_per_piece != null && r.piece_count != null) {
      totalGram = (r.gram_per_piece as number) * (r.piece_count as number);
    }
    const gramPrice = totalGram > 0 ? (r.total_price as number) / totalGram : 0;
    return {
      ...r,
      total_gram: totalGram,
      gram_price: gramPrice,
      jin_price: gramPrice * 500,
      price_5g: gramPrice * 5,
      price_6g: gramPrice * 6,
      price_7g: gramPrice * 7,
      price_83g: gramPrice * 8.3,
    };
  });

  return NextResponse.json(result);
}
