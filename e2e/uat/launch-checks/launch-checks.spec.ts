import { expect } from "@playwright/test";
import { uatJourney } from "../support/journey";
import { seedProduct, urls } from "../support/world";

uatJourney(
  {
    folder: __dirname,
    title: "Search engines, sharing and browser safety",
    purpose: "The parts of the site nobody clicks on, but Google, WhatsApp previews and browsers depend on.",
  },
  [
    {
      actor: "Setup",
      title: "Put one wig on sale and leave one as a draft",
      run: async () => {
        await seedProduct("amber-wave", "Amber Wave", { variants: [{ length: "18", naira: 90_000, stock: 5 }] });
        await seedProduct("secret-draft", "Secret Draft", { status: "draft" });
      },
    },
    {
      actor: "Shopper",
      title: "Gets pages that other sites cannot frame, over a connection that stays secure",
      run: async ({ page }) => {
        const headers = (await page.goto("/"))!.headers();
        expect(headers["content-security-policy"]).toContain("frame-ancestors 'self'");
        const stricter = headers["content-security-policy-report-only"];
        for (const rule of ["default-src 'self'", "object-src 'none'", "report-uri /api/csp-report"]) expect(stricter).toContain(rule);
        expect(headers["strict-transport-security"]).toContain("max-age=");
        expect(headers["x-content-type-options"]).toBe("nosniff");
        expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
        expect(headers["x-powered-by"]).toBeUndefined();
      },
    },
    {
      actor: "Shopper",
      title: "Shares a product and the preview has a name, description, picture and price",
      run: async ({ page }) => {
        await page.goto("/products/amber-wave");
        await expect(page).toHaveTitle(/Amber Wave/);
        await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", /Amber Wave/);
        await expect(page.locator('meta[property="og:image"]').first()).toHaveAttribute("content", /^https?:/);
        await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{20,}/);
        const data = JSON.parse(await page.locator('script[type="application/ld+json"]').first().innerText());
        expect(JSON.stringify(data)).toContain("NGN");
        expect(JSON.stringify(data)).toMatch(/InStock/);
      },
    },
    {
      actor: "Shopper",
      title: "Can find the shop on Google, but not the dashboard, checkout or drafts",
      run: async ({ page }) => {
        const robots = await (await page.request.get(`${urls.web}/robots.txt`)).text();
        for (const path of ["/admin", "/checkout"]) expect(robots).toContain(`Disallow: ${path}`);
        const sitemap = await (await page.request.get(`${urls.web}/sitemap.xml`)).text();
        expect(sitemap).toContain("/products/amber-wave");
        expect(sitemap).not.toContain("secret-draft");
      },
    },
    {
      actor: "Shopper",
      title: "Gets a real 404 for a page or draft that is not public",
      run: async ({ page }) => {
        for (const path of ["/nothing-here", "/products/secret-draft"]) expect((await page.goto(path))!.status(), path).toBe(404);
      },
    },
    {
      actor: "Shopper",
      title: "Cannot open any owner screen or read owner data without signing in",
      run: async ({ page }) => {
        for (const path of ["/admin", "/admin/finance", "/admin/settings"]) {
          await page.goto(path);
          await expect(page).toHaveURL(/\/login/);
        }
        for (const path of ["/admin/dashboard", "/admin/products", "/admin/finance/orders", "/admin/settings"]) {
          expect((await page.request.get(`${urls.apiDirect}${path}`)).status(), path).toBe(401);
        }
      },
    },
  ],
);
