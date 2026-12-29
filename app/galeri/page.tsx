import type { Metadata } from "next";
import { supabase } from "../../lib/supabase";
import { getErrorMessage } from "../../lib/errors";
import { pickClapsForItems } from "../../lib/gallery";
import { getPublicClaps } from "../../lib/redis";
import type { AboutMe, PortfolioItem } from "../../types/content";
import { GalleryArchiveClient } from "../../components/public/GalleryArchiveClient";

export const revalidate = 30;

export const metadata: Metadata = {
  title: "Galeri",
  description:
    "Arsip lengkap karya, proyek, dan dokumentasi kegiatan I'm Nafis.",
};

type GaleriPageData = {
  items: PortfolioItem[];
  bannerUrl: string;
  highlightsCount: number;
  servicesCount: number;
  initialClaps: Record<string, number>;
  publicError: string | null;
};

async function getGaleriPageData(): Promise<GaleriPageData> {
  try {
    const [aboutRes, portRes, servCountRes, hlCountRes, claps] =
      await Promise.all([
        supabase.from("about_me").select("banner_url").maybeSingle(),
        supabase
          .from("portfolio")
          .select("*")
          .order("sort_order", { ascending: true })
          .order("created_at", { ascending: false }),
        supabase.from("services").select("id", { count: "exact", head: true }),
        supabase
          .from("profile_highlights")
          .select("id", { count: "exact", head: true }),
        getPublicClaps(),
      ]);

    if (aboutRes.error) throw aboutRes.error;
    if (portRes.error) throw portRes.error;
    if (servCountRes.error) throw servCountRes.error;
    if (hlCountRes.error) throw hlCountRes.error;

    const about = aboutRes.data as Pick<AboutMe, "banner_url"> | null;
    const items = (portRes.data || []) as PortfolioItem[];

    return {
      items,
      bannerUrl: about?.banner_url || "",
      highlightsCount: hlCountRes.count ?? 0,
      servicesCount: servCountRes.count ?? 0,
      initialClaps: pickClapsForItems(items, claps),
      publicError: null,
    };
  } catch (error) {
    return {
      items: [],
      bannerUrl: "",
      highlightsCount: 0,
      servicesCount: 0,
      initialClaps: {},
      publicError: getErrorMessage(
        error,
        "Data galeri belum berhasil dimuat sepenuhnya.",
      ),
    };
  }
}

export default async function GaleriPage() {
  const data = await getGaleriPageData();

  return <GalleryArchiveClient {...data} />;
}
