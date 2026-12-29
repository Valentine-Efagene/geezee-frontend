import { expect, type Page } from "@playwright/test";
import { uatJourney } from "../support/journey";
import { addToBag, ADDRESS, fillCheckout, openInbox, payButton, seedProduct, signInAsOwner } from "../support/world";

let subject = "";
let receiptName = "";

async function save(page: Page, action: string) {
  const saved = page.waitForResponse((r) => r.request().method() === "PATCH" && r.url().includes(action));
  await page.getByRole("button", { name: /^Save/ }).click();
  expect((await saved).ok()).toBe(true);
}

uatJourney(
  {
    folder: __dirname,
    title: "Email and document wording",
    purpose: "The owner changes what the shop's emails say, checks them first, and customers get the new wording.",
  },
  [
    {
      actor: "Setup",
      title: "Put one wig in the shop",
      run: () => seedProduct("amber-wave", "Amber Wave", { variants: [{ length: "18", naira: 90_000, stock: 5 }] }),
    },
    {
      actor: "Owner",
      title: "Opens the order confirmation email",
      run: async ({ page }) => {
        await signInAsOwner(page);
        await page.goto("/admin/email-templates");
        await page.getByRole("button", { name: /Order confirmation/ }).click();
        await expect(page.getByLabel("Name")).toHaveValue("Order confirmation");
        subject = await page.getByLabel("Subject").inputValue();
        expect(subject).not.toBe("");
      },
    },
    {
      actor: "Owner",
      title: "Saves a new subject and sees it in the preview",
      run: async ({ page }) => {
        await page.getByLabel("Subject").fill("Your new hair is on its way, order {{orderNumber}}");
        await save(page, "/admin/email-templates/");
        await page.getByRole("button", { name: "Refresh preview" }).click();
        await expect(page.getByText(/Subject: Your new hair is on its way, order (?!\{\{)/)).toBeVisible();
        await page.getByRole("button", { name: "Text", exact: true }).click();
        await expect(page.locator("pre, .whitespace-pre-wrap").last()).toContainText(/order/i);
      },
    },
    {
      actor: "Shopper",
      title: "Buys the wig and gets the new wording",
      run: async ({ newVisitor }) => {
        const shopper = await newVisitor();
        await addToBag(shopper, "amber-wave");
        await shopper.goto("/checkout");
        await fillCheckout(shopper);
        await payButton(shopper).click();
        await shopper.getByRole("button", { name: "Pay with a good card" }).click();
        await expect(shopper.getByText("Order confirmed")).toBeVisible();
        await openInbox(shopper.context(), ADDRESS.email, /Your new hair is on its way, order \w+/);
      },
    },
    {
      actor: "Owner",
      title: "Puts the old subject back",
      run: async ({ page }) => {
        await page.getByLabel("Subject").fill(subject);
        await save(page, "/admin/email-templates/");
      },
    },
    {
      actor: "Owner",
      title: "Previews the receipt, renames it and changes it back",
      run: async ({ page }) => {
        await page.goto("/admin/document-templates");
        await expect(page.getByLabel("HTML template")).toHaveValue(/Receipt/);
        await page.getByRole("button", { name: "Refresh preview" }).click();
        await expect(page.frameLocator('iframe[title="Document preview"]').getByText(/Receipt/)).toBeVisible();
        receiptName = await page.getByLabel("Name", { exact: true }).inputValue();
        for (const name of ["Shop receipt", receiptName]) {
          await page.getByLabel("Name", { exact: true }).fill(name);
          await save(page, "/admin/document-templates/");
          await expect(page.getByRole("listitem").filter({ hasText: name }).first()).toBeVisible();
        }
      },
    },
  ],
);
