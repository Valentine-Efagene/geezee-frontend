import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  normalizeAddress,
  normalizeProfile,
  splitProfileName,
} from "./customer-shape.ts";

describe("normalizeProfile", () => {
  it("reads phone from camelCase or snake_case", () => {
    assert.equal(
      normalizeProfile({ id: "1", email: "a@b.c", phone: "0803" }).phone,
      "0803",
    );
    assert.equal(
      normalizeProfile({ id: "1", email: "a@b.c", phone_number: "0803" }).phone,
      "0803",
    );
  });
});

describe("normalizeAddress", () => {
  it("maps street aliases and default flags", () => {
    const address = normalizeAddress({
      id: "a1",
      recipientFirstName: "Ada",
      recipientLastName: "Obi",
      phone: "08031234567",
      state: "Lagos",
      city: "Lekki",
      address: "12 Admiralty Way",
      isDefault: true,
    });
    assert.equal(address.firstName, "Ada");
    assert.equal(address.street, "12 Admiralty Way");
    assert.equal(address.isDefault, true);
  });
});

describe("splitProfileName", () => {
  it("splits a full name for the address form", () => {
    assert.deepEqual(splitProfileName("Ada Obi"), {
      firstName: "Ada",
      lastName: "Obi",
    });
  });
});
