import { expect, type Page } from "@playwright/test";
import { expectPlainWording } from "../support/usability";
import { uatJourney } from "../support/journey";
import { addToBag, fillCheckout, payButton, seedProduct, setApiDown, signInAsOwner } from "../support/world";

let owner: Page;

uatJourney(
  {
    folder: __dirname,
    title: "When the shop's server is down",
    purpose: "Nobody sees a blank page, technical words or a false success, and everything works again afterwards.",
  },
  [
    {
      actor: "Setup",
      title: "Put a wig in the shop",
      run: () => seedProduct("amber-wave", "Amber Wave", { variants: [{ length: "18", naira: 90_000, stock: 5 }] }),
    },
    {
      actor: "Shopper",
      title: "Fills in checkout just before the server goes down",
      run: async ({ page }) => {
        await addToBag(page, "amber-wave");
        await page.goto("/checkout");
        await fillCheckout(page);
        await expect(page.getByText("₦3,500", { exact: true })).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Is signed in when it happens",
      run: async ({ newVisitor }) => {
        owner = await newVisitor();
        await signInAsOwner(owner);
        await setApiDown(true);
      },
    },
    {
      actor: "Shopper",
      title: "Cannot pay, is told so plainly, and keeps the form and bag",
      run: async ({ page }) => {
        await payButton(page).click();
        await expect(page.getByText(/could not reach|did not|try again/i).first()).toBeVisible();
        await expect(page).toHaveURL(/\/checkout$/);
        await expect(page.getByLabel("Full name")).toHaveValue("Ada Obi");
        await expectPlainWording(page);
      },
    },
    {
      actor: "Shopper",
      title: "Opens the shop, a product and tracking, and gets a clear message on each",
      run: async ({ newVisitor }) => {
        const page = await newVisitor();
        await page.goto("/shop?texture=curly&sort=price_desc");
        await expect(page.locator("#main").getByText("The shop did not load")).toBeVisible();
        await expectPlainWording(page);
        await page.goto("/products/never-seen-before");
        await expect(page.locator("#main").getByText("This page did not load")).toBeVisible();
        await page.goto("/track");
        await page.getByLabel(/order/i).first().fill("ABCD1234");
        await page.getByLabel(/phone/i).first().fill("08031234567");
        await page.getByRole("button", { name: /track|find/i }).last().click();
        await expect(page.getByText("Could not reach Geezee. Try again.")).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Gets a message on every dashboard screen, not a blank one",
      run: async () => {
        for (const path of ["", "/deliveries", "/catalog", "/settings", "/email-templates", "/finance", "/finance/orders", "/finance/refunds", "/finance/settlements", "/finance/journal", "/finance/accounts"]) {
          await owner.goto(`/admin${path}`);
          await expect(owner.getByText(/could not|did not|failed|try again/i).first(), `/admin${path}`).toBeVisible();
          await expect(owner.getByText(/failed to fetch|networkerror|load failed/i), `/admin${path}`).toHaveCount(0);
        }
      },
    },
    {
      actor: "Shopper",
      title: "Pays once it is back, without typing anything again",
      run: async ({ page }) => {
        await setApiDown(false);
        await payButton(page).click();
        await page.getByRole("button", { name: "Pay with a good card" }).click();
        await expect(page.getByText("Order confirmed")).toBeVisible();
      },
    },
  ],
);
