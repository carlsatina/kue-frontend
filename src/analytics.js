// Umami analytics. Does nothing unless VITE_UMAMI_SRC and
// VITE_UMAMI_WEBSITE_ID are set at build time.
//
// Auto-tracking is off: pageviews are sent from the router using the route
// *pattern* ("/p/:token", "/groups/:id"), so share tokens never reach Umami
// and per-id pages aggregate into one row.
import { scrubUrl } from "./utils/scrubUrl.js";

const pending = [];
let enabled = false;

function send(fn) {
  if (!enabled) return;
  if (window.umami) fn(window.umami);
  else pending.push(fn); // script still loading
}

export function initAnalytics(router) {
  const src = import.meta.env.VITE_UMAMI_SRC;
  const websiteId = import.meta.env.VITE_UMAMI_WEBSITE_ID;
  if (!src || !websiteId) return;
  enabled = true;

  const s = document.createElement("script");
  s.async = true;
  s.src = src;
  s.setAttribute("data-website-id", websiteId);
  s.setAttribute("data-auto-track", "false");
  s.onload = () => {
    while (pending.length && window.umami) pending.shift()(window.umami);
  };
  document.head.appendChild(s);

  router.afterEach((to, from, failure) => {
    if (failure) return;
    const pattern = to.matched[to.matched.length - 1]?.path;
    const url = pattern || scrubUrl(to.path);
    send((umami) => umami.track((props) => ({ ...props, url, referrer: scrubUrl(props.referrer) })));
  });
}

// Custom event, e.g. trackEvent("session-created", { mode: "tournament" }).
// Keep data free of names, emails and tokens.
export function trackEvent(name, data) {
  send((umami) => umami.track(name, data));
}
