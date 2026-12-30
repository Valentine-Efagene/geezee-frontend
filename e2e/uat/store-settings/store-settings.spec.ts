import { expect } from "@playwright/test";
import { uatJourney } from "../support/journey";
import { expectAccessible, expectFitsWidth } from "../support/usability";
import { addToBag, choose, fillCheckout, payButton, seedProduct, signInAsOwner, sql } from "../support/world";

uatJourney(
  {
    folder: __dirname,
    title: "Store settings",
    purpose: "The owner changes how shoppers reach the shop and what delivery costs, and shoppers see the change straight away.",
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
      title: "Is asked for the rest of a contact phone, then enters one from Ghana",
      run: async ({ page }) => {
        await page.goto("/admin/settings");
        const phone = page.getByLabel("Contact phone");
        await phone.fill("0803");
        await page.getByRole("button", { name: "Save settings" }).click();
        await expect(page.getByText("Enter a complete phone number")).toBeVisible();
        await expect(phone).toBeFocused();
        await phone.fill("");
        await page.getByRole("combobox", { name: "Country code" }).last().selectOption({ label: "Ghana (+233)" });
        await phone.pressSequentially("0241234567");
        await expect(phone).toHaveValue("241 234 567");
        await expectAccessible(page);
        await expectFitsWidth(page);
        await page.getByRole("button", { name: "Save settings" }).click();
        await expect(page.getByText("Settings saved")).toBeVisible();
        expect(sql("select contact_phone from shop_settings")).toBe("+233241234567");
        await page.reload();
        await expect(phone).toHaveValue("241 234 567");
        await expect(phone).toHaveAccessibleDescription("+233");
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
    {
      actor: "Setup",
      title: "A ₦90,000 wig is on sale",
      run: () => seedProduct("amber-wave", "Amber Wave", { variants: [{ length: "18", naira: 90_000, stock: 2, isDefault: true }] }),
    },
    {
      actor: "Owner",
      title: "Writes a length guide, and shoppers see only the parts that are written",
      run: async ({ page, newVisitor }) => {
        const shopper = await newVisitor();
        await shopper.goto("/products/amber-wave");
        const guide = shopper.getByText("Length, density and cap size");
        await expect(shopper.getByRole("button", { name: "Add to bag" }).first()).toBeVisible();
        await expect(guide).toHaveCount(0);
        await page.goto("/admin/settings");
        await page.getByLabel("Length guide").fill("Measured from crown to tip.");
        await page.getByRole("button", { name: "Save settings" }).click();
        await expect(page.getByText("Settings saved")).toBeVisible();
        await shopper.reload();
        await guide.click();
        await expect(shopper.getByText("Measured from crown to tip.")).toBeVisible();
        await expect(shopper.getByText("Density", { exact: true })).toHaveCount(0);
      },
    },
    {
      actor: "Owner",
      title: "Changes the delivery fee, and cannot leave it blank",
      run: async ({ page }) => {
        await page.goto("/admin/settings");
        const fee = page.getByLabel("Delivery fee (₦)");
        await expect(fee).toHaveValue("3500");
        await fee.fill("");
        await page.getByRole("button", { name: "Save settings" }).click();
        await expect(page.getByText("Enter a delivery fee, or 0 for free delivery")).toBeVisible();
        await fee.fill("5,000");
        await expect(fee).toHaveValue("5000");
        await page.getByRole("button", { name: "Save settings" }).click();
        await expect(page.getByText("Settings saved")).toBeVisible();
        await page.reload();
        await expect(fee).toHaveValue("5000");
      },
    },
    {
      actor: "Owner",
      title: "Chooses how many wrong delivery codes a rider may enter",
      run: async ({ page }) => {
        const allowed = page.getByLabel("Wrong delivery codes allowed");
        await expect(allowed).toHaveValue("5");
        await allowed.fill("2");
        await page.getByRole("button", { name: "Save settings" }).click();
        await expect(page.getByText("Wrong delivery codes allowed must be from 3 to 20")).toBeVisible();
        await allowed.fill("7");
        await page.getByRole("button", { name: "Save settings" }).click();
        await expect(page.getByText("Settings saved")).toBeVisible();
        await page.reload();
        await expect(allowed).toHaveValue("7");
      },
    },
    {
      actor: "Shopper",
      title: "Sees the new fee at checkout",
      run: async ({ newVisitor }) => {
        const shopper = await newVisitor();
        await addToBag(shopper, "amber-wave");
        await shopper.goto("/checkout");
        await expect(shopper.getByText("₦5,000", { exact: true })).toBeVisible();
        await expect(payButton(shopper)).toContainText("₦95,000");
      },
    },
    {
      actor: "Owner",
      title: "Sets ₦2,000 for Lagos and leaves Oyo on the default",
      run: async ({ page }) => {
        await page.goto("/admin/settings");
        await page.getByRole("button", { name: "Delivery fees by state" }).click();
        const lagos = page.getByLabel("Lagos (₦)");
        await expect(lagos).toHaveValue("");
        await expect(lagos).toHaveAttribute("placeholder", "5000");
        await lagos.fill(".");
        await page.getByRole("button", { name: "Save settings" }).click();
        await expect(page.getByText("Check the delivery fee for Lagos")).toBeVisible();
        await lagos.fill("2,000");
        await expectAccessible(page);
        await expectFitsWidth(page);
        await page.getByRole("button", { name: "Save settings" }).click();
        await expect(page.getByText("Settings saved")).toBeVisible();
        await page.reload();
        await page.getByRole("button", { name: "Delivery fees by state (1 set)" }).click();
        await expect(lagos).toHaveValue("2000");
        await expect(page.getByLabel("Oyo (₦)")).toHaveValue("");
      },
    },
    {
      actor: "Shopper",
      title: "Is asked for a state before seeing a total, and each state shows its own fee",
      run: async ({ newVisitor }) => {
        const shopper = await newVisitor();
        await addToBag(shopper, "amber-wave");
        await shopper.goto("/checkout");
        await expect(shopper.getByText("Choose a state", { exact: true })).toBeVisible();
        await expect(payButton(shopper)).toHaveText("Pay with Paystack");
        await choose(shopper, "State", "Oyo");
        await expect(payButton(shopper)).toContainText("₦95,000");
        await choose(shopper, "State", "Lagos");
        await expect(shopper.getByText("₦2,000", { exact: true })).toBeVisible();
        await expect(payButton(shopper)).toContainText("₦92,000");
      },
    },
    {
      actor: "Shopper",
      title: "Goes to pay for Lagos, comes back, switches to Oyo and pays the Oyo total",
      run: async ({ newVisitor }) => {
        const shopper = await newVisitor();
        await addToBag(shopper, "amber-wave");
        await shopper.goto("/checkout");
        await fillCheckout(shopper);
        await payButton(shopper).click();
        await expect(shopper.getByRole("button", { name: "Pay with a good card" })).toBeVisible();
        await shopper.goto("/checkout");
        await fillCheckout(shopper, { state: "Oyo", area: "Ibadan" });
        await expect(payButton(shopper)).toContainText("₦95,000");
        await payButton(shopper).click();
        await shopper.getByRole("button", { name: "Pay with a good card" }).click();
        await expect(shopper.getByText("Order confirmed")).toBeVisible();
        expect(sql("select total_kobo from orders where status='paid'")).toBe("9500000");
        expect(sql("select stock from product_variants where sku='amber-wave-18'")).toBe("1");
      },
    },
    {
      actor: "Owner",
      title: "Makes Lagos free, then puts it back on the default",
      run: async ({ page, newVisitor }) => {
        await page.goto("/admin/settings");
        await page.getByRole("button", { name: /Delivery fees by state/ }).click();
        await page.getByLabel("Lagos (₦)").fill("0");
        await page.getByRole("button", { name: "Save settings" }).click();
        await expect(page.getByText("Settings saved")).toBeVisible();
        const shopper = await newVisitor();
        await addToBag(shopper, "amber-wave");
        await shopper.goto("/checkout");
        await choose(shopper, "State", "Lagos");
        await expect(shopper.getByText("Free", { exact: true })).toBeVisible();
        await expect(payButton(shopper)).toContainText("₦90,000");
        await page.getByLabel("Lagos (₦)").fill("");
        await page.getByRole("button", { name: "Save settings" }).click();
        await expect.poll(() => sql("select count(*) from geo_subdivisions where delivery_fee_kobo is not null")).toBe("0");
        await shopper.reload();
        await expect(payButton(shopper)).toContainText("₦95,000");
      },
    },
  ],
);
