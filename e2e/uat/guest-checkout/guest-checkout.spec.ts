import { expect } from "@playwright/test";
import { uatJourney } from "../support/journey";
import { addToBag, ADDRESS, fillCheckout, openInbox, payButton, refreshStorefront, seedProduct, sql } from "../support/world";

let orderLink = "";

uatJourney(
  {
    folder: __dirname,
    title: "Guest checkout",
    purpose: "A guest fills a bag, pays through Paystack and can look the order up later, even from another device.",
  },
  [
    {
      actor: "Setup",
      title: "Put one wig in the shop with five in stock",
      run: () => seedProduct("amber-wave", "Amber Wave", { variants: [{ length: "18", naira: 90_000, stock: 5 }] }),
    },
    {
      actor: "Shopper",
      title: "Adds two to the bag and sees the subtotal",
      run: async ({ page }) => {
        await addToBag(page, "amber-wave");
        const bag = page.getByRole("dialog", { name: /Your bag/ });
        await bag.getByRole("button", { name: "Increase quantity" }).click();
        await expect(bag).toContainText("180,000");
        await bag.getByRole("button", { name: /Checkout/ }).click();
        await expect(page).toHaveURL(/\/checkout$/);
      },
    },
    {
      actor: "Shopper",
      title: "Tries to pay with an empty form and is taken to the first missing field",
      run: async ({ page }) => {
        await payButton(page).click();
        await expect(page.getByLabel("Full name")).toBeFocused();
        await expect(page).toHaveURL(/\/checkout$/);
      },
    },
    {
      actor: "Shopper",
      title: "Sees delivery and the full amount on the pay button",
      run: async ({ page }) => {
        await fillCheckout(page);
        const summary = page.getByRole("region", { name: "Order summary" });
        for (const text of ["Amber Wave", "Quantity: 2", "₦180,000"]) await expect(summary).toContainText(text);
        await expect(page.getByText("2–3 business days after payment")).toBeVisible();
        await expect(page.getByText("₦3,500", { exact: true })).toBeVisible();
        await expect(page.getByRole("button", { name: /Pay ₦183,500/ })).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Pays on Paystack and sees the order confirmed",
      run: async ({ page }) => {
        await payButton(page).click();
        await expect(page.getByRole("heading", { name: "Pay ₦183,500" })).toBeVisible();
        await page.getByRole("button", { name: "Pay with a good card" }).click();
        await expect(page).toHaveURL(/\/checkout\/complete/);
        orderLink = page.url();
        await expect(page.getByText("Order confirmed")).toBeVisible();
        await expect(page.getByText("₦183,500")).toBeVisible();
        const main = page.getByRole("main");
        for (const text of ["Amber Wave", "₦180,000", "₦3,500", ADDRESS.street, ADDRESS.email, "Expected delivery"])
          await expect(main).toContainText(text);
      },
    },
    {
      actor: "Shopper",
      title: "Finds the bag empty after paying",
      run: async ({ page }) => {
        await page.goto("/cart");
        await expect(page.getByText("Your bag is empty")).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Gets an email listing what they bought and where it is going",
      run: async ({ context }) => {
        const mail = await openInbox(context, ADDRESS.email, /order/i);
        for (const text of ["Amber Wave", "× 2", "180,000", "3,500", "183,500", ADDRESS.street, "business days", "Track your order"]) await expect(mail.locator("article")).toContainText(text);
        await mail.close();
      },
    },
    {
      actor: "Shopper",
      title: "Opens the order on another device, gives the phone number, and sees no personal details",
      run: async ({ newVisitor }) => {
        const other = await newVisitor();
        await other.goto(orderLink);
        await other.getByLabel("Phone").fill("08030000000");
        await other.getByRole("button", { name: "View order" }).click();
        await expect(other.getByRole("main").getByRole("alert")).toContainText("could not find this order");
        await other.getByLabel("Phone").fill("+234 803 123 4567");
        await other.getByRole("button", { name: "View order" }).click();
        await expect(other.getByText("Order confirmed")).toBeVisible();
        // The phone alone does not prove who is asking.
        for (const text of [ADDRESS.street, ADDRESS.email]) await expect(other.getByRole("main")).not.toContainText(text);
      },
    },
    {
      actor: "Shopper",
      title: "Buys the same thing again as a new order",
      run: async ({ page }) => {
        await addToBag(page, "amber-wave");
        const bag = page.getByRole("dialog", { name: /Your bag/ });
        await bag.getByRole("button", { name: "Increase quantity" }).click();
        await bag.getByRole("button", { name: /Checkout/ }).click();
        await fillCheckout(page);
        await payButton(page).click();
        await page.getByRole("button", { name: "Pay with a good card" }).click();
        await expect(page.getByText("Order confirmed")).toBeVisible();
        expect(page.url()).not.toBe(orderLink);
      },
    },
    {
      actor: "Shopper",
      title: "Cannot put more in the bag than the shop has",
      run: async ({ page }) => {
        sql("update product_variants set stock = 2");
        await refreshStorefront("amber-wave");
        await addToBag(page, "amber-wave");
        const bag = page.getByRole("dialog", { name: /Your bag/ });
        await bag.getByRole("button", { name: "Increase quantity" }).click();
        await expect(bag.getByRole("button", { name: "Increase quantity" })).toBeDisabled();
      },
    },
    {
      actor: "Setup",
      title: "Someone else buys one while both are in the bag",
      run: async () => {
        sql("update product_variants set stock = 1");
      },
    },
    {
      actor: "Shopper",
      title: "Is told why the order cannot go through",
      run: async ({ page }) => {
        const bag = page.getByRole("dialog", { name: /Your bag/ });
        await bag.getByRole("button", { name: /Checkout/ }).click();
        await fillCheckout(page);
        await payButton(page).click();
        await expect(page.getByRole("main").getByRole("alert")).toContainText("Insufficient stock");
      },
    },
  ],
);
