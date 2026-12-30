import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  isNewThisSeasonActive,
  isShopAllActive,
} from "./nav-active.ts";

describe("primary nav active state", () => {
  it("marks New this season only on /shop?sort=newest", () => {
    assert.equal(isNewThisSeasonActive("/shop", null, "newest"), true);
    assert.equal(isNewThisSeasonActive("/shop", null, null), false);
    assert.equal(isNewThisSeasonActive("/", null, null), false);
    assert.equal(isNewThisSeasonActive("/contact", null, "newest"), false);
    assert.equal(isNewThisSeasonActive("/shop", "classic", "newest"), false);
  });

  it("marks Shop all on the unfiltered shop, not when newest is chosen", () => {
    assert.equal(isShopAllActive("/shop", null, null), true);
    assert.equal(isShopAllActive("/shop", null, "newest"), false);
    assert.equal(isShopAllActive("/contact", null, null), false);
    assert.equal(isShopAllActive("/products/amber-wave", null, null), true);
  });
});
