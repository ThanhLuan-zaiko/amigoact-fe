// The client address the Next.js server passes on to the backend for its
// per-address rate limits.
//
// Next.js keeps an X-Forwarded-For header that the browser sent and only fills it
// in when it is missing, so every entry but the last can be forged by the client.
// The last one is the address our own reverse proxy appended (or set), which is
// why the app must run behind one (see docs/authentication.md). The mobile
// gateway reads the header the same way.

const MAX_LENGTH = 64;
const ADDRESS = /^[0-9A-Fa-f:.]+$/;

export function lastForwardedFor(header: string | null): string | null {
  const last = header?.split(",").at(-1)?.trim() ?? "";
  if (!last || last.length > MAX_LENGTH || !ADDRESS.test(last)) {
    return null;
  }
  return last;
}
