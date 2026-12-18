import { describe, it, expect } from "vitest";
import { resolveLocaleRedirect } from "./locale-redirect";

describe("resolveLocaleRedirect", () => {
  it("redirects /blog to /en/blog", () => {
    expect(resolveLocaleRedirect("/blog", "blog")).toBe("/en/blog");
  });

  it("redirects /privacy to /en/privacy", () => {
    expect(resolveLocaleRedirect("/privacy", "privacy")).toBe("/en/privacy");
  });

  it("redirects unsupported locales to their English equivalent", () => {
    expect(resolveLocaleRedirect("/de/", "de")).toBe("/en/");
  });

  it("keeps the path when redirecting an unsupported locale subpage", () => {
    expect(resolveLocaleRedirect("/de/blog", "de")).toBe("/en/blog");
  });

  it("leaves supported locales untouched", () => {
    expect(resolveLocaleRedirect("/es/blog", "es")).toBeNull();
    expect(resolveLocaleRedirect("/en/privacy", "en")).toBeNull();
  });

  it("leaves locale-less non-route paths untouched", () => {
    expect(resolveLocaleRedirect("/", undefined)).toBeNull();
    expect(resolveLocaleRedirect("/admin/login", undefined)).toBeNull();
  });
});
