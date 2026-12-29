import { expect, type Locator, type Page } from "@playwright/test";
import { uatJourney } from "../support/journey";
import { expectFitsWidth, PHONE } from "../support/usability";
import { choose, fillCheckout, payButton, PHOTO, seedProduct, signInAsOwner, sql } from "../support/world";

/** The buttons that matter most should be easy to hit with a thumb: 44px, Apple's guidance. */
async function expectThumbSized(button: Locator) {
  const box = await button.boundingBox();
  expect(box!.height, await button.innerText()).toBeGreaterThanOrEqual(44);
}

let taps = 0;
const tap = async (target: Locator) => {
  taps++;
  await target.click();
};
let owner: Page;

uatJourney(
  {
    folder: __dirname,
    title: "Usability: on a phone",
    purpose: "Most customers, and the owner between fittings, use a phone. Buying is short, and the dashboard's daily jobs work there too.",
  },
  [
    {
      actor: "Setup",
      title: "Put two wigs in the shop",
      run: async () => {
        await seedProduct("amber-wave", "Amber Wave", { isNewSeason: true, variants: [{ length: "18", naira: 90_000, stock: 5 }] });
        await seedProduct("silk-bob", "Silk Bob", { variants: [{ length: "12", naira: 150_000, stock: 5 }] });
      },
    },
    {
      actor: "Shopper",
      title: "Goes from the home page to checkout in four taps",
      run: async ({ page }) => {
        await page.setViewportSize(PHONE);
        await page.goto("/");
        await tap(page.getByRole("link", { name: "Amber Wave" }).last());
        await expect(page.getByRole("heading", { name: "Amber Wave", level: 1 })).toBeVisible();
        const add = page.getByRole("button", { name: "Add to bag" }).filter({ visible: true }).first();
        await expectThumbSized(add);
        await tap(add);
        const checkout = page.getByRole("dialog", { name: /Your bag/ }).getByRole("button", { name: /Checkout/ });
        await expectThumbSized(checkout);
        await tap(checkout);
        await expect(page).toHaveURL(/\/checkout$/);
        expect(taps).toBeLessThanOrEqual(4);
      },
    },
    {
      actor: "Shopper",
      title: "Sees price, stock, delivery and returns before deciding",
      run: async ({ newVisitor }) => {
        const page = await newVisitor();
        await page.setViewportSize(PHONE);
        await page.goto("/products/amber-wave");
        await expect(page.getByText("₦90,000").filter({ visible: true }).first()).toBeInViewport();
        await expect(page.getByRole("main")).toContainText(/in stock|left/i);
        await expect(page.getByRole("main")).toContainText(/delivery/i);
        await expect(page.getByRole("main")).toContainText(/return/i);
      },
    },
    {
      actor: "Shopper",
      title: "Gets the right keyboard for each field, and the phone can fill the form in",
      run: async ({ page }) => {
        await expect(page.getByLabel("Email")).toHaveAttribute("type", "email");
        await expect(page.getByLabel("Phone (WhatsApp)")).toHaveAttribute("type", "tel");
        for (const [label, fill] of [["Full name", "name"], ["Email", "email"], ["Phone (WhatsApp)", "tel"], ["Street address", /address/]] as const) {
          await expect(page.getByLabel(label)).toHaveAttribute("autocomplete", fill);
        }
      },
    },
    {
      actor: "Shopper",
      title: "Types a bad phone number and is told how to fix it, next to the field",
      run: async ({ page }) => {
        await fillCheckout(page, { phone: "123" });
        await payButton(page).click();
        await expect(page.getByLabel("Phone (WhatsApp)")).toBeFocused();
        await expect(page.getByLabel("Phone (WhatsApp)")).toHaveAttribute("aria-invalid", "true");
        await page.getByLabel("Phone (WhatsApp)").fill("08031234567");
      },
    },
    {
      actor: "Shopper",
      title: "Pays, and the confirmation fits the screen",
      run: async ({ page }) => {
        await expectThumbSized(payButton(page));
        await payButton(page).click();
        await page.getByRole("button", { name: "Pay with a good card" }).click();
        await expect(page.getByText("Order confirmed")).toBeVisible();
        await expectFitsWidth(page);
      },
    },
    {
      actor: "Owner",
      title: "Moves between screens with the phone menu",
      run: async ({ newVisitor }) => {
        owner = await newVisitor();
        await owner.setViewportSize(PHONE);
        await signInAsOwner(owner);
        for (const [link, heading] of [["Deliveries", "Deliveries"], ["Catalog", /Catalog|Products/], ["Settings", "Store settings"]] as const) {
          await owner.getByRole("button", { name: "Open admin menu" }).click();
          await owner.getByRole("dialog").getByRole("link", { name: link, exact: true }).click();
          await expect(owner.getByRole("heading", { level: 1, name: heading })).toBeVisible();
          await expect(owner.getByRole("dialog")).toHaveCount(0);
        }
      },
    },
    {
      actor: "Owner",
      title: "Marks the order as on its way from the phone",
      run: async () => {
        await owner.goto(`/admin/orders/${sql("select id from orders limit 1")}`);
        await choose(owner, "Status", "Out for delivery");
        await owner.getByLabel("Rider name").fill("Musa");
        await owner.getByLabel("Rider phone").fill("08029998888");
        await owner.getByRole("button", { name: "Save and email customer" }).click();
        await expect.poll(() => sql("select status from order_deliveries limit 1")).toBe("out_for_delivery");
      },
    },
    {
      actor: "Owner",
      title: "Lists a new wig from the phone, photo included",
      run: async () => {
        await owner.goto("/admin/catalog/new");
        await choose(owner, "Product status", "Published");
        await owner.getByLabel(/^Name/).fill("Pocket Curl");
        await owner.getByRole("button", { name: "Classic", exact: true }).click();
        await owner.getByLabel(/^Colour/).fill("Jet black");
        await owner.getByRole("button", { name: /Next: Photos/ }).click();
        await owner.getByLabel("Choose photos").setInputFiles(PHOTO);
        await expect(owner.getByLabel("Photo 1 description")).toBeVisible();
        await expectFitsWidth(owner);
        await owner.getByRole("button", { name: /Next: Variants/ }).click();
        await owner.getByRole("button", { name: '18"', exact: true }).click();
        await owner.getByRole("button", { name: "Create rows" }).click();
        await owner.getByLabel("Price (₦)").fill("85000");
        await owner.getByLabel("Stock", { exact: true }).fill("3");
        await owner.getByRole("button", { name: "Apply to all rows" }).click();
        await expectFitsWidth(owner);
        await owner.getByRole("button", { name: /Next: Review/ }).click();
        await owner.getByRole("button", { name: "Publish product" }).click();
        await expect.poll(() => sql("select status from products where name='Pocket Curl'")).toBe("published");
      },
    },
  ],
);
