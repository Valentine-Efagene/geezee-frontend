import { readFileSync } from "node:fs";
import { expect, type Page } from "@playwright/test";
import { uatJourney } from "../support/journey";
import { urls } from "../support/stack";
import { expectUsable, watchErrors } from "../support/usability";
import {
  addToBag, ADDRESS, confirmationCode, fillAddress, fillCheckout, openInbox, PASSWORD, payButton, seedProduct, signInAsOwner, sql,
} from "../support/world";

const EMAIL = "resume@example.test";
let shopper: Page;
let guest: Page;

const stock = () => sql("select stock from product_variants where sku='last-one-18'");
const checkoutFromBag = async (page: Page) =>
  page.getByRole("dialog", { name: /Your bag/ }).getByRole("button", { name: /Checkout/ }).click();
const payHere = async (page: Page) => {
  await page.getByRole("button", { name: "Pay with a good card" }).click();
  await expect(page.getByText("Order confirmed")).toBeVisible();
};

uatJourney(
  {
    folder: __dirname,
    title: "Resuming, cancelling and receipts",
    purpose: "A shopper can come back and pay for an order, cancel it without calling anyone, and keep a receipt. The owner decides before money goes back.",
  },
  [
    {
      actor: "Setup",
      title: "Put a wig with one piece left and a plentiful one in the shop, and give a shopper an account",
      run: async () => {
        await seedProduct("last-one", "Last One", { variants: [{ length: "18", naira: 90_000, stock: 1 }] });
        await seedProduct("amber-wave", "Amber Wave", { variants: [{ length: "20", naira: 100_000, stock: 9 }] });
        const post = (path: string, body: object) =>
          fetch(`${urls.apiDirect}${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
        await post("/auth/sign-up", { email: EMAIL, password: PASSWORD, phone: ADDRESS.phone, givenName: "Ada", familyName: "Obi" });
        await post("/auth/confirm-email", { email: EMAIL, code: await confirmationCode(EMAIL) });
      },
    },
    {
      actor: "Shopper",
      title: "Signs in, orders the last piece and leaves Paystack without paying",
      run: async ({ newVisitor }) => {
        shopper = await newVisitor();
        await shopper.goto("/login");
        await shopper.getByLabel("Email").fill(EMAIL);
        await shopper.getByLabel("Password", { exact: true }).fill(PASSWORD);
        await shopper.getByRole("button", { name: "Sign in" }).click();
        await expect(shopper).toHaveURL(/\/dashboard$/);
        await addToBag(shopper, "last-one");
        await checkoutFromBag(shopper);
        await fillAddress(shopper);
        await payButton(shopper).click();
        await expect(shopper.getByRole("heading", { name: "Pay ₦93,500" })).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Adds something else to the bag and checks out again, without being told the last piece is gone",
      run: async () => {
        await addToBag(shopper, "amber-wave");
        await checkoutFromBag(shopper);
        await payButton(shopper).click();
        await expect(shopper.getByRole("heading", { name: "Pay ₦193,500" })).toBeVisible();
        expect(sql("select string_agg(status::text, ',' order by created_at) from orders")).toBe("cancelled,placed");
      },
    },
    {
      actor: "Shopper",
      title: "Finds the order in the account later, with a time to pay by, and pays for that same order",
      run: async () => {
        await shopper.goto("/dashboard");
        await expect(shopper.getByText(/^Pay by .*, or this order is cancelled/)).toBeVisible();
        await shopper.getByRole("button", { name: "Pay now" }).click();
        await expect(shopper.getByRole("heading", { name: "Pay ₦193,500" })).toBeVisible();
        await payHere(shopper);
        expect(sql("select count(*) from orders")).toBe("2");
        expect(stock()).toBe("0");
      },
    },
    {
      actor: "Shopper",
      title: "Downloads the receipt",
      run: async () => {
        const [file] = await Promise.all([
          shopper.waitForEvent("download"),
          shopper.getByRole("button", { name: "Download receipt" }).click(),
        ]);
        expect(file.suggestedFilename()).toMatch(/^geezee-receipt-[0-9A-F]{8}\.html$/);
        const html = readFileSync(await file.path(), "utf8");
        for (const text of ["Last One", "Amber Wave", "₦193,500", EMAIL, ADDRESS.street]) expect(html).toContain(text);
      },
    },
    {
      actor: "Shopper",
      title: "Opens a past order from the account",
      run: async () => {
        await shopper.goto("/dashboard");
        await shopper.locator("#orders").getByRole("link", { name: /Last One/ }).click();
        await expect(shopper.getByRole("heading", { name: /^Order [0-9A-F]{8}$/ })).toBeVisible();
        await expect(shopper.getByText("This order was cancelled.")).toBeVisible();
        await expect(shopper.getByText(ADDRESS.street)).toBeVisible();
        await expect(shopper.getByRole("button", { name: "Pay now" })).toHaveCount(0);
      },
    },
    {
      actor: "Shopper",
      title: "The order page reads well and works on a computer and a phone",
      run: async () => {
        const size = shopper.viewportSize()!;
        const id = sql("select id from orders where status='paid'");
        await expectUsable({ page: shopper, errors: watchErrors(shopper) }, `/dashboard/orders/${id}`);
        await shopper.setViewportSize(size);
      },
    },
    {
      actor: "Shopper",
      title: "Orders without an account, changes their mind, and cancels from the tracking page before paying",
      run: async ({ newVisitor }) => {
        guest = await newVisitor();
        await addToBag(guest, "amber-wave");
        await checkoutFromBag(guest);
        await fillCheckout(guest);
        await payButton(guest).click();
        await expect(guest.getByRole("heading", { name: "Pay ₦103,500" })).toBeVisible();
        const before = Number(sql("select stock from product_variants where sku='amber-wave-20'"));
        await guest.goto(`/track?order=${sql("select left(id,8) from orders where status='placed'")}`);
        await guest.getByRole("button", { name: "Cancel order" }).click();
        await guest.getByRole("dialog").getByRole("button", { name: "Keep order" }).click();
        await guest.getByRole("button", { name: "Cancel order" }).click();
        await guest.getByRole("dialog").getByRole("button", { name: "Cancel order" }).click();
        await expect(guest.getByText("This order was cancelled.")).toBeVisible();
        expect(Number(sql("select stock from product_variants where sku='amber-wave-20'"))).toBe(before + 1);
      },
    },
    {
      actor: "Shopper",
      title: "Buys again and pays, then opens the order from the email on another device and asks to cancel",
      run: async ({ newVisitor }) => {
        await guest.goto("/checkout");
        await fillCheckout(guest);
        await payButton(guest).click();
        await payHere(guest);
        const phone = await newVisitor();
        const mail = await openInbox(phone.context(), ADDRESS.email, /confirmed/);
        await mail.getByRole("link", { name: "Track your order" }).click();
        await expect(mail.getByRole("region", { name: /^Order / })).toBeVisible();
        await expect(mail, "the key is taken out of the address bar").not.toHaveURL(/key=/);
        await mail.getByRole("button", { name: "Cancel order" }).click();
        await mail.getByLabel("Reason (optional)").fill("Ordered the wrong length");
        await mail.getByRole("button", { name: "Send request" }).click();
        await expect(mail.getByText(/You asked to cancel this order/)).toBeVisible();
        await expect(mail.getByRole("button", { name: "Cancel order" })).toHaveCount(0);
        await mail.close();
      },
    },
    {
      actor: "Owner",
      title: "Sees the request on the overview and in deliveries, and declines it with a note",
      run: async ({ page }) => {
        await signInAsOwner(page);
        await page.goto("/admin/deliveries");
        await expect(page.getByText("Cancellation requested")).toBeVisible();
        await page.goto("/admin");
        const requests = page.locator("div", { has: page.getByRole("heading", { name: "Cancellation requests" }) }).last();
        await requests.getByRole("link").click();
        await expect(page.getByText("Reason: Ordered the wrong length")).toBeVisible();
        await expect(page.getByRole("heading", { name: "Delivery", exact: true })).toHaveCount(0);
        await page.getByRole("button", { name: "Decline", exact: true }).click();
        await page.getByRole("dialog").getByLabel("Note to customer (optional)").fill("It is already with the courier");
        await page.getByRole("button", { name: "Decline request" }).click();
        await expect(page.getByText("Cancellation declined")).toBeVisible();
        await expect(page.getByRole("heading", { name: "Delivery", exact: true })).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Is told why by email",
      run: async () => {
        const mail = await openInbox(guest.context(), ADDRESS.email, /could not cancel/);
        await expect(mail.getByText("It is already with the courier")).toBeVisible();
        await mail.close();
      },
    },
    {
      actor: "Shopper",
      title: "Asks to cancel the paid order from the account",
      run: async () => {
        await shopper.goto("/dashboard");
        await shopper.getByRole("button", { name: "Cancel order" }).click();
        await shopper.getByRole("button", { name: "Send request" }).click();
        await expect(shopper.getByText(/You asked to cancel this order/)).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Approves it, which refunds everything through Paystack",
      run: async ({ page }) => {
        await page.goto("/admin");
        await page.getByRole("link", { name: sql("select upper(left(order_id,8)) from order_cancellations where status='requested'") }).first().click();
        await page.getByRole("button", { name: "Approve", exact: true }).click();
        await expect(page.getByRole("dialog")).toContainText("₦193,500");
        await page.getByRole("button", { name: "Cancel and refund" }).click();
        await expect(page.getByText("Cancellation approved")).toBeVisible();
        expect(stock()).toBe("1");
        expect(await (await fetch(`${urls.providers}/refunds/finish`)).json()).toEqual({ finished: 1 });
      },
    },
    {
      actor: "Shopper",
      title: "Sees the order cancelled and how much came back",
      run: async () => {
        await shopper.goto("/dashboard");
        await expect(shopper.getByText("No active orders")).toBeVisible();
        await shopper.locator("#orders").getByRole("link", { name: /Amber Wave|\+1/ }).first().click();
        await expect(shopper.getByText("This order was cancelled and ₦193,500 refunded.")).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Cancels a paid order nobody asked to cancel: a reason is needed, and it is refunded",
      run: async ({ page }) => {
        await page.goto(`/admin/orders/${sql("select id from orders where status='paid' and id in (select order_id from order_cancellations where status='declined')")}`);
        await page.getByRole("button", { name: "Cancel order" }).click();
        const dialog = page.getByRole("dialog");
        await expect(dialog).toContainText("₦103,500");
        await dialog.getByRole("button", { name: "Cancel and refund" }).click();
        await expect(dialog.getByText("Say why you are cancelling it")).toBeVisible();
        await dialog.getByLabel("Reason").fill("Damaged in the shop");
        await dialog.getByLabel("Note to customer (optional)").fill("Sorry, this one was damaged");
        await dialog.getByRole("button", { name: "Cancel and refund" }).click();
        await expect(page.getByRole("heading", { name: "Cancelled by the shop" })).toBeVisible();
        await expect(page.getByText("Reason: Damaged in the shop")).toBeVisible();
        await expect(page.getByRole("button", { name: "Cancel order" })).toHaveCount(0);
        await expect(page.getByRole("heading", { name: "Delivery", exact: true })).toHaveCount(0);
      },
    },
    {
      actor: "Shopper",
      title: "Is told by email, without the shop's own reason",
      run: async () => {
        const mail = await openInbox(guest.context(), ADDRESS.email, /has been cancelled/);
        await expect(mail.getByText("Sorry, this one was damaged")).toBeVisible();
        await expect(mail.getByText("Damaged in the shop")).toHaveCount(0);
        await mail.close();
      },
    },
    {
      actor: "Shopper",
      title: "Reads how cancelling works",
      run: async () => {
        await shopper.goto("/cancellations");
        await expect(shopper.getByText(/for 120 minutes/)).toBeVisible();
        await expect(shopper.getByRole("link", { name: "Returns & refunds" }).first()).toBeVisible();
      },
    },
  ],
);
