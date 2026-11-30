import assert from "node:assert/strict";
import { test } from "node:test";
import { pathsOf, ruleBody } from "./cloudflare.ts";

test("a rule with several paths round-trips, with and without trailing slashes", () => {
  const rule = ruleBody("kmvt15.org", ["/donate", "/donate-now"], "https://kmvt15.org/#donate", 302);
  assert.equal(
    rule.expression,
    '(http.request.full_uri wildcard r"http*://kmvt15.org/donate" or http.request.full_uri wildcard r"http*://kmvt15.org/donate/"' +
      ' or http.request.full_uri wildcard r"http*://kmvt15.org/donate-now" or http.request.full_uri wildcard r"http*://kmvt15.org/donate-now/")',
  );
  assert.deepEqual(pathsOf(rule), ["/donate", "/donate-now"]);
});

test("rules made before this change still read as one path", () => {
  assert.deepEqual(pathsOf({ expression: '(http.request.full_uri wildcard r"http*://kmvt15.org/live")' }), ["/live"]);
  assert.deepEqual(pathsOf({ expression: '(http.host eq "pro.kmvt15.org")' }), []);
});
