import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  DEFAULT_CONTACT_EMAIL,
  DEFAULT_INSTAGRAM_URL,
  resolveStoreContact,
} from "./contact-defaults.ts";

const empty = {
  contactEmail: null,
  contactPhone: null,
  whatsappNumber: null,
  whatsappUrl: null,
  instagramUrl: null,
  tiktokUrl: null,
  facebookUrl: null,
  twitterUrl: null,
  businessAddress: null,
};

describe("resolveStoreContact", () => {
  it("falls back to the shop email and Instagram when settings are empty", () => {
    const resolved = resolveStoreContact(empty);
    assert.equal(resolved.contactEmail, DEFAULT_CONTACT_EMAIL);
    assert.equal(resolved.instagramUrl, DEFAULT_INSTAGRAM_URL);
    assert.equal(resolved.contactPhone, null);
    assert.equal(resolved.whatsappUrl, null);
  });

  it("keeps values the owner has set", () => {
    const resolved = resolveStoreContact({
      ...empty,
      contactEmail: "hello@example.test",
      instagramUrl: "https://instagram.com/other",
      contactPhone: "08031234567",
    });
    assert.equal(resolved.contactEmail, "hello@example.test");
    assert.equal(resolved.instagramUrl, "https://instagram.com/other");
    assert.equal(resolved.contactPhone, "08031234567");
  });
});
