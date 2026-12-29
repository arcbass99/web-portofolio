import { fetchAllSiteContent } from "../lib/content-queries";
import { getErrorMessage } from "../lib/errors";
import { getHomeFeaturedPortfolios, pickClapsForItems } from "../lib/gallery";
import { getPublicClaps } from "../lib/redis";
import type {
  AboutMe,
  PortfolioItem,
  ProfileHighlight,
  ServiceItem,
  SocialLink,
} from "../types/content";
import { LandingPageClient } from "../components/public/LandingPageClient";

export const revalidate = 30;

type PublicData = {
  about: AboutMe | null;
  socials: SocialLink[];
  portfolios: PortfolioItem[];
  totalGalleryCount: number;
  initialClaps: Record<string, number>;
  services: ServiceItem[];
  highlights: ProfileHighlight[];
  publicError: string | null;
};

async function getPublicData(): Promise<PublicData> {
  try {
    const [content, allClaps] = await Promise.all([
      fetchAllSiteContent(),
      getPublicClaps(),
    ]);

    const featuredPortfolios = getHomeFeaturedPortfolios(content.portfolios);

    return {
      about: content.about,
      socials: content.socials,
      portfolios: featuredPortfolios,
      totalGalleryCount: content.portfolios.length,
      initialClaps: pickClapsForItems(featuredPortfolios, allClaps),
      services: content.services,
      highlights: content.highlights,
      publicError: null,
    };
  } catch (error) {
    return {
      about: null,
      socials: [],
      portfolios: [],
      totalGalleryCount: 0,
      initialClaps: {},
      services: [],
      highlights: [],
      publicError: getErrorMessage(
        error,
        "Data belum berhasil dimuat sepenuhnya.",
      ),
    };
  }
}

export default async function LandingPage() {
  const publicData = await getPublicData();

  return <LandingPageClient {...publicData} />;
}
