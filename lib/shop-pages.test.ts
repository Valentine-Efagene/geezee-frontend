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

test("the returns policy uses the shop's own rules", () => {
  const text = "<p>Not:</p><p>{{returnExclusions}}</p><p>A {{restockingFee}} applies.</p>";
  assert.equal(fillPage(text, details), "<p>Not:</p><ul><li>Worn</li><li>Cut</li></ul><p>A restocking fee applies.</p>");
  assert.match(fillPage(text, { ...details, restockingPercent: 12.5 }), /A restocking fee of 12\.5% of the product price applies/);
});

test("shoppers are sent to WhatsApp only when the shop has a number", () => {
  const text = "<p>{{messageUs}} today</p>";
  assert.equal(
    fillPage(text, { ...details, whatsappUrl: "https://wa.me/234" }),
    '<p><a href="https://wa.me/234">Message us on WhatsApp</a> today</p>',
  );
  assert.equal(fillPage(text, details), '<p>Email us at <a href="mailto:hi@geezee.test">hi@geezee.test</a> today</p>');
  assert.equal(fillPage(text, { ...details, contactEmail: null }), '<p><a href="/contact">Contact us</a> today</p>');
});

test("the delivery times go where the policy asks for them", () => {
  const live = { ...details, deliveryTimes: ["Lagos: 1 day", "A & B: $& days"] };
  const list = "<ul><li>Lagos: 1 day</li><li>A &amp; B: $&amp; days</li></ul>";
  assert.equal(fillPage("<p>Times:</p>\n<p>{{deliveryTimes}}</p><p>End</p>", live), `<p>Times:</p>\n${list}<p>End</p>`);
  assert.equal(fillPage("<ul></ul>{{deliveryTimes}}", live), `<ul></ul>${list}`);
  assert.equal(fillPage("<p>None</p>", live), "<p>None</p>");
});

test("a page is missing while the shop's content cannot be read", () => {
  const about = { slug: "about", summary: "s", body: "", updatedOn: "2026-12-30" };
  assert.equal(shopPage({ pages: [about], textureTiles: [] }, "about"), about);
  assert.equal(shopPage(null, "about"), null);
  assert.equal(formatPolicyDate("2026-12-05"), "5 December 2026");
});
