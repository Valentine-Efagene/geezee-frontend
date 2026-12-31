import { expect } from "@playwright/test";
import { uatJourney, type JourneyStep } from "../support/journey";
import { addToBag, fillCheckout, payButton, seedProduct, sql } from "../support/world";
import { expectUsable, watchErrors, type Visitor } from "../support/usability";

let shopper: Visitor;
const id = (table: string) => sql(`select id from ${table} order by created_at limit 1`);

/** Every screen passes the same checks: on a computer, on a phone, and on a very small phone. */
const shopperScreen = (name: string, address: string | (() => string)): JourneyStep => ({
  actor: "Shopper",
  title: `${name}: reads well and works on a computer and a phone`,
  run: () => expectUsable(shopper, typeof address === "string" ? address : address()),
});

uatJourney(
  {
    folder: __dirname,
    title: "Usability: every shop screen",
    purpose:
      "Each screen meets WCAG 2.2 AA, fits phones down to 320px without sideways scrolling, does not make an iPhone zoom in, and has a clear heading, plain words and no hidden errors.",
  },
  [
    {
      actor: "Setup",
      title: "Stock the shop and pay for one order",
      run: async ({ page }) => {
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
      },
    },
    {
      actor: "Shopper",
      title: "Opens the shop with something in the bag",
      run: async ({ newVisitor }) => {
        const page = await newVisitor();
        shopper = { page, errors: watchErrors(page) };
        await addToBag(page, "amber-wave");
      },
    },
    shopperScreen("Home", "/"),
    shopperScreen("Shop", "/shop"),
    shopperScreen("Shop with no matches", "/shop?colour=Mocha+brown"),
    shopperScreen("Product", "/products/amber-wave"),
    shopperScreen("Sold-out option", () => `/products/amber-wave?option=${sql("select id from product_variants where stock=0")}`),
    shopperScreen("Coming-soon product", "/products/coming-bob"),
    shopperScreen("Wishlist", "/wishlist"),
    shopperScreen("FAQ", "/faq"),
    shopperScreen("Bag", "/cart"),
    shopperScreen("Checkout", "/checkout"),
    shopperScreen("Order confirmation", () => `/checkout/complete?orderId=${id("orders")}`),
    shopperScreen("Track order", "/track"),
    shopperScreen("Sign in", "/login"),
    shopperScreen("Create account", "/signup"),
    shopperScreen("Forgot password", "/forgot-password"),
    shopperScreen("About", "/about"),
    shopperScreen("Contact", "/contact"),
    shopperScreen("Cancellations", "/cancellations"),
    shopperScreen("Policies", "/policies"),
    shopperScreen("Shipping policy", "/policies/shipping-delivery"),
  ],
);
