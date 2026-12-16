import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { act } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CHALLENGE_PRICE_ILS, copy } from "@/content/copy.he";
import { META_CONSENT_KEY, META_SCRIPT_URL } from "@/lib/meta/pixel";
import { MetaPixel } from "./MetaPixel";

type W = Window & { fbq?: { queue: unknown[][] }; _fbq?: unknown; clarity?: { q?: unknown[][] } };
const P = copy.landing.pixel;
const calls = () => (window as W).fbq?.queue ?? [];
const scripts = () => Array.from(document.head.querySelectorAll(`script[src="${META_SCRIPT_URL}"]`));

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  delete (window as W).fbq;
  delete (window as W)._fbq;
  delete (window as W).clarity;
  document.head.querySelectorAll('script[src^="https://www.clarity.ms/"]').forEach((s) => s.remove());
  scripts().forEach((s) => s.remove());
  document.body.innerHTML = "";
});

describe("MetaPixel", () => {
  it("notice mode: loads the pixel once, sends PageView with autoConfig off, and shows the banner", () => {
    render(<MetaPixel pixelId="123456789" mode="notice" value={CHALLENGE_PRICE_ILS} />);
    expect(scripts()).toHaveLength(1);
    expect(calls()).toEqual([
      ["set", "autoConfig", false, "123456789"],
      ["init", "123456789"],
      ["consent", "grant"],
      ["track", "PageView"],
    ]);
    expect(screen.getByRole("region", { name: P.region })).toHaveTextContent(P.tools.meta);
    expect(screen.getByRole("region", { name: P.region })).not.toHaveTextContent("Clarity");
    expect(document.documentElement.dataset.pixelBanner).toBe("open");
  });

  it("sends InitiateCheckout only for signup links (/go/challenge)", () => {
    render(
      <>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- כמו כפתורי ההרשמה בדף (קישור יציאה רגיל) */}
        <a href="/go/challenge">join</a>
        <a href="/login">login</a>
        <MetaPixel pixelId="123456789" mode="notice" value={CHALLENGE_PRICE_ILS} />
      </>,
    );
    fireEvent.click(screen.getByText("login"));
    fireEvent.click(screen.getByText("join"));
    const tracked = calls().filter((c) => c[0] === "track");
    expect(tracked).toHaveLength(2);
    expect(tracked[0]).toEqual(["track", "PageView"]);
    const [, name, data, opts] = tracked[1] as [string, string, unknown, { eventID: string }];
    expect(name).toBe("InitiateCheckout");
    expect(data).toEqual({ value: CHALLENGE_PRICE_ILS, currency: "ILS" });
    expect(opts.eventID).toMatch(/^[0-9a-f-]{36}$/);
    // the same id goes to the server (/go → Conversions API) for deduplication
    expect(screen.getByText("join").getAttribute("href")).toBe(`/go/challenge?eid=${opts.eventID}`);
    expect(screen.getByText("login").getAttribute("href")).toBe("/login");
  });

  it("after 'no thanks' a signup click gets no event id (so the server sends nothing either)", () => {
    render(
      <>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- כמו כפתורי ההרשמה בדף */}
        <a href="/go/challenge">join</a>
        <MetaPixel pixelId="123456789" mode="notice" value={CHALLENGE_PRICE_ILS} />
      </>,
    );
    fireEvent.click(screen.getByRole("button", { name: P.decline }));
    fireEvent.click(screen.getByText("join"));
    expect(screen.getByText("join").getAttribute("href")).toBe("/go/challenge");
  });

  it("'no thanks' revokes, remembers, and the next visit loads nothing", () => {
    const { unmount } = render(<MetaPixel pixelId="123456789" mode="notice" value={CHALLENGE_PRICE_ILS} />);
    fireEvent.click(screen.getByRole("button", { name: P.decline }));
    expect(calls().at(-1)).toEqual(["consent", "revoke"]);
    expect(window.localStorage.getItem(META_CONSENT_KEY)).toBe("denied");
    expect(screen.queryByRole("region")).toBeNull();
    expect(document.documentElement.dataset.pixelBanner).toBeUndefined();
    unmount();
    delete (window as W).fbq;
    scripts().forEach((s) => s.remove());
    render(<MetaPixel pixelId="123456789" mode="notice" value={CHALLENGE_PRICE_ILS} />);
    expect(scripts()).toHaveLength(0);
    expect((window as W).fbq).toBeUndefined();
    expect(screen.queryByRole("region")).toBeNull();
  });

  it("optin mode: nothing loads until 'accept'", () => {
    render(<MetaPixel pixelId="123456789" mode="optin" value={CHALLENGE_PRICE_ILS} />);
    expect(scripts()).toHaveLength(0);
    expect(screen.getByRole("region")).toHaveTextContent("אפשר להפעיל");
    fireEvent.click(screen.getByRole("button", { name: P.accept }));
    expect(scripts()).toHaveLength(1);
    expect(calls()).toContainEqual(["track", "PageView"]);
    expect(window.localStorage.getItem(META_CONSENT_KEY)).toBe("granted");
  });

  it("an earlier 'accept' loads without a banner", () => {
    window.localStorage.setItem(META_CONSENT_KEY, "granted");
    render(<MetaPixel pixelId="123456789" mode="optin" value={CHALLENGE_PRICE_ILS} />);
    expect(scripts()).toHaveLength(1);
    expect(screen.queryByRole("region")).toBeNull();
  });

  it("sends ViewContent once, when the 'what you get' section scrolls into view", () => {
    let fire: ((e: { isIntersecting: boolean }[]) => void) | null = null;
    const disconnect = vi.fn();
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(cb: (e: { isIntersecting: boolean }[]) => void) {
          fire = cb;
        }
        observe() {}
        disconnect = disconnect;
      },
    );
    try {
      render(
        <>
          <section data-meta-viewcontent="">includes</section>
          <MetaPixel pixelId="123456789" mode="notice" value={CHALLENGE_PRICE_ILS} />
        </>,
      );
      const views = () => calls().filter((c) => c[1] === "ViewContent");
      act(() => fire?.([{ isIntersecting: false }]));
      expect(views()).toHaveLength(0);
      act(() => fire?.([{ isIntersecting: true }]));
      act(() => fire?.([{ isIntersecting: true }]));
      expect(views()).toEqual([
        ["track", "ViewContent", { content_name: "tsaad-challenge", content_type: "product", value: CHALLENGE_PRICE_ILS, currency: "ILS" }],
      ]);
      expect(disconnect).toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("no ViewContent after 'no thanks'", () => {
    let fire: ((e: { isIntersecting: boolean }[]) => void) | null = null;
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(cb: (e: { isIntersecting: boolean }[]) => void) {
          fire = cb;
        }
        observe() {}
        disconnect() {}
      },
    );
    try {
      render(
        <>
          <section data-meta-viewcontent="">includes</section>
          <MetaPixel pixelId="123456789" mode="notice" value={CHALLENGE_PRICE_ILS} />
        </>,
      );
      fireEvent.click(screen.getByRole("button", { name: P.decline }));
      act(() => fire?.([{ isIntersecting: true }]));
      expect(calls().filter((c) => c[1] === "ViewContent")).toHaveLength(0);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("leaving the page stops the pixel", () => {
    const { unmount } = render(<MetaPixel pixelId="123456789" mode="notice" value={CHALLENGE_PRICE_ILS} />);
    unmount();
    expect(calls().at(-1)).toEqual(["consent", "revoke"]);
  });

  describe("Microsoft Clarity", () => {
    const clarityScripts = () => document.head.querySelectorAll('script[src="https://www.clarity.ms/tag/zl35x0m4al"]');
    const cq = () => (window as W).clarity?.q ?? [];

    it("loads with the pixel under the same banner, and the banner names both", () => {
      render(<MetaPixel pixelId="123456789" clarityId="zl35x0m4al" mode="notice" value={CHALLENGE_PRICE_ILS} />);
      expect(clarityScripts()).toHaveLength(1);
      expect(cq()).toEqual([["consent"]]);
      const text = screen.getByRole("region").textContent ?? "";
      expect(text).toContain(`${P.tools.meta}${P.tools.join}${P.tools.clarity}`);
    });

    it("Clarity alone (no pixel id) still works", () => {
      render(<MetaPixel pixelId={null} clarityId="zl35x0m4al" mode="notice" value={CHALLENGE_PRICE_ILS} />);
      expect(clarityScripts()).toHaveLength(1);
      expect(scripts()).toHaveLength(0);
      expect(screen.getByRole("region")).toHaveTextContent(P.tools.clarity);
    });

    it("'no thanks' stops Clarity and the next visit does not load it", () => {
      const { unmount } = render(<MetaPixel pixelId={null} clarityId="zl35x0m4al" mode="notice" value={CHALLENGE_PRICE_ILS} />);
      fireEvent.click(screen.getByRole("button", { name: P.decline }));
      expect(cq().slice(-2)).toEqual([["consent", false], ["stop"]]);
      unmount();
      delete (window as W).clarity;
      clarityScripts().forEach((s) => s.remove());
      render(<MetaPixel pixelId={null} clarityId="zl35x0m4al" mode="notice" value={CHALLENGE_PRICE_ILS} />);
      expect(clarityScripts()).toHaveLength(0);
    });

    it("optin: nothing loads before 'accept'", () => {
      render(<MetaPixel pixelId={null} clarityId="zl35x0m4al" mode="optin" value={CHALLENGE_PRICE_ILS} />);
      expect(clarityScripts()).toHaveLength(0);
      fireEvent.click(screen.getByRole("button", { name: P.accept }));
      expect(clarityScripts()).toHaveLength(1);
    });
  });
});
