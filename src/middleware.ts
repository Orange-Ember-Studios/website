import { defineMiddleware } from "astro:middleware";
import type { SupportedLanguage } from "./i18n/i18n";
import { resolveLocaleRedirect, SUPPORTED_LANGUAGES } from "./lib/locale-redirect";
import { setRuntimeEnv } from "./lib/runtime-env";

// Headers de seguridad para TODO lo que sirve el Worker. El archivo
// public/_headers solo aplica a assets estáticos, no al HTML SSR.
const SECURITY_HEADERS: Record<string, string> = {
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
};

export const onRequest = defineMiddleware(async (context, next) => {
  const runtime = (context.locals as { runtime?: { env?: Record<string, unknown> } })
    .runtime;
  setRuntimeEnv(runtime?.env);

  const supported: SupportedLanguage[] = ["en", "es", "fr"];
  const { pathname } = context.url;

  if (pathname.startsWith("/api")) {
    return next();
  }

  if (pathname === "/") {
    const cookieLang: SupportedLanguage = context.cookies.get("x-language")
      ?.value as SupportedLanguage;
    const acceptLang = context.request.headers.get("accept-language");

    let detectedLang: SupportedLanguage = "en";

    if (cookieLang && supported.includes(cookieLang)) {
      detectedLang = cookieLang;
    } else if (acceptLang) {
      if (acceptLang.toLowerCase().includes("es")) detectedLang = "es";
      else if (acceptLang.toLowerCase().includes("fr")) detectedLang = "fr";
    }

    return context.redirect(`/${detectedLang}/`);
  }

  const { lang: pathLang } = context.params as {
    lang: SupportedLanguage;
  };

  if (pathLang && !SUPPORTED_LANGUAGES.includes(pathLang)) {
    return context.redirect(resolveLocaleRedirect(pathname, pathLang) || "/404", 302);
  }

  const cookieLang: SupportedLanguage = context.cookies.get("x-language")
    ?.value as SupportedLanguage;
  const lang =
    pathLang && supported.includes(pathLang)
      ? pathLang
      : cookieLang && supported.includes(cookieLang)
        ? cookieLang
        : "en";

  context.locals.lang = lang as SupportedLanguage;
  const response = await next();
  response.headers.set("X-Language", lang);
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) {
    if (!response.headers.has(name)) response.headers.set(name, value);
  }

  return response;
});
