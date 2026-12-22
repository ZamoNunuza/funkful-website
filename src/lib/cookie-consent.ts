export const COOKIE_CONSENT_STORAGE_KEY = "funkful-cookie-consent-v1";
export const COOKIE_CONSENT_VERSION = 1;

export type ConsentCategory = "analytics" | "marketing";

export interface CookieConsent {
  version: number;
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  updatedAt: string;
}

export function readCookieConsent(): CookieConsent | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
    if (!raw) return null;
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object") return null;
    const consent = value as Partial<CookieConsent>;
    if (consent.version !== COOKIE_CONSENT_VERSION || typeof consent.analytics !== "boolean" || typeof consent.marketing !== "boolean") return null;
    return {
      version: COOKIE_CONSENT_VERSION,
      necessary: true,
      analytics: consent.analytics,
      marketing: consent.marketing,
      updatedAt: typeof consent.updatedAt === "string" ? consent.updatedAt : "",
    };
  } catch {
    return null;
  }
}

export function hasConsent(category: ConsentCategory): boolean {
  return readCookieConsent()?.[category] === true;
}

export function saveCookieConsent(consent: Pick<CookieConsent, "analytics" | "marketing">): CookieConsent {
  const value: CookieConsent = {
    version: COOKIE_CONSENT_VERSION,
    necessary: true,
    analytics: consent.analytics,
    marketing: consent.marketing,
    updatedAt: new Date().toISOString(),
  };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify(value));
    } catch {
      // The active page still honours the choice; browser storage may be blocked.
    }
    if (typeof document !== "undefined") {
      document.querySelectorAll<HTMLScriptElement>("script[data-consent-category]").forEach((script) => {
        const category = script.dataset.consentCategory;
        if ((category === "analytics" && !value.analytics) || (category === "marketing" && !value.marketing)) {
          script.remove();
        }
      });
    }
    window.dispatchEvent(new CustomEvent("funkful:consent-changed", { detail: value }));
  }
  return value;
}

/** Load a third-party script only after the matching optional consent is recorded. */
export function loadConsentScript(category: ConsentCategory, src: string, id: string): HTMLScriptElement | null {
  if (typeof document === "undefined" || !hasConsent(category)) return null;
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(src);
  } catch {
    return null;
  }
  if (parsedUrl.protocol !== "https:") return null;
  const existing = document.getElementById(id);
  if (existing instanceof HTMLScriptElement) return existing;
  const script = document.createElement("script");
  script.id = id;
  script.src = parsedUrl.toString();
  script.async = true;
  script.dataset.consentCategory = category;
  document.head.appendChild(script);
  return script;
}
