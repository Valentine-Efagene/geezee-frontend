import { expect, type Page } from "@playwright/test";
import { uatJourney } from "../support/journey";
import { expectUsable, watchErrors } from "../support/usability";
import { addToBag, choose, fillCheckout, payButton, PHOTO, seedProduct, signInAsOwner, sql } from "../support/world";

let owner: Page;
let tracking = "";

uatJourney(
  {
    folder: __dirname,
    title: "Customer reviews",
    purpose: "Only someone who has received a wig can review it, with photos, and nothing goes up until the owner has read it.",
  },
  [
    {
      actor: "Setup",
      title: "Put one wig in the shop",
      run: () => seedProduct("amber-wave", "Amber Wave", { variants: [{ length: "18", naira: 90_000, stock: 5 }] }),
    },
    {
      actor: "Shopper",
      title: "Sees no reviews yet, buys the wig, and cannot review it before it arrives",
      run: async ({ page }) => {
        await page.goto("/products/amber-wave");
        await expect(page.getByText(/No reviews yet/)).toBeVisible();
        await addToBag(page, "amber-wave");
        await page.goto("/checkout");
        await fillCheckout(page);
        await payButton(page).click();
        await page.getByRole("button", { name: "Pay with a good card" }).click();
        await expect(page.getByText("Order confirmed")).toBeVisible();
        await page.getByRole("main").getByRole("link", { name: "Track order" }).click();
        await expect(page.getByRole("region", { name: /^Order / })).toBeVisible();
        tracking = page.url();
        await expect(page.getByRole("region", { name: "Your reviews" })).toHaveCount(0);
      },
    },
    {
      actor: "Owner",
      title: "Marks it delivered",
      run: async ({ newVisitor }) => {
        owner = await newVisitor();
        await signInAsOwner(owner);
        await owner.goto(`/admin/orders/${sql("select id from orders limit 1")}`);
        await choose(owner, "Status", "Out for delivery");
        await owner.getByLabel("Rider name").fill("Musa");
        await owner.getByLabel("Rider phone").fill("08029998888");
        await owner.getByRole("button", { name: "Save and email customer" }).click();
        await expect(owner.getByLabel("Rider confirmation link")).toBeVisible();
        await choose(owner, "Status", "Delivered");
        await owner.getByLabel("Reason there is no code").fill("Seen by the rider");
        await owner.getByRole("button", { name: "Save and email customer" }).click();
        await expect.poll(() => sql("select status from order_deliveries limit 1")).toBe("delivered");
      },
    },
    {
      actor: "Shopper",
      title: "Writes a review with a photo, after being reminded to choose the stars",
      run: async ({ page }) => {
        await page.goto(tracking);
        const reviews = page.getByRole("region", { name: "Your reviews" });
        await reviews.getByRole("button", { name: "Review Amber Wave" }).click();
        await reviews.getByLabel("Your review").fill("Soft, full, and it <b>lasts</b>.");
        await reviews.getByRole("button", { name: "Send review" }).click();
        await expect(reviews.getByRole("alert")).toHaveText("Choose a number of stars.");
        await reviews.locator("label", { hasText: "5 stars" }).click();
        await reviews.getByLabel(/^Photos/).setInputFiles(PHOTO);
        await expect(reviews.getByRole("img", { name: "Your photo 1" })).toBeVisible();
        await reviews.getByRole("button", { name: "Send review" }).click();
        await expect(reviews.getByText(/We are checking your review/)).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Does not see it in the shop before the owner has read it",
      run: async ({ newVisitor }) => {
        const visitor = await newVisitor();
        await visitor.goto("/products/amber-wave");
        await expect(visitor.getByText(/No reviews yet/)).toBeVisible();
      },
    },
    {
      actor: "Owner",
      title: "Sees one to check on the overview, reads it and publishes it",
      run: async () => {
        await owner.goto("/admin");
        await owner.getByRole("link", { name: "1 review", exact: true }).click();
        await expect(owner.getByText("Soft, full, and it <b>lasts</b>.")).toBeVisible();
        await owner.getByRole("button", { name: "Publish", exact: true }).click();
        await expect(owner.getByText("Nothing to check.")).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Reads it on the product page, marked as a verified buyer, without a surname",
      run: async ({ newVisitor }) => {
        const visitor = await newVisitor();
        await visitor.goto("/products/amber-wave");
        const reviews = visitor.getByRole("region", { name: "Reviews" });
        await expect(reviews.getByText("5.0 from 1 buyer")).toBeVisible();
        await expect(reviews.getByText(/Ada O\. · Verified buyer/)).toBeVisible();
        await expect(visitor.getByText("Ada Obi")).toHaveCount(0);
        await reviews.getByRole("button", { name: /^View Review by/ }).click();
        await expect(visitor.getByRole("dialog").getByRole("img")).toBeVisible();
        await visitor.keyboard.press("Escape");
        await expectUsable({ page: visitor, errors: watchErrors(visitor) }, "/products/amber-wave");
      },
    },
    {
      actor: "Owner",
      title: "Takes it down again",
      run: async ({ newVisitor }) => {
        await owner.getByRole("button", { name: "Published", exact: true }).click();
        await owner.getByRole("button", { name: "Take down" }).click();
        await expect(owner.getByText("Nothing published yet.")).toBeVisible();
        const visitor = await newVisitor();
        await visitor.goto("/products/amber-wave");
        await expect(visitor.getByText(/No reviews yet/)).toBeVisible();
      },
    },
    {
      actor: "Shopper",
      title: "Is told, and changes it, which sends it back to be checked",
      run: async ({ page }) => {
        await page.goto(tracking);
        const reviews = page.getByRole("region", { name: "Your reviews" });
        await expect(reviews.getByText(/We did not publish this review/)).toBeVisible();
        await reviews.getByRole("button", { name: "Change review of Amber Wave" }).click();
        await reviews.getByLabel("Your review").fill("Soft and full.");
        await reviews.getByRole("button", { name: "Send review" }).click();
        await expect(reviews.getByText(/We are checking your review/)).toBeVisible();
      },
    },
  ],
);
