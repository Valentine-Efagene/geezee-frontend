import { expect, type Page } from "@playwright/test";
import { uatJourney } from "../support/journey";
import { expectUsable, watchErrors } from "../support/usability";
import {
  addToBag, ADDRESS, choose, fillCheckout, openInbox, payButton, seedProduct, signInAsOwner,
} from "../support/world";

let shopper: Page;
let rider: Page;
/** Left open on the tracking page while things change. */
let waiting: Page;
let riderLink = "";
let deliveryCode = "";
let orderNumber = "";
const COLLECTOR = { name: "Bola Ade", email: "bola@example.test", phone: "08035556666" };

const track = async (page: Page, phone: string) => {
  await page.getByLabel("Phone used at checkout").fill(phone);
  await page.getByRole("button", { name: "Track order" }).click();
};
/** What the browser says when someone comes back to the page. It then asks for news at once. */
const comeBack = (page: Page) => page.evaluate(() => window.dispatchEvent(new Event("focus")));
const order = (page: Page) => page.getByRole("region", { name: /^Order / });

uatJourney(
  {
    folder: __dirname,
    title: "Delivery, pickup and tracking",
    purpose: "The owner records who is delivering an order and how far it has got, the rider confirms it with the shopper's code, and the shopper can follow it or collect it instead.",
  },
  [
    {
      actor: "Setup",
      title: "Put one wig in the shop",
      run: () => seedProduct("amber-wave", "Amber Wave", { variants: [{ length: "18", naira: 90_000, stock: 5 }] }),
    },
    {
      actor: "Shopper",
      title: "Buys it and opens tracking from the confirmation without typing the phone again",
      run: async ({ newVisitor }) => {
        shopper = await newVisitor();
        await addToBag(shopper, "amber-wave");
        await shopper.getByRole("dialog", { name: /Your bag/ }).getByRole("button", { name: /Checkout/ }).click();
        await fillCheckout(shopper);
        await payButton(shopper).click();
        await shopper.getByRole("button", { name: "Pay with a good card" }).click();
        await expect(shopper.getByText("Order confirmed")).toBeVisible();
        await expect(shopper.getByText(/You will need a delivery code/)).toBeVisible();
        await shopper.getByRole("main").getByRole("link", { name: "Track order" }).click();
        await expect(order(shopper).getByText(/Amber Wave/)).toBeVisible();
        await expect(shopper.getByLabel("Phone used at checkout")).toHaveCount(0);
        await expect(order(shopper).locator("[aria-current=step]")).toContainText("Paid");
        await expect(order(shopper).locator("[aria-current=step] time")).toBeVisible();
        await expect(order(shopper).getByText("Expected delivery")).toBeVisible();
        await expect(order(shopper).getByRole("link", { name: "Get help with this order" })).toBeVisible();
        orderNumber = new URL(shopper.url()).searchParams.get("order")!;
      },
    },
    {
      actor: "Shopper",
      title: "Looks it up by hand: refused with the wrong phone, found with the right one",
      run: async () => {
        await shopper.getByRole("button", { name: "Track another order" }).click();
        await shopper.getByLabel("Order number").fill(orderNumber);
        await track(shopper, "08039999999");
        await expect(shopper.getByText(/could not find this order/)).toBeVisible();
        await track(shopper, ADDRESS.phone);
        await expect(order(shopper).getByText(/Amber Wave/)).toBeVisible();
        await expect(order(shopper).locator("[aria-current=step]")).toContainText("Paid");
      },
    },
    {
      actor: "Owner",
      title: "Finds the order under Deliveries",
      run: async ({ page }) => {
        await signInAsOwner(page);
        await page.getByRole("link", { name: "Deliveries", exact: true }).click();
        const row = page.getByRole("listitem").filter({ hasText: ADDRESS.name });
        await expect(row).toContainText("Not started");
        await expect(row).toContainText(ADDRESS.street);
        await row.getByRole("link", { name: "Update delivery" }).click();
        await expect(page.getByRole("heading", { name: "Delivery" })).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Cannot send it out without a rider",
      run: async ({ page }) => {
        await choose(page, "Status", "Out for delivery");
        await page.getByRole("button", { name: "Save and email customer" }).click();
        await expect(page.getByText("Enter the rider's name")).toBeVisible();
        await expect(page.getByLabel("Rider name")).toBeFocused();
        await page.getByLabel("Rider name").fill("Musa Bello");
        await page.getByLabel("Rider phone").fill("0802");
        await page.getByRole("button", { name: "Save and email customer" }).click();
        await expect(page.getByLabel("Rider phone")).toHaveAccessibleDescription(/Enter a complete phone number/);
        await expect(page.getByLabel("Rider phone")).toBeFocused();
        await page.getByLabel("Rider name").fill("");
        await choose(page, "Status", "Shipped");
        await page.getByLabel("Rider phone").fill("");
        await page.getByRole("button", { name: "Save and email customer" }).click();
        await expect(page.getByLabel("Delivery company (optional)")).toHaveAccessibleDescription("Enter the delivery company or a rider");
        await choose(page, "Status", "Out for delivery");
      },
    },
    {
      actor: "Owner",
      title: "Enters the rider and sends it out",
      run: async ({ page }) => {
        await page.getByLabel("Rider name").fill("Musa Bello");
        await page.getByLabel("Rider phone").fill("08029998888");
        await page.getByLabel("Note to customer (optional)").fill("Arriving by 4pm");
        await page.getByRole("button", { name: "Save and email customer" }).click();
        await expect(page.getByText(/^Saved and customer emailed\. .*rider link/i)).toBeVisible();
        riderLink = await page.getByLabel("Rider confirmation link").inputValue();
        const top = async (label: string) => (await page.getByLabel(label, { exact: true }).boundingBox())!.y;
        expect(await top("Rider confirmation link")).toBeLessThan(await top("Status"));
        await expect(page.getByRole("link", { name: "Open WhatsApp" })).toHaveAttribute("href", /^https:\/\/wa\.me\/\+?234/);
        await page.reload();
        await expect(page.getByLabel("Rider name")).toHaveValue("Musa Bello");
        await expect(page.getByLabel("Status", { exact: true })).toContainText("Out for delivery");
      },
    },
    {
      actor: "Shopper",
      title: "Gets the rider's number and the delivery code by email, and the same on the tracking page it links to",
      run: async () => {
        // The page they left open follows along by itself.
        await comeBack(shopper);
        const here = order(shopper).locator("[aria-current=step]");
        await expect(here).toContainText("Out for delivery");
        await expect(here).toContainText("In progress");
        await expect(here.locator("time")).toBeVisible();
        await expect(order(shopper).getByRole("listitem").filter({ hasText: "Paid" }).first()).not.toContainText("In progress");
        const mail = await openInbox(shopper.context(), ADDRESS.email, /out for delivery/);
        await expect(mail.getByText(/Musa Bello, \+2348029998888/)).toBeVisible();
        const emailed = (await mail.getByText(/^Delivery code: \d{4}/).innerText()).match(/\d{4}/)![0];
        await mail.getByRole("link", { name: "Track your order" }).click();
        await expect(order(mail).locator("[aria-current=step]")).toContainText("Out for delivery");
        await expect(order(mail).getByRole("link", { name: "+2348029998888" })).toBeVisible();
        await expect(order(mail).getByText("Arriving by 4pm")).toBeVisible();
        await expect(order(mail).getByText("Delivery code", { exact: true })).toBeVisible();
        deliveryCode = await order(mail).getByText(/^\d{4}$/).innerText();
        expect(emailed).toBe(deliveryCode);
        await mail.close();
      },
    },
    {
      actor: "Shopper",
      title: "Sees the status but not the code with only the phone, or from a link that was changed or has expired",
      run: async ({ newVisitor }) => {
        const other = await newVisitor();
        for (const key of [`v1.9999999999.${"a".repeat(43)}`, `v1.1700000000.${"a".repeat(43)}`]) {
          await other.goto("/shop");
          await other.evaluate(() => sessionStorage.clear());
          await other.goto(`/track?order=${orderNumber}#key=${key}`);
          if (key.startsWith("v1.17")) await expect(other.getByText(/This link has expired/)).toBeVisible();
          await track(other, ADDRESS.phone);
          await expect(order(other).locator("[aria-current=step]")).toContainText("Out for delivery");
          await expect(order(other).getByText(/Your delivery code is in the email/)).toBeVisible();
          await expect(order(other).getByText(deliveryCode, { exact: true })).toHaveCount(0);
        }
      },
    },
    {
      actor: "Owner",
      title: "Replaces the rider's link, which ends the old one, and revokes that too",
      run: async ({ page, newVisitor }) => {
        const old = await newVisitor();
        const link = page.getByLabel("Rider confirmation link");
        const gone = async () => {
          await old.goto(riderLink);
          await expect(old.getByRole("heading", { name: "Link not active" })).toBeVisible();
        };
        await expect(page.getByText("Not opened yet.")).toBeVisible();
        await page.getByRole("button", { name: "New link" }).click();
        await page.getByRole("dialog").getByRole("button", { name: "Make new link" }).click();
        await expect(link).toBeVisible();
        await gone();
        riderLink = await link.inputValue();
        await page.getByRole("button", { name: "Revoke link" }).click();
        await page.getByRole("dialog").getByRole("button", { name: "Revoke link" }).click();
        await expect(page.getByText("No active link.")).toBeVisible();
        await gone();
        await page.getByRole("button", { name: "New link" }).click();
        riderLink = await link.inputValue();
      },
    },
    {
      actor: "Rider",
      title: "Opens the link on a phone and sees the order and area, but not who or where exactly",
      run: async ({ newVisitor }) => {
        rider = await newVisitor();
        let answer = () => {};
        const held = new Promise<void>((resolve) => (answer = resolve));
        await rider.route("**/rider/handoff/*", async (route) => {
          await held;
          await route.continue();
        });
        await rider.goto(riderLink);
        await expect(rider.getByRole("status", { name: "Loading delivery" })).toBeVisible();
        await expect(rider.getByText("Confirm delivery")).toHaveCount(0);
        answer();
        await expect(rider.getByRole("heading", { name: "Confirm delivery" })).toBeVisible();
        await expectUsable({ page: rider, errors: watchErrors(rider) }, riderLink);
        await expect(rider.getByText("Lagos, Lekki")).toBeVisible();
        await expect(rider.getByText(ADDRESS.name)).toHaveCount(0);
        await expect(rider.getByText(ADDRESS.street)).toHaveCount(0);
      },
    },
    {
      actor: "Owner",
      title: "Sees that the rider opened the link, without losing a note being typed",
      run: async ({ page }) => {
        await page.getByLabel("Note to customer (optional)").fill("Half typed");
        await comeBack(page);
        await expect(page.getByText(/^Opened on /)).toBeVisible();
        await expect(page.getByLabel("Note to customer (optional)")).toHaveValue("Half typed");
      },
    },
    {
      actor: "Rider",
      title: "Is stopped by a missing or wrong code, then confirms with the customer's",
      run: async () => {
        const code = rider.getByLabel("Customer's delivery code");
        const confirm = rider.getByRole("button", { name: "Confirm delivery" });
        await confirm.click();
        await expect(rider.getByText("Enter the 4-digit code")).toBeVisible();
        await expect(code).toBeFocused();
        await code.fill(deliveryCode === "1000" ? "2000" : "1000");
        await confirm.click();
        await expect(rider.getByText(/That code does not match/)).toBeVisible();
        await code.fill(deliveryCode);
        await confirm.click();
        await expect(rider.getByRole("heading", { name: "Delivery confirmed" })).toBeVisible();
        await expect(rider.getByText(`Order #${orderNumber}`)).toBeVisible();
        const time = await rider.locator("time").innerText();
        await rider.reload();
        await expect(rider.getByRole("heading", { name: "Delivery confirmed" })).toBeVisible();
        await expect(rider.getByText(`Order #${orderNumber}`)).toBeVisible();
        await expect(rider.locator("time")).toHaveText(time);
        await expect(code).toHaveCount(0);
      },
    },
    {
      actor: "Owner",
      title: "Sees it turn to delivered with the note still there, and finds it on the Done list",
      run: async ({ page }) => {
        await comeBack(page);
        await expect(page.getByText("The status is now Delivered. What you typed is still here.")).toBeVisible();
        await expect(page.getByLabel("Status", { exact: true })).toContainText("Delivered");
        await expect(page.getByLabel("Note to customer (optional)")).toHaveValue("Half typed");
        await page.getByRole("link", { name: "Deliveries", exact: true }).click();
        await expect(page.getByText("Nothing to do.")).toBeVisible();
        await page.getByRole("button", { name: "Done", exact: true }).click();
        await expect(page.getByRole("listitem").filter({ hasText: ADDRESS.name })).toContainText("Musa Bello");
      },
    },
    {
      actor: "Shopper",
      title: "Sees it was delivered, without the rider's number or the code",
      run: async () => {
        await track(shopper, ADDRESS.phone);
        await expect(order(shopper).locator("[aria-current=step]")).toContainText("Delivered");
        await expect(order(shopper).getByText("In progress")).toHaveCount(0);
        await expect(order(shopper).getByRole("link", { name: "See how returns work" })).toHaveAttribute("href", "/policies/returns");
        await expect(order(shopper).getByText("+2348029998888")).toHaveCount(0);
        await expect(order(shopper).getByText("Delivery code", { exact: true })).toHaveCount(0);
      },
    },
    {
      actor: "Owner",
      title: "Corrects a wrong status with a reason and without an email, then records a failed try and its return",
      run: async ({ page }) => {
        await page.getByRole("listitem").filter({ hasText: ADDRESS.name }).getByRole("link", { name: "Update delivery" }).click();
        const status = page.getByLabel("Status", { exact: true });
        const save = page.getByRole("button", { name: "Save and email customer" });
        await status.click();
        await expect(page.getByRole("option")).toHaveText(["Delivered"]);
        await page.keyboard.press("Escape");
        await page.getByRole("button", { name: "Correct status" }).click();
        const dialog = page.getByRole("dialog", { name: "Correct the status" });
        await choose(page, "Right status", "Out for delivery");
        await dialog.getByRole("button", { name: "Save correction" }).click();
        await expect(dialog.getByText("Say why you are changing it")).toBeVisible();
        await dialog.getByLabel("Reason").fill("Confirmed the wrong parcel");
        await dialog.getByRole("switch", { name: "Email the customer" }).click();
        await dialog.getByRole("button", { name: "Save correction" }).click();
        await expect(status).toContainText("Out for delivery");
        await expect(page.getByText("Out for delivery (corrected)")).toBeVisible();
        await expect(page.getByText("Reason: Confirmed the wrong parcel")).toBeVisible();
        await expect(page.getByText(/customer emailed/)).toHaveCount(0);

        await status.click();
        await expect(page.getByRole("option")).toHaveText([
          "Out for delivery", "Delivered", "Delivery attempt failed", "Returned to store",
        ]);
        await page.getByRole("option", { name: "Delivery attempt failed" }).click();
        await save.click();
        await expect(page.getByText("Say why it failed")).toBeVisible();
        await page.getByLabel("Reason").fill("Gate was locked");
        await page.getByLabel("Next try (optional)").fill("2099-01-05");
        await save.click();
        await expect(page.getByText("Next try: Mon 5 Jan")).toBeVisible();
        await choose(page, "Status", "Returned to store");
        await save.click();
        await expect(status).toContainText("Returned to store");
      },
    },
    {
      actor: "Owner",
      title: "Sends it out again and must explain marking it delivered without the code",
      run: async ({ page }) => {
        await choose(page, "Status", "Out for delivery");
        await page.getByRole("button", { name: "Save and email customer" }).click();
        await expect(page.getByLabel("Rider confirmation link")).toBeVisible();
        await choose(page, "Status", "Delivered");
        await page.getByRole("button", { name: "Save and email customer" }).click();
        await expect(page.getByText("Enter the code, or say why there is none")).toBeVisible();
        await page.getByLabel("Reason there is no code").fill("Customer called to say it came");
        await page.getByRole("button", { name: "Save and email customer" }).click();
        await expect(page.getByText("Reason: Customer called to say it came")).toBeVisible();
        await expect(page.getByLabel("Rider confirmation link")).toHaveCount(0);
      },
    },
    {
      actor: "Shopper",
      title: "Is not offered pickup while the shop has no pickup address",
      run: async ({ newVisitor }) => {
        shopper = await newVisitor();
        await addToBag(shopper, "amber-wave");
        await shopper.getByRole("dialog", { name: /Your bag/ }).getByRole("button", { name: /Checkout/ }).click();
        await expect(shopper.getByRole("button", { name: /^Pay ₦93,500/ })).toBeVisible();
        await expect(shopper.getByLabel("Pickup")).toHaveCount(0);
      },
    },
    {
      actor: "Owner",
      title: "Adds a pickup address in settings",
      run: async ({ page }) => {
        await page.goto("/admin/settings");
        await page.getByLabel("Pickup address").fill("5 Allen Avenue, Ikeja");
        await page.getByRole("button", { name: "Save settings" }).click();
        await expect(page.getByText("Settings saved")).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Goes to pay for delivery, comes back, and switches to free pickup",
      run: async () => {
        await shopper.reload();
        await fillCheckout(shopper, COLLECTOR);
        await payButton(shopper).click();
        await expect(shopper.getByRole("heading", { name: "Pay ₦93,500" })).toBeVisible();
        await shopper.goto("/checkout");
        await shopper.getByLabel("Pickup").check();
        await expect(shopper.getByText("5 Allen Avenue, Ikeja")).toBeVisible();
        await expect(shopper.getByLabel("Street address")).toHaveCount(0);
        await shopper.getByLabel("Full name").fill(COLLECTOR.name);
        await shopper.getByLabel("Email").fill(COLLECTOR.email);
        await shopper.getByLabel("Phone (WhatsApp)").fill(COLLECTOR.phone);
        await shopper.mouse.move(0, 0);
        await shopper.getByRole("button", { name: /^Pay ₦90,000/ }).click();
        await expect(shopper.getByRole("heading", { name: "Pay ₦90,000" })).toBeVisible();
        await shopper.getByRole("button", { name: "Pay with a good card" }).click();
        await expect(shopper.getByText("Order confirmed")).toBeVisible();
        await expect(shopper.getByText(/You will need a delivery code/)).toHaveCount(0);
      },
    },
    {
      actor: "Owner",
      title: "Sees it is a pickup and marks it ready, with no rider to fill in",
      run: async ({ page }) => {
        await page.goto("/admin/deliveries");
        const row = page.getByRole("listitem").filter({ hasText: COLLECTOR.name });
        await expect(row).toContainText("Pickup");
        await row.getByRole("link", { name: "Update pickup" }).click();
        await expect(page.getByRole("heading", { name: "Pickup" })).toBeVisible();
        await expect(page.getByLabel("Rider name")).toHaveCount(0);
        await page.getByLabel("Status", { exact: true }).click();
        await expect(page.getByRole("option")).toHaveText(["Preparing", "Ready for pickup"]);
        await page.getByRole("option", { name: "Ready for pickup" }).click();
        await page.getByRole("button", { name: "Save and email customer" }).click();
        await expect(page.getByText("Saved and customer emailed")).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Is told by email and on the tracking page where to collect it",
      run: async ({ newVisitor }) => {
        waiting = await newVisitor();
        await waiting.clock.install();
        const mail = await openInbox(shopper.context(), COLLECTOR.email, /ready for pickup/);
        await expect(mail.getByText("Pick up from: 5 Allen Avenue, Ikeja")).toBeVisible();
        await mail.getByRole("link", { name: "Track your order" }).click();
        await expect(order(mail).locator("[aria-current=step]")).toContainText("Ready for pickup");
        await expect(order(mail).getByText("5 Allen Avenue, Ikeja")).toBeVisible();
        await waiting.goto(mail.url());
        await track(waiting, COLLECTOR.phone);
        await expect(order(waiting).locator("[aria-current=step]")).toContainText("In progress");
        await mail.close();
      },
    },
    {
      actor: "Owner",
      title: "Marks it picked up, and nothing is left to do",
      run: async ({ page }) => {
        await choose(page, "Status", "Picked up");
        await page.getByRole("button", { name: "Save and email customer" }).click();
        await expect(page.getByLabel("Status", { exact: true })).toContainText("Picked up");
        await expect(page.getByRole("button", { name: "Save", exact: true })).toBeVisible();
        await page.getByRole("link", { name: "Deliveries", exact: true }).click();
        await expect(page.getByText("Nothing to do.")).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Sees the page they left open change to picked up within half a minute",
      run: async () => {
        await waiting.clock.runFor(31_000);
        await expect(order(waiting).locator("[aria-current=step]")).toContainText("Picked up");
        await expect(order(waiting).getByRole("link", { name: "See how returns work" })).toBeVisible();
      },
    },
  ],
);
