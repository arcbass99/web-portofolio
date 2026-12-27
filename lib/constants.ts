export const SITE_URL = "https://im-nafis.vercel.app";

export const PUBLIC_FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent";

export const ADMIN_FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900";

export type PublicNavItem = {
  id: string;
  label: string;
};

export function getPublicNavItems(
  highlightsCount: number,
  servicesCount: number,
  currentPage: "home" | "galeri" = "home",
): PublicNavItem[] {
  return [
    { id: "home", label: "Profil" },
    ...(highlightsCount > 0 || currentPage === "galeri"
      ? [{ id: "track-record", label: "Track Record" }]
      : []),
    { id: "galeri", label: "Galeri" },
    ...(servicesCount > 0 || currentPage === "galeri"
      ? [{ id: "services", label: "Layanan" }]
      : []),
  ];
}
