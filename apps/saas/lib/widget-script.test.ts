import assert from "node:assert/strict";
import test from "node:test";
import { jsString, sanitizeButtonText, sanitizeWidgetOrigin } from "./widget-script.ts";

test("button text cannot break out of a JavaScript string", () => {
  const malicious = "';alert(document.domain);//";
  const embedded = `button.textContent = ${jsString(sanitizeButtonText(malicious))};`;
  assert.match(embedded, /^button\.textContent = ".*";$/);
  assert.equal(embedded.split('"').length, 3);
});

test("host header values cannot inject script", () => {
  assert.throws(() => sanitizeWidgetOrigin('evil.com";alert(1);//', false));
  assert.equal(sanitizeWidgetOrigin("docs.example.com", false), "https://docs.example.com/");
  assert.equal(sanitizeWidgetOrigin("localhost:3000", true), "http://localhost:3000/");
});
