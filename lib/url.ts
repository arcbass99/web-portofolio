export const isProtocolUrl = (url?: string | null): boolean =>
  Boolean(url && (url.startsWith("mailto:") || url.startsWith("tel:")));

export const isExternalHref = (url?: string | null): boolean =>
  Boolean(
    url &&
      (url.startsWith("http://") ||
        url.startsWith("https://") ||
        isProtocolUrl(url)),
  );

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
    const parsedUrl = new URL(url);
    return (
      parsedUrl.protocol === "http:" ||
      parsedUrl.protocol === "https:" ||
      parsedUrl.protocol === "mailto:" ||
      parsedUrl.protocol === "tel:"
    );
  } catch {
    return false;
  }
};
