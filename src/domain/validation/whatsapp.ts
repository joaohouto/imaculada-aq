const WHATSAPP_URL_REGEX = /^https:\/\/wa\.me\/\d{12,13}$/;

export function isValidWhatsAppUrl(url: string): boolean {
  return WHATSAPP_URL_REGEX.test(url.trim());
}

export function isWhatsAppDomainUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    return (
      parsed.hostname === "wa.me" ||
      parsed.hostname === "www.wa.me" ||
      parsed.hostname === "api.whatsapp.com"
    );
  } catch {
    return false;
  }
}
