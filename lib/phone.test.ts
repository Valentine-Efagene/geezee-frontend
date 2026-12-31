import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { countryByDigits, NIGERIA, PHONE_COUNTRIES } from "./calling-codes.ts";
import {
  changePhoneCountry,
  editedPhoneError,
  editPhone,
  formatNgPhoneDisplay,
  isValidNgPhone,
  normalizeNgPhone,
  phoneDisplay,
  phoneError,
  phoneToSave,
  toE164,
} from "./phone.ts";

const country = (iso: string) => PHONE_COUNTRIES.find((c) => c.iso === iso)!;

/** Types one key at a time, as a phone field would take it. */
function type(keys: string, anyCountry = false) {
  let field = { value: "", text: "", caret: 0, country: NIGERIA as typeof NIGERIA | null };
  let shown = NIGERIA;
  for (const key of keys) {
    const text = field.text.slice(0, field.caret) + key + field.text.slice(field.caret);
    field = editPhone({ before: field.text, text, caret: field.caret + 1, inputType: "insertText" }, shown, anyCountry);
    shown = field.country ?? shown;
    // The field draws itself from the value, so the two have to agree.
    assert.equal(phoneDisplay(field.value).text, field.text);
  }
  return field;
}

const paste = (text: string, anyCountry = false) =>
  editPhone({ before: "", text, caret: text.length }, NIGERIA, anyCountry);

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

describe("formatNgPhoneDisplay", () => {
  it("shows the local 0-prefixed grouping", () => {
    assert.equal(formatNgPhoneDisplay("+2348031234567"), "0803 123 4567");
  });
});

describe("typing a number", () => {
  it("groups the digits and gives E.164, whichever way it is started", () => {
    for (const keys of ["8031234567", "08031234567", "+2348031234567", "2348031234567", "+23408031234567", "0803-123 4567"]) {
      const { text, value, caret } = type(keys);
      assert.equal(text, "803 123 4567", keys);
      assert.equal(value, "+2348031234567", keys);
      assert.equal(caret, text.length, keys);
    }
  });

  it("groups while the number is still being typed", () => {
    assert.deepEqual(["0", "08", "8031", "8031234"].map((keys) => type(keys).text), ["0", "8", "803 1", "803 123 4"]);
  });

  it("ignores letters, and digits past the end", () => {
    assert.equal(type("call me").value, "");
    assert.equal(type("80a31x").text, "803 1");
    assert.equal(type("80312345678").text, "803 123 4567");
  });

  it("ignores one digit too many in the middle without losing the last one", () => {
    const edit = editPhone({ before: "803 123 4567", text: "8039 123 4567", caret: 4, inputType: "insertText" }, NIGERIA, false);
    assert.deepEqual([edit.text, edit.caret], ["803 123 4567", 3]);
  });

  it("picks the country from a typed code where others are allowed", () => {
    const { value, text, country: found } = type("+447911123456", true);
    assert.deepEqual([value, text, found?.iso], ["+447911123456", "791 112 3456", "GB"]);
  });
});

describe("pasting and autofill", () => {
  it("never doubles the prefix", () => {
    for (const text of ["0803 123 4567", "803 123 4567", "+234 803 123 4567", "234 803 123 4567", "+234 (0) 803 123 4567", "00234 803 123 4567", "tel:+2348031234567"]) {
      const edit = paste(text);
      assert.equal(edit.text, "803 123 4567", text);
      assert.equal(edit.value, "+2348031234567", text);
    }
  });

  it("takes the new number when it lands after an old one", () => {
    assert.equal(paste("803 123 4567+234 802 999 8888").value, "+2348029998888");
  });

  it("keeps a foreign number whole in a Nigerian field, so it can be refused", () => {
    const { value } = paste("+44 7911 123456");
    assert.equal(value, "+447911123456");
    assert.equal(phoneError(value), "Enter a Nigerian phone number");
    // Typing a local number over it starts again.
    assert.equal(editPhone({ before: "791 112 3456", text: "0", caret: 1 }, country("GB"), false).country?.iso, "NG");
  });
});

describe("the caret", () => {
  const edit = (before: string, text: string, caret: number, inputType: string) => {
    const e = editPhone({ before, text, caret, inputType }, NIGERIA, false);
    return `${e.text.slice(0, e.caret)}|${e.text.slice(e.caret)}`;
  };

  it("stays beside the digit that was typed or deleted", () => {
    assert.equal(edit("803 123 456", "8039 123 456", 4, "insertText"), "803 9|12 3456");
    assert.equal(edit("803 123 4567", "803 13 4567", 5, "deleteContentBackward"), "803 1|34 567");
  });

  it("deletes a digit, not only the space beside it", () => {
    assert.equal(edit("803 123 4567", "803123 4567", 3, "deleteContentBackward"), "80|1 234 567");
    assert.equal(edit("803 123 4567", "803123 4567", 3, "deleteContentForward"), "803| 234 567");
  });
});

describe("phoneDisplay", () => {
  it("shows stored numbers without the code, old forms included", () => {
    for (const stored of ["+2348031234567", "08031234567", "2348031234567", "0803 123 4567"])
      assert.deepEqual(phoneDisplay(stored), { country: NIGERIA, text: "803 123 4567" });
    assert.equal(phoneDisplay("+12025550100").country?.iso, "US");
    assert.equal(phoneDisplay("447911123456").country?.iso, "GB");
  });

  it("shows what it cannot read as it was stored", () => {
    for (const stored of ["ask at the gate", "08031234567 / 08029998888"])
      assert.equal(phoneDisplay(stored).text, stored);
  });
});

describe("phoneError", () => {
  it("asks for a number only when it is needed", () => {
    assert.equal(phoneError(""), "Enter your phone number");
    assert.equal(phoneError("", { required: false }), null);
  });

  it("asks for the rest of an incomplete number", () => {
    for (const value of ["+234803", "+2340", "+2", "0803", "call me"])
      for (const anyCountry of [true, false])
        assert.equal(phoneError(value, { anyCountry }), "Enter a complete phone number", value);
  });

  it("takes other countries only where they are allowed", () => {
    assert.equal(phoneError("+12025550100", { anyCountry: true }), null);
    assert.equal(phoneError("+12025550100"), "Enter a Nigerian phone number");
    assert.equal(phoneError("+1202555010", { anyCountry: true }), "Enter a complete phone number");
  });
});

describe("toE164", () => {
  it("completes old stored forms and leaves the rest alone", () => {
    assert.equal(toE164("0803 123 4567"), "+2348031234567");
    assert.equal(toE164("+44 7911 123456"), "+447911123456");
    assert.equal(toE164("0802999"), "0802999");
  });
});

describe("saving a form with an old number in it", () => {
  it("passes and leaves the number alone until it is changed", () => {
    assert.equal(editedPhoneError("12345", "12345"), null);
    assert.equal(phoneToSave("12345"), undefined);
    assert.equal(editedPhoneError("+23412346", "12345"), "Enter a complete phone number");
    assert.equal(editedPhoneError("", "12345"), "Enter your phone number");
    assert.equal(phoneToSave("08031234567"), "+2348031234567");
    assert.equal(phoneToSave(""), "");
  });
});

describe("changePhoneCountry", () => {
  it("keeps the digits", () => {
    assert.equal(changePhoneCountry("+2342025550100", country("US")), "+12025550100");
    assert.equal(changePhoneCountry("", country("US")), "");
  });
});

describe("calling codes", () => {
  it("are never the start of one another", () => {
    const codes = [...new Set(PHONE_COUNTRIES.map((c) => c.code))];
    for (const code of codes) assert.equal(countryByDigits(code)?.code, code);
    assert.equal(new Set(PHONE_COUNTRIES.map((c) => c.iso)).size, PHONE_COUNTRIES.length);
  });
});
