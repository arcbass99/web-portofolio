import type { SocialLink } from "../types/content";

export type PrimaryContactInfo = {
  href: string;
  label: string;
  isExternal: boolean;
};

const classifyContact = (
  social: SocialLink,
): { priority: number; label: string } => {
  const title = social.title?.toLowerCase() || "";
  const url = social.url?.toLowerCase() || "";

  if (
    title.includes("whatsapp") ||
    /\bwa\b/.test(title) ||
    url.includes("wa.me") ||
    url.includes("whatsapp.com")
  ) {
    return { priority: 1, label: "Hubungi via WhatsApp" };
  }

  if (
    title.includes("email") ||
    title.includes("mail") ||
    url.includes("mailto:")
  ) {
    return { priority: 2, label: "Kirim Email" };
  }

  if (
    title.includes("instagram") ||
    /\big\b/.test(title) ||
    url.includes("instagram.com")
  ) {
    return { priority: 3, label: "Hubungi via Instagram" };
  }

  return { priority: 10, label: "Hubungi Saya" };
};

/**
 * Picks the highest-priority social link for primary CTA / footer contact buttons.
 */
export function resolvePrimaryContact(
  socials: SocialLink[],
  fallbackHref = "#track-record",
): PrimaryContactInfo {
  const ranked = socials
    .filter((social) => Boolean(social.url?.trim()))
    .map((social) => ({ social, meta: classifyContact(social) }))
    .sort((first, second) => first.meta.priority - second.meta.priority);

  const best = ranked[0];
  if (!best) {
    return { href: fallbackHref, label: "Jelajahi Profil", isExternal: false };
  }

  return {
    href: best.social.url!.trim(),
    label: best.meta.label,
    isExternal: true,
  };
}
