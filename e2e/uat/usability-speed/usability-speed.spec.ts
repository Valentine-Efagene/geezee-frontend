import { expect, type Page } from "@playwright/test";
import { uatJourney, type JourneyStep } from "../support/journey";
import { expectFitsWidth, PHONE, settled } from "../support/usability";
import { addToBag, seedProduct } from "../support/world";

/** A mid-range phone on slow 4G: the profile Google's Lighthouse uses. */
async function slowPhone(page: Page) {
  await page.setViewportSize(PHONE);
  const devtools = await page.context().newCDPSession(page);
  await devtools.send("Network.enable");
  await devtools.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 150,
    downloadThroughput: (1.6 * 1024 * 1024) / 8,
    uploadThroughput: (750 * 1024) / 8,
  });
  await devtools.send("Emulation.setCPUThrottlingRate", { rate: 4 });
}

/** Google's "good" limits: main content within 2.5s, and a page that hardly jumps while loading. */
async function measure(page: Page, address: string) {
  await page.goto(address);
  await settled(page);
  await page.waitForTimeout(500);
  return page.evaluate(
    () =>
      new Promise<{ lcp: number; cls: number }>((resolve) => {
        let lcp = 0;
        let cls = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) lcp = Math.max(lcp, entry.startTime);
        }).observe({ type: "largest-contentful-paint", buffered: true });
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) {
            if (!entry.hadRecentInput) cls += entry.value;
          }
        }).observe({ type: "layout-shift", buffered: true });
        setTimeout(() => resolve({ lcp, cls }), 200);
      }),
  );
}

const loadsFast = (name: string, address: string): JourneyStep => ({
  actor: "Shopper",
  title: `${name} shows within 2.5 seconds on slow 4G and does not jump about`,
  run: async ({ newVisitor }) => {
    const page = await newVisitor();
    await slowPhone(page);
    const { lcp, cls } = await measure(page, address);
    expect(lcp, "main content, in ms").toBeGreaterThan(0);
    expect(lcp, "main content, in ms").toBeLessThan(2500);
    expect(cls, "layout shift").toBeLessThan(0.1);
  },
});

uatJourney(
  {
    folder: __dirname,
    title: "Usability: speed and comfort",
    purpose: "The shop is quick on a cheap phone with a slow connection, and respects larger text and reduced motion.",
  },
  [
    {
      actor: "Setup",
      title: "Put eight wigs in the shop",
      run: async () => {
        for (let i = 1; i <= 8; i++) {
          await seedProduct(`wig-${i}`, `Wig ${i}`, { variants: [{ length: "18", naira: 80_000 + i * 1000, stock: 5 }] });
        }
      },
    },
    loadsFast("Home", "/"),
    loadsFast("The shop", "/shop"),
    loadsFast("A product", "/products/wig-1"),
    loadsFast("Order tracking", "/track"),
    {
      actor: "Shopper",
      title: "Double-taps Pay on a slow phone and only one order is made",
      run: async ({ newVisitor }) => {
        const page = await newVisitor();
        await addToBag(page, "wig-1");
        await page.goto("/checkout");
        const { fillCheckout, payButton, sql } = await import("../support/world");
        await fillCheckout(page);
        await slowPhone(page);
        await payButton(page).dblclick();
        await expect(page.getByRole("heading", { name: /Pay ₦/ })).toBeVisible({ timeout: 15_000 });
        expect(sql("select count(*) from orders")).toBe("1");
      },
    },
    {
      actor: "Shopper",
      title: "Doubles the text size and can still read and buy",
      run: async ({ newVisitor }) => {
        const page = await newVisitor();
        await page.setViewportSize(PHONE);
        await addToBag(page, "wig-1");
        for (const address of ["/", "/shop", "/products/wig-1", "/cart", "/checkout"]) {
          await page.goto(address);
          await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
          await expectFitsWidth(page);
        }
      },
    },
    {
      actor: "Shopper",
      title: "Asks their phone for less motion and nothing keeps moving",
      run: async ({ newVisitor }) => {
        const page = await newVisitor();
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.goto("/");
        await settled(page);
        const moving = await page.evaluate(() =>
          document.getAnimations().filter((a) => a.playState === "running").map((a) => (a as CSSAnimation).animationName),
        );
        expect(moving).toEqual([]);
        expect(await page.evaluate(() => [...document.querySelectorAll("video")].filter((v) => !v.paused).length)).toBe(0);
      },
    },
  ],
);
