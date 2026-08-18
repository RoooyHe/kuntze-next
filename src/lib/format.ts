export function formatTime(t: string): string {
  return new Date(t).toLocaleString("zh-CN", { hour12: false });
}

export function fmtNum(
  v: number | null | undefined,
  digits = 2,
): string {
  if (v == null) return "";
  if (!Number.isFinite(v)) return "";
  return v.toFixed(digits).replace(/\.?0+$/, "");
}
