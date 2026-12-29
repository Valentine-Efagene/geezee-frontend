import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  formatNgPhoneDisplay,
  isValidNgPhone,
  ngPhoneError,
  normalizeNgPhone,
} from "./phone.ts";

describe("normalizeNgPhone", () => {
  it("matches the API for local, bare and international forms", () => {
    assert.equal(normalizeNgPhone("0803 123 4567"), "+2348031234567");
    assert.equal(normalizeNgPhone("8031234567"), "+2348031234567");
    assert.equal(normalizeNgPhone("2348031234567"), "+2348031234567");
    assert.equal(normalizeNgPhone("+234 803 123 4567"), "+2348031234567");
  });
});

describe("isValidNgPhone", () => {
  it("accepts Nigerian mobiles", () => {
    assert.equal(isValidNgPhone("08031234567"), true);
    assert.equal(isValidNgPhone("+2348031234567"), true);
    assert.equal(isValidNgPhone("07031234567"), true);
    assert.equal(isValidNgPhone("09031234567"), true);
    assert.equal(isValidNgPhone("01031234567"), true);
  });

  it("rejects short and empty values", () => {
    assert.equal(isValidNgPhone(""), false);
    assert.equal(isValidNgPhone("12345"), false);
    assert.equal(isValidNgPhone("0803123456"), false);
  });
});

describe("ngPhoneError", () => {
  it("asks for a number when required", () => {
    assert.equal(ngPhoneError(""), "Enter your phone number");
    assert.equal(ngPhoneError("", false), null);
  });

  it("explains the Nigerian format", () => {
    assert.match(ngPhoneError("123") ?? "", /0803 123 4567/);
  });
});

describe("formatNgPhoneDisplay", () => {
  it("shows the local 0-prefixed grouping", () => {
    assert.equal(formatNgPhoneDisplay("+2348031234567"), "0803 123 4567");
  });
});
