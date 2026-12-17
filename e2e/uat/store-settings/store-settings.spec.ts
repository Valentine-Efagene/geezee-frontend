import { expect } from "@playwright/test";
import { uatJourney } from "../support/journey";
import { signInAsOwner } from "../support/world";

uatJourney(
  {
    folder: __dirname,
    title: "Store settings",
    purpose: "The owner changes how shoppers reach the shop, and shoppers see the change straight away.",
  },
  [
    {
      actor: "Owner",
      title: "Enters a WhatsApp number, email and Instagram link",
      run: async ({ page }) => {
        await signInAsOwner(page);
        await page.goto("/admin/settings");
        await page.getByLabel(/WhatsApp number/).fill("+2348031234567");
        await page.getByLabel("Contact email").fill("hello@geezee.test");
        await page.getByLabel("Instagram URL").fill("https://instagram.com/geezee");
        await page.getByRole("button", { name: "Save settings" }).click();
        await expect(page.getByText("Settings saved")).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Finds the new details on the contact page and the WhatsApp button",
      run: async ({ newVisitor }) => {
        const shopper = await newVisitor();
        await shopper.goto("/contact");
        await expect(shopper.getByRole("main").getByText("hello@geezee.test").first()).toBeVisible();
        await expect(shopper.getByRole("link", { name: "Questions? WhatsApp" })).toHaveAttribute("href", /wa\.me\/2348031234567/);
      },
    },
    {
      actor: "Owner",
      title: "Is stopped from saving a bad link, and told which field",
      run: async ({ page }) => {
        await page.goto("/admin/settings");
        await page.getByLabel("Instagram URL").fill("javascript:alert(1)");
        await page.getByRole("button", { name: "Save settings" }).click();
        await expect(page.getByText(/Invalid instagramUrl/)).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Removes the WhatsApp number and the button goes away",
      run: async ({ page, newVisitor }) => {
        await page.goto("/admin/settings");
        await page.getByLabel(/WhatsApp number/).fill("");
        await page.getByRole("button", { name: "Save settings" }).click();
        await expect(page.getByText("Settings saved")).toBeVisible();
        const shopper = await newVisitor();
        await shopper.goto("/contact");
        await expect(shopper.getByRole("link", { name: "Questions? WhatsApp" })).toHaveCount(0);
      },
    },
  ],
);
