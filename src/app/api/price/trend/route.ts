import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  try {
    const skuId = Number(request.nextUrl.searchParams.get("sku_id") ?? "");
    if (!Number.isFinite(skuId) || skuId <= 0) {
      return NextResponse.json([]);
    }

    const supabase = await createClient();

    const [{ data: records, error: recordsError }, { data: skuRow, error: skuError }] = await Promise.all([
      supabase
        .from("price_monitor")
        .select("id,sku_id,total_price,recorded_at")
        .eq("sku_id", skuId)
        .order("recorded_at", { ascending: true })
        .limit(1000),
      supabase
        .from("sku")
        .select("id,kind,list_price,series_id")
        .eq("id", skuId)
        .maybeSingle(),
    ]);

    if (recordsError) return NextResponse.json({ error: recordsError.message }, { status: 500 });
    if (skuError) return NextResponse.json({ error: skuError.message }, { status: 500 });

    const listPrice = skuRow?.list_price ?? 0;

    let totalGram = 0;
    if (skuRow?.kind === "bundle") {
      const [{ data: bundleItems, error: bundleError }] = await Promise.all([
        supabase
          .from("bundle_item")
          .select("piece_count,gram_per_piece,tea_sku_id")
          .eq("bundle_sku_id", skuId),
      ]);

      if (bundleError) return NextResponse.json({ error: bundleError.message }, { status: 500 });

      if (bundleItems && bundleItems.length > 0) {
        const teaSkuIds = bundleItems.map((r) => r.tea_sku_id);
        const [{ data: teaSkus, error: teaError }] = await Promise.all([
          supabase.from("sku").select("id,series_id").in("id", teaSkuIds),
        ]);

        if (teaError) return NextResponse.json({ error: teaError.message }, { status: 500 });

        const seriesIds = (teaSkus ?? [])
          .map((ts) => ts.series_id)
          .filter((sid): sid is number => sid != null);

        const [{ data: seriesRows }] = await Promise.all([
          supabase
            .from("series")
            .select("id,piece_count,gram_per_piece")
            .in("id", seriesIds.length > 0 ? seriesIds : [0]),
        ]);

        const seriesMap = new Map((seriesRows ?? []).map((s) => [s.id, s]));
        const piecesMap = new Map(
          (teaSkus ?? []).map((ts) => [
            ts.id,
            ts.series_id != null
              ? {
                  piece_count: seriesMap.get(ts.series_id)?.piece_count ?? 1,
                  gram_per_piece: seriesMap.get(ts.series_id)?.gram_per_piece ?? 1,
                }
              : { piece_count: 1, gram_per_piece: 1 },
          ]),
        );

        totalGram = bundleItems.reduce((sum, r) => {
          const meta = piecesMap.get(r.tea_sku_id) ?? { piece_count: 1, gram_per_piece: 1 };
          return (
            sum + (r.piece_count ?? 0) * meta.gram_per_piece * meta.piece_count
          );
        }, 0);
      }
    } else if (skuRow?.series_id) {
      const [{ data: seriesRow }] = await Promise.all([
        supabase
          .from("series")
          .select("gram_per_piece,piece_count")
          .eq("id", skuRow.series_id)
          .maybeSingle(),
      ]);

      const se = seriesRow;
      totalGram = se ? (se.gram_per_piece ?? 0) * (se.piece_count ?? 0) : 0;
    }

    const result = (records ?? []).map((r: Record<string, number | string | null>) => {
      const total = r.total_price as number;
      const gramPrice = totalGram > 0 ? total / totalGram : 0;
      return {
        ...r,
        total_gram: totalGram,
        gram_price: gramPrice,
        jin_price: gramPrice * 500,
        price_5g: gramPrice * 5,
        price_6g: gramPrice * 6,
        price_7g: gramPrice * 7,
        price_83g: gramPrice * 8.3,
        list_price: listPrice,
      };
    });

    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
