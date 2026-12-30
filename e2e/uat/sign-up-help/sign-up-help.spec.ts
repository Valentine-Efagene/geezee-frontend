import { expect } from "@playwright/test";
import { uatJourney } from "../support/journey";
import { openInbox, PASSWORD, readCode, signIn } from "../support/world";

const EMAIL = "bisi@example.test";
let firstCode = "";

uatJourney(
  {
    folder: __dirname,
    title: "Help while signing up",
    purpose: "Someone who mistypes, loses the code or already has an account is told what to do next.",
  },
  [
    {
      actor: "Shopper",
      title: "Submits an empty form and is taken to the first field to fix",
      run: async ({ page }) => {
        await page.goto("/signup");
        await expect(page.getByText("At least 12 characters.")).toBeVisible();
        await expect(page.getByText("+234", { exact: true })).toBeVisible();
        await expect(page.getByRole("link", { name: "Terms" })).toHaveAttribute("href", "/policies/terms");
        await expect(page.getByRole("link", { name: "Privacy policy" })).toHaveAttribute("href", "/policies/privacy");
        await page.getByRole("button", { name: "Create account" }).click();
        await expect(page.getByLabel("First name")).toBeFocused();
        await expect(page).toHaveURL(/\/signup$/);
      },
    },
    {
      actor: "Shopper",
      title: "Types half a phone number and a short password, and is told what is wrong with each",
      run: async ({ page }) => {
        await page.getByLabel("First name").fill("Bisi");
        await page.getByLabel("Last name").fill("Ade");
        await page.getByLabel("Email").fill(EMAIL);
        await page.getByLabel("Phone (WhatsApp)").fill("0803");
        await page.getByLabel("Password", { exact: true }).fill("short");
        await page.getByRole("button", { name: "Create account" }).click();
        await expect(page.getByText(/12 characters/).first()).toBeVisible();
        await expect(page.getByText("Enter a complete phone number")).toBeVisible();
        await expect(page.getByLabel("Phone (WhatsApp)")).toBeFocused();
        await expect(page.getByLabel("Confirmation code")).toHaveCount(0);
      },
    },
    {
      actor: "Shopper",
      title: "Fixes it, then types the wrong code",
      run: async ({ page, context }) => {
        await page.clock.install();
        const phone = page.getByLabel("Phone (WhatsApp)");
        await phone.clear();
        await phone.pressSequentially("803x111");
        await expect(phone).toHaveValue("803 111");
        await phone.pressSequentially("2222");
        await expect(phone).toHaveValue("803 111 2222");
        // Correcting a digit in the middle leaves the caret there.
        for (let i = 0; i < 6; i++) await phone.press("ArrowLeft");
        await phone.press("Backspace");
        await phone.press("Backspace");
        await phone.pressSequentially("11");
        await expect(phone).toHaveValue("803 111 2222");
        await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
        await page.getByRole("button", { name: "Create account" }).click();
        await expect(page.getByLabel("Confirmation code")).toBeVisible();
        firstCode = await readCode(context, EMAIL, /verif|confirm|code/i);
        await page.getByLabel("Confirmation code").fill(firstCode === "000000" ? "111111" : "000000");
        await page.getByRole("button", { name: /^Confirm/ }).click();
        await expect(page.getByText(/code/i).filter({ hasText: /invalid|wrong|incorrect|expired|not right|match/i }).first()).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Asks for a new code once the wait is over, and signs in with it",
      run: async ({ page, context }) => {
        await page.clock.runFor(61_000);
        await page.getByRole("button", { name: "Resend confirmation code" }).click();
        await expect(page.getByRole("button", { name: /Resend code in/ })).toBeVisible();
        const code = await readCode(context, EMAIL, /verif|confirm|code/i);
        await page.getByLabel("Confirmation code").fill(code);
        await page.getByRole("button", { name: /^Confirm/ }).click();
        await expect(page).not.toHaveURL(/signup/);
      },
    },
    {
      actor: "Shopper",
      title: "Signs up again with the same email and is told an account exists",
      run: async ({ newVisitor }) => {
        const page = await newVisitor();
        await page.goto("/signup");
        await page.getByLabel("First name").fill("Bisi");
        await page.getByLabel("Last name").fill("Ade");
        await page.getByLabel("Email").fill(EMAIL);
        await page.getByLabel("Phone (WhatsApp)").fill("08031112222");
        await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
        await page.getByRole("button", { name: "Create account" }).click();
        await expect(page.getByText(/already/i).first()).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Types the wrong password and is not told which part was wrong",
      run: async ({ newVisitor }) => {
        const page = await newVisitor();
        await signIn(page, EMAIL, "not-the-password");
        await expect(page.getByText(/email or password|incorrect/i).first()).toBeVisible();
        await expect(page).toHaveURL(/\/login/);
      },
    },
    {
      actor: "Shopper",
      title: "Asks to reset a password for an unknown email and learns nothing about who has an account",
      run: async ({ newVisitor }) => {
        const page = await newVisitor();
        await page.goto("/forgot-password");
        await page.getByLabel("Email").fill("nobody@example.test");
        await page.getByRole("button", { name: /send|reset|continue/i }).first().click();
        await expect(page.getByText(/no account|not found|unknown/i)).toHaveCount(0);
        await expect(page.getByLabel(/code/i).first()).toBeVisible();
        const inbox = openInbox(page.context(), "nobody@example.test", /./).catch(() => null);
        expect((await inbox) === null || (await (await inbox)!.getByText("No email yet").count()) > 0).toBe(true);
      },
    },
  ],
);
