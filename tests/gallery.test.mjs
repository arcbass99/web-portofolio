import test from "node:test";
import assert from "node:assert/strict";
import {
  clampClapDelta,
  extractUniqueTags,
  filterGalleryItems,
  formatCompactCount,
  getHomeFeaturedPortfolios,
  parseRedisHashCounts,
  parseTags,
  pickClapsForItems,
} from "../lib/gallery.ts";
import { metricsEventSchema } from "../lib/validations.ts";
import {
  buildContextualGreeting,
  buildGuideReply,
  buildInspectedElementToast,
  buildInteractionToast,
  buildLandingToast,
  buildSectionToast,
  pickFresh,
  resolveSectionMeta,
} from "../components/public/sifanData.ts";
import { clampScrollTarget } from "../lib/smoothScroll.ts";
import {
  isExternalHref,
  isProtocolUrl,
  isValidExternalUrl,
  sanitizeHref,
} from "../lib/url.ts";
import { extractGoogleDriveId, formatMediaUrl } from "../lib/media.ts";
import { resolvePrimaryContact } from "../lib/contact.ts";

const sampleItems = [
  {
    id: 1,
    title: "Portofolio Web",
    description: "Aplikasi web Next.js",
    tags: "Web, UI/UX",
    media_url: "abc",
    media_type: "image",
    sort_order: 10,
    is_featured: false,
  },
  {
    id: 2,
    title: "Poster Kampus",
    description: "Desain acara UKM",
    tags: "Canva, Dokumentasi",
    media_url: "def",
    media_type: "image",
    sort_order: 20,
    is_featured: true,
  },
  {
    id: 3,
    title: "Aftermovie Raker",
    description: "Rekap kegiatan himpunan",
    tags: "Dokumentasi, Video",
    media_url: "ghi",
    media_type: "video",
    sort_order: 30,
    is_featured: false,
  },
  {
    id: 4,
    title: "Riset Biologi",
    description: "Visualisasi data lapangan",
    tags: "biologi, Web",
    media_url: "jkl",
    media_type: "image",
    sort_order: 40,
    is_featured: true,
  },
  {
    id: 5,
    title: "Makrab Angkatan",
    description: "Foto bersama panitia",
    tags: "Dokumentasi",
    media_url: "mno",
    media_type: "image",
    sort_order: 50,
    is_featured: false,
  },
];

test("getHomeFeaturedPortfolios returns featured items when marked", () => {
  const result = getHomeFeaturedPortfolios(sampleItems);
  assert.deepEqual(
    result.map((item) => item.id),
    [2, 4],
  );
});

test("getHomeFeaturedPortfolios falls back to top N when none are featured", () => {
  const unfeatured = sampleItems.map((item) => ({ ...item, is_featured: false }));
  const result = getHomeFeaturedPortfolios(unfeatured, 4);
  assert.equal(result.length, 4);
  assert.deepEqual(
    result.map((item) => item.id),
    [1, 2, 3, 4],
  );
});

test("parseTags and extractUniqueTags deduplicate case-insensitively and sort by usage", () => {
  assert.deepEqual(parseTags(" Web, ui/ux, web , ,  Canva "), [
    "Web",
    "ui/ux",
    "Canva",
  ]);
  const extracted = extractUniqueTags(sampleItems);
  assert.equal(extracted[0].tag, "Dokumentasi");
  assert.equal(extracted[0].count, 3);
  const webEntry = extracted.find((t) => t.tag.toLowerCase() === "web");
  assert.equal(webEntry?.count, 2);
});

test("filterGalleryItems filters by mediaType, tag, and search query", () => {
  const videos = filterGalleryItems(sampleItems, {
    mediaType: "video",
    tag: null,
  });
  assert.deepEqual(
    videos.map((v) => v.id),
    [3],
  );

  const docsImages = filterGalleryItems(sampleItems, {
    mediaType: "image",
    tag: "dokumentasi",
  });
  assert.deepEqual(
    docsImages.map((v) => v.id),
    [2, 5],
  );

  const searched = filterGalleryItems(sampleItems, {
    mediaType: "all",
    tag: null,
    query: "biologi",
  });
  assert.deepEqual(
    searched.map((v) => v.id),
    [4],
  );
});

test("clampClapDelta and formatCompactCount enforce safe bounds", () => {
  assert.equal(clampClapDelta(3.8), 3);
  assert.equal(clampClapDelta(999), 10);
  assert.equal(clampClapDelta(-5), 0);
  assert.equal(clampClapDelta(Number.NaN), 0);
  assert.equal(formatCompactCount(0), "0");
  assert.equal(formatCompactCount(950), "950");
  assert.equal(formatCompactCount(1250), "1.3K");
  assert.equal(formatCompactCount(2000), "2K");
});

test("metricsEventSchema validates legitimate events and rejects spam/invalid payloads", () => {
  assert.equal(
    metricsEventSchema.safeParse({ type: "pageview", page: "galeri" }).success,
    true,
  );
  assert.equal(
    metricsEventSchema.safeParse({ type: "clap", itemId: 4, delta: 5 }).success,
    true,
  );
  assert.equal(
    metricsEventSchema.safeParse({ type: "sifan_tour" }).success,
    true,
  );

  // Reject out-of-bounds clap deltas and unknown pages
  assert.equal(
    metricsEventSchema.safeParse({ type: "clap", itemId: 4, delta: 0 }).success,
    false,
  );
  assert.equal(
    metricsEventSchema.safeParse({ type: "clap", itemId: 4, delta: 25 }).success,
    false,
  );
  assert.equal(
    metricsEventSchema.safeParse({ type: "pageview", page: "admin" }).success,
    false,
  );
});

test("parseRedisHashCounts normalizes both Upstash REST arrays and hash objects", () => {
  assert.deepEqual(
    parseRedisHashCounts(["4", "12", "7", "3.9", "9", "0", "bad", "nan", "odd"]),
    { 4: 12, 7: 3 },
  );
  assert.deepEqual(
    parseRedisHashCounts({ home_views: "42", galeri_page_views: 15, empty: -2 }),
    { home_views: 42, galeri_page_views: 15 },
  );
  assert.deepEqual(parseRedisHashCounts(null), {});
  assert.deepEqual(parseRedisHashCounts([]), {});
});

test("resolveSectionMeta maps known sections and falls back to home", () => {
  assert.equal(resolveSectionMeta("galeri").label, "Galeri");
  assert.equal(resolveSectionMeta("track-record").label, "Track Record");
  assert.equal(resolveSectionMeta("unknown-section").label, "Beranda");
});

test("buildContextualGreeting, live toasts, and buildGuideReply stay specific and varied", () => {
  const homeCtx = {
    page: "home",
    highlightsCount: 8,
    featuredTitles: ["Poster A", "Web B"],
    totalGalleryCount: 15,
    servicesTitles: ["Linktree", "Toko Aki"],
  };

  assert.equal(pickFresh(["a", "b"], "a"), "b");
  assert.match(buildLandingToast(homeCtx, 21), /Selamat malam/);
  assert.match(buildLandingToast({ page: "galeri", totalGalleryCount: 15 }, 9), /Selamat pagi.*15 karya/);
  assert.match(buildSectionToast("track-record", homeCtx) ?? "", /8 catatan/);
  assert.match(buildSectionToast("galeri", homeCtx) ?? "", /Poster A/);
  assert.match(buildSectionToast("contact", homeCtx) ?? "", /@nfs_ky07/);
  assert.equal(buildSectionToast("home", homeCtx), null);
  assert.match(
    buildInteractionToast({ kind: "clap", label: "Poster A" }),
    /Poster A/,
  );
  assert.match(
    buildInteractionToast({ kind: "modal_open", label: "Web B" }),
    /Web B/,
  );

  assert.match(buildContextualGreeting(homeCtx, "home", 0, 21), /Selamat malam/);
  assert.match(buildContextualGreeting(homeCtx, "galeri", 3, 14), /3/);
  assert.match(
    buildContextualGreeting({ page: "galeri", totalGalleryCount: 15 }, "galeri", 2, 10),
    /2/,
  );

  const profileReply = buildGuideReply("profile", homeCtx);
  assert.equal(profileReply.targetId, "track-record");
  assert.ok(profileReply.text.length > 0);

  const galleryReply = buildGuideReply("gallery", homeCtx);
  assert.equal(galleryReply.targetId, "galeri");
  assert.equal(galleryReply.route, "/galeri");

  const servicesReply = buildGuideReply("services", homeCtx);
  assert.equal(servicesReply.targetId, "services");

  const contactReply = buildGuideReply("contact", homeCtx);
  assert.equal(contactReply.targetId, "contact");

  const chat1 = buildGuideReply("chat", homeCtx);
  const chat2 = buildGuideReply("chat", homeCtx, chat1.text);
  assert.equal(chat1.targetId, undefined);
  assert.notEqual(chat2.text, chat1.text);

  assert.match(buildInspectedElementToast("phone"), /@nfs_ky07/);
  assert.match(buildInspectedElementToast("galeri", "Poster A"), /Poster A/);
  assert.match(buildInspectedElementToast("services", "Linktree"), /Linktree/);
  assert.match(buildInspectedElementToast("track-record", "Education"), /Education/);
});

test("clampScrollTarget keeps programmatic scroll within document bounds", () => {
  assert.equal(clampScrollTarget(-150, 1800), 0);
  assert.equal(clampScrollTarget(2400, 1800), 1800);
  assert.equal(clampScrollTarget(920, 1800), 920);
  assert.equal(clampScrollTarget(Number.NaN, 1800), 0);
  assert.equal(clampScrollTarget(500, -100), 0);
});

test("isProtocolUrl and isExternalHref classify hrefs accurately", () => {
  assert.equal(isProtocolUrl("mailto:test@example.com"), true);
  assert.equal(isProtocolUrl("tel:+628123"), true);
  assert.equal(isProtocolUrl("https://example.com"), false);
  assert.equal(isProtocolUrl(null), false);

  assert.equal(isExternalHref("https://example.com"), true);
  assert.equal(isExternalHref("http://example.com"), true);
  assert.equal(isExternalHref("mailto:a@b.com"), true);
  assert.equal(isExternalHref("/galeri"), false);
  assert.equal(isExternalHref("#track-record"), false);
});

test("resolvePrimaryContact prioritizes WhatsApp over Email over Instagram and falls back", () => {
  assert.deepEqual(resolvePrimaryContact([], "#track-record"), {
    href: "#track-record",
    label: "Jelajahi Profil",
    isExternal: false,
  });

  const contacts = [
    { id: 1, title: "Instagram", url: "https://instagram.com/imnafis" },
    { id: 2, title: "Email", url: "mailto:hi@imnafis.id" },
  ];
  assert.deepEqual(resolvePrimaryContact(contacts), {
    href: "mailto:hi@imnafis.id",
    label: "Kirim Email",
    isExternal: true,
  });

  const withWa = [
    ...contacts,
    { id: 3, title: "LinkedIn", url: "https://linkedin.com/in/nafis" },
    { id: 4, title: "Chat", url: "https://wa.me/628123" },
  ];
  assert.deepEqual(resolvePrimaryContact(withWa), {
    href: "https://wa.me/628123",
    label: "Hubungi via WhatsApp",
    isExternal: true,
  });
});

test("sanitizeHref and isValidExternalUrl block unsafe schemes and bare protocols", () => {
  assert.equal(sanitizeHref("javascript:alert(1)"), "#");
  assert.equal(sanitizeHref("data:text/html,<script>"), "#");
  assert.equal(sanitizeHref("//evil.example"), "#");
  assert.equal(sanitizeHref("https://example.com"), "https://example.com");
  assert.equal(sanitizeHref("HTTPS://example.com"), "HTTPS://example.com");
  assert.equal(sanitizeHref("mailto:hi@imnafis.id"), "mailto:hi@imnafis.id");
  assert.equal(sanitizeHref("/galeri"), "/galeri");
  assert.equal(sanitizeHref("#contact"), "#contact");

  assert.equal(isExternalHref("HTTPS://example.com"), true);
  assert.equal(isProtocolUrl("MAILTO:hi@imnafis.id"), true);
  assert.equal(isValidExternalUrl("mailto:"), false);
  assert.equal(isValidExternalUrl("tel:   "), false);
  assert.equal(isValidExternalUrl("mailto:hi@imnafis.id"), true);
});

test("extractGoogleDriveId and formatMediaUrl never hijack non-Drive URLs or local paths", () => {
  assert.equal(
    extractGoogleDriveId("https://cdn.example.com/photo?id=12345"),
    null,
  );
  assert.equal(
    formatMediaUrl("https://cdn.example.com/photo?id=12345"),
    "https://cdn.example.com/photo?id=12345",
  );
  assert.equal(extractGoogleDriveId("/og-image.png"), null);
  assert.equal(formatMediaUrl("/og-image.png"), "/og-image.png");
  assert.equal(formatMediaUrl("javascript:alert(1)"), "");
  assert.equal(
    formatMediaUrl("https://drive.google.com/file/d/AbC_123-xyz/view", 600),
    "https://drive.google.com/thumbnail?sz=w600&id=AbC_123-xyz",
  );
  assert.equal(
    formatMediaUrl("AbC_123-xyz", 400),
    "https://drive.google.com/thumbnail?sz=w400&id=AbC_123-xyz",
  );
});

test("resolvePrimaryContact ignores substring false positives like Saweria and Figma", () => {
  const nonMessaging = [
    { id: 1, title: "Saweria", url: "https://saweria.co/nafis" },
    { id: 2, title: "Figma", url: "https://figma.com/@nafis" },
  ];
  assert.deepEqual(resolvePrimaryContact(nonMessaging), {
    href: "https://saweria.co/nafis",
    label: "Hubungi Saya",
    isExternal: true,
  });
});

test("parseRedisHashCounts drops fractional counts below 1 and pickClapsForItems filters IDs", () => {
  assert.deepEqual(parseRedisHashCounts({ a: "0.5", b: "1.9", c: "0" }), {
    b: 1,
  });
  assert.deepEqual(
    pickClapsForItems([{ id: 2 }, { id: 4 }], { 2: 5, 4: 8, 99: 12 }),
    { 2: 5, 4: 8 },
  );
});
