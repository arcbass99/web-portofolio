import type {
  AboutMe,
  PortfolioItem,
  ProfileHighlight,
  ServiceItem,
  SocialLink,
} from "../types/content";
import { supabase } from "./supabase";

export type SiteContentData = {
  about: AboutMe | null;
  socials: SocialLink[];
  portfolios: PortfolioItem[];
  services: ServiceItem[];
  highlights: ProfileHighlight[];
};

/**
 * Fetches all 5 core portfolio content tables in parallel from Supabase.
 * Used identically by both the public landing page and the admin dashboard.
 */
export async function fetchAllSiteContent(): Promise<SiteContentData> {
  const [aboutRes, socialRes, portRes, servRes, highlightRes] =
    await Promise.all([
      supabase.from("about_me").select("*").maybeSingle(),
      supabase.from("social_links").select("*"),
      supabase
        .from("portfolio")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false }),
      supabase
        .from("services")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("id", { ascending: true }),
      supabase
        .from("profile_highlights")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("id", { ascending: true }),
    ]);

  if (aboutRes.error) throw aboutRes.error;
  if (socialRes.error) throw socialRes.error;
  if (portRes.error) throw portRes.error;
  if (servRes.error) throw servRes.error;
  if (highlightRes.error) throw highlightRes.error;

  return {
    about: aboutRes.data as AboutMe | null,
    socials: (socialRes.data || []) as SocialLink[],
    portfolios: (portRes.data || []) as PortfolioItem[],
    services: (servRes.data || []) as ServiceItem[],
    highlights: (highlightRes.data || []) as ProfileHighlight[],
  };
}
