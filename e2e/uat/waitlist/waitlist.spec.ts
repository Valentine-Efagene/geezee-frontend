import { readFileSync } from "node:fs";
import { expect, type Page } from "@playwright/test";
import { uatJourney } from "../support/journey";
import { choose, openInbox, seedProduct, signInAsOwner } from "../support/world";

const openEditor = async (page: Page) => {
  await page.goto("/admin/catalog");
  await page.getByRole("listitem").filter({ hasText: "Next Drop" }).getByRole("link", { name: "Edit" }).click();
  await expect(page.getByRole("heading", { name: "Waitlist" })).toBeVisible();
};
const join = async (page: Page, name: string, email: string) => {
  await page.goto("/products/next-drop");
  await page.getByLabel("Name").fill(name);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel(/WhatsApp/).fill("+2348031234567");
  await page.getByRole("button", { name: "Join the waitlist" }).click();
};

uatJourney(
  {
    folder: __dirname,
    title: "Waitlist",
    purpose: "Shoppers ask to hear about a coming-soon wig. When it drops, the owner emails them once and they can buy it.",
  },
  [
    {
      actor: "Setup",
      title: "List a coming-soon wig",
      run: () => seedProduct("next-drop", "Next Drop", { status: "coming_soon" }),
    },
    {
      actor: "Shopper",
      title: "Joins the waitlist from the product page",
      run: async ({ newVisitor }) => {
        const shopper = await newVisitor();
        await join(shopper, "Ada", "ada@example.test");
        await expect(shopper.getByText(/let you know when Next Drop drops/)).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Joins again and is told they are already on it",
      run: async ({ newVisitor }) => {
        const shopper = await newVisitor();
        await join(shopper, "Ada", "ada@example.test");
        await expect(shopper.getByText(/already on the list for/)).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Sees the sign-up but cannot notify before there is something to buy",
      run: async ({ page }) => {
        await signInAsOwner(page);
        await openEditor(page);
        await expect(page.getByRole("cell", { name: "ada@example.test" })).toBeVisible();
        await expect(page.getByRole("button", { name: "Notify waitlist" })).toBeDisabled();
      },
    },
    {
      actor: "Owner",
      title: "Exports the list as a spreadsheet",
      run: async ({ page }) => {
        const download = page.waitForEvent("download");
        await page.getByRole("button", { name: "Export CSV" }).click();
        const csv = readFileSync(await (await download).path(), "utf8");
        expect(csv).toContain("Ada,ada@example.test,+2348031234567");
      },
    },
    {
      actor: "Owner",
      title: "Adds a price and stock, and publishes",
      run: async ({ page }) => {
        await openEditor(page);
        await choose(page, "Product status", "Published");
        await page.getByRole("button", { name: '18"', exact: true }).click();
        await page.getByRole("button", { name: "Create rows" }).click();
        await page.getByLabel("Price (₦)").fill("95000");
        await page.getByLabel("Stock", { exact: true }).fill("3");
        await page.getByRole("button", { name: "Apply to all rows" }).click();
        await page.getByRole("button", { name: "Save", exact: true }).click();
        await expect(page.getByText("Product saved").first()).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Notifies the waitlist once",
      run: async ({ page }) => {
        await openEditor(page);
        await page.getByRole("button", { name: "Notify waitlist" }).click();
        await page.getByRole("dialog").getByRole("button", { name: "Send emails" }).click();
        await expect(page.getByText("Sent 1, failed 0")).toBeVisible();
        await expect(page.getByRole("button", { name: "Notify waitlist" })).toBeDisabled();
      },
    },
    {
      actor: "Shopper",
      title: "Follows the link in the email and can buy it",
      run: async ({ context }) => {
        const mail = await openInbox(context, "ada@example.test", /Next Drop/i);
        await mail.locator('a[href*="/products/next-drop"]').first().click();
        const shop = context.pages().at(-1)!;
        await expect(shop.getByRole("button", { name: "Add to bag" }).first()).toBeEnabled();
      },
    },
  ],
);
