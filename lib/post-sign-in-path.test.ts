import assert from "node:assert/strict";
import { test } from "node:test";
import { postSignInPath } from "./post-sign-in-path.ts";

const request = "/connect/claude?request=abc";

test("the owner goes back to Claude's request after signing in", () => {
  assert.equal(postSignInPath({ role: "admin" }, request), request);
  assert.equal(postSignInPath({ role: "admin" }, "/shop"), "/admin");
});

test("nobody is sent to another site", () => {
  assert.equal(postSignInPath({ role: "admin" }, "//evil.test/connect/"), "/admin");
  assert.equal(postSignInPath({ role: "user" }, "https://evil.test"), "/dashboard");
});
