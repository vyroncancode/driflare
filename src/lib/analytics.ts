/** Only accept the country code supplied by the trusted hosting proxy. Never inspect or store IPs. */
export function countryFromHostingHeaders(headers: Headers): string | null {
  const country =
    headers.get("x-vercel-ip-country") ??
    headers.get("cf-ipcountry") ??
    headers.get("cloudfront-viewer-country");
  if (!country || country.toUpperCase() === "XX") return null;
  const normalized = country.trim().toUpperCase();
  return /^[A-Z]{2}$/.test(normalized) ? normalized : null;
}

export function visitSource(referrer: string | null): string {
  if (!referrer) return "Direct";
  try {
    const url = new URL(referrer);
    if (url.hostname === "driflare.com" || url.hostname.endsWith(".driflare.com")) {
      return "Internal";
    }
    return url.hostname.replace(/^www\./, "");
  } catch {
    return "Other";
  }
}

export function referrerOrigin(referrer: string | null | undefined): string | null {
  if (!referrer) return null;
  try {
    const url = new URL(referrer);
    return url.protocol === "http:" || url.protocol === "https:" ? url.origin : null;
  } catch {
    return null;
  }
}
