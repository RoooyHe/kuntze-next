-- Migration: SKU 编码 + 香型字段
-- 变更摘要：
--   1. sku 新增 code 文本字段，唯一，用于 SKU 编码
--   2. sku 新增 aroma_id 整数字段，可空，关联 tea_class.id
--   3. 为已有 SKU 回填随机编码

-- ============================================================
-- 1. 新增字段
-- ============================================================
ALTER TABLE sku
  ADD COLUMN IF NOT EXISTS code text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS aroma_id integer;

-- ============================================================
-- 2. 回填随机编码（8 位大写十六进制，避免重复）
-- ============================================================
UPDATE sku
SET code = upper(substr(md5(random()::text || id::text || clock_timestamp()::text), 1, 8))
WHERE code = '';

-- ============================================================
-- 3. 加唯一约束
-- ============================================================
ALTER TABLE sku
  ADD CONSTRAINT sku_code_unique UNIQUE (code);

-- ============================================================
-- 4. 外键
-- ============================================================
ALTER TABLE sku
  ADD CONSTRAINT sku_aroma_id_fkey FOREIGN KEY (aroma_id) REFERENCES tea_class(id);
