import test from "node:test";
import assert from "node:assert/strict";
import {
  buildGalleryChartData,
  buildServiceClicksData,
  truncateLabel,
} from "../lib/analytics-charts.ts";

test("truncateLabel keeps short text, truncates long text with ellipsis, and handles empty input", () => {
  assert.equal(truncateLabel("Desain UI", 20), "Desain UI");
  assert.equal(truncateLabel("12345678901234567890", 20), "12345678901234567890");
  assert.equal(truncateLabel("Aplikasi Portofolio Interaktif", 12), "Aplikasi Po…");
  assert.equal(truncateLabel("   "), "Tanpa Judul");
  assert.equal(truncateLabel(null), "Tanpa Judul");
});

test("buildGalleryChartData slices top N rows, preserves fullTitles, and detects activity", () => {
  const rows = [
    { item: { id: 1, title: "Karya Pertama Sangat Panjang Sekali" }, views: 25, claps: 8 },
    { item: { id: 2, title: "Karya Kedua" }, views: 10, claps: 4 },
    { item: { id: 3, title: "Karya Ketiga" }, views: 2, claps: 0 },
  ];

  const chart = buildGalleryChartData(rows, 2);
  assert.equal(chart.labels.length, 2);
  assert.deepEqual(chart.fullTitles, [
    "Karya Pertama Sangat Panjang Sekali",
    "Karya Kedua",
  ]);
  assert.equal(chart.labels[0], "Karya Pertama San…");
  assert.deepEqual(chart.views, [25, 10]);
  assert.deepEqual(chart.claps, [8, 4]);
  assert.equal(chart.hasActivity, true);

  const emptyChart = buildGalleryChartData(
    [{ item: { id: 1, title: "Belum Ada" }, views: 0, claps: 0 }],
    7,
  );
  assert.equal(emptyChart.hasActivity, false);
});

test("buildServiceClicksData sums totalClicks and filters zero clicks when active", () => {
  const services = buildServiceClicksData(
    [
      { service: { id: 1, title: "Desain Web" }, clicks: 14 },
      { service: { id: 2, title: "Toko Aki" }, clicks: 5 },
      { service: { id: 3, title: "Konsultasi" }, clicks: 0 },
    ],
    6,
  );
  assert.deepEqual(services.fullTitles, ["Desain Web", "Toko Aki"]);
  assert.deepEqual(services.values, [14, 5]);
  assert.equal(services.totalClicks, 19);
  assert.equal(services.hasActivity, true);

  const zeroServices = buildServiceClicksData(
    [
      { service: { id: 1, title: "Desain Web" }, clicks: 0 },
      { service: { id: 2, title: "Konsultasi" }, clicks: 0 },
    ],
    6,
  );
  assert.equal(zeroServices.fullTitles.length, 2);
  assert.equal(zeroServices.totalClicks, 0);
  assert.equal(zeroServices.hasActivity, false);
});
