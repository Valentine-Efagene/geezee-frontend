import { expect, type Page } from "@playwright/test";
import { uatJourney } from "../support/journey";
import { openInbox, seedProduct, signInAsOwner } from "../support/world";

const editor = async (page: Page) => {
  await page.goto("/admin/catalog");
  await page.getByRole("listitem").filter({ hasText: "Bone Straight" }).getByRole("link", { name: "Edit" }).click();
  await expect(page.getByRole("heading", { name: "Waitlist" })).toBeVisible();
};

uatJourney(
  {
    folder: __dirname,
    title: "Back-in-stock alerts",
    purpose: "A shopper asks to hear when a sold-out length returns, and gets one email the moment the owner restocks it.",
  },
  [
    {
      actor: "Setup",
      title: "Put a wig in the shop with one length sold out",
      run: () =>
        seedProduct("bone-straight", "Bone Straight", {
          variants: [{ length: "18", naira: 250_000, stock: 0 }, { length: "20", naira: 280_000, stock: 5 }],
        }),
    },
    {
      actor: "Shopper",
      title: "Chooses the sold-out length and leaves an email",
      run: async ({ page }) => {
        await page.goto("/products/bone-straight");
        await page.getByRole("button", { name: '18"' }).click();
        await expect(page.getByRole("button", { name: "Add to bag" })).toHaveCount(0);
        await page.getByLabel("Email me when it is back").fill("ada@example.test");
        await page.getByRole("button", { name: "Email me" }).click();
        await expect(page.getByText(/We will email ada@example.test when 18" .* is back/)).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Can still buy the length that is in stock",
      run: async ({ page }) => {
        await page.getByRole("button", { name: '20"' }).click();
        await expect(page.getByRole("button", { name: "Add to bag" }).first()).toBeEnabled();
      },
    },
    {
      actor: "Owner",
      title: "Sees who is waiting and restocks it",
      run: async ({ newVisitor }) => {
        const owner = await newVisitor();
        await signInAsOwner(owner);
        await editor(owner);
        const row = owner.getByRole("row").filter({ hasText: "ada@example.test" });
        await expect(row).toContainText("back in stock");
        await expect(owner.getByRole("button", { name: "Notify waitlist" })).toBeDisabled();
        await owner.getByLabel(/^Stock for 18"/).fill("4");
        await owner.getByRole("button", { name: "Save", exact: true }).click();
        await expect(owner.getByText("Product saved").first()).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Gets one email, whose link opens that length ready to buy",
      run: async ({ context }) => {
        const mail = await openInbox(context, "ada@example.test", /Bone Straight/);
        await mail.locator('a[href*="/products/bone-straight?option="]').first().click();
        const shop = context.pages().at(-1)!;
        await expect(shop.getByRole("button", { name: '18"' })).toHaveAttribute("aria-pressed", "true");
        await expect(shop.getByRole("button", { name: "Add to bag" }).first()).toBeEnabled();
      },
    },
  ],
);
