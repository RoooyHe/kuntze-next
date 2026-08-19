-- Migration: series 规格下沉 + price_monitor 瘦身
-- 设计原则：价格监控只关心价格；规格是系列的固有属性。
--
-- 变更摘要：
--   1. series 新增 gram_per_piece / piece_count（默认 8g / 1 份）
--   2. 用 price_monitor 历史众数回填 series 规格列
--   3. price_monitor 删除 gram_per_piece / piece_count 冗余列
--   4. bundle 规格不新增存储，录入/查询时从 bundle_item 即时汇总
--      总克重 = Σ (piece_count * gram_per_piece)
--      总份数 = Σ (piece_count)

-- ============================================================
-- 1. series 新增规格列
-- ============================================================
ALTER TABLE series
  ADD COLUMN IF NOT EXISTS gram_per_piece integer NOT NULL DEFAULT 8,
  ADD COLUMN IF NOT EXISTS piece_count    integer NOT NULL DEFAULT 1;

-- ============================================================
-- 2. 用 price_monitor 历史众数回填 series 规格列
--    取每个 series 在 price_monitor 里最常出现的 (gram, piece) 组合
--    关联链：price_monitor -> sku -> series
-- ============================================================
WITH ranked AS (
  SELECT
    s.series_id,
    pm.gram_per_piece,
    pm.piece_count,
    COUNT(*) AS freq,
    ROW_NUMBER() OVER (
      PARTITION BY s.series_id
      ORDER BY COUNT(*) DESC, pm.gram_per_piece DESC, pm.piece_count DESC
    ) AS rn
  FROM price_monitor pm
  JOIN sku        s ON s.id = pm.sku_id
  WHERE s.series_id IS NOT NULL
  GROUP BY s.series_id, pm.gram_per_piece, pm.piece_count
)
UPDATE series se
SET
  gram_per_piece = r.gram_per_piece,
  piece_count    = r.piece_count
FROM ranked r
WHERE r.series_id = se.id
  AND r.rn = 1;

-- ============================================================
-- 3. price_monitor 删除冗余规格列
--    历史规格已回填到 series，price_monitor 只留 sku_id/total_price/recorded_at
-- ============================================================
ALTER TABLE price_monitor
  DROP COLUMN IF EXISTS gram_per_piece,
  DROP COLUMN IF EXISTS piece_count;

-- ============================================================
-- 4. 备注：bundle 规格汇总（无需 DDL）
--    录价/查价时，套装的总克重与总份数由 bundle_item 即时聚合得到：
--      SELECT
--        bi.bundle_sku_id,
--        SUM(bi.piece_count)                              AS total_pieces,
--        SUM(bi.piece_count * bi.gram_per_piece)         AS total_grams
--      FROM bundle_item bi
--      GROUP BY bi.bundle_sku_id;
-- ============================================================
