"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { StitchDotCanvas } from "../ui/StitchDotCanvas";
import { GoogleCtaButton } from "../ui/GoogleCtaButton";

type PublicFooterProps = {
  focusRing: string;
};

type BatteryManagerLike = {
  level: number;
  charging: boolean;
  addEventListener: (
    type: "levelchange" | "chargingchange",
    listener: () => void,
  ) => void;
  removeEventListener: (
    type: "levelchange" | "chargingchange",
    listener: () => void,
  ) => void;
};

type NavigatorWithBattery = Navigator & {
  getBattery?: () => Promise<BatteryManagerLike>;
};

const wibTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Jakarta",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

function subscribeWibClock(onStoreChange: () => void) {
  const intervalId = window.setInterval(onStoreChange, 15_000);
  return () => window.clearInterval(intervalId);
}

function getWibTimeSnapshot() {
  return wibTimeFormatter.format(new Date());
}

function getServerTimeSnapshot() {
  return "9:41";
}

const INSTAGRAM_USERNAME = "nfs_ky07";
const INSTAGRAM_URL = "https://www.instagram.com/nfs_ky07/";
const PROFILE_NAME = "Nafis";
const PROFILE_STATS = [
  { value: "55", label: "Postingan" },
  { value: "1k", label: "Pengikut" },
  { value: "100", label: "Mengikuti" },
] as const;

export function PublicFooter({ focusRing }: PublicFooterProps) {
  const wibTime = useSyncExternalStore(
    subscribeWibClock,
    getWibTimeSnapshot,
    getServerTimeSnapshot,
  );
  const [battery, setBattery] = useState({ level: 1, charging: false });

  useEffect(() => {
    const nav = navigator as NavigatorWithBattery;
    if (typeof nav.getBattery !== "function") return;

    let active = true;
    let manager: BatteryManagerLike | null = null;

    const syncBattery = () => {
      if (!active || !manager) return;
      const clampedLevel = Math.min(1, Math.max(0, manager.level));
      setBattery({ level: clampedLevel, charging: manager.charging });
    };

    nav
      .getBattery()
      .then((bat) => {
        if (!active) return;
        manager = bat;
        syncBattery();
        bat.addEventListener("levelchange", syncBattery);
        bat.addEventListener("chargingchange", syncBattery);
      })
      .catch(() => {
        // Fallback silently to default full battery on unsupported/blocked browsers.
      });

    return () => {
      active = false;
      if (manager) {
        manager.removeEventListener("levelchange", syncBattery);
        manager.removeEventListener("chargingchange", syncBattery);
      }
    };
  }, []);

  const batteryFillWidth = Math.max(
    1.2,
    Math.round(battery.level * 11 * 10) / 10,
  );
  const batteryFillColor = battery.charging
    ? "#34d399"
    : battery.level <= 0.2
      ? "#f87171"
      : "currentColor";

  return (
    <footer
      id="contact"
      className="relative pt-10 md:pt-14 pb-0 px-5 sm:px-6 border-t border-white/10 overflow-hidden bg-[#0b0d0e] scroll-mt-24"
    >
      {/* ── Interactive Google Stitch Dot Canvas Background ── */}
      <StitchDotCanvas spacing={26} dotSize={1.2} />

      {/* ── Content Grid (keeps negative space interactive for StitchDotCanvas) ── */}
      <div className="relative z-10 mx-auto max-w-5xl pointer-events-none grid grid-cols-1 md:grid-cols-[minmax(300px,356px)_1fr] md:grid-rows-[auto_1fr] md:gap-x-14 lg:gap-x-20">
        {/* ── Block 1: Collaboration Copy ── */}
        <div className="col-start-1 row-start-1 md:col-start-2 md:row-start-1 flex flex-col items-center md:items-start justify-start text-center md:text-left pb-7 md:pb-6 md:pt-1 pointer-events-auto">
          <div className="apple-liquid-glass mb-4 rounded-full px-3.5 py-1">
            <span className="type-caption font-medium uppercase tracking-wider text-blue-300 font-body">
              Let&apos;s Connect
            </span>
          </div>

          <h2 className="font-heading font-semibold text-white type-heading tracking-tight leading-tight mb-3">
            Mari mulai kolaborasi.
          </h2>

          <p className="type-body font-body text-white/70 max-w-sm md:max-w-md leading-relaxed">
            Punya ide proyek, diskusi kreatif, atau peluang kerja sama? Mari
            diskusikan bersama.
          </p>
        </div>

        {/* ── Block 2: Editorial Glass Half-Phone Mockup ── */}
        <div className="col-start-1 row-start-2 md:col-start-1 md:row-start-1 md:row-span-2 flex justify-center md:justify-start items-end pointer-events-auto">
          <motion.div
            data-footer-phone="true"
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-[312px] sm:max-w-[336px] md:max-w-[356px]"
          >
            {/* Subtle Ambient Glow behind Phone Top */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-x-6 -top-8 h-40 bg-[radial-gradient(ellipse_at_top,rgba(96,165,250,0.13),rgba(168,85,247,0.06)_45%,transparent_72%)] blur-2xl"
            />

            {/* Layer 1: Outer Titanium Chassis Rim */}
            <div className="relative rounded-t-[2.5rem] sm:rounded-t-[3rem] p-[1.5px] pb-0 bg-[linear-gradient(180deg,#525864_0%,#2b2f38_18%,#1a1d23_55%,#121418_100%)] shadow-[0_-24px_64px_-16px_rgba(0,0,0,0.95),0_-4px_20px_-4px_rgba(0,0,0,0.75)]">
              {/* Specular Top-Edge Highlight */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-9 sm:inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-white/65 to-transparent"
              />

              {/* Machined Side Hardware Buttons */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-[3px] top-[62px] sm:top-[68px] h-5 w-[2.5px] rounded-l-[2px] bg-[linear-gradient(180deg,#545a66_0%,#343942_55%,#1f2329_100%)]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-[3px] top-[90px] sm:top-[98px] h-9 w-[2.5px] rounded-l-[2px] bg-[linear-gradient(180deg,#4e5460_0%,#2f343d_55%,#1c2026_100%)]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-[3px] top-[130px] sm:top-[142px] h-9 w-[2.5px] rounded-l-[2px] bg-[linear-gradient(180deg,#444a55_0%,#292d36_55%,#191c22_100%)]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-[3px] top-[102px] sm:top-[112px] h-14 w-[2.5px] rounded-r-[2px] bg-[linear-gradient(180deg,#4e5460_0%,#2f343d_55%,#1c2026_100%)]"
              />

              {/* Layer 2: Deep Glossy Black Glass Bezel */}
              <div className="relative rounded-t-[38.5px] sm:rounded-t-[46.5px] bg-[#040506] px-[7px] pt-[7px] sm:px-[9px] sm:pt-[9px] pb-0 shadow-[inset_0_1px_1px_rgba(255,255,255,0.14),inset_0_0_12px_rgba(0,0,0,0.95)]">
                {/* Micro Earpiece Speaker Slit */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 -translate-x-1/2 top-[2.5px] sm:top-[3px] h-[2px] sm:h-[2.5px] w-9 sm:w-11 rounded-full bg-white/[0.09]"
                />

                {/* Layer 3: Inner OLED Display Glass */}
                <div className="relative rounded-t-[31.5px] sm:rounded-t-[37.5px] bg-[#0d0f12] overflow-hidden border-t border-x border-white/[0.06] px-4 sm:px-5 pt-2.5 sm:pt-3 pb-[calc(6.75rem+env(safe-area-inset-bottom))] md:pb-12">
                  {/* Diagonal Studio Glass Sheen */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.05)_0%,rgba(255,255,255,0.012)_26%,transparent_50%)]"
                  />

                  {/* Realistic Monochrome Status Bar + Dynamic Island */}
                  <div
                    aria-hidden="true"
                    className="relative z-10 grid grid-cols-[1fr_auto_1fr] items-center mb-4 sm:mb-5 px-1"
                  >
                    <span className="font-body font-medium type-micro tabular-nums text-white/55 tracking-tight">
                      {wibTime}
                    </span>

                    <div className="h-[17px] sm:h-[20px] w-[72px] sm:w-[86px] rounded-full bg-[#020304] ring-1 ring-white/[0.06] shadow-[inset_0_1px_2px_rgba(0,0,0,0.9)] flex items-center justify-end pr-2">
                      <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-[radial-gradient(circle_at_35%_35%,#253654,#090d16_65%,#020304)] ring-1 ring-white/[0.08]" />
                    </div>

                    <div className="flex items-center justify-end gap-1.5 text-white/50">
                      <svg
                        width="13"
                        height="9"
                        viewBox="0 0 13 9"
                        fill="currentColor"
                      >
                        <rect x="0" y="6" width="2" height="3" rx="0.6" />
                        <rect x="3.5" y="4" width="2" height="5" rx="0.6" />
                        <rect x="7" y="2" width="2" height="7" rx="0.6" />
                        <rect x="10.5" y="0" width="2" height="9" rx="0.6" />
                      </svg>
                      <svg
                        width="18"
                        height="9"
                        viewBox="0 0 18 9"
                        fill="none"
                      >
                        <rect
                          x="0.5"
                          y="0.5"
                          width="14.5"
                          height="8"
                          rx="2"
                          stroke="currentColor"
                          strokeOpacity="0.65"
                        />
                        <rect
                          x="2"
                          y="2"
                          width={batteryFillWidth}
                          height="5"
                          rx="1"
                          fill={batteryFillColor}
                        />
                        <path
                          d="M16.5 3v3"
                          stroke="currentColor"
                          strokeOpacity="0.55"
                          strokeWidth="1.2"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>
                  </div>

                  {/* Top Bar: App Header Username (non-interactive) */}
                  <p className="relative z-10 font-heading font-semibold text-white/90 type-body tracking-tight mb-4 sm:mb-5">
                    @{INSTAGRAM_USERNAME}
                  </p>

                  {/* Profile Identity + Stats Row */}
                  <div className="relative z-10 flex items-center gap-3.5 sm:gap-4 mb-5 sm:mb-6">
                    <div className="group/avatar relative shrink-0 rounded-full">
                      <div className="rounded-full p-[2px] sm:p-[2.5px] bg-[conic-gradient(from_210deg,#f9ce34,#ee2a7b,#9b51e0,#6228d7,#f9ce34)] shadow-[0_0_20px_-4px_rgba(238,42,123,0.38)]">
                        <div className="rounded-full bg-[#0d0f12] p-[2px] sm:p-[2.5px]">
                          <div className="relative w-[56px] h-[56px] sm:w-[68px] sm:h-[68px] rounded-full overflow-hidden bg-[#181b20]">
                            <Image
                              src="/footerpp.webp"
                              alt="Foto profil Nafis"
                              width={136}
                              height={136}
                              quality={82}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="font-heading font-semibold text-white type-subheading leading-tight tracking-tight mb-2 truncate">
                        {PROFILE_NAME}
                      </p>
                      <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                        {PROFILE_STATS.map((stat) => (
                          <div key={stat.label} className="flex flex-col min-w-0">
                            <span className="font-heading font-semibold text-white type-body-sm tabular-nums leading-tight">
                              {stat.value}
                            </span>
                            <span className="font-body text-white/50 type-micro leading-tight mt-0.5 truncate">
                              {stat.label}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Single Instagram Entry Point */}
                  <div className="relative z-10">
                    <GoogleCtaButton
                      href={INSTAGRAM_URL}
                      ariaLabel="Kunjungi Instagram nfs_ky07"
                      variant="dark"
                      size="sm"
                      focusRing={focusRing}
                      className="w-full py-0.5"
                    >
                      <span>Kunjungi Instagram</span>
                      <ArrowUpRight
                        size={14}
                        className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </GoogleCtaButton>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* ── Block 3: Copyright & Admin Console ── */}
        <div className="relative z-10 col-start-1 row-start-2 self-end md:col-start-2 md:row-start-2 md:self-start w-full max-w-[312px] sm:max-w-[336px] md:max-w-none mx-auto md:mx-0 px-6 sm:px-[30px] md:px-0 pointer-events-auto">
          <div className="border-t border-white/10 pt-4 pb-[calc(1.25rem+env(safe-area-inset-bottom))] md:pt-5 md:pb-6 flex flex-col lg:flex-row items-center md:items-start lg:items-center justify-between gap-1.5 md:gap-2 text-center md:text-left">
            <p className="type-body-sm font-body text-white/50 leading-relaxed">
              © {new Date().getFullYear()}
              <span aria-hidden="true" className="mx-1.5 text-white/30">
                ·
              </span>
              I&apos;m Nafis. Dibuat dengan presisi.
            </p>
            <Link
              href="/admin/login"
              className={`type-caption font-body text-white/35 hover:text-white/75 transition-colors uppercase tracking-wider font-medium rounded-sm ${focusRing}`}
            >
              Admin Console
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
