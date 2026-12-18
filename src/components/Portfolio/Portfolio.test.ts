import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { flushPromises, mount } from "@vue/test-utils";
import Portfolio from "./Portfolio.vue";

const PROJECTS = [
  {
    id: "p1",
    title: "Project One",
    description: "First",
    category: "Game",
    status: "Available Now",
    image: "/one.png",
    link: "/one",
    isExternal: false,
  },
  {
    id: "p2",
    title: "Project Two",
    description: "Second",
    category: "Web",
    status: "Coming Soon",
    image: "/two.png",
    link: "#",
    isExternal: false,
  },
];

describe("Portfolio cache to render", () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    sessionStorage.clear();
  });

  it("renders the cached projects array on a warm sessionStorage visit", async () => {
    sessionStorage.setItem(
      "portfolio:es",
      JSON.stringify({ ts: Date.now(), list: PROJECTS }),
    );
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const wrapper = mount(Portfolio, { props: { lang: "es" } });
    await flushPromises();

    expect(fetchMock).not.toHaveBeenCalled();
    expect(wrapper.findAll("a.group")).toHaveLength(PROJECTS.length);
    expect(wrapper.text()).toContain("Project One");
    expect(wrapper.text()).toContain("Project Two");
  });

  it("fetches and caches when there is no cache entry", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({ ok: true, status: 200, json: async () => PROJECTS })),
    );

    const wrapper = mount(Portfolio, { props: { lang: "es" } });
    await flushPromises();

    expect(wrapper.findAll("a.group")).toHaveLength(PROJECTS.length);
    const stored = JSON.parse(sessionStorage.getItem("portfolio:es") || "null");
    expect(stored.list).toHaveLength(PROJECTS.length);
  });

  it("ignores an expired cache entry and refetches", async () => {
    sessionStorage.setItem(
      "portfolio:es",
      JSON.stringify({ ts: Date.now() - 11 * 60 * 1000, list: PROJECTS }),
    );
    const fetchMock = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => [PROJECTS[0]],
    }));
    vi.stubGlobal("fetch", fetchMock);

    const wrapper = mount(Portfolio, { props: { lang: "es" } });
    await flushPromises();

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(wrapper.findAll("a.group")).toHaveLength(1);
  });
});
