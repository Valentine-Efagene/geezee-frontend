import { expect, type Locator, type Page } from "@playwright/test";
import { uatJourney } from "../support/journey";
import { PHONE } from "../support/usability";
import { ADDRESS, seedProduct } from "../support/world";

/** Presses Tab until the target has focus, and fails if it never does or if focus cannot be seen on the way. */
async function tabTo(page: Page, target: Locator, max = 45) {
  for (let i = 0; i < max; i++) {
    if (await target.evaluate((el) => el === document.activeElement, undefined, { timeout: 500 }).catch(() => false)) return;
    await page.keyboard.press("Tab");
    const hidden = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body || el.closest("nextjs-portal")) return null;
      const seen = (node: Element) => {
        const s = getComputedStyle(node);
        return (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) || s.boxShadow !== "none" || parseFloat(s.borderBottomWidth) > 0;
      };
      return seen(el) || (el.parentElement && seen(el.parentElement)) ? null : `${el.tagName} "${(el.getAttribute("aria-label") ?? el.textContent ?? "").trim().slice(0, 40)}"`;
    });
    expect(hidden, "focused, but nothing on screen shows it").toBeNull();
  }
  throw new Error(`Tab never reached ${target}`);
}

async function type(page: Page, label: string, text: string) {
  await tabTo(page, page.getByLabel(label));
  await page.keyboard.type(text);
}

uatJourney(
  {
    folder: __dirname,
    title: "Usability: keyboard only",
    purpose: "Someone who cannot use a mouse can find a wig, buy it, and always see where they are on the page.",
  },
  [
    {
      actor: "Setup",
      title: "Put one wig in the shop",
      run: () => seedProduct("amber-wave", "Amber Wave", { variants: [{ length: "18", naira: 90_000, stock: 5 }] }),
    },
    {
      actor: "Shopper",
      title: "Skips the menu and goes straight to the pieces",
      run: async ({ page }) => {
        await page.goto("/shop");
        await page.keyboard.press("Tab");
        await expect(page.getByRole("link", { name: "Skip to main content" })).toBeFocused();
        await page.keyboard.press("Enter");
        await expect(page.locator("#main")).toBeFocused();
      },
    },
    {
      actor: "Shopper",
      title: "Opens search, closes it with Escape and is back where they were",
      run: async ({ page }) => {
        await page.goto("/shop");
        const search = page.getByRole("button", { name: "Search" });
        await tabTo(page, search);
        await page.keyboard.press("Enter");
        await expect(page.getByRole("searchbox")).toBeFocused();
        await page.keyboard.press("Escape");
        await expect(page.getByRole("dialog")).toHaveCount(0);
        await expect(search).toBeFocused();
      },
    },
    {
      actor: "Shopper",
      title: "Opens a piece and adds it to the bag",
      run: async ({ page }) => {
        await tabTo(page, page.getByRole("link", { name: "Amber Wave" }).first());
        await page.keyboard.press("Enter");
        await expect(page.getByRole("heading", { name: "Amber Wave", level: 1 })).toBeVisible();
        await tabTo(page, page.getByRole("button", { name: "Add to bag" }).first());
        await page.keyboard.press("Enter");
        const bag = page.getByRole("dialog", { name: /Your bag/ });
        await expect(bag).toBeVisible();
        await tabTo(page, bag.getByRole("button", { name: /Checkout/ }));
        await page.keyboard.press("Enter");
        await expect(page).toHaveURL(/\/checkout$/);
      },
    },
    {
      actor: "Shopper",
      title: "Fills in checkout, including the state and area lists, and reaches payment",
      run: async ({ page }) => {
        await type(page, "Full name", ADDRESS.name);
        await type(page, "Email", ADDRESS.email);
        await type(page, "Phone (WhatsApp)", ADDRESS.phone);
        for (const [label, option] of [["State", ADDRESS.state], ["LGA / area", ADDRESS.area]]) {
          await tabTo(page, page.getByLabel(label, { exact: true }));
          await page.keyboard.press("Enter");
          // As a person would: wait for the list to take over the keyboard, type, and see the choice highlighted.
          await expect(page.getByRole("option").and(page.locator(":focus"))).toHaveCount(1);
          await page.keyboard.type(option);
          await expect(page.getByRole("option", { name: option, exact: true })).toBeFocused();
          await page.keyboard.press("Enter");
          await expect(page.getByLabel(label, { exact: true })).toContainText(option);
          await expect(page.getByRole("listbox")).toHaveCount(0);
        }
        await type(page, "Street address", ADDRESS.street);
        await tabTo(page, page.getByRole("button", { name: /^Pay ₦93,500/ }));
        await page.keyboard.press("Enter");
        await expect(page.getByRole("heading", { name: "Pay ₦93,500" })).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Uses the filter panel on a small screen without getting lost behind it",
      run: async ({ page }) => {
        await page.setViewportSize(PHONE);
        await page.goto("/shop");
        const open = page.getByRole("button", { name: /^Filter/ });
        await tabTo(page, open);
        await page.keyboard.press("Enter");
        const panel = page.getByRole("dialog", { name: "Filter & sort" });
        await expect(panel).toBeVisible();
        for (let i = 0; i < 40; i++) {
          await page.keyboard.press("Tab");
          expect(await panel.evaluate((el) => el.contains(document.activeElement)), "focus left the panel").toBe(true);
        }
        await page.keyboard.press("Escape");
        await expect(panel).toHaveCount(0);
        await expect(open).toBeFocused();
      },
    },
  ],
);
