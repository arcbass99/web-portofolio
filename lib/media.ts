const DRIVE_HOSTNAMES = new Set(["drive.google.com", "docs.google.com"]);
const RAW_DRIVE_ID_PATTERN = /^[a-zA-Z0-9_-]+$/;

const isSafePassthroughUrl = (trimmed: string): boolean => {
  const lower = trimmed.toLowerCase();
  return (
    lower.startsWith("https://") ||
    lower.startsWith("http://") ||
    (trimmed.startsWith("/") && !trimmed.startsWith("//"))
  );
};

export const extractGoogleDriveId = (idOrUrl?: string | null): string | null => {
  if (!idOrUrl) return null;
  const trimmed = idOrUrl.trim();
  if (!trimmed) return null;

  const lower = trimmed.toLowerCase();
  if (lower.startsWith("http://") || lower.startsWith("https://")) {
    try {
      const parsed = new URL(trimmed);
      if (!DRIVE_HOSTNAMES.has(parsed.hostname.toLowerCase())) {
        return null;
      }
      // Pattern 1: /file/d/{id}
      const fileMatch = parsed.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
      if (fileMatch) return fileMatch[1];

      // Pattern 2: ?id={id}
      const idParam = parsed.searchParams.get("id");
      if (idParam && RAW_DRIVE_ID_PATTERN.test(idParam)) return idParam;
    } catch {
      return null;
    }
    return null;
  }

  // Only treat plain identifier tokens as raw Google Drive File IDs
  return RAW_DRIVE_ID_PATTERN.test(trimmed) ? trimmed : null;
};

export const isGoogleDriveMediaUrl = (url?: string | null): boolean =>
  Boolean(url && url.startsWith("https://drive.google.com/"));

export const formatMediaUrl = (idOrUrl?: string | null, width = 1200): string => {
  if (!idOrUrl) return "";
  const trimmed = idOrUrl.trim();
  if (!trimmed) return "";

  const driveId = extractGoogleDriveId(trimmed);
  if (driveId) {
    return `https://drive.google.com/thumbnail?sz=w${width}&id=${driveId}`;
  }

  return isSafePassthroughUrl(trimmed) ? trimmed : "";
};

export const formatVideoEmbedUrl = (idOrUrl?: string | null): string => {
  if (!idOrUrl) return "";
  const trimmed = idOrUrl.trim();
  if (!trimmed) return "";

  const driveId = extractGoogleDriveId(trimmed);
  if (driveId) {
    return `https://drive.google.com/file/d/${driveId}/preview`;
  }

  return isSafePassthroughUrl(trimmed) ? trimmed : "";
};
