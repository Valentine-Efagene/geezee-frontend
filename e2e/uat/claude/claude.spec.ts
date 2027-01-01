import { createHash, randomBytes } from "node:crypto";
import { expect, type Page } from "@playwright/test";
import { uatJourney } from "../support/journey";
import { expectUsable, watchErrors } from "../support/usability";
import { seedProduct, signInAsOwner, sql, urls } from "../support/world";

const CALLBACK = "http://localhost:4599/callback";
const verifier = randomBytes(32).toString("base64url");
let token = "";

/** What Claude opens in the browser when someone connects it. */
const askToConnect = () =>
  `${urls.api}/connectors/claude/oauth/authorize?${new URLSearchParams({
    response_type: "code",
    client_id: "claude",
    redirect_uri: CALLBACK,
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "S256",
    state: "uat",
  })}`;

/** Stands in for Claude listening on this computer, and keeps what the shop sends it. */
async function claudeListens(page: Page) {
  await page.route(`${CALLBACK}**`, (route) => route.fulfill({ contentType: "text/html", body: "<h1>Back in Claude</h1>" }));
}

const lookUp = (name: string) =>
  fetch(`${urls.api}/mcp`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: {} } }),
  });

uatJourney(
  {
    folder: __dirname,
    title: "Claude",
    purpose:
      "The owner lets Claude look things up in the shop, sees what it is allowed to read before saying yes, and can end it at any time.",
  },
  [
    {
      actor: "Setup",
      title: "Put a wig in the shop, with Claude turned off",
      run: async () => {
        sql("delete from claude_connections; delete from claude_requests; update claude_connector set enabled=false, share_contacts=false");
        await seedProduct("ruby-curl", "Ruby Curl", { variants: [{ length: "18", naira: 100_000, stock: 5 }] });
      },
    },
    {
      actor: "Owner",
      title: "Turns Claude on and copies the address",
      run: async ({ page, context }) => {
        await context.grantPermissions(["clipboard-read", "clipboard-write"]);
        await signInAsOwner(page);
        await page.goto("/admin/claude");
        await expect(page.getByText("Nothing is connected.")).toBeVisible();
        await expect(page.getByLabel("Connector address")).toBeHidden();
        await page.getByRole("switch", { name: "Let Claude connect" }).click();
        await expect(page.getByLabel("Connector address")).toHaveValue(/\/mcp$/);
        await page.getByRole("button", { name: "Copy" }).click();
        await expect(page.getByText("Address copied")).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Says no to a request, and Claude is told",
      run: async ({ page }) => {
        await claudeListens(page);
        await page.goto(askToConnect());
        await page.getByRole("button", { name: "Don't connect" }).click();
        await expect(page).toHaveURL(/error=access_denied/);
      },
    },
    {
      actor: "Owner",
      title: "Reads what Claude will see, then connects it",
      run: async ({ page }) => {
        const errors = watchErrors(page);
        await page.goto(askToConnect());
        await expect(page.getByRole("heading", { name: "Connect Claude Code on this computer?" })).toBeVisible();
        await expect(page.getByText("It cannot change anything.")).toBeVisible();
        await expect(page.getByText("but not how to contact them")).toBeVisible();
        await expectUsable({ page, errors }, page.url());
        await page.getByRole("button", { name: "Connect", exact: true }).click();
        await expect(page).toHaveURL(/callback\?.*code=/);
        const back = new URL(page.url());
        expect(back.searchParams.get("state")).toBe("uat");
        const reply = await fetch(`${urls.api}/connectors/claude/oauth/token`, {
          method: "POST",
          body: new URLSearchParams({
            grant_type: "authorization_code",
            client_id: "claude",
            code: back.searchParams.get("code")!,
            redirect_uri: CALLBACK,
            code_verifier: verifier,
          }),
        });
        token = (await reply.json()).access_token;
        expect(await (await lookUp("search_products")).text()).toContain("Ruby Curl");
      },
    },
    {
      actor: "Owner",
      title: "Shares contact details with it",
      run: async ({ page }) => {
        await page.goto("/admin/claude");
        await page.getByRole("switch", { name: "Share contact details" }).click();
        await expect(page.getByText("Saved")).toBeVisible();
        await page.reload();
        await expect(page.getByRole("switch", { name: "Share contact details" })).toBeChecked();
      },
    },
    {
      actor: "Owner",
      title: "Disconnects it, and it can no longer look anything up",
      run: async ({ page }) => {
        await expect(page.getByText(/Last used/)).toBeVisible();
        await page.getByRole("button", { name: /^Disconnect Claude Code/ }).click();
        await page.getByRole("button", { name: "Disconnect", exact: true }).click();
        await expect(page.getByText("Nothing is connected.")).toBeVisible();
        expect((await lookUp("search_products")).status).toBe(401);
      },
    },
    {
      actor: "Shopper",
      title: "Is asked to sign in when opening a request",
      run: async ({ newVisitor }) => {
        const visitor = await newVisitor();
        await visitor.goto(askToConnect());
        await expect(visitor).toHaveURL(/\/login\?from=/);
      },
    },
  ],
);
