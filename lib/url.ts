export const isProtocolUrl = (url?: string | null): boolean => {
  if (!url) return false;
  const normalized = url.trim().toLowerCase();
  return normalized.startsWith("mailto:") || normalized.startsWith("tel:");
};

export const isExternalHref = (url?: string | null): boolean => {
  if (!url) return false;
  const normalized = url.trim().toLowerCase();
  return (
    normalized.startsWith("http://") ||
    normalized.startsWith("https://") ||
    isProtocolUrl(normalized)
  );
};

export const normalizeExternalUrl = (url: string) => {
  const trimmedUrl = url.trim();

  if (!trimmedUrl) return "";

  if (isExternalHref(trimmedUrl)) {
    return trimmedUrl;
  }

  // If user enters an email address directly (e.g. name@domain.com)
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedUrl)) {
    return `mailto:${trimmedUrl}`;
  }

  return `https://${trimmedUrl}`;
};

export const isValidExternalUrl = (url: string) => {
  try {
    const parsedUrl = new URL(url.trim());
    if (parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:") {
      return Boolean(parsedUrl.hostname);
    }
    if (parsedUrl.protocol === "mailto:" || parsedUrl.protocol === "tel:") {
      return Boolean(parsedUrl.pathname.trim());
    }
    return false;
  } catch {
    return false;
  }
};

export const sanitizeHref = (
  url?: string | null,
  fallback = "#",
): string => {
  if (!url) return fallback;
  const trimmed = url.trim();
  if (!trimmed) return fallback;

  if (trimmed.startsWith("#")) {
    return trimmed;
  }

  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }

  return isValidExternalUrl(trimmed) ? trimmed : fallback;
};
