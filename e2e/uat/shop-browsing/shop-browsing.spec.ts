import { expect } from "@playwright/test";
import { uatJourney } from "../support/journey";
import { seedProduct, sql } from "../support/world";

uatJourney(
  {
    folder: __dirname,
    title: "Browsing the shop",
    purpose: "A shopper finds a wig by range, texture, price or search, on a laptop and on a phone, and always knows what is available.",
  },
  [
    {
      actor: "Setup",
      title: "Stock the shop with five pieces, one of them a draft",
      run: async () => {
        await seedProduct("amber-wave", "Amber Wave", { variants: [{ length: "18", naira: 90_000, stock: 5 }] });
        await seedProduct("bone-straight", "Bone Straight", {
          texture: "straight", laceType: "5x5", colour: "Mocha brown", collection: "elite",
          variants: [
            { length: "18", naira: 250_000, stock: 0, isDefault: true },
            { length: "20", naira: 280_000, stock: 5 },
            { length: "22", naira: 300_000, stock: 2 },
          ],
        });
        await seedProduct("sold-out-curl", "Sold Out Curl", { texture: "curly", variants: [{ length: "16", naira: 150_000, stock: 0 }] });
        await seedProduct("next-drop", "Next Drop", { status: "coming_soon" });
        await seedProduct("secret-draft", "Secret Draft", { status: "draft" });
      },
    },
    {
      actor: "Shopper",
      title: "Opens the shop and sees four pieces, not the draft",
      run: async ({ page }) => {
        await page.goto("/shop");
        for (const name of ["Amber Wave", "Bone Straight", "Sold Out Curl", "Next Drop"]) {
          await expect(page.getByRole("link", { name, exact: true }).last()).toBeVisible();
        }
        await expect(page.getByText("Secret Draft")).toHaveCount(0);
        await expect(page.getByRole("article").filter({ hasText: "Sold Out Curl" }).getByText("Out of stock")).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Filters by texture",
      run: async ({ page }) => {
        await page.goto("/shop");
        await page.getByRole("button", { name: "Straight", exact: true }).click();
        await expect(page.getByRole("article")).toHaveCount(1);
        await expect(page.getByRole("article")).toContainText("Bone Straight");
      },
    },
    {
      actor: "Shopper",
      title: "Filters by lace size",
      run: async ({ page }) => {
        await page.goto("/shop");
        await page.getByRole("button", { name: "5x5", exact: true }).click();
        await expect(page.getByRole("article")).toHaveCount(1);
        await expect(page.getByRole("article")).toContainText("Bone Straight");
      },
    },
    {
      actor: "Shopper",
      title: "Filters by length, then by a price range that no piece of that length meets",
      run: async ({ page }) => {
        await page.goto("/shop");
        await page.getByRole("button", { name: /^Length/ }).click();
        await page.getByRole("menuitem", { name: '18"' }).click();
        await expect(page).toHaveURL(/length=18/);
        await expect(page.getByRole("article")).toHaveCount(2);
        await page.getByRole("button", { name: /^Price Any/ }).click();
        await page.getByLabel("From (₦)").fill("₦260,000");
        await page.getByLabel("To (₦)").fill("290000");
        await page.getByRole("button", { name: "Show prices" }).click();
        await expect(page.getByRole("main").getByText("No pieces match")).toBeVisible();
        await page.getByRole("button", { name: /^Length/ }).click();
        await page.getByRole("menuitem", { name: '20"' }).click();
        await expect(page.getByRole("article")).toHaveCount(1);
        await expect(page.getByRole("article")).toContainText("Bone Straight");
        await expect(page.getByRole("button", { name: "Price ₦260,000 to ₦290,000" })).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Filters to pieces that are coming soon",
      run: async ({ page }) => {
        await page.goto("/shop");
        await page.getByRole("button", { name: "Coming soon", exact: true }).click();
        await expect(page.getByRole("article")).toHaveCount(1);
        await expect(page.getByRole("article")).toContainText("Next Drop");
      },
    },
    {
      actor: "Shopper",
      title: "Sorts by price, lowest first, with unpriced pieces last",
      run: async ({ page }) => {
        await page.goto("/shop");
        await page.getByRole("button", { name: /^Sort/ }).click();
        await page.getByRole("menuitem", { name: "Price: low to high" }).click();
        await expect(page).toHaveURL(/price_asc/);
        await expect(page.getByRole("article").first()).toContainText("Amber Wave");
        await expect(page.getByRole("article").last()).toContainText("Next Drop");
      },
    },
    {
      actor: "Shopper",
      title: "Gets a clear message when nothing matches",
      run: async ({ page }) => {
        await page.goto("/shop?colour=Highlighted+blonde");
        await expect(page.getByRole("main").getByText("No pieces match")).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Uses the filter sheet on a phone without a misleading count",
      run: async ({ newVisitor }) => {
        const phone = await newVisitor();
        await phone.setViewportSize({ width: 390, height: 844 });
        await phone.goto("/shop");
        await phone.getByRole("button", { name: /^Filter/ }).click();
        const sheet = phone.getByRole("dialog", { name: "Filter & sort" });
        await sheet.getByRole("button", { name: "Curly" }).click();
        // The count on screen is for the filters already applied, so it must not be promised for the new ones.
        await expect(sheet.getByRole("button", { name: "Show 4 pieces" })).toHaveCount(0);
        await sheet.getByRole("button", { name: /^Show/ }).click();
        await expect(phone.getByRole("article")).toHaveCount(1);
        await expect(phone.getByRole("article")).toContainText("Sold Out Curl");
        await phone.goto("/shop");
        await phone.getByRole("button", { name: /^Filter/ }).click();
        await sheet.getByRole("button", { name: "Price: high to low" }).click();
        const mocha = sheet.getByRole("button", { name: "Mocha brown" });
        await expect(mocha).toHaveAttribute("aria-pressed", "false");
        await mocha.click();
        await expect(mocha).toHaveAttribute("aria-pressed", "true");
        await sheet.getByRole("button", { name: /^Show/ }).click();
        await expect(phone).toHaveURL(/colour=Mocha\+brown&sort=price_desc/);
        await expect(phone.getByRole("article")).toContainText("Bone Straight");
      },
    },
    {
      actor: "Shopper",
      title: "Searches by name and opens the result",
      run: async ({ page }) => {
        await page.goto("/shop");
        await page.getByRole("button", { name: "Search" }).click();
        const search = page.getByRole("dialog", { name: "Search the collection" });
        await search.getByRole("searchbox").fill("amber");
        await expect(search.getByRole("article")).toHaveCount(1);
        await search.getByRole("link", { name: "Amber Wave", exact: true }).last().click();
        await expect(page).toHaveURL(/\/products\/amber-wave$/);
        await expect(page.getByRole("heading", { name: "Amber Wave", level: 1 })).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Types a search and presses Enter to see the results as a page",
      run: async ({ page }) => {
        const warnings: string[] = [];
        page.on("console", (message) => warnings.push(message.text()));
        await page.goto("/shop?collection=elite");
        await page.getByRole("button", { name: "Search" }).click();
        const search = page.getByRole("dialog", { name: "Search the collection" });
        await expect(search.getByRole("searchbox")).toBeFocused();
        await search.getByRole("searchbox").fill("amber");
        await search.getByRole("searchbox").press("Enter");
        await expect(page).toHaveURL(/\/shop\?q=amber$/);
        await expect(search).toBeHidden();
        await expect(page.getByRole("heading", { level: 1 })).toContainText("amber");
        await expect(page.getByRole("article")).toHaveCount(1);
        expect(warnings.filter((text) => /aria-hidden/i.test(text))).toEqual([]);
      },
    },
    {
      actor: "Shopper",
      title: "Is not left waiting when search never answers",
      run: async ({ newVisitor }) => {
        const page = await newVisitor();
        await page.goto("/shop");
        await page.clock.install();
        await page.route("**/products", () => {});
        await page.getByRole("button", { name: "Search" }).click();
        const search = page.getByRole("dialog", { name: "Search the collection" });
        await expect(search.getByRole("status")).toBeVisible();
        await page.clock.runFor(16_000);
        await expect(search.getByRole("alert")).toBeVisible();
        await page.unroute("**/products");
        await search.getByRole("button", { name: "Try again" }).click();
        await expect(search.getByRole("article")).toHaveCount(4);
      },
    },
    {
      actor: "Shopper",
      title: "Leaves search by clicking the logo",
      run: async ({ page }) => {
        await page.goto("/shop");
        await page.getByRole("button", { name: "Search" }).click();
        const search = page.getByRole("dialog", { name: "Search the collection" });
        await search.getByRole("link").first().click();
        await expect(page).toHaveURL(/\/$/);
        await expect(search).toBeHidden();
      },
    },
    {
      actor: "Shopper",
      title: "Is told when search cannot reach the shop, and can retry",
      run: async ({ newVisitor }) => {
        const page = await newVisitor();
        await page.goto("/shop");
        await page.route("**/products", (route) => route.abort());
        await page.getByRole("button", { name: "Search" }).click();
        const search = page.getByRole("dialog", { name: "Search the collection" });
        await expect(search.getByRole("alert")).toBeVisible();
        await page.unroute("**/products");
        await search.getByRole("button", { name: "Try again" }).click();
        await expect(search.getByRole("article")).toHaveCount(4);
      },
    },
    {
      actor: "Shopper",
      title: "Opens a piece whose first length is sold out and lands on one that is not",
      run: async ({ page }) => {
        await page.goto("/products/bone-straight");
        await expect(page.getByText("5 in stock")).toBeVisible();
        await expect(page.getByRole("button", { name: '20"' })).toHaveAttribute("aria-pressed", "true");
        await expect(page.getByRole("button", { name: "Add to bag" }).first()).toBeEnabled();
      },
    },
    {
      actor: "Shopper",
      title: "Switches to a length with less stock and the quantity follows",
      run: async ({ page }) => {
        await page.goto("/products/bone-straight");
        await page.getByRole("button", { name: '20"' }).click();
        for (let i = 0; i < 4; i++) await page.getByRole("button", { name: "Increase quantity" }).click();
        await expect(page.getByRole("spinbutton", { name: "Quantity" })).toHaveValue("5");
        await page.getByRole("button", { name: '22"' }).click();
        await expect(page.getByRole("spinbutton", { name: "Quantity" })).toHaveValue("2");
      },
    },
    {
      actor: "Setup",
      title: "Someone else buys the last ones",
      run: async ({ page }) => {
        await page.goto("/products/amber-wave");
        await expect(page.getByText("5 in stock")).toBeVisible();
        sql("update product_variants set stock=0 where sku='amber-wave-18'");
      },
    },
    {
      actor: "Shopper",
      title: "Reloads and sees at once that it has sold out",
      run: async ({ page }) => {
        await page.reload();
        await expect(page.getByText(/is out of stock/)).toBeVisible();
        await expect(page.getByRole("button", { name: "Email me" })).toBeVisible();
        await expect(page.getByRole("button", { name: "Add to bag" })).toHaveCount(0);
      },
    },
    {
      actor: "Shopper",
      title: "Opens a piece in a new window and the loading bar does not hang on the first one",
      run: async ({ page, context }) => {
        await page.goto("/shop");
        const opened = context.waitForEvent("page");
        await page.getByRole("link", { name: "Amber Wave", exact: true }).last().click({ modifiers: ["Shift"] });
        await (await opened).close();
        await expect(page.locator('[role="progressbar"]')).toHaveCount(0);
      },
    },
    {
      actor: "Shopper",
      title: "Follows a dead link and sees a not-found page",
      run: async ({ page }) => {
        const response = await page.goto("/products/secret-draft");
        expect(response?.status()).toBe(404);
        await expect(page.getByRole("link", { name: /shop/i }).first()).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Reads the policies without seeing unfinished text",
      run: async ({ page }) => {
        for (const path of ["/about", "/shipping", "/returns", "/privacy", "/terms", "/cancellations", "/exchanges", "/contact", "/faq"]) {
          await page.goto(path);
          await expect(page.getByRole("heading", { level: 1 }), path).toBeVisible();
          await expect(page.getByText(/Placeholder|TODO/), path).toHaveCount(0);
        }
      },
    },
  ],
);
