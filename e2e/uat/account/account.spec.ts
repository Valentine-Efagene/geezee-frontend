import { expect } from "@playwright/test";
import { uatJourney } from "../support/journey";
import { LEAKED_PASSWORD } from "../support/stack";
import { expectUsable, watchErrors } from "../support/usability";
import { addToBag, fillAddress, payButton, PASSWORD, readCode, seedProduct, signIn, sql } from "../support/world";

const EMAIL = "ada@example.test";
const CHANGED = "another-long-password";
const RESET = "third-long-password!";

uatJourney(
  {
    folder: __dirname,
    title: "Customer account",
    purpose: "A shopper creates an account, sees their orders in it, and stays in control of the password and session.",
  },
  [
    {
      actor: "Setup",
      title: "Put one wig in the shop",
      run: () => seedProduct("amber-wave", "Amber Wave", { variants: [{ length: "18", naira: 90_000, stock: 5 }] }),
    },
    {
      actor: "Shopper",
      title: "Signs up and is asked for the emailed code",
      run: async ({ page }) => {
        await page.goto("/signup");
        await page.getByLabel("First name").fill("Ada");
        await page.getByLabel("Last name").fill("Obi");
        await page.getByLabel("Email").fill(EMAIL);
        await page.getByLabel("Phone (WhatsApp)").fill("08031234567");
        await page.getByLabel("Password", { exact: true }).fill("short");
        await page.getByRole("button", { name: "Create account" }).click();
        await expect(page.getByText("Use at least 12 characters")).toBeVisible();
        await page.getByLabel("Password", { exact: true }).fill(LEAKED_PASSWORD);
        await page.getByRole("button", { name: "Create account" }).click();
        await expect(page.getByText(/known from a data leak/)).toBeVisible();
        await expect(page.getByLabel("Password", { exact: true })).toBeFocused();
        await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
        await page.getByRole("button", { name: "Create account" }).click();
        await expect(page.getByRole("heading", { name: "Confirm email" })).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Sees the resend button count down",
      run: async ({ page }) => {
        const resend = page.getByRole("button", { name: /Resend/ });
        await expect(resend).toBeDisabled();
        const before = await resend.innerText();
        await expect(resend).not.toHaveText(before, { timeout: 4_000 });
      },
    },
    {
      actor: "Shopper",
      title: "Closes the tab, signs in later, and confirms with the code",
      run: async ({ page, context }) => {
        await signIn(page, EMAIL);
        await expect(page.getByRole("heading", { name: "Confirm email" })).toBeVisible();
        // Reload so the page only has what the address bar gives it.
        await page.reload();
        await page.getByLabel("Confirmation code").fill(await readCode(context, EMAIL, /confirm|verify|code/i));
        await page.getByRole("button", { name: "Confirm and continue" }).click();
        await expect(page).toHaveURL(/\/dashboard$/);
        await expect(page.getByRole("heading", { level: 1 })).toContainText("Ada");
      },
    },
    {
      actor: "Shopper",
      title: "Buys a wig while signed in and finds it in the account",
      run: async ({ page }) => {
        await addToBag(page, "amber-wave");
        await page.getByRole("dialog", { name: /Your bag/ }).getByRole("button", { name: /Checkout/ }).click();
        await expect(page.getByLabel("Full name")).toHaveValue("Ada Obi");
        await expect(page.getByLabel("Email")).toHaveValue(EMAIL);
        await expect(page.getByLabel("Phone (WhatsApp)")).toHaveValue("803 123 4567");
        await payButton(page).click();
        await expect(page.getByText("Choose a state", { exact: true })).toBeVisible();
        await expect(page.getByLabel("State", { exact: true })).toBeFocused();
        await fillAddress(page);
        await expect(page.getByLabel("Save to my addresses")).toBeChecked();
        await payButton(page).click();
        await page.getByRole("button", { name: "Pay with a good card" }).click();
        await expect(page.getByText("Order confirmed")).toBeVisible();
        await page.goto("/dashboard");
        await expect(page.getByText(/Amber Wave/).first()).toBeVisible();
        await expect(page.getByText(/Paid · ₦93,500/)).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Starts a second order without paying, and filters the past orders",
      run: async ({ page }) => {
        await addToBag(page, "amber-wave");
        await page.goto("/checkout");
        // The address saved with the first order is ready to use.
        await expect(page.getByRole("button", { name: /12 Admiralty Way/ })).toHaveAttribute("aria-pressed", "true");
        await payButton(page).click();
        await expect(page.getByRole("heading", { name: "Pay ₦93,500" })).toBeVisible();
        await page.goto("/dashboard");
        await expect(page.getByText("1 order", { exact: true })).toBeVisible();
        const filter = async (status: string, show: string) => {
          await page.getByRole("button", { name: /^Filter & sort/ }).click();
          await page.getByRole("dialog").getByRole("button", { name: status }).click();
          await page.getByRole("dialog").getByRole("button", { name: "Oldest first" }).click();
          await page.getByRole("dialog").getByRole("button", { name: show }).click();
          await expect(page.getByRole("dialog")).toHaveCount(0);
        };
        await filter("Cancelled", "Show 0 orders");
        await expect(page.getByText("No orders match")).toBeVisible();
        await filter("All statuses", "Show 1 order");
        await expect(page.getByText("No orders match")).toHaveCount(0);
      },
    },
    {
      actor: "Shopper",
      title: "Changes the phone number on the profile",
      run: async ({ page }) => {
        await page.goto("/profile");
        await page.getByLabel("Phone").fill("0803");
        await page.getByRole("button", { name: "Save profile" }).click();
        await expect(page.getByText("Enter a complete phone number")).toBeVisible();
        await page.getByLabel("Phone").fill("08031112222");
        await page.getByRole("button", { name: "Save profile" }).click();
        await expect(page.getByText("Profile saved")).toBeVisible();
        await page.reload();
        await expect(page.getByLabel("Phone")).toHaveValue("803 111 2222");
      },
    },
    {
      actor: "Shopper",
      title: "Pastes a number with its country code over the old one",
      run: async ({ page }) => {
        const name = page.getByLabel("Name");
        const phone = page.getByLabel("Phone");
        await name.fill("+234 803 555 6666");
        await name.press("ControlOrMeta+a");
        await name.press("ControlOrMeta+c");
        await phone.click();
        await phone.press("ControlOrMeta+v");
        await expect(phone).toHaveValue("803 555 6666");
        await name.fill("Ada Obi");
        await page.getByRole("button", { name: "Save profile" }).click();
        await expect(page.getByText("Profile saved")).toBeVisible();
        expect(sql(`select phone from users where email='${EMAIL}'`)).toBe("+2348035556666");
      },
    },
    {
      actor: "Shopper",
      title: "Changes their name while an old, unusable phone number stays as it was",
      run: async ({ page }) => {
        sql(`update users set phone='0803 12345' where email='${EMAIL}'`);
        await page.reload();
        await expect(page.getByLabel("Phone")).toHaveValue("803 123 45");
        await page.getByLabel("Name").fill("Ada Obi-Bello");
        await page.getByRole("button", { name: "Save profile" }).click();
        await expect(page.getByText("Profile saved")).toBeVisible();
        expect(sql(`select name, phone from users where email='${EMAIL}'`)).toContain("0803 12345");
        sql(`update users set name='Ada Obi', phone='+2348031112222' where email='${EMAIL}'`);
      },
    },
    {
      actor: "Shopper",
      title: "Adds a second address, corrects it, makes it the default and deletes the first",
      run: async ({ page }) => {
        await page.goto("/addresses");
        const card = (street: string) => page.getByRole("article").filter({ hasText: street });
        await expect(card("12 Admiralty Way")).toContainText("Default");
        await page.getByRole("button", { name: "Add address" }).click();
        await fillAddress(page, { state: "Oyo", area: "Ibadan", street: "5 Ring Road" });
        await page.getByRole("button", { name: "Save", exact: true }).click();
        await expect(card("5 Ring Road")).toBeVisible();
        await card("5 Ring Road").getByRole("button", { name: "Edit" }).click();
        await page.getByLabel("Street address").fill("7 Ring Road");
        await page.getByRole("button", { name: "Save", exact: true }).click();
        await expect(card("5 Ring Road")).toHaveCount(0);
        await card("7 Ring Road").getByRole("button", { name: "Set as default" }).click();
        await expect(card("7 Ring Road")).toContainText("Default");
        await card("12 Admiralty Way").getByRole("button", { name: "Delete" }).click();
        await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click();
        await expect(card("12 Admiralty Way")).toHaveCount(0);
        await page.reload();
        await expect(card("7 Ring Road")).toContainText("Default");
        await expect(page.getByRole("article")).toHaveCount(1);
      },
    },
    {
      actor: "Shopper",
      title: "The profile and address pages read well and work on a computer and a phone",
      run: async ({ page }) => {
        const size = page.viewportSize()!;
        for (const path of ["/profile", "/addresses"]) await expectUsable({ page, errors: watchErrors(page) }, path);
        await page.setViewportSize(size);
      },
    },
    {
      actor: "Shopper",
      title: "The account page reads well and works on a computer and a phone",
      run: async ({ page }) => {
        const size = page.viewportSize()!;
        await expectUsable({ page, errors: watchErrors(page) }, "/dashboard");
        await page.setViewportSize(size);
      },
    },
    {
      actor: "Shopper",
      title: "Changes the password",
      run: async ({ page }) => {
        await page.goto("/settings/password");
        await page.getByLabel("Current password").fill(PASSWORD);
        await page.getByLabel("New password").fill(LEAKED_PASSWORD);
        await page.getByRole("button", { name: "Update password" }).click();
        await expect(page.getByText(/known from a data leak/)).toBeVisible();
        await page.getByLabel("New password").fill(CHANGED);
        await page.getByRole("button", { name: "Update password" }).click();
        await expect(page.getByText("Password updated")).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Is still signed in when the session renews after that change",
      run: async ({ page }) => {
        // Make the saved session look due for renewal, as it would be 15 minutes later.
        await page.evaluate(() => {
          const session = JSON.parse(localStorage.getItem("geezee_auth")!);
          localStorage.setItem("geezee_auth", JSON.stringify({ ...session, expiresAt: 0 }));
        });
        await page.goto("/dashboard");
        await expect(page.getByText(/Paid · ₦93,500/)).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Stays signed in when the connection drops while the session renews",
      run: async ({ page }) => {
        await page.evaluate(() => {
          const session = JSON.parse(localStorage.getItem("geezee_auth")!);
          localStorage.setItem("geezee_auth", JSON.stringify({ ...session, expiresAt: 0 }));
        });
        await page.route("**/auth/token/refresh", (route) => route.abort());
        await page.goto("/dashboard");
        await expect(page.getByText(/Could not reach Geezee/).first()).toBeVisible();
        await page.unroute("**/auth/token/refresh");
        await page.reload();
        await expect(page.getByText(/Paid · ₦93,500/)).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Signs out in one tab and the other tab follows",
      run: async ({ page, context }) => {
        const second = await context.newPage();
        await second.goto("/dashboard");
        await expect(second.getByRole("heading", { level: 1 })).toContainText("Ada");
        await page.goto("/dashboard");
        await page.getByRole("button", { name: "Sign out" }).first().click();
        await expect(second).toHaveURL(/\/login/);
        await second.close();
      },
    },
    {
      actor: "Shopper",
      title: "Cannot sign in with the old password",
      run: async ({ page }) => {
        await signIn(page, EMAIL, PASSWORD);
        await expect(page.getByText("Invalid email or password")).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Resets a forgotten password with an emailed code",
      run: async ({ page, context }) => {
        await page.goto("/login");
        await page.getByRole("link", { name: "Forgot password?" }).click();
        // The sign-in page has an Email field too, so wait for the right one.
        await expect(page.getByRole("heading", { name: "Forgot password" })).toBeVisible();
        await page.getByLabel("Email").fill(EMAIL);
        await page.getByRole("button", { name: "Send reset code" }).click();
        await expect(page.getByRole("heading", { name: "Reset password" })).toBeVisible();
        await page.getByLabel("Verification code").fill(await readCode(context, EMAIL, /reset|password/i));
        await page.getByLabel("New password").fill(LEAKED_PASSWORD);
        await page.getByRole("button", { name: "Update password" }).click();
        await expect(page.getByText(/known from a data leak/)).toBeVisible();
        await page.getByLabel("New password").fill(RESET);
        await page.getByRole("button", { name: "Update password" }).click();
        await expect(page).toHaveURL(/\/dashboard$/);
      },
    },
    {
      actor: "Shopper",
      title: "Cannot open the owner's dashboard",
      run: async ({ page }) => {
        await page.goto("/admin");
        await expect(page).not.toHaveURL((url) => url.pathname.startsWith("/admin"));
      },
    },
  ],
);
