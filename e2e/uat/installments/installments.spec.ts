import { expect, type Page } from "@playwright/test";
import { uatJourney } from "../support/journey";
import { expectUsable, watchErrors } from "../support/usability";
import { addToBag, ADDRESS, fillCheckout, openInbox, payButton, seedProduct, signInAsOwner, sql } from "../support/world";

let shopper: Page;
let guest: Page;
let first = "";

const order = (id: string, column: string) => sql(`select ${column} from orders where id='${id}'`);
const newest = () => sql("select id from orders order by created_at desc limit 1");
const stock = () => sql("select stock from product_variants where sku='amber-wave-18'");
const paysHere = async (page: Page, amount: string) => {
  await expect(page.getByRole("heading", { name: `Pay ${amount}` })).toBeVisible();
  await page.getByRole("button", { name: "Pay with a good card" }).click();
};
/** As if that many days had passed. */
const passDays = (id: string, days: number) =>
  sql(`update order_installments set due_on=due_on-${days} where paid_at is null and order_id='${id}'`);

uatJourney(
  {
    folder: __dirname,
    title: "Paying in installments",
    purpose:
      "The owner decides how a wig can be paid for in parts. A shopper pays the first part at checkout and the rest from a link, the wig is kept for them, and it is sent once it is fully paid.",
  },
  [
    {
      actor: "Setup",
      title: "Put a ₦100,000 wig in the shop",
      run: async () => {
        await seedProduct("amber-wave", "Amber Wave", { variants: [{ length: "18", naira: 100_000, stock: 3 }] });
      },
    },
    {
      actor: "Owner",
      title: "Sets up a plan, and cannot save it until the payments add up to 100%",
      run: async ({ page }) => {
        await signInAsOwner(page);
        await page.getByRole("link", { name: "Payment plans" }).click();
        await page.getByRole("link", { name: "New plan" }).click();
        await page.getByLabel("Name").fill("Pay over 2 months");
        await page.getByLabel("Payment 3 (%)").fill("20");
        await expect(page.getByText("10% left to assign")).toBeVisible();
        await expect(page.getByRole("button", { name: "Save plan" })).toBeDisabled();
        await page.getByLabel("Payment 3 (%)").fill("30");
        await expect(page.getByText("Adds up to 100%")).toBeVisible();
        await page.getByLabel("Days after down payment").last().fill("20");
        await page.getByRole("button", { name: "Save plan" }).click();
        await expect(page.getByText("Must be more than 30 days")).toBeVisible();
        await page.getByLabel("Days after down payment").last().fill("60");
        await page.getByLabel("Cancellation fee (%)").fill("10");
        await page.getByRole("button", { name: "Save plan" }).click();
        await expect(page.getByText("40% down, then 30% on day 30, 30% on day 60")).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Sees the plan on the wig, and what each way of paying costs at checkout",
      run: async ({ newVisitor }) => {
        shopper = await newVisitor();
        await shopper.goto("/products/amber-wave");
        await expect(shopper.getByText("Or ₦40,000 today, then 2 payments")).toBeVisible();
        await addToBag(shopper, "amber-wave");
        await shopper.goto("/checkout");
        await fillCheckout(shopper);
        await expect(payButton(shopper)).toContainText("₦103,500");
        await shopper.getByRole("radio", { name: /Pay over 2 months/ }).check();
        await expect(shopper.getByText(/we may keep 10% of what you have paid/)).toBeVisible();
        // The delivery fee is part of the last payment.
        await expect(shopper.getByText("₦33,500")).toBeVisible();
        await expect(payButton(shopper)).toContainText("₦40,000");
      },
    },
    {
      actor: "Shopper",
      title: "Changes their mind at Paystack, comes back, and still pays only the first part",
      run: async () => {
        await shopper.getByRole("radio", { name: /Pay in full/ }).check();
        await payButton(shopper).click();
        await expect(shopper.getByRole("heading", { name: "Pay ₦103,500" })).toBeVisible();
        await shopper.goto("/checkout");
        await fillCheckout(shopper);
        await shopper.getByRole("radio", { name: /Pay over 2 months/ }).check();
        await payButton(shopper).click();
        await paysHere(shopper, "₦40,000");
        await expect(shopper.getByText("Payment received")).toBeVisible();
        await expect(shopper.getByText("₦40,000 paid, ₦63,500 left")).toBeVisible();
        first = newest();
        expect(order(first, "status")).toBe("part_paid");
        expect(stock()).toBe("2");
      },
    },
    {
      actor: "Shopper",
      title: "Opens the emailed link on another device and pays the next part",
      run: async ({ context, newVisitor }) => {
        const mail = await openInbox(context, ADDRESS.email, /order/i);
        const link = await mail.getByRole("link", { name: /order|pay/i }).first().getAttribute("href");
        await mail.close();
        guest = await newVisitor();
        await guest.goto(link!);
        await expect(guest.getByText("₦40,000 paid, ₦63,500 left")).toBeVisible();
        await expect(guest.getByRole("button", { name: "Pay all ₦63,500" })).toBeVisible();
        await guest.getByRole("button", { name: "Pay ₦30,000" }).click();
        await paysHere(guest, "₦30,000");
        await expect(guest.getByText("₦70,000 paid, ₦33,500 left")).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Has a card declined for the last part, and does not lose the wig",
      run: async () => {
        await guest.locator("#main").getByRole("link", { name: "Track order" }).click();
        await guest.getByRole("button", { name: "Pay ₦33,500" }).click();
        await guest.getByRole("button", { name: /declined/i }).click();
        await expect.poll(() => order(first, "status")).toBe("part_paid");
        expect(stock()).toBe("2");
      },
    },
    {
      actor: "Owner",
      title: "Sees who is late, and cannot send the wig yet",
      run: async ({ page }) => {
        passDays(first, 62);
        await page.goto("/admin/orders");
        await page.getByRole("button", { name: "Overdue" }).click();
        await expect(page.getByText(/₦33,500 was due/)).toBeVisible();
        await page.getByRole("link", { name: "View order" }).click();
        await expect(page.getByText("Status: Part paid")).toBeVisible();
        await expect(page.getByText("Overdue")).toBeVisible();
        await expect(page.getByRole("heading", { name: /^(Delivery|Pickup)$/ })).toHaveCount(0);
      },
    },
    {
      actor: "Shopper",
      title: "Pays the last part, and the order is confirmed",
      run: async ({ context }) => {
        const mail = await openInbox(context, ADDRESS.email, /order/i);
        const link = await mail.getByRole("link", { name: /order|pay/i }).first().getAttribute("href");
        await mail.close();
        await guest.goto(link!);
        await guest.getByRole("button", { name: "Pay ₦33,500" }).click();
        await paysHere(guest, "₦33,500");
        await expect(guest.getByText("Order confirmed")).toBeVisible();
        expect(order(first, "status")).toBe("paid");
      },
    },
    {
      actor: "Owner",
      title: "Can now send it, and the books show one ₦103,500 sale",
      run: async ({ page }) => {
        await page.goto("/admin/deliveries");
        await expect(page.getByText("Ada Obi")).toBeVisible();
        await page.goto("/admin/finance");
        await expect(page.getByText("₦103,500.00").first()).toBeVisible();
        await expect(page.getByText(/from part-paid orders/)).toHaveCount(0);
      },
    },
    {
      actor: "Shopper",
      title: "Buys another in parts, then stops paying",
      run: async () => {
        await addToBag(shopper, "amber-wave");
        await shopper.goto("/checkout");
        await fillCheckout(shopper);
        await shopper.getByRole("radio", { name: /Pay over 2 months/ }).check();
        await payButton(shopper).click();
        await paysHere(shopper, "₦40,000");
        await expect(shopper.getByText("Payment received")).toBeVisible();
        passDays(newest(), 38);
      },
    },
    {
      actor: "Owner",
      title: "Is told, cancels it, and keeps the ₦4,000 fee",
      run: async ({ page }) => {
        await page.goto("/admin");
        await page.getByRole("link", { name: /1 order to chase or cancel/ }).click();
        await page.getByRole("button", { name: "Past grace period" }).click();
        await page.getByRole("link", { name: "View order" }).click();
        await page.getByRole("button", { name: "Cancel order" }).click();
        const dialog = page.getByRole("dialog");
        await expect(dialog).toContainText("The shop keeps a ₦4,000.00 cancellation fee. ₦36,000.00 goes back to the customer");
        await dialog.getByLabel("Reason").fill("Stopped paying");
        await dialog.getByRole("button", { name: "Cancel and refund" }).click();
        await expect(page.getByText("Status: Cancelled")).toBeVisible();
        expect(stock()).toBe("2");
        await page.goto("/admin/finance");
        await expect(page.getByText("Cancellation fees", { exact: true })).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Limits the plan to chosen wigs, then deletes it",
      run: async ({ page }) => {
        await page.goto("/admin/payment-plans");
        await page.getByRole("link", { name: "Pay over 2 months" }).click();
        await page.getByRole("switch", { name: "All products" }).click();
        await page.getByRole("button", { name: "Save plan" }).click();
        await expect(page.getByText("Choose at least one product")).toBeVisible();
        await page.getByLabel("Amber Wave").check();
        await page.getByRole("button", { name: "Save plan" }).click();
        await expect(page.getByText("1 product", { exact: true })).toBeVisible();
        await page.getByRole("link", { name: "Pay over 2 months" }).click();
        await page.getByRole("button", { name: "Delete plan" }).click();
        await page.getByRole("dialog").getByRole("button", { name: "Delete plan" }).click();
        await expect(page.getByText("Plan deleted")).toBeVisible();
        await expect(page.getByRole("link", { name: "Pay over 2 months" })).toHaveCount(0);
      },
    },
    {
      actor: "Shopper",
      title: "Can read the order on a phone",
      run: async () => {
        await expectUsable({ page: guest, errors: watchErrors(guest) }, new URL(guest.url()).pathname + new URL(guest.url()).search);
      },
    },
  ],
);
