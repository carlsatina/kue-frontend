// Share links, invites and password resets carry a bearer token in the URL.
// Anything sent to a third party (error reports, analytics) is masked first.
const TOKEN_PATH =
  /\/(p|fees|q|join|g|invite|assistant-invite|fees-session|group-invite|session-invite|player|queue|invites)\/(?![:])[^/?#]+/g;
const TOKEN_QUERY = /([?&]token=)[^&#]*/gi;

export function scrubUrl(url) {
  if (typeof url !== "string") return url;
  return url.replace(TOKEN_PATH, "/$1/:token").replace(TOKEN_QUERY, "$1[redacted]");
}
