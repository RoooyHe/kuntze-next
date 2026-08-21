-- Migration: series 追踪字段
-- 变更摘要：
--   1. series 新增 is_tracked 布尔字段，默认 false

ALTER TABLE series
  ADD COLUMN IF NOT EXISTS is_tracked boolean NOT NULL DEFAULT false;
