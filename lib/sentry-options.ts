export const SENTRY_INIT_OPTIONS = {
  dsn:
    process.env.NEXT_PUBLIC_SENTRY_DSN ||
    "https://540a378fe3a9a6f967b8b7333754ecc0@o4511654229573632.ingest.us.sentry.io/4511654229770240",
  tracesSampleRate: process.env.NODE_ENV === "development" ? 1 : 0.1,
  enableLogs: true,
  sendDefaultPii: false,
};
