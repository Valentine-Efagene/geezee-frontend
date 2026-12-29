// Checks a person would make by looking: can I read it, reach it, tap it, and understand it?
import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

export const PHONE = { width: 390, height: 844 };
/** The narrowest phones still in use, and what a desktop becomes when zoomed to 400%. */
export const SMALL_PHONE = { width: 320, height: 640 };
export const DESKTOP = { width: 1280, height: 800 };

/** Accessibility rules from WCAG 2.2 A and AA: contrast, labels, names, headings, tap size. */
export async function expectAccessible(page: Page) {
  await settled(page);
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  const found = violations.map(
    (v) => `${v.id} (${v.help}): ${v.nodes.slice(0, 4).map((n) => `${n.target.join(" ")} ${n.any[0]?.message ?? ""}`).join(" | ")}`,
  );
  expect(found, "accessibility problems").toEqual([]);
}

/** Nothing is cut off or needs sideways scrolling. Tables may scroll inside their own box. */
export async function expectFitsWidth(page: Page) {
  await settled(page);
  const tooWide = await page.evaluate(() => {
    const width = document.documentElement.clientWidth;
    if (document.documentElement.scrollWidth <= width) return [];
    const scrollsItself = (el: Element | null): boolean =>
      !!el && el !== document.body && (/(auto|scroll|hidden|clip)/.test(getComputedStyle(el).overflowX) || scrollsItself(el.parentElement));
    return [...document.body.querySelectorAll("*")]
      .filter((el) => el.getBoundingClientRect().right > width + 1 && !scrollsItself(el.parentElement))
      .slice(0, 4)
      .map((el) => `<${el.tagName.toLowerCase()} class="${el.getAttribute("class")?.slice(0, 60)}"> ${el.textContent?.trim().slice(0, 40)}`)
      .concat(`page is ${document.documentElement.scrollWidth}px wide on a ${width}px screen`);
  });
  expect(tooWide, "sideways scrolling").toEqual([]);
}

/** iPhones zoom the whole page in when a field with text under 16px is tapped, and do not zoom back out. */
export async function expectNoZoomOnTap(page: Page) {
  const small = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("input:not([type=radio]):not([type=checkbox]):not([type=file]), textarea, select")]
      .filter((el) => el.checkVisibility() && el.getAttribute("aria-hidden") !== "true" && parseFloat(getComputedStyle(el).fontSize) < 16)
      .map((el) => `${el.id || el.getAttribute("name") || el.getAttribute("aria-label") || el.closest("label")?.textContent || el.tagName}: ${getComputedStyle(el).fontSize}`),
  );
  expect(small.slice(0, 6), "fields that make an iPhone zoom in").toEqual([]);
}

const UNFINISHED = /\b(undefined|NaN|null|lorem ipsum|placeholder copy|TODO|TBD|coming later)\b|\[object /i;
/** Words from inside the software. "API" and codes mean nothing to a shopper or to Ofure. */
const JARGON = /\b(API|kobo|E\.164|HTTP|JSON|server error|bad request|internal|exception|idempotency|slug|SKU required|payload)\b/;

/** Has a title and one main heading, and reads like a finished shop. */
export async function expectPlainWording(page: Page) {
  await expect(page.locator("h1:visible"), "one main heading").toHaveCount(1);
  expect(await page.title(), "page title").toMatch(/\w{3,}/);
  const text = await page.locator("body").innerText();
  expect(text.match(UNFINISHED)?.[0], "unfinished text").toBeUndefined();
  const jargon = text.match(JARGON);
  expect(jargon && text.slice(Math.max(0, jargon.index! - 40), jargon.index! + 40), "technical words").toBeNull();
}

/** Waits for skeletons and the fade-in to finish, so checks see what a person sees. */
export async function settled(page: Page) {
  await page.waitForLoadState("load");
  await expect(page.locator("[aria-busy=true]:visible, .animate-pulse:visible")).toHaveCount(0);
  await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getComputedTiming().iterations !== Infinity).map((a) => a.finished.catch(() => {}))));
}

/** Errors a developer would see in the console. They usually mean something on the page is broken. */
export function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  return {
    expectNone: () => expect(errors.splice(0), "errors in the browser console").toEqual([]),
  };
}

export type Visitor = { page: Page; errors: ReturnType<typeof watchErrors> };

/** Every screen has to pass the same checks: on a computer, on a phone, and on a very small phone. */
export async function expectUsable({ page, errors }: Visitor, address: string) {
  await page.setViewportSize(DESKTOP);
  await page.goto(address);
  const problems: string[] = [];
  const see = async (where: string, checks: (() => Promise<void>)[]) => {
    for (const run of checks) {
      await run().catch((error: Error) => problems.push(`[${where}] ${error.message.replace(/\u001b\[[0-9;]*m/g, "")}`));
    }
  };
  await see("computer", [() => expectPlainWording(page), () => expectAccessible(page), () => expectFitsWidth(page)]);
  await page.setViewportSize(PHONE);
  await page.reload();
  await see("phone", [() => expectAccessible(page), () => expectFitsWidth(page), () => expectNoZoomOnTap(page)]);
  await page.setViewportSize(SMALL_PHONE);
  await see("small phone", [() => expectFitsWidth(page)]);
  await see("both", [async () => errors.expectNone()]);
  if (problems.length) throw new Error(problems.join("\n"));
}
