import type { SupportedLanguage } from "../i18n/i18n";

export const SUPPORTED_LANGUAGES: SupportedLanguage[] = ["en", "es", "fr"];

const LOCALE_LESS_ROUTES = ["blog", "privacy"];
const LOCALE_PATTERN = /^[a-z]{2}$/;

export function resolveLocaleRedirect(
  pathname: string,
  firstSegment?: string,
): string | null {
  if (!firstSegment) return null;
  if (SUPPORTED_LANGUAGES.includes(firstSegment as SupportedLanguage)) return null;

  if (LOCALE_LESS_ROUTES.includes(firstSegment)) {
    return `/en${pathname}`;
  }

  if (LOCALE_PATTERN.test(firstSegment)) {
    const [, ...rest] = pathname.split("/").filter(Boolean);
    return `/en${rest.length ? `/${rest.join("/")}` : "/"}`;
  }

  return "/404";
}
