import test from "node:test";
import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import http from "node:http";
import { once } from "node:events";
import { readFileSync } from "node:fs";
import {
  GAME_URL, GAME_PORT, GAME_MARKER, LAUNCH_HEADER,
  portOccupied, occupiedLoopbackPort, probeGamePage, waitForGameReady, launchGame,
} from "../scripts/start-game.mjs";

async function serverFixture(handler, host = "127.0.0.1") {
  const server = http.createServer(handler);
  server.listen(0, host);
  await once(server, "listening");
  const port = server.address().port;
  return { server, port, url: `http://${host.includes(":") ? "[" + host + "]" : host}:${port}/`,
    close: () => new Promise((resolve, reject) => server.close(err => err ? reject(err) : resolve())) };
}
const ownId = "a-test-launch-id";
const ownHtml = `<!doctype html><html><body ${GAME_MARKER}>Hstone</body></html>`;

test("Windows double-click retains art prefetch, unchanged localhost origin and no blind delay", () => {
  const cmd = readFileSync(new URL("../start-game.cmd", import.meta.url), "utf8");
  assert.ok(cmd.indexOf("assets:sync -- --startup") < cmd.indexOf("node scripts\\start-game.mjs"));
  assert.ok(!cmd.includes("Start-Sleep"));
  assert.equal(GAME_URL, "http://localhost:3000/");
  assert.equal(GAME_PORT, 3000);
  assert.ok(cmd.includes("if errorlevel 1"));
});

test("TCP preflight identifies a listening service even without a valid HTTP page", async () => {
  const fixture = await serverFixture((_request, response) => response.end("not the game"));
  try {
    assert.equal(await portOccupied("127.0.0.1", fixture.port), true);
    assert.equal(await occupiedLoopbackPort(fixture.port), "127.0.0.1");
  } finally { await fixture.close(); }
  assert.equal(await portOccupied("127.0.0.1", fixture.port), false);
});

test("TCP preflight detects IPv6 localhost even if IPv4 is not serving", async t => {
  let fixture;
  try { fixture = await serverFixture((_request, response) => response.end("other app"), "::1"); }
  catch (error) {
    if (["EAFNOSUPPORT", "EADDRNOTAVAIL", "ENETUNREACH"].includes(error.code)) { t.skip("IPv6 loopback unavailable"); return; }
    throw error;
  }
  try { assert.equal(await occupiedLoopbackPort(fixture.port), "::1"); }
  finally { await fixture.close(); }
});

test("wrong HTTP 200, generic title and even the game body marker without matching launch ID are rejected", async () => {
  for (const header of [undefined, "foreign-id"]) {
    const fixture = await serverFixture((_request, response) => {
      if (header) response.setHeader(LAUNCH_HEADER, header);
      response.setHeader("content-type", "text/html");
      response.end(ownHtml);
    });
    try { assert.equal(await probeGamePage(fixture.url, ownId, 500), "foreign"); }
    finally { await fixture.close(); }
  }
});

test("own page must have HTTP 200, HTML content-type and actual body marker", async () => {
  for (const [status, type, responseBody, expected] of [
    [503, "text/html", ownHtml, "waiting"],
    [200, "text/plain", ownHtml, "waiting"],
    [200, "text/html", `<html><body><pre>${GAME_MARKER}</pre></body></html>`, "waiting"],
    [200, "text/html", ownHtml, "ready"],
  ]) {
    const fixture = await serverFixture((_request, response) => {
      response.writeHead(status, { [LAUNCH_HEADER]: ownId, "content-type": type });
      response.end(responseBody);
    });
    try { assert.equal(await probeGamePage(fixture.url, ownId, 500), expected); }
    finally { await fixture.close(); }
  }
});

test("an HTTP redirect is not followed to a different origin", async () => {
  let targetRequests = 0;
  const target = await serverFixture((_request, response) => { targetRequests++; response.end(ownHtml); });
  const fixture = await serverFixture((_request, response) => {
    response.writeHead(302, { [LAUNCH_HEADER]: ownId, location: target.url });
    response.end();
  });
  try {
    assert.equal(await probeGamePage(fixture.url, ownId, 500), "waiting");
    assert.equal(targetRequests, 0);
  } finally { await fixture.close(); await target.close(); }
});

test("readiness waits for delayed page completion, not merely a bound port or headers", async () => {
  let requests = 0;
  const fixture = await serverFixture((_request, response) => {
    requests++;
    response.writeHead(requests < 3 ? 503 : 200, { [LAUNCH_HEADER]: ownId, "content-type": "text/html" });
    if (requests < 3) response.end("still compiling");
    else { response.write(ownHtml.slice(0, 40)); setTimeout(() => response.end(ownHtml.slice(40)), 25); }
  });
  try {
    const result = await waitForGameReady({ launchId: ownId, url: fixture.url, timeoutMs: 1000, intervalMs: 10 });
    assert.equal(result, "ready");
    assert.equal(requests, 3);
  } finally { await fixture.close(); }
});

test("a stalled response cannot wait indefinitely", async () => {
  const fixture = await serverFixture((_request, response) => {
    response.writeHead(200, { [LAUNCH_HEADER]: ownId, "content-type": "text/html" });
    response.write(ownHtml); // never end
  });
  try { assert.equal(await probeGamePage(fixture.url, ownId, 40), "waiting"); }
  finally { fixture.server.closeAllConnections(); await fixture.close(); }
});

test("readiness retry is bounded and observes early child exit", async () => {
  const result = await waitForGameReady({ launchId: ownId, probe: async () => "waiting", timeoutMs: 30, intervalMs: 5 });
  assert.equal(result, "timeout");
  let exited = false;
  assert.equal(await waitForGameReady({ launchId: ownId, probe: async () => { exited = true; return "ready"; },
    hasExited: () => exited, timeoutMs: 100 }), "exited");
});

class FakeProcess extends EventEmitter {
  killed = false;
  kill() { this.killed = true; this.emit("exit", 0); }
}
const quiet = { log() {}, error() {}, manageSignals: false };

test("occupied port refuses to spawn or open anything, including false-success HTTP 200", async () => {
  let calls = 0;
  const code = await launchGame({ ...quiet, findOccupied: async () => "127.0.0.1", startServer: () => { calls++; },
    openBrowser: () => { calls++; } });
  assert.equal(code, 1);
  assert.equal(calls, 0);
});

test("wrong identity, timeout or IPv6 conflict terminates only the owned child; never opens an alternate URL", async () => {
  for (const [readiness, ipv6] of [["foreign", false], ["timeout", false], ["ready", true]]) {
    const child = new FakeProcess();
    const code = await launchGame({ ...quiet, findOccupied: async () => null, startServer: () => child,
      waitReady: async () => readiness, checkIpv6: async () => ipv6,
      openBrowser: () => assert.fail("should not open") });
    assert.equal(code, 1);
    assert.equal(child.killed, true);
  }
});

test("after matching readiness only the original save URL opens once", async () => {
  const child = new FakeProcess();
  const opened = [];
  let activeId;
  const code = await launchGame({ ...quiet, findOccupied: async () => null,
    startServer: id => { activeId = id; return child; },
    waitReady: async ({ launchId }) => { assert.equal(launchId, activeId); assert.ok(/^[a-f0-9-]{36}$/u.test(launchId)); return "ready"; },
    checkIpv6: async () => false,
    openBrowser: url => { opened.push(url); queueMicrotask(() => child.emit("exit", 0)); return new EventEmitter(); },
  });
  assert.equal(code, 0);
  assert.deepEqual(opened, [GAME_URL]);
});
