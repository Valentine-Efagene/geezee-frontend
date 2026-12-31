import { expect, type Page } from "@playwright/test";
import { uatJourney } from "../support/journey";
import { PHOTO, refreshStorefront, seedProduct, signInAsOwner, sql } from "../support/world";

const today = new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos" }).format(new Date());

const feeSentence = (percent: string) =>
  `For change-of-mind returns, we deduct a restocking fee of ${percent}% of the product price. If we sent the wrong item or a defective unit, we will not deduct a restocking fee.`;

/** The Refunds section as the owner rewrote it, with no fee and no placeholder. */
const EDITED_REFUNDS = `<h2>Refunds</h2>
<p>Once we receive and inspect an approved return, we will refund the product price for the returned item(s). Delivery fees are non-refundable unless the mistake was ours (wrong item sent, defective unit, or similar).</p>
<p>Approved refunds are sent through Paystack, or by bank transfer if we agree this with you, and may take a few business days to reach you.</p>`;

async function setRestockingFee(owner: Page, percent: string) {
  await owner.goto("/admin/settings");
  await owner.getByLabel(/^Restocking fee/).fill(percent);
  await owner.getByRole("button", { name: "Save settings" }).click();
  await expect(owner.getByText("Settings saved")).toBeVisible();
}

uatJourney(
  {
    folder: __dirname,
    title: "Shop content",
    purpose: "The owner changes the home page tiles, the About page, the FAQ and a policy, and shoppers read the new words straight away.",
  },
  [
    {
      actor: "Setup",
      title: "Put one wavy wig in the shop",
      run: () => seedProduct("amber-wave", "Amber Wave", { variants: [{ length: "18", naira: 90_000, stock: 5 }] }),
    },
    {
      actor: "Shopper",
      title: "Reads the pages as they were before the owner changes anything",
      run: async ({ page }) => {
        await page.goto("/policies/shipping-delivery");
        await expect(page.getByText("Last updated 25 December 2026")).toBeVisible();
        await expect(page.getByRole("heading", { name: "Typical delivery times" })).toBeVisible();
        await expect(page.getByRole("listitem").filter({ hasText: /^Lagos.*: about .*business day/ })).toBeVisible();
        await expect(page.getByText("deliveryTimes")).toHaveCount(0);
        await page.goto("/faq");
        await expect(page.getByRole("heading", { name: "What is the delivery code?" })).toBeVisible();
        await page.locator("#main").getByRole("link", { name: "Track order" }).click();
        await expect(page).toHaveURL(/\/track$/);
        await page.goto("/");
        await expect(page.getByText("Soft glam from lob to mid-chest.")).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Writes the About page with a heading, bold text and a link",
      run: async ({ page }) => {
        await signInAsOwner(page);
        await page.goto("/admin/content");
        await page.getByRole("link", { name: "About" }).click();
        const text = page.getByRole("textbox", { name: "Page text" });
        await text.click();
        await page.getByRole("button", { name: "Heading" }).click();
        await page.keyboard.type("Test heading");
        await page.keyboard.press("Enter");
        await page.keyboard.type("Plain and ");
        await page.getByRole("button", { name: "Bold" }).click();
        await page.keyboard.type("strong");
        await page.getByRole("button", { name: "Bold" }).click();
        await page.keyboard.type(" words, then ");
        await page.getByRole("button", { name: "Link", exact: true }).click();
        await page.getByLabel("Link address").fill("/shop");
        await page.getByRole("button", { name: "Add link" }).click();
        await page.getByRole("button", { name: "Save page" }).click();
        await expect(page.getByText("Page saved")).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Adds an FAQ, and changes the privacy policy. Its date becomes today",
      run: async ({ page }) => {
        await page.goto("/admin/content/faq");
        await page.getByRole("textbox", { name: "Page text" }).press("ControlOrMeta+End");
        await page.keyboard.press("Enter");
        await page.keyboard.type("A brand new answer");
        await page.getByRole("button", { name: "Save page" }).click();
        await expect(page.getByText("Page saved")).toBeVisible();
        await page.goto("/admin/content/privacy");
        await expect(page.getByLabel("Last updated")).toHaveValue("2025-11-29");
        await page.getByLabel("Introduction").fill("Our new privacy words.");
        await page.getByRole("button", { name: "Save page" }).click();
        await expect(page.getByLabel("Last updated")).not.toHaveValue("2025-11-29");
      },
    },
    {
      actor: "Owner",
      title: "Is stopped from emptying a policy, then gives the terms a date of their own",
      run: async ({ page }) => {
        await page.goto("/admin/content/terms");
        const text = page.getByRole("textbox", { name: "Page text" });
        await text.press("ControlOrMeta+a");
        await page.keyboard.press("Delete");
        await page.getByRole("button", { name: "Save page" }).click();
        await expect(page.getByText("Write something for this page")).toBeVisible();
        await expect(text).toBeFocused();
        await page.reload();
        await page.getByLabel("Last updated").fill("2026-02-01");
        await page.getByRole("button", { name: "Save page" }).click();
        await expect(page.getByText("Page saved")).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Gives the wavy tile a new picture and words",
      run: async ({ page }) => {
        await page.goto("/admin/content/textures");
        const wavy = page.getByRole("region", { name: "Wavy" });
        await wavy.getByLabel("New picture").setInputFiles(PHOTO);
        await expect(wavy.getByRole("button", { name: "Use the standard picture" })).toBeVisible();
        await wavy.getByLabel("What the picture shows").fill("");
        await page.getByRole("button", { name: "Save tiles" }).click();
        await expect(wavy.getByText("Say what the picture shows")).toBeVisible();
        await wavy.getByLabel("What the picture shows").fill("Long wavy wig");
        await wavy.getByLabel("Description").fill("New wavy words.");
        await page.getByRole("button", { name: "Save tiles" }).click();
        await expect(page.getByText("Texture tiles saved")).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Sees every change",
      run: async ({ newVisitor }) => {
        const page = await newVisitor();
        await page.goto("/about");
        const main = page.locator("#main");
        await expect(main.getByRole("heading", { name: "Test heading" })).toBeVisible();
        await expect(main.locator("b, strong").filter({ hasText: "strong" })).toBeVisible();
        await expect(main.getByRole("link", { name: "/shop" })).toHaveAttribute("href", "/shop");
        await page.goto("/faq");
        await expect(main.getByText("A brand new answer")).toBeVisible();
        await page.goto("/policies/privacy");
        await expect(main.getByText("Our new privacy words.")).toBeVisible();
        await expect(main.getByText(`Last updated ${today}`)).toBeVisible();
        await page.goto("/policies/terms");
        await expect(main.getByText("Last updated 1 February 2026")).toBeVisible();
        await page.goto("/");
        await expect(main.getByText("New wavy words.")).toBeVisible();
        await expect(main.getByRole("img", { name: "Long wavy wig" })).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Is sent to the shop's email to start a return, and to WhatsApp once the shop has a number",
      run: async ({ page: owner, newVisitor }) => {
        const page = await newVisitor();
        const main = page.locator("#main");
        await page.goto("/policies/returns");
        await expect(main.getByRole("link", { name: /@/ })).toHaveAttribute("href", /^mailto:/);
        await expect(main.getByText(/WhatsApp/)).toHaveCount(0);
        await expect(main.getByRole("listitem").filter({ hasText: "Items marked final sale" })).toBeVisible();
        await expect(main.getByText(/Once we receive and inspect an approved return/)).toBeVisible();
        await expect(main.getByText(/restocking/i)).toHaveCount(0);
        await owner.goto("/admin/settings");
        await owner.getByLabel(/^WhatsApp number/).fill("+2348031234567");
        await owner.getByLabel(/^Restocking fee/).fill("7.5");
        await owner.getByRole("button", { name: "Save settings" }).click();
        await expect(owner.getByText("Settings saved")).toBeVisible();
        await page.goto("/policies/returns");
        await expect(main.getByRole("link", { name: "Message us on WhatsApp" })).toHaveAttribute("href", "https://wa.me/2348031234567");
        await expect(main.getByText(feeSentence("7.5"), { exact: true })).toHaveCount(1);
        await expect(main.getByText(/We may deduct/)).toHaveCount(0);
        await expect(main.getByText("{{")).toHaveCount(0);
      },
    },
    {
      actor: "Shopper",
      title: "Stops reading about a restocking fee once the owner sets it to 0, and reads it on a rewritten policy once it is 10",
      run: async ({ page: owner, newVisitor }) => {
        const page = await newVisitor();
        const main = page.locator("#main");
        await setRestockingFee(owner, "0");
        await page.goto("/policies/returns");
        await expect(main.getByText(/Once we receive and inspect an approved return/)).toBeVisible();
        await expect(main.getByText(/restocking/i)).toHaveCount(0);
        sql(`update shop_pages set body='${EDITED_REFUNDS}' where slug='returns'`);
        await refreshStorefront("amber-wave");
        await page.goto("/policies/returns");
        await expect(main.getByText(/or by bank transfer if we agree this with you/)).toBeVisible();
        await expect(main.getByText(/restocking/i)).toHaveCount(0);
        await setRestockingFee(owner, "10");
        await page.goto("/policies/returns");
        await expect(main.getByText(feeSentence("10"), { exact: true })).toHaveCount(1);
        await expect(main.getByText(/restocking/i)).toHaveCount(1);
        await owner.goto("/admin/content/returns");
        await expect(owner.getByText(/a sentence about it is added to the Refunds section for you/)).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Is safe even if a script got into a page",
      run: async ({ newVisitor }) => {
        sql(`update shop_pages set body='<p onclick="window.bad=1">Safe words</p><script>window.bad=1</script><img src=x onerror="window.bad=1">' where slug='cancellations'`);
        await refreshStorefront("amber-wave");
        const page = await newVisitor();
        await page.goto("/cancellations");
        await page.getByText("Safe words").click();
        expect(await page.evaluate(() => (window as { bad?: number }).bad)).toBeUndefined();
      },
    },
  ],
);
