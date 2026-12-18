import type { PortfolioItem, ServiceItem } from "../types/content";

export type GalleryMetricRow = {
  item: Pick<PortfolioItem, "id" | "title">;
  claps: number;
  views: number;
};

export type ServiceMetricRow = {
  service: Pick<ServiceItem, "id" | "title">;
  clicks: number;
};

export type GalleryChartData = {
  labels: string[];
  fullTitles: string[];
  views: number[];
  claps: number[];
  hasActivity: boolean;
};

export type ServiceClicksChartData = {
  labels: string[];
  fullTitles: string[];
  values: number[];
  totalClicks: number;
  hasActivity: boolean;
};

export function truncateLabel(
  text: string | null | undefined,
  maxLength = 20,
): string {
  const cleaned = (text ?? "").trim() || "Tanpa Judul";
  if (cleaned.length <= maxLength) {
    return cleaned;
  }
  return `${cleaned.slice(0, Math.max(1, maxLength - 1))}…`;
}

export function buildGalleryChartData(
  rows: readonly GalleryMetricRow[],
  limit = 7,
): GalleryChartData {
  const sliced = rows.slice(0, limit);
  const fullTitles = sliced.map(
    (row) => (row.item.title ?? "").trim() || "Tanpa Judul",
  );
  const labels = fullTitles.map((title) => truncateLabel(title, 18));
  const views = sliced.map((row) => Math.max(0, row.views));
  const claps = sliced.map((row) => Math.max(0, row.claps));
  const hasActivity = sliced.some((row) => row.views > 0 || row.claps > 0);

  return { labels, fullTitles, views, claps, hasActivity };
}

export function buildServiceClicksData(
  rows: readonly ServiceMetricRow[],
  limit = 6,
): ServiceClicksChartData {
  const totalClicks = rows.reduce((sum, row) => sum + Math.max(0, row.clicks), 0);
  const activeRows = rows.filter((row) => row.clicks > 0);
  const hasActivity = activeRows.length > 0;
  const source = (hasActivity ? activeRows : rows).slice(0, limit);

  const fullTitles = source.map(
    (row) => (row.service.title ?? "").trim() || "Produk",
  );
  const labels = fullTitles.map((title) => truncateLabel(title, 20));
  const values = source.map((row) => Math.max(0, row.clicks));

  return { labels, fullTitles, values, totalClicks, hasActivity };
}
