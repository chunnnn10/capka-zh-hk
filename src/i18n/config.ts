/**
 * Single source of truth for the supported locales.
 *
 * Capka runs without locale-based URL routing: there is no `/[locale]` segment
 * and no middleware. The active locale is resolved per request (see `locale.ts`)
 * and English is the default — message keys in the codebase are English.
 */
export const locales = ["en", "uk", "zh-HK"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

/** Human-readable names for the language switcher (in their own language). */
export const localeNames: Record<Locale, string> = {
  en: "English",
  uk: "Українська",
  "zh-HK": "繁體中文（香港）",
};

const dateLocales: Record<Locale, string> = {
  en: "en-US",
  uk: "uk-UA",
  "zh-HK": "zh-HK",
};

export function dateLocale(locale?: string): string {
  return dateLocales[matchLanguageTag(locale) ?? defaultLocale];
}

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (locales as readonly string[]).includes(value);
}

/** Resolve a BCP-47 language tag used by both browsers and Telegram. */
export function matchLanguageTag(value: string | null | undefined): Locale | null {
  if (!value) return null;
  const tag = value.trim().toLowerCase().replace(/_/g, "-");
  const [primary, variant, region] = tag.split("-");
  if (isLocale(primary)) return primary;
  if (primary !== "zh") return null;

  // Only inspect the script or region, not private-use or extension subtags.
  if (variant === "hans" || region === "hans") return null;
  return variant === "hant" || ["hk", "tw", "mo"].includes(variant) ? "zh-HK" : null;
}

/**
 * Pick the best supported locale from an `Accept-Language` header.
 * Returns `null` when nothing matches, so the caller can fall back.
 */
export function matchAcceptLanguage(header: string | null | undefined): Locale | null {
  if (!header) return null;
  const ranked = header
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.find((p) => p.trim().toLowerCase().startsWith("q="));
      const weight = q ? Number.parseFloat(q.trim().slice(2)) : 1;
      return { tag, weight: Number.isNaN(weight) ? 0 : weight };
    })
    .sort((a, b) => b.weight - a.weight);

  for (const { tag, weight } of ranked) {
    if (weight <= 0) continue;
    const locale = matchLanguageTag(tag);
    if (locale) return locale;
  }
  return null;
}
