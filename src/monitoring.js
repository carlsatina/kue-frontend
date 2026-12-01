// Error reporting to GlitchTip (Sentry-protocol compatible).
// Does nothing unless VITE_SENTRY_DSN is set at build time.
import * as Sentry from "@sentry/vue";
import { Capacitor } from "@capacitor/core";
import { scrubUrl } from "./utils/scrubUrl.js";

export function initMonitoring(app, router) {
  const dsn = import.meta.env.VITE_SENTRY_DSN;
  if (!dsn) return;

  const tracesSampleRate = Number(import.meta.env.VITE_SENTRY_TRACES_SAMPLE_RATE) || 0;

  Sentry.init({
    app,
    dsn,
    environment: import.meta.env.VITE_SENTRY_ENVIRONMENT || import.meta.env.MODE,
    release: `kue-frontend@${__APP_VERSION__}`,
    sendDefaultPii: false,
    integrations: tracesSampleRate > 0 ? [Sentry.browserTracingIntegration({ router })] : [],
    tracesSampleRate,
    // Never add sentry-trace/baggage headers to API calls: the backend's CORS
    // allow-list doesn't include them, so every request would fail preflight.
    tracePropagationTargets: [],
    beforeSend(event) {
      if (event.request?.url) event.request.url = scrubUrl(event.request.url);
      if (event.request?.headers?.Referer) {
        event.request.headers.Referer = scrubUrl(event.request.headers.Referer);
      }
      if (event.transaction) event.transaction = scrubUrl(event.transaction);
      return event;
    },
    beforeBreadcrumb(crumb) {
      const d = crumb.data;
      if (d) {
        if (d.url) d.url = scrubUrl(d.url);
        if (d.from) d.from = scrubUrl(d.from);
        if (d.to) d.to = scrubUrl(d.to);
      }
      return crumb;
    }
  });

  Sentry.setTag("platform", Capacitor.getPlatform());
}
