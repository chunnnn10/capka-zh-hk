import manifest from "../../../public/manifest.json";
import { defaultLocale, isLocale } from "@/i18n/config";
import { getTranslator } from "@/lib/i18n/translator";

// Manifest requests may be anonymous. Use the language already resolved by the
// layout and keep the installed app's ID, share target and file handlers intact.
export function GET(request: Request) {
  const lang = new URL(request.url).searchParams.get("lang");
  const locale = isLocale(lang) ? lang : defaultLocale;
  const t = getTranslator(locale, "common");
  return Response.json(
    { ...manifest, lang: locale, description: t("appDescription") },
    { headers: { "content-type": "application/manifest+json; charset=utf-8" } },
  );
}
