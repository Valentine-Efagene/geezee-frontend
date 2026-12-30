import assert from "node:assert/strict";
import { test } from "node:test";
import { fillPage, formatPolicyDate, shopPage } from "./shop-pages.ts";

test("the delivery times go where the policy asks for them", () => {
  const live = { deliveryTimes: ["Lagos: 1 day", "A & B: $& days"] };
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
