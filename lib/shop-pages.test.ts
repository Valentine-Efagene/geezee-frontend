import assert from "node:assert/strict";
import { test } from "node:test";
import { fillPage, formatPolicyDate, shopPage } from "./shop-pages.ts";

const details = {
  deliveryTimes: [],
  returnExclusions: ["Worn", "Cut"],
  restockingPercent: null,
  whatsappUrl: null,
  contactEmail: "hi@geezee.test",
};

const fill = (body: string, live: Parameters<typeof fillPage>[1]) => fillPage({ slug: "faq", body }, live);

test("the returns policy uses the shop's own rules", () => {
  assert.equal(fill("<p>Not:</p><p>{{returnExclusions}}</p>", details), "<p>Not:</p><ul><li>Worn</li><li>Cut</li></ul>");
});

const returns = (body: string, restockingPercent: number | null) =>
  fillPage({ slug: "returns", body }, { ...details, restockingPercent });
const feeParagraph = (percent: number) =>
  `<p>For change-of-mind returns, we deduct a restocking fee of ${percent}% of the product price. If we sent the wrong item or a defective unit, we will not deduct a restocking fee.</p>`;
const count = (text: string, part: string) => text.split(part).length - 1;

const APPROVED = "Once we receive and inspect an approved return, we will refund the product price for the returned item(s).";
const EDITED = {
  first: `<h2>Our approach</h2>\n<p>Love your piece.</p>\n<h2>Refunds</h2>\n<p>${APPROVED} Delivery fees are non-refundable unless the mistake was ours (wrong item sent, defective unit, or similar).</p>`,
  rest: "\n<p>Approved refunds are sent through Paystack, or by bank transfer if we agree this with you, and may take a few business days to reach you.</p>\n<h2>Exchanges</h2>\n<p>Contact us.</p>",
};
const SEEDED = {
  first: `<h2>Refunds</h2>\n<p>${APPROVED} We may deduct a {{restockingFee}} to cover the cost of the transaction. Delivery fees are non-refundable.</p>`,
  rest: "\n<p>Approved refunds are sent through Paystack.</p>\n<h2>Exchanges</h2>\n<p>Contact us.</p>",
};
const SEEDED_WITHOUT_FEE = `<h2>Refunds</h2>\n<p>${APPROVED} Delivery fees are non-refundable.</p>`;

test("no restocking fee is mentioned while it is unset or 0", () => {
  for (const percent of [null, 0]) {
    assert.equal(returns(EDITED.first + EDITED.rest, percent), EDITED.first + EDITED.rest);
    assert.equal(returns(SEEDED.first + SEEDED.rest, percent), SEEDED_WITHOUT_FEE + SEEDED.rest);
    assert.equal(returns("<p>Leftover {{restockingFee}}.</p>", percent), "<p>Leftover.</p>");
    assert.equal(
      fillPage({ slug: "faq", body: SEEDED.first }, { ...details, restockingPercent: percent }),
      SEEDED_WITHOUT_FEE,
    );
  }
});

test("a restocking fee above 0 is added once, after the first Refunds paragraph", () => {
  assert.equal(returns(EDITED.first + EDITED.rest, 10), EDITED.first + feeParagraph(10) + EDITED.rest);
  assert.equal(returns(SEEDED.first + SEEDED.rest, 7.5), SEEDED_WITHOUT_FEE + feeParagraph(7.5) + SEEDED.rest);
  // As it was before the placeholder.
  const older = SEEDED.first.replace("{{restockingFee}}", "restocking fee");
  assert.equal(returns(older + SEEDED.rest, 7.5), SEEDED_WITHOUT_FEE + feeParagraph(7.5) + SEEDED.rest);
});

test("the owner's own restocking words are kept, and the fee is not added to them", () => {
  const own = "<h2>Refunds</h2><p>We keep a {{restockingFee}} on returns.</p>";
  assert.equal(returns(own, 10), "<h2>Refunds</h2><p>We keep a restocking fee of 10% of the product price on returns.</p>");
  const typed = "<h2>Refunds</h2><p>A 10% restocking charge applies.</p>";
  assert.equal(returns(typed, 10), typed);
  assert.equal(count(returns(SEEDED.first + typed, 10), "restocking"), 1);
});

test("the fee still shows when the owner has rearranged the Refunds section", () => {
  assert.equal(returns("<h3><b>Refunds</b></h3><ul><li>Soon</li></ul><h3>Other</h3><p>x</p>", 5), `<h3><b>Refunds</b></h3>${feeParagraph(5)}<ul><li>Soon</li></ul><h3>Other</h3><p>x</p>`);
  assert.equal(returns(`<h2>Refunds</h2><p>Hello.</p><p>${APPROVED}</p><p>Bye.</p>`, 5), `<h2>Refunds</h2><p>Hello.</p><p>${APPROVED}</p>${feeParagraph(5)}<p>Bye.</p>`);
  assert.equal(returns("<p>Ask us.</p>", 5), `<p>Ask us.</p><h2>Refunds</h2>${feeParagraph(5)}`);
});

test("other pages never gain the fee", () => {
  assert.equal(fillPage({ slug: "faq", body: EDITED.first }, { ...details, restockingPercent: 10 }), EDITED.first);
});

test("shoppers are sent to WhatsApp only when the shop has a number", () => {
  const text = "<p>{{messageUs}} today</p>";
  assert.equal(
    fill(text, { ...details, whatsappUrl: "https://wa.me/234" }),
    '<p><a href="https://wa.me/234">Message us on WhatsApp</a> today</p>',
  );
  assert.equal(fill(text, details), '<p>Email us at <a href="mailto:hi@geezee.test">hi@geezee.test</a> today</p>');
  assert.equal(fill(text, { ...details, contactEmail: null }), '<p><a href="/contact">Contact us</a> today</p>');
});

test("the delivery times go where the policy asks for them", () => {
  const live = { ...details, deliveryTimes: ["Lagos: 1 day", "A & B: $& days"] };
  const list = "<ul><li>Lagos: 1 day</li><li>A &amp; B: $&amp; days</li></ul>";
  assert.equal(fill("<p>Times:</p>\n<p>{{deliveryTimes}}</p><p>End</p>", live), `<p>Times:</p>\n${list}<p>End</p>`);
  assert.equal(fill("<ul></ul>{{deliveryTimes}}", live), `<ul></ul>${list}`);
  assert.equal(fill("<p>None</p>", live), "<p>None</p>");
});

test("a page is missing while the shop's content cannot be read", () => {
  const about = { slug: "about", summary: "s", body: "", updatedOn: "2026-12-30" };
  assert.equal(shopPage({ pages: [about], textureTiles: [] }, "about"), about);
  assert.equal(shopPage(null, "about"), null);
  assert.equal(formatPolicyDate("2026-12-05"), "5 December 2026");
});
