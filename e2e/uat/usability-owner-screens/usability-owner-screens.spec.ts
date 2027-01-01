import { expect } from "@playwright/test";
import { uatJourney, type JourneyStep } from "../support/journey";
import { addToBag, fillCheckout, payButton, seedPlan, seedProduct, signInAsOwner, sql } from "../support/world";
import { expectUsable, watchErrors, type Visitor } from "../support/usability";

let owner: Visitor;
const id = (table: string) => sql(`select id from ${table} order by created_at limit 1`);

/** Every screen passes the same checks: on a computer, on a phone, and on a very small phone. */
const ownerScreen = (name: string, address: string | (() => string)): JourneyStep => ({
  actor: "Owner",
  title: `${name}: reads well and works on a computer and a phone`,
  run: () => expectUsable(owner, typeof address === "string" ? address : address()),
});

uatJourney(
  {
    folder: __dirname,
    title: "Usability: every dashboard screen",
    purpose:
      "Each screen meets WCAG 2.2 AA, fits phones down to 320px without sideways scrolling, does not make an iPhone zoom in, and has a clear heading, plain words and no hidden errors.",
  },
  [
    {
      actor: "Setup",
      title: "Stock the shop and pay for one order, and part of another",
      run: async ({ page }) => {
        await seedPlan();
        await seedProduct("amber-wave", "Amber Wave", {
          variants: [{ length: "18", naira: 90_000, stock: 5 }, { length: "20", naira: 120_000, stock: 0 }],
        });
        await seedProduct("coming-bob", "Coming Bob", { status: "coming_soon" });
        await addToBag(page, "amber-wave");
        await page.goto("/checkout");
        await fillCheckout(page);
        await payButton(page).click();
        await page.getByRole("button", { name: "Pay with a good card" }).click();
        await expect(page.getByText(/confirmed/i).first()).toBeVisible();
        await addToBag(page, "amber-wave");
        await page.goto("/checkout");
        await fillCheckout(page);
        await page.getByRole("radio", { name: /Pay over 2 months/ }).check();
        await payButton(page).click();
        await page.getByRole("button", { name: "Pay with a good card" }).click();
        await expect(page.getByText("Payment received")).toBeVisible();
        sql(`with s as (insert into sales(id,name,starts_on,ends_on) values ('sale','New year',current_date,current_date + 3) returning id)
          insert into sale_rules(sale_id,product_id,percent_bps) select s.id,p.id,1000 from s, products p where p.slug='amber-wave'`);
      },
    },
    {
      actor: "Owner",
      title: "Signs in",
      run: async ({ newVisitor }) => {
        const page = await newVisitor();
        await signInAsOwner(page);
        owner = { page, errors: watchErrors(page) };
      },
    },
    ownerScreen("Account", "/dashboard"),
    ownerScreen("Security", "/settings/security"),
    ownerScreen("Change password", "/settings/password"),
    ownerScreen("Overview", "/admin"),
    ownerScreen("Deliveries", "/admin/deliveries"),
    ownerScreen("Order", () => `/admin/orders/${id("orders")}`),
    ownerScreen("Part-paid orders", "/admin/orders"),
    ownerScreen("Part-paid order", () => `/admin/orders/${sql("select id from orders where status='part_paid'")}`),
    ownerScreen("To stock", "/admin/to-stock"),
    ownerScreen("Payment plans", "/admin/payment-plans"),
    ownerScreen("New payment plan", "/admin/payment-plans/new"),
    ownerScreen("Edit payment plan", () => `/admin/payment-plans/${sql("select id from payment_plans where kind<>'full'")}`),
    ownerScreen("Claude", "/admin/claude"),
    ownerScreen("Sales", "/admin/sales"),
    ownerScreen("New sale", "/admin/sales/new"),
    ownerScreen("Edit sale", () => `/admin/sales/${sql("select id from sales")}`),
    ownerScreen("Reviews", "/admin/reviews"),
    ownerScreen("Catalog", "/admin/catalog"),
    ownerScreen("New product", "/admin/catalog/new"),
    ownerScreen("Edit product", () => `/admin/catalog/${id("products")}/edit`),
    ownerScreen("Store settings", "/admin/settings"),
    ownerScreen("Shop content", "/admin/content"),
    ownerScreen("Edit a page", "/admin/content/returns"),
    ownerScreen("Texture tiles", "/admin/content/textures"),
    ownerScreen("Email templates", "/admin/email-templates"),
    ownerScreen("Document templates", "/admin/document-templates"),
    ownerScreen("Finance summary", "/admin/finance"),
    ownerScreen("Finance orders", "/admin/finance/orders"),
    ownerScreen("Refunds", "/admin/finance/refunds"),
    ownerScreen("Settlements", "/admin/finance/settlements"),
    ownerScreen("Journal", "/admin/finance/journal"),
    ownerScreen("Accounts", "/admin/finance/accounts"),
  ],
);
