export type SifanMood =
  | "idle"
  | "curious"
  | "happy"
  | "wink"
  | "surprised"
  | "dizzy"
  | "sleepy"
  | "love"
  | "annoyed";

export type SifanSectionId =
  | "home"
  | "track-record"
  | "galeri"
  | "services"
  | "contact";

export type SifanContext = {
  page: "home" | "galeri";
  highlightsCount?: number;
  featuredTitles?: string[];
  totalGalleryCount?: number;
  servicesTitles?: string[];
};

export type SifanGuideTopic =
  | "profile"
  | "gallery"
  | "services"
  | "contact"
  | "chat";

export type SifanSectionMeta = {
  id: SifanSectionId;
  label: string;
  glowColor: string;
  eyeColor: string;
};

export type SifanReply = {
  text: string;
  mood: SifanMood;
  targetId?: SifanSectionId;
  route?: string;
};

export type SifanActivityDetail = {
  kind: "clap" | "service" | "modal_open" | "filter";
  label?: string;
  clapsAdded?: number;
};

export type SifanInspectKind =
  | "phone"
  | "hero-photo"
  | "hero-title"
  | "track-record"
  | "galeri"
  | "services";

export const SECTION_ORDER: readonly SifanSectionId[] = [
  "contact",
  "services",
  "galeri",
  "track-record",
  "home",
];

export const SECTION_META: Record<SifanSectionId, SifanSectionMeta> = {
  home: {
    id: "home",
    label: "Beranda",
    glowColor: "rgba(96, 165, 250, 0.34)",
    eyeColor: "#dbeafe",
  },
  "track-record": {
    id: "track-record",
    label: "Track Record",
    glowColor: "rgba(34, 211, 238, 0.34)",
    eyeColor: "#cffafe",
  },
  galeri: {
    id: "galeri",
    label: "Galeri",
    glowColor: "rgba(167, 139, 250, 0.36)",
    eyeColor: "#ede9fe",
  },
  services: {
    id: "services",
    label: "Layanan",
    glowColor: "rgba(52, 211, 153, 0.34)",
    eyeColor: "#d1fae5",
  },
  contact: {
    id: "contact",
    label: "Kontak",
    glowColor: "rgba(129, 140, 248, 0.38)",
    eyeColor: "#e0e7ff",
  },
};

export const SIFAN_CHAT_LINES: readonly { text: string; mood: SifanMood }[] = [
  {
    text: "Nama Sifan berasal dari 'Nafis' yang dibaca terbalik.",
    mood: "wink",
  },
  {
    text: "Di balik situs ini, Nafis kuliah S1 Biologi UNESA sambil mendalami web, AI, dan desain.",
    mood: "happy",
  },
  {
    text: "Klik dua kali pada orb ini untuk melihat putaran 360 derajat.",
    mood: "wink",
  },
  {
    text: "Arahkan kursor cepat di atas orb untuk melihat reaksi pusingnya.",
    mood: "dizzy",
  },
  {
    text: "Tahan kursor sebentar di atas orb ini untuk memicu respons hangat.",
    mood: "love",
  },
  {
    text: "Posisi saya bebas digeser ke sudut layar mana pun sesuai kenyamananmu.",
    mood: "curious",
  },
  {
    text: "Jam dan indikator baterai di mockup HP bawah menyesuaikan waktu WIB dan perangkatmu.",
    mood: "curious",
  },
  {
    text: "Apresiasi di setiap karya disimpan terpusat agar jumlahnya akurat lintas kunjungan.",
    mood: "love",
  },
  {
    text: "Tampilan sengaja dibuat tenang agar fokus tetap pada karya dan cerita proyek.",
    mood: "happy",
  },
  {
    text: "Bila tidak ada aktivitas sekitar 15 detik, saya akan beristirahat sampai kursor bergerak lagi.",
    mood: "sleepy",
  },
  {
    text: "Untuk diskusi proyek atau kolaborasi, jalur tercepat ada di Instagram @nfs_ky07.",
    mood: "happy",
  },
  {
    text: "Coba seret orb ini ke atas kartu karya, layanan, atau mockup HP. Saya bisa mengenali elemen di bawahnya.",
    mood: "curious",
  },
  {
    text: "Tekan tombol / di keyboard untuk membuka panel ini cepat, atau klik kanan orb untuk mode hening.",
    mood: "wink",
  },
];

export const SIFAN_COPY_LINES: readonly string[] = [
  "Teks berhasil disalin. Beri tahu bila butuh ringkasan profil singkat.",
  "Tersalin. Silakan hubungi @nfs_ky07 untuk diskusi lebih lanjut.",
];

export const SIFAN_CTA_HOVER_LINES: readonly string[] = [
  "Tombol utama itu mengarah langsung ke kanal prioritas Nafis.",
  "Tertarik berkolaborasi? Tautan itu siap membuka percakapan.",
];

export const SIFAN_FAST_SCROLL_LINES: readonly string[] = [
  "Laju gulir cukup cepat. Klik saya bila ingin langsung lompat ke bagian tertentu.",
  "Sedang mencari sesuatu yang spesifik? Menu cepat selalu tersedia di sini.",
];

export const SIFAN_WAKEUP_LINES: readonly string[] = [
  "Aktivitas terdeteksi kembali. Siap menemani navigasi.",
  "Selamat datang kembali di halaman ini.",
];

export const SIFAN_RETURN_TAB_LINES: readonly string[] = [
  "Senang kamu kembali. Ada bagian lain yang ingin ditinjau?",
  "Kembali aktif di tab ini. Pilih pintasan bila perlu melanjutkan eksplorasi.",
];

export const SIFAN_PETTING_LINES: readonly string[] = [
  "Respons diterima. Suasana kembali lebih tenang.",
  "Terima kasih, gestur halusmu selalu terasa menyenangkan.",
];

export const SIFAN_DIZZY_LINES: readonly string[] = [
  "Gerakan terlalu cepat, pandangan saya sedikit berputar.",
  "Mohon perlambat arah kursor agar saya bisa fokus kembali.",
];

export const SIFAN_ANNOYED_LINES: readonly string[] = [
  "Ketukan beruntun terdeteksi. Beri jeda sejenak ya.",
  "Cukup satu klik untuk membuka panduan cepat.",
];

export const SIFAN_SPIN_LINES: readonly string[] = [
  "Satu putaran penuh selesai.",
  "Animasi 360 derajat aktif.",
];

export const SIFAN_DROP_LINES: readonly string[] = [
  "Posisi diperbarui. Kamu bisa meresetnya kapan saja dari panel.",
  "Siap siaga di posisi baru ini.",
];

const wibHourFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Jakarta",
  hour: "2-digit",
  hour12: false,
});

export function getWibHour(date = new Date()): number {
  const hour = Number(wibHourFormatter.format(date));
  return Number.isFinite(hour) ? hour % 24 : 12;
}

export function pickFresh<T>(items: readonly T[], exclude?: T): T {
  if (items.length <= 1) return items[0];
  const pool =
    exclude !== undefined ? items.filter((item) => item !== exclude) : items;
  const source = pool.length > 0 ? pool : items;
  return source[Math.floor(Math.random() * source.length)];
}

export function resolveSectionMeta(sectionId: string): SifanSectionMeta {
  return SECTION_META[sectionId as SifanSectionId] ?? SECTION_META.home;
}

function getTimeGreeting(wibHour: number): string {
  if (wibHour >= 4 && wibHour < 11) return "Selamat pagi";
  if (wibHour >= 11 && wibHour < 15) return "Selamat siang";
  if (wibHour >= 15 && wibHour < 18) return "Selamat sore";
  return "Selamat malam";
}

export function buildLandingToast(
  context: SifanContext,
  wibHour = getWibHour(),
): string {
  const timeWord = getTimeGreeting(wibHour);
  if (context.page === "galeri") {
    const total = context.totalGalleryCount ?? 0;
    return `${timeWord}. Arsip berisi ${total} karya siap ditelusuri.`;
  }
  return `${timeWord}. Saya Sifan, siap membantu navigasi portofolio ini.`;
}

export function buildSectionToast(
  sectionId: SifanSectionId,
  context: SifanContext,
): string | null {
  switch (sectionId) {
    case "track-record": {
      const count = context.highlightsCount ?? 0;
      return count > 0
        ? `${count} catatan perjalanan Nafis. Klik kartu untuk membaca rinciannya.`
        : "Ringkasan akademik, pencapaian, dan pengalaman organisasi.";
    }
    case "galeri": {
      const total = context.totalGalleryCount ?? 0;
      const featured = context.featuredTitles?.[0];
      return featured
        ? `Sorotan dimulai dari ${featured}. Total ${total} karya tersedia di arsip.`
        : `Geser ke samping untuk melihat karya pilihan dari ${total} item.`;
    }
    case "services": {
      const first = context.servicesTitles?.[0];
      return first
        ? `Tautan aktif termasuk ${first} dan layanan digital lainnya.`
        : "Daftar produk dan layanan digital yang dapat langsung diakses.";
    }
    case "contact":
      return "Mockup HP menampilkan profil @nfs_ky07 dengan jam WIB real-time.";
    default:
      return null;
  }
}

export function buildInteractionToast(detail: SifanActivityDetail): string {
  const label = detail.label?.trim();
  switch (detail.kind) {
    case "clap":
      return label
        ? `Apresiasi untuk "${label}" tercatat. Terima kasih.`
        : "Apresiasi tercatat. Terima kasih atas dukungannya.";
    case "modal_open":
      return label
        ? `Membuka rincian "${label}".`
        : "Membuka pratinjau detail karya.";
    case "service":
      return label
        ? `Membuka tautan "${label}".`
        : "Membuka tautan layanan yang dipilih.";
    case "filter":
      return label
        ? `Tampilan galeri disaring ke ${label}.`
        : "Filter galeri diperbarui.";
  }
}

export function buildInspectedElementToast(
  kind: SifanInspectKind,
  label?: string,
): string {
  const cleanLabel = label?.trim();
  switch (kind) {
    case "phone":
      return "Mockup profil @nfs_ky07 ini menampilkan jam WIB dan status baterai perangkatmu secara langsung.";
    case "hero-photo":
      return "Kartu foto 3D Nafis. Gerakkan kursor di permukaannya untuk melihat efek perspektif.";
    case "hero-title":
      return "Bagian pembuka portofolio. Tekan tombol / di keyboard kapan saja untuk memanggil saya.";
    case "track-record":
      return cleanLabel
        ? `Kategori "${cleanLabel}". Klik kartu ini untuk membaca rincian waktunya.`
        : "Kartu Track Record. Klik untuk membuka rincian lengkapnya.";
    case "galeri":
      return cleanLabel
        ? `Karya "${cleanLabel}". Klik untuk pratinjau penuh atau memberi apresiasi.`
        : "Item Galeri. Klik untuk membuka pratinjau detail.";
    case "services":
      return cleanLabel
        ? `Layanan "${cleanLabel}". Klik kartu ini untuk langsung menuju tautan aktifnya.`
        : "Kartu layanan aktif yang dapat langsung dikunjungi.";
  }
}

export function buildContextualGreeting(
  context: SifanContext,
  activeSection: SifanSectionId,
  sessionClaps: number,
  wibHour = getWibHour(),
  lastText?: string,
): string {
  if (context.page === "galeri") {
    const total = context.totalGalleryCount ?? 0;
    const pool =
      sessionClaps > 0
        ? [
            `${sessionClaps} apresiasi tersimpan dari sesimu. Lanjutkan eksplorasi ${total} karya?`,
            `Terima kasih atas ${sessionClaps} apresiasi. Filter di bawah memudahkan pencarian media.`,
          ]
        : [
            `Arsip memuat ${total} karya foto dan video. Pilih filter untuk menyaring.`,
            `Sedang berada di halaman arsip. Ingin fokus ke foto atau video dahulu?`,
          ];
    return pickFresh(pool, lastText);
  }

  if (sessionClaps > 0 && activeSection === "galeri") {
    return pickFresh(
      [
        `Kamu sudah memberi ${sessionClaps} apresiasi. Arsip lengkap bisa dibuka kapan saja.`,
        `${sessionClaps} apresiasi tercatat di sesi ini. Lanjut ke layanan atau arsip?`,
      ],
      lastText,
    );
  }

  const timeWord = getTimeGreeting(wibHour);

  const bySection: Record<SifanSectionId, readonly string[]> = {
    home: [
      `${timeWord}. Pilih bagian di bawah untuk navigasi cepat.`,
      `${timeWord}, saya Sifan. Ada bagian portofolio yang ingin dibuka langsung?`,
    ],
    "track-record": [
      "Bagian ini merangkum pendidikan, prestasi, dan peran organisasi Nafis.",
      "Klik kartu kategori untuk membuka detail perjalanan beserta waktunya.",
    ],
    galeri: [
      "Karya pilihan dapat digeser ke samping atau dibuka langsung ke arsip penuh.",
      "Pratinjau penuh tersedia di setiap kartu lengkap dengan tombol apresiasi.",
    ],
    services: [
      "Seluruh kartu produk dan layanan mengarah langsung ke kanal aktif.",
      "Pilih tautan yang sesuai kebutuhanmu, atau lanjut ke bagian kontak.",
    ],
    contact: [
      "Bagian penutup terhubung langsung dengan profil Instagram @nfs_ky07.",
      "Diskusi proyek maupun kolaborasi dapat dimulai dari tautan di perangkat bawah.",
    ],
  };

  return pickFresh(bySection[activeSection], lastText);
}

export function buildGuideReply(
  topic: SifanGuideTopic,
  context: SifanContext,
  lastText?: string,
): SifanReply {
  if (topic === "chat") {
    const candidates = SIFAN_CHAT_LINES.filter((item) => item.text !== lastText);
    const chosen = pickFresh(candidates.length > 0 ? candidates : SIFAN_CHAT_LINES);
    return { text: chosen.text, mood: chosen.mood };
  }

  switch (topic) {
    case "profile": {
      const count = context.highlightsCount ?? 0;
      const pool =
        count > 0
          ? [
              `Menuju Track Record. Tersedia ${count} catatan akademik, prestasi, dan organisasi.`,
              `Latar belakang Nafis memadukan Biologi UNESA dengan pengembangan web dan desain (${count} entri).`,
              `Rincian lengkap perjalanan Nafis dapat dibuka dari setiap kartu kategori.`,
            ]
          : [
              "Nafis memadukan pola pikir analitis Biologi dengan web, AI, dan desain visual.",
              "Kembali ke bagian pembuka untuk membaca ringkasan profil utama.",
            ];
      return {
        text: pickFresh(pool, lastText),
        mood: "curious",
        targetId: count > 0 ? "track-record" : "home",
      };
    }
    case "gallery": {
      const total = context.totalGalleryCount ?? 0;
      const featured = context.featuredTitles?.slice(0, 2).join(" dan ");
      const pool = [
        featured
          ? `Sorotan saat ini mencakup ${featured} dari total ${total} karya.`
          : `Galeri menampilkan kurasi pilihan dari total ${total} karya foto dan video.`,
        "Pilih tombol Arsip untuk menyaring seluruh karya berdasarkan jenis media dan tag.",
        "Setiap kartu dapat diklik untuk pratinjau penuh dan apresiasi.",
      ];
      return {
        text: pickFresh(pool, lastText),
        mood: "happy",
        targetId: "galeri",
        route: "/galeri",
      };
    }
    case "services": {
      const list = context.servicesTitles?.slice(0, 2).join(" dan ");
      const pool = [
        list
          ? `Pilihan yang tersedia antara lain ${list}.`
          : "Daftar produk dan layanan digital tersedia di bagian ini.",
        "Setiap kartu mengarah langsung ke tautan layanan yang aktif.",
        "Untuk kebutuhan proyek khusus, silakan lanjut ke bagian kontak setelah ini.",
      ];
      return {
        text: pickFresh(pool, lastText),
        mood: "happy",
        targetId: "services",
      };
    }
    case "contact": {
      const pool = [
        "Silakan buka profil Instagram @nfs_ky07 melalui tombol pada perangkat di bawah.",
        "Ruang ini terbuka untuk ide proyek, diskusi kreatif, dan kerja sama.",
        "Kirim pesan lewat Instagram untuk respons tercepat.",
      ];
      return {
        text: pickFresh(pool, lastText),
        mood: "wink",
        targetId: "contact",
      };
    }
  }
}
