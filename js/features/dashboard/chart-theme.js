const CHART_PALETTE = [
  "#0ea5e9", "#1e3a5f", "#10b981", "#f59e0b",
  "#ef4444", "#6366f1", "#14b8a6", "#f97316",
  "#3b82f6", "#64748b",
];

function contrastTextColor(hex) {
  if (!hex || typeof hex !== "string" || !hex.startsWith("#")) return "#0f172a";
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16) || 0;
  const g = parseInt(h.slice(2, 4), 16) || 0;
  const b = parseInt(h.slice(4, 6), 16) || 0;
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum < 0.58 ? "#ffffff" : "#0f172a";
}
