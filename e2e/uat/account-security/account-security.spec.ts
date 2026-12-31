import { readFileSync } from "node:fs";
import { expect, type Page } from "@playwright/test";
import { uatJourney } from "../support/journey";
import { urls } from "../support/stack";
import { expectUsable, watchErrors } from "../support/usability";
import { addToBag, ADDRESS, appCode, confirmationCode, openInbox, PASSWORD, readCode, seedProduct, signIn, sql } from "../support/world";

const EMAIL = "ada@example.test";
const MOVED = "ada.new@example.test";
let key = "";
let recovery = "";

const security = async (page: Page) => {
  await page.goto("/settings/security");
  await expect(page.getByRole("heading", { name: "Security", level: 1 })).toBeVisible();
};
const signOut = async (page: Page) => {
  await page.goto("/dashboard");
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login/);
};
/** Lets the test use the current code again instead of waiting 30 seconds. */
const forgetLastCode = () => sql("update users set totp_last_step=null");

uatJourney(
  {
    folder: __dirname,
    title: "Account security",
    purpose: "A shopper can lock their account with a second step, hears about new browsers, and can move, copy or delete the account alone.",
  },
  [
    {
      actor: "Setup",
      title: "Put a wig in the shop and give a shopper an account",
      run: async () => {
        await seedProduct("amber-wave", "Amber Wave", { variants: [{ length: "18", naira: 90_000, stock: 5 }] });
        const post = (path: string, body: object) =>
          fetch(`${urls.apiDirect}${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
        await post("/auth/sign-up", { email: EMAIL, password: PASSWORD, phone: ADDRESS.phone, givenName: "Ada", familyName: "Obi" });
        await post("/auth/confirm-email", { email: EMAIL, code: await confirmationCode(EMAIL) });
      },
    },
    {
      actor: "Shopper",
      title: "Signs in from a new browser and gets an email about it",
      run: async ({ page, context }) => {
        await signIn(page, EMAIL);
        await expect(page).toHaveURL(/\/dashboard$/);
        const mail = await openInbox(context, EMAIL, /New sign-in/);
        await expect(mail.getByText(/Chrome on/)).toBeVisible();
        await mail.close();
      },
    },
    {
      actor: "Shopper",
      title: "Turns on two-step sign-in, after a wrong password and a wrong code",
      run: async ({ page }) => {
        await security(page);
        await page.getByRole("button", { name: "Turn on two-step sign-in" }).click();
        await page.getByLabel("Your password").fill("not-the-password");
        await page.getByRole("button", { name: "Continue" }).click();
        await expect(page.getByRole("main").getByRole("alert")).toHaveText("Password is incorrect");
        await page.getByLabel("Your password").fill(PASSWORD);
        await page.getByRole("button", { name: "Continue" }).click();
        await expect(page.getByRole("img", { name: "QR code for your authenticator app" })).toBeVisible();
        key = await page.getByTestId("totp-key").innerText();
        await page.getByLabel("Code from your app").fill("000000");
        await page.getByRole("button", { name: "Turn on", exact: true }).click();
        await expect(page.getByRole("main").getByRole("alert")).toContainText("That code is not right");
        await page.getByLabel("Code from your app").fill(appCode(key));
        await page.getByRole("button", { name: "Turn on", exact: true }).click();
        const codes = page.getByRole("list", { name: "Recovery codes" }).getByRole("listitem");
        await expect(codes).toHaveCount(10);
        recovery = await codes.first().innerText();
        await page.getByRole("button", { name: "I saved them" }).click();
        await expect(page.getByText(/10 recovery codes left/)).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Signs in with the password and a code from the app",
      run: async ({ page }) => {
        await signOut(page);
        await signIn(page, EMAIL);
        await expect(page.getByRole("heading", { name: "Enter your code" })).toBeVisible();
        await page.getByLabel("Code from your app").fill("000000");
        await page.getByRole("button", { name: "Sign in" }).click();
        await expect(page.getByRole("main").getByRole("alert")).toContainText("That code is not right");
        forgetLastCode();
        await page.getByLabel("Code from your app").fill(appCode(key));
        await page.getByRole("button", { name: "Sign in" }).click();
        await expect(page).toHaveURL(/\/dashboard$/);
      },
    },
    {
      actor: "Shopper",
      title: "Loses the phone, signs in with a recovery code, and makes new ones",
      run: async ({ page }) => {
        await signOut(page);
        await signIn(page, EMAIL);
        await page.getByRole("button", { name: "Use a recovery code" }).click();
        await page.getByLabel("Recovery code").fill(recovery);
        await page.getByRole("button", { name: "Sign in" }).click();
        await expect(page).toHaveURL(/\/dashboard$/);
        await security(page);
        await expect(page.getByText(/9 recovery codes left/)).toBeVisible();
        await page.getByRole("button", { name: "New recovery codes" }).click();
        forgetLastCode();
        await page.getByLabel("Your password").fill(PASSWORD);
        await page.getByLabel(/^Code from your app/).fill(appCode(key));
        await page.getByRole("button", { name: "Get new codes" }).click();
        await expect(page.getByRole("list", { name: "Recovery codes" }).getByRole("listitem")).toHaveCount(10);
        await page.getByRole("button", { name: "I saved them" }).click();
      },
    },
    {
      actor: "Shopper",
      title: "Turns it off again",
      run: async ({ page }) => {
        await page.getByRole("button", { name: "Turn off two-step sign-in" }).click();
        forgetLastCode();
        await page.getByLabel("Your password").fill(PASSWORD);
        await page.getByLabel(/^Code from your app/).fill(appCode(key));
        await page.getByRole("button", { name: "Turn off", exact: true }).click();
        await expect(page.getByRole("button", { name: "Turn on two-step sign-in" })).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Moves the account to a new email, and the old address is told",
      run: async ({ page, context }) => {
        await page.getByRole("button", { name: "Change email" }).click();
        await page.getByLabel("New email").fill(MOVED);
        await page.getByLabel("Your password").fill(PASSWORD);
        await page.getByRole("button", { name: "Send code" }).click();
        await expect(page.getByText(`We sent a code to ${MOVED}.`)).toBeVisible();
        await page.getByLabel("Code", { exact: true }).fill(await readCode(context, MOVED, /Confirm your new/));
        await page.getByRole("button", { name: "Confirm new email" }).click();
        await expect(page.getByText("Email changed")).toBeVisible();
        await expect(page.getByRole("main").getByText(MOVED)).toBeVisible();
        const mail = await openInbox(context, EMAIL, /Your email address was changed/);
        await mail.close();
      },
    },
    {
      actor: "Shopper",
      title: "Downloads a copy of their data",
      run: async ({ page }) => {
        const [file] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download my data" }).click()]);
        const data = JSON.parse(readFileSync(await file.path(), "utf8"));
        expect(data.profile).toMatchObject({ email: MOVED, name: "Ada Obi" });
      },
    },
    {
      actor: "Shopper",
      title: "The security page reads well and works on a computer and a phone",
      run: async ({ page }) => {
        const size = page.viewportSize()!;
        await expectUsable({ page, errors: watchErrors(page) }, "/settings/security");
        await page.setViewportSize(size);
      },
    },
    {
      actor: "Shopper",
      title: "Signs out of all devices, and the phone is signed out too",
      run: async ({ page, newVisitor }) => {
        const phone = await newVisitor();
        await signIn(phone, MOVED);
        await expect(phone).toHaveURL(/\/dashboard$/);
        await security(page);
        await page.getByRole("button", { name: "Sign out of all devices" }).click();
        await page.getByRole("dialog").getByRole("button", { name: "Sign out" }).click();
        await expect(page.getByText("You are signed out on all devices.")).toBeVisible();
        expect((await phone.request.get(`${urls.apiDirect}/me`, {
          headers: { Authorization: `Bearer ${await phone.evaluate(() => JSON.parse(localStorage.getItem("geezee_auth")!).accessToken)}` },
        })).status()).toBe(401);
      },
    },
    {
      actor: "Shopper",
      title: "Deletes the account and can no longer sign in",
      run: async ({ page }) => {
        await signIn(page, MOVED);
        await expect(page).toHaveURL(/\/dashboard$/);
        await security(page);
        await page.getByRole("button", { name: "Delete account" }).click();
        await page.getByLabel("Your password").fill(PASSWORD);
        await page.getByRole("button", { name: "Delete my account" }).click();
        await expect(page.getByText("Your account is deleted.")).toBeVisible();
        await signIn(page, MOVED);
        await expect(page.getByText("Invalid email or password")).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Signs in with Google, and is asked for a phone number before paying",
      run: async ({ newVisitor }) => {
        const page = await newVisitor();
        const token = await (await fetch(`${urls.providers}/google-token/tola@gmail.com`)).text();
        await page.goto("/login");
        await page.evaluate((value) => localStorage.setItem("uat_google_token", value), token);
        await page.getByRole("button", { name: "Continue with Google" }).click();
        await expect(page).toHaveURL(/\/dashboard$/);
        await addToBag(page, "amber-wave");
        await page.goto("/checkout");
        await expect(page.getByText("Add a phone number before you pay")).toBeVisible();
        await security(page);
        await expect(page.getByRole("link", { name: "Create a password" })).toBeVisible();
      },
    },
  ],
);
