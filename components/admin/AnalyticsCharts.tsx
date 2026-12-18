"use client";

import { useMemo } from "react";
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
  type ChartOptions,
} from "chart.js";
import { BarChart3, PieChart } from "lucide-react";
import { Bar, Doughnut } from "react-chartjs-2";
import {
  buildGalleryChartData,
  buildServiceClicksData,
} from "../../lib/analytics-charts";
import type {
  AdminAnalyticsData,
  PortfolioItem,
  ServiceItem,
} from "../../types/content";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
);

type AnalyticsChartsProps = {
  analytics: AdminAnalyticsData | null;
  loading: boolean;
  rankedGallery: Array<{ item: PortfolioItem; claps: number; views: number }>;
  rankedServices: Array<{ service: ServiceItem; clicks: number }>;
};

const DOUGHNUT_COLORS = [
  "rgba(96, 165, 250, 0.85)",
  "rgba(167, 139, 250, 0.85)",
  "rgba(251, 113, 133, 0.85)",
  "rgba(52, 211, 153, 0.85)",
  "rgba(251, 191, 36, 0.85)",
  "rgba(34, 211, 238, 0.85)",
];

const DOUGHNUT_BORDERS = [
  "rgb(96, 165, 250)",
  "rgb(167, 139, 250)",
  "rgb(251, 113, 133)",
  "rgb(52, 211, 153)",
  "rgb(251, 191, 36)",
  "rgb(34, 211, 238)",
];

export function AnalyticsCharts({
  analytics,
  loading,
  rankedGallery,
  rankedServices,
}: AnalyticsChartsProps) {
  const galleryChart = useMemo(
    () => buildGalleryChartData(rankedGallery, 7),
    [rankedGallery],
  );

  const servicesChart = useMemo(
    () => buildServiceClicksData(rankedServices, 6),
    [rankedServices],
  );

  const barData = useMemo(
    () => ({
      labels: galleryChart.labels,
      datasets: [
        {
          label: "Tayangan",
          data: galleryChart.views,
          backgroundColor: "rgba(96, 165, 250, 0.75)",
          borderColor: "rgb(96, 165, 250)",
          borderWidth: 1,
          borderRadius: 6,
          maxBarThickness: 28,
        },
        {
          label: "Apresiasi",
          data: galleryChart.claps,
          backgroundColor: "rgba(251, 113, 133, 0.8)",
          borderColor: "rgb(251, 113, 133)",
          borderWidth: 1,
          borderRadius: 6,
          maxBarThickness: 28,
        },
      ],
    }),
    [galleryChart],
  );

  const barOptions = useMemo<ChartOptions<"bar">>(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: "index",
        intersect: false,
      },
      scales: {
        x: {
          ticks: {
            color: "rgba(255, 255, 255, 0.65)",
            font: { size: 11 },
            maxRotation: 25,
            minRotation: 0,
          },
          grid: { display: false },
          border: { color: "rgba(255, 255, 255, 0.1)" },
        },
        y: {
          beginAtZero: true,
          ticks: {
            color: "rgba(255, 255, 255, 0.5)",
            precision: 0,
            font: { size: 11 },
          },
          grid: { color: "rgba(255, 255, 255, 0.08)" },
          border: { display: false },
        },
      },
      plugins: {
        legend: {
          position: "top",
          align: "end",
          labels: {
            color: "rgba(255, 255, 255, 0.75)",
            boxWidth: 10,
            boxHeight: 10,
            usePointStyle: true,
            pointStyle: "circle",
            font: { size: 11 },
          },
        },
        tooltip: {
          backgroundColor: "#0b0d0e",
          borderColor: "rgba(255, 255, 255, 0.16)",
          borderWidth: 1,
          titleColor: "#ffffff",
          bodyColor: "rgba(255, 255, 255, 0.8)",
          padding: 10,
          cornerRadius: 10,
          callbacks: {
            title: (items) => {
              const index = items[0]?.dataIndex ?? 0;
              return galleryChart.fullTitles[index] ?? "";
            },
          },
        },
      },
    }),
    [galleryChart.fullTitles],
  );

  const doughnutData = useMemo(
    () => ({
      labels: servicesChart.labels,
      datasets: [
        {
          data: servicesChart.values,
          backgroundColor: servicesChart.labels.map(
            (_, idx) => DOUGHNUT_COLORS[idx % DOUGHNUT_COLORS.length],
          ),
          borderColor: "#141619",
          borderWidth: 2,
          hoverBorderColor: servicesChart.labels.map(
            (_, idx) => DOUGHNUT_BORDERS[idx % DOUGHNUT_BORDERS.length],
          ),
          hoverOffset: 4,
        },
      ],
    }),
    [servicesChart],
  );

  const doughnutOptions = useMemo<ChartOptions<"doughnut">>(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      cutout: "62%",
      plugins: {
        legend: {
          position: "bottom",
          labels: {
            color: "rgba(255, 255, 255, 0.75)",
            boxWidth: 10,
            boxHeight: 10,
            padding: 12,
            usePointStyle: true,
            pointStyle: "circle",
            font: { size: 11 },
          },
        },
        tooltip: {
          backgroundColor: "#0b0d0e",
          borderColor: "rgba(255, 255, 255, 0.16)",
          borderWidth: 1,
          titleColor: "#ffffff",
          bodyColor: "rgba(255, 255, 255, 0.8)",
          padding: 10,
          cornerRadius: 10,
          callbacks: {
            title: (items) => {
              const index = items[0]?.dataIndex ?? 0;
              return servicesChart.fullTitles[index] ?? "";
            },
          },
        },
      },
    }),
    [servicesChart.fullTitles],
  );

  const isInitialLoading = loading && !analytics;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-4 items-stretch">
      {/* Grouped Bar Chart: Top Gallery Views vs Claps */}
      <div className="solid-frost rounded-2xl border border-white/12 bg-[#141619] p-4 shadow-xl flex flex-col">
        <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-white/10">
          <div className="flex items-center gap-2 min-w-0">
            <BarChart3 size={15} className="text-blue-400 shrink-0" />
            <h2 className="font-heading font-semibold type-body text-white truncate">
              Perbandingan Tayangan &amp; Apresiasi
            </h2>
          </div>
          <span className="type-caption font-body text-white/45 shrink-0">
            Top {Math.min(7, rankedGallery.length)} karya
          </span>
        </div>

        <div className="relative h-[240px] sm:h-[260px] w-full">
          {isInitialLoading ? (
            <div className="h-full w-full flex items-center justify-center rounded-xl border border-dashed border-white/10 bg-[#0b0d0e]/50">
              <p className="type-body-sm font-body text-white/45">
                Memuat grafik statistik...
              </p>
            </div>
          ) : rankedGallery.length === 0 || !galleryChart.hasActivity ? (
            <div className="h-full w-full flex items-center justify-center rounded-xl border border-dashed border-white/10 bg-[#0b0d0e]/50 px-4 text-center">
              <p className="type-body-sm font-body text-white/50">
                Belum ada data tayangan atau apresiasi galeri untuk ditampilkan.
              </p>
            </div>
          ) : (
            <Bar data={barData} options={barOptions} />
          )}
        </div>
      </div>

      {/* Doughnut Chart: Service Clicks */}
      <div className="solid-frost rounded-2xl border border-white/12 bg-[#141619] p-4 shadow-xl flex flex-col">
        <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-white/10">
          <div className="flex items-center gap-2 min-w-0">
            <PieChart size={15} className="text-violet-400 shrink-0" />
            <h2 className="font-heading font-semibold type-body text-white truncate">
              Distribusi Klik Layanan
            </h2>
          </div>
          <span className="type-caption font-body text-white/45 shrink-0">
            {servicesChart.totalClicks} klik
          </span>
        </div>

        <div className="relative h-[240px] sm:h-[260px] w-full">
          {isInitialLoading ? (
            <div className="h-full w-full flex items-center justify-center rounded-xl border border-dashed border-white/10 bg-[#0b0d0e]/50">
              <p className="type-body-sm font-body text-white/45">
                Memuat grafik layanan...
              </p>
            </div>
          ) : !servicesChart.hasActivity ? (
            <div className="h-full w-full flex items-center justify-center rounded-xl border border-dashed border-white/10 bg-[#0b0d0e]/50 px-4 text-center">
              <p className="type-body-sm font-body text-white/50">
                Belum ada klik produk atau layanan.
              </p>
            </div>
          ) : (
            <Doughnut data={doughnutData} options={doughnutOptions} />
          )}
        </div>
      </div>
    </div>
  );
}
