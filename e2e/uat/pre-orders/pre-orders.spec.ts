import { expect, type Page } from "@playwright/test";
import { uatJourney } from "../support/journey";
import { expectUsable, watchErrors } from "../support/usability";
import { ADDRESS, fillCheckout, openInbox, payButton, seedProduct, signInAsOwner, sql } from "../support/world";

let ada: Page;
let bola: Page;
const orders: Record<string, string> = {};

const status = (id: string) => sql(`select status from orders where id='${id}'`);
const stock = (sku: string) => sql(`select stock from product_variants where sku='${sku}'`);
const paysHere = async (page: Page, amount: string) => {
  await expect(page.getByRole("heading", { name: `Pay ${amount}` })).toBeVisible();
  await page.getByRole("button", { name: "Pay with a good card" }).click();
};
const preOrder = async (page: Page, who: string, email: string) => {
  await page.goto("/products/ruby-curl");
  await page.getByRole("button", { name: '20" · 200%, pre-order' }).click();
  await expect(page.getByText(/Pay ₦50,000 to secure your slot, then 1 payment/)).toBeVisible();
  await page.getByRole("button", { name: "Pre-order", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Pre-order", exact: true })).toBeVisible();
  await fillCheckout(page, { name: who, email });
  await expect(page.getByText(/Your first payment secures your slot/)).toBeVisible();
  await expect(payButton(page)).toContainText("₦50,000");
  await payButton(page).click();
  await paysHere(page, "₦50,000");
  await expect(page.getByText(/Your slot is secured/)).toBeVisible();
  orders[who] = sql("select id from orders order by created_at desc limit 1");
};

uatJourney(
  {
    folder: __dirname,
    title: "Paid pre-orders",
    purpose:
      "Shoppers pay to secure a wig the shop does not have. The owner sees what to buy in, and whoever paid first gets the first one that arrives.",
  },
  [
    {
      actor: "Setup",
      title: "Put a sold-out length and a coming-soon wig in the shop",
      run: async () => {
        await seedProduct("ruby-curl", "Ruby Curl", {
          variants: [{ length: "18", naira: 90_000, stock: 2 }, { length: "20", naira: 100_000, stock: 0 }],
        });
        await seedProduct("next-drop", "Next Drop", { status: "coming_soon", variants: [{ length: "22", naira: 200_000, stock: 0 }] });
      },
    },
    {
      actor: "Shopper",
      title: "Cannot buy either while there is no pre-order plan, and is not shown the coming price",
      run: async ({ newVisitor }) => {
        ada = await newVisitor();
        await ada.goto("/products/ruby-curl");
        await ada.getByRole("button", { name: '20" · 200%, out of stock' }).click();
        await expect(ada.getByRole("button", { name: "Out of stock", exact: true }).first()).toBeDisabled();
        await ada.goto("/products/next-drop");
        await expect(ada.getByText("Coming soon").first()).toBeVisible();
        await expect(ada.getByText("₦200,000")).toHaveCount(0);
      },
    },
    {
      actor: "Owner",
      title: "Sets up a pre-order plan: half to secure a slot, half a month later",
      run: async ({ page }) => {
        await signInAsOwner(page);
        await page.goto("/admin/payment-plans/new");
        await page.getByLabel("Name").fill("Pre-order in two parts");
        await page.getByRole("radio", { name: /Pre-orders/ }).check();
        await page.getByRole("button", { name: "Remove payment 3" }).click();
        await page.getByLabel("To secure a slot (%)").fill("50");
        await page.getByLabel("Payment 2 (%)").fill("50");
        await page.getByRole("button", { name: "Save plan" }).click();
        await expect(page.getByText("Pre-order, 50% to secure a slot, then 50% on day 30")).toBeVisible();
      },
    },
    { actor: "Shopper", title: "Ada pays half and secures the first slot", run: () => preOrder(ada, "Ada Obi", ADDRESS.email) },
    {
      actor: "Shopper",
      title: "Bola secures the next one, then pays the rest while waiting",
      run: async ({ newVisitor }) => {
        bola = await newVisitor();
        await preOrder(bola, "Bola Ade", "bola@example.test");
        // Nothing has arrived, so the delivery fee and second half are all that is left.
        await bola.getByRole("button", { name: /^Pay ₦53,500/ }).click();
        await paysHere(bola, "₦53,500");
        await expect(bola.getByText("Order confirmed")).toBeVisible();
        await expect(bola.getByText(/Not in stock yet/)).toBeVisible();
        expect(status(orders["Bola Ade"])).toBe("paid");
      },
    },
    {
      actor: "Owner",
      title: "Sees two people waiting, and cannot send Bola's yet",
      run: async ({ page }) => {
        await page.goto(`/admin/orders/${orders["Bola Ade"]}`);
        await expect(page.getByText(/Not in stock yet/)).toBeVisible();
        await expect(page.getByRole("heading", { name: /^(Delivery|Pickup)$/ })).toHaveCount(0);
        await page.goto("/admin");
        await page.getByRole("link", { name: "2 people waiting" }).click();
        await expect(page.getByRole("heading", { name: "To stock", level: 1 })).toBeVisible();
        const row = page.getByRole("listitem").filter({ hasText: "Ruby Curl" });
        await expect(row).toContainText("2 people waiting");
        await expect(row).toContainText("₦153,500 paid, ₦53,500 left · 1 fully paid");
      },
    },
    {
      actor: "Owner",
      title: "Records one arrival, and it is Ada's",
      run: async ({ page, context }) => {
        await page.getByLabel("How many arrived").fill("0");
        await page.getByRole("button", { name: "Stock arrived" }).click();
        await expect(page.getByText("Enter a number from 1 to 10,000")).toBeVisible();
        await page.getByLabel("How many arrived").fill("1");
        await page.getByRole("button", { name: "Stock arrived" }).click();
        await expect(page.getByText("1 set aside for pre-orders")).toBeVisible();
        await expect(page.getByRole("listitem").filter({ hasText: "Ruby Curl" })).toContainText("1 person waiting");
        expect(stock("ruby-curl-20")).toBe("0");
        const mail = await openInbox(context, ADDRESS.email, /pre-order is here/i);
        await expect(mail.getByText(/₦53,500/).first()).toBeVisible();
        await mail.close();
      },
    },
    {
      actor: "Owner",
      title: "Records three more: Bola gets one and two go on sale",
      run: async ({ page }) => {
        await page.getByLabel("How many arrived").fill("3");
        await page.getByRole("button", { name: "Stock arrived" }).click();
        await expect(page.getByText("1 set aside for pre-orders, 2 added to stock")).toBeVisible();
        await expect(page.getByText("Nobody is waiting for a pre-order.")).toBeVisible();
        expect(stock("ruby-curl-20")).toBe("2");
        await page.goto("/admin/deliveries");
        await expect(page.getByText("Bola Ade")).toBeVisible();
        await expect(page.getByText("Ada Obi")).toHaveCount(0);
      },
    },
    {
      actor: "Shopper",
      title: "Can now buy that length the normal way",
      run: async () => {
        await ada.goto("/products/ruby-curl");
        await ada.getByRole("button", { name: '20" · 200%', exact: true }).click();
        await expect(ada.getByRole("button", { name: "Add to bag" }).first()).toBeEnabled();
      },
    },
    {
      actor: "Shopper",
      title: "Pre-orders the coming-soon wig, has a card declined, and can try again",
      run: async () => {
        await ada.goto("/products/next-drop");
        await expect(ada.getByText("₦200,000").first()).toBeVisible();
        await ada.getByRole("button", { name: "Pre-order", exact: true }).click();
        await fillCheckout(ada);
        await payButton(ada).click();
        await ada.getByRole("button", { name: /declined/i }).click();
        await expect(ada.getByRole("alert")).toContainText("declined");
        await ada.goto(`/checkout/complete?reference=${ada.url().split("/").pop()}`);
        await expect(ada.getByText("Payment did not go through")).toBeVisible();
        await ada.getByRole("link", { name: "Try again" }).click();
        await expect(ada.getByRole("heading", { name: "Pre-order", exact: true })).toBeVisible();
        await expect(ada.getByText("Next Drop").first()).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Still emails people who joined the old waitlist, once",
      run: async ({ page }) => {
        sql(`insert into product_waitlist(id,product_id,name,email) select 'old-1',id,'Chi','chi@example.test' from products where slug='ruby-curl'`);
        await page.goto(`/admin/catalog/${sql("select id from products where slug='ruby-curl'")}/edit`);
        await expect(page.getByRole("cell", { name: "chi@example.test" })).toBeVisible();
        const [file] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Export CSV" }).click()]);
        expect(file.suggestedFilename()).toMatch(/\.csv$/);
        await page.getByRole("button", { name: "Notify waitlist" }).click();
        await page.getByRole("dialog").getByRole("button", { name: "Send emails" }).click();
        await expect(page.getByText("Sent 1, failed 0")).toBeVisible();
        await expect(page.getByRole("button", { name: "Notify waitlist" })).toBeDisabled();
      },
    },
    {
      actor: "Shopper",
      title: "Can use the pre-order pages on a phone",
      run: async () => {
        const errors = watchErrors(ada);
        await expectUsable({ page: ada, errors }, "/products/next-drop");
        await expectUsable({ page: ada, errors }, "/checkout?preorder=1");
      },
    },
  ],
);
