import assert from "node:assert/strict";
import test from "node:test";
import { assertSafeScrapeUrl, isBlockedAddress, isBlockedHostname } from "./safe-url.ts";

test("blocks private, loopback, and metadata addresses", () => {
  assert.equal(isBlockedAddress("127.0.0.1"), true);
  assert.equal(isBlockedAddress("10.1.2.3"), true);
  assert.equal(isBlockedAddress("192.168.1.20"), true);
  assert.equal(isBlockedAddress("172.16.0.4"), true);
  assert.equal(isBlockedAddress("169.254.169.254"), true);
  assert.equal(isBlockedAddress("0.0.0.0"), true);
  assert.equal(isBlockedAddress("100.100.100.200"), true);
  assert.equal(isBlockedAddress("::1"), true);
  assert.equal(isBlockedAddress("::ffff:127.0.0.1"), true);
  assert.equal(isBlockedAddress("8.8.8.8"), false);
  assert.equal(isBlockedAddress("1.1.1.1"), false);
});

test("blocks internal hostnames and decimal IP tricks", () => {
  assert.equal(isBlockedHostname("localhost"), true);
  assert.equal(isBlockedHostname("metadata.google.internal"), true);
  assert.equal(isBlockedHostname("host.docker.internal"), true);
  assert.equal(isBlockedHostname("app.local"), true);
  assert.equal(isBlockedHostname("2130706433"), true);
  assert.equal(isBlockedHostname("example.com"), false);
});

test("rejects unsafe scrape URLs before any request", async () => {
  await assert.rejects(() => assertSafeScrapeUrl("file:///etc/passwd"), /http or https/);
  await assert.rejects(() => assertSafeScrapeUrl("http://127.0.0.1/latest/meta-data"), /cannot be indexed/);
  await assert.rejects(() => assertSafeScrapeUrl("http://169.254.169.254/"), /cannot be indexed/);
  await assert.rejects(() => assertSafeScrapeUrl("http://user:pass@example.com/"), /credentials/);
  await assert.rejects(() => assertSafeScrapeUrl("http://[::1]/"), /cannot be indexed/);
});
