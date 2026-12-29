import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import http from "node:http";
import net from "node:net";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

export const GAME_URL = "http://localhost:3000/";
export const GAME_PORT = 3000;
export const GAME_MARKER = 'data-hstone-app="battlegrounds-solo-local"';
export const LAUNCH_HEADER = "x-hstone-local-launch";
const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const RESPONSE_LIMIT = 512 * 1024;

// Check both loopbacks. A service on IPv6 can answer localhost in a browser
// even if the game's IPv4 dev server manages to bind successfully.
export function portOccupied(host, port = GAME_PORT, timeoutMs = 1000) {
  return new Promise((resolve, reject) => {
    const socket = net.createConnection({ host, port });
    const finish = (result) => { socket.destroy(); resolve(result); };
    socket.setTimeout(timeoutMs, () => finish(true)); // ambiguous: don't open
    socket.once("connect", () => finish(true));
    socket.once("error", error => {
      if (["ECONNREFUSED", "EAFNOSUPPORT", "EADDRNOTAVAIL", "ENETUNREACH"].includes(error.code)) {
        finish(false);
      } else {
        socket.destroy();
        reject(error);
      }
    });
  });
}

export async function occupiedLoopbackPort(port = GAME_PORT) {
  const hosts = ["127.0.0.1", "::1"];
  const results = await Promise.all(hosts.map(host => portOccupied(host, port)));
  return hosts.find((_, index) => results[index]) ?? null;
}

/** Require a real HTML page and the launch-specific header from our child.
 * HTTP redirects are not followed, and a foreign HTTP 200 is never ready.
 * Request timeout is absolute, including slow response headers/body. */
export function probeGamePage(url, launchId, timeoutMs = 4000) {
  return new Promise(resolve => {
    let settled = false;
    let timer;
    const finish = result => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(result);
    };
    const request = http.get(url, { headers: { Accept: "text/html", "Cache-Control": "no-cache" } }, response => {
      const status = response.statusCode;
      const own = response.headers[LAUNCH_HEADER] === launchId;
      if (!own) {
        response.destroy();
        finish("foreign");
        return;
      }
      if (status !== 200 || !String(response.headers["content-type"] ?? "").includes("text/html")) {
        response.destroy();
        finish("waiting");
        return;
      }
      // The layout marker normally appears in the first HTML packet, but
      // allow a bounded response and wait for completion (not just headers).
      const chunks = [];
      let size = 0;
      let markerFound = false;
      response.on("data", chunk => {
        if (markerFound) return; // drain after the marker without retaining more bytes
        size += chunk.length;
        if (size <= RESPONSE_LIMIT) chunks.push(chunk);
        else {
          response.destroy();
          finish("waiting");
          return;
        }
        const bodyStart = Buffer.concat(chunks).toString("utf8").match(/<body\b[^>]*>/u)?.[0];
        markerFound = bodyStart?.includes(GAME_MARKER) === true;
      });
      response.once("end", () => finish(markerFound ? "ready" : "waiting"));
      response.once("error", () => finish("waiting"));
      response.once("aborted", () => finish("waiting"));
    });
    timer = setTimeout(() => { finish("waiting"); request.destroy(); }, timeoutMs);
    request.once("error", () => finish("waiting"));
  });
}

export async function waitForGameReady({
  launchId, probe = probeGamePage, hasExited = () => false,
  timeoutMs = 120_000, intervalMs = 500, url = GAME_URL,
}) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline && !hasExited()) {
    const result = await probe(url, launchId, Math.max(1, Math.min(4000, deadline - Date.now())));
    if (hasExited()) return "exited";
    if (result === "ready" || result === "foreign") return result;
    await sleep(Math.max(0, Math.min(intervalMs, deadline - Date.now())));
  }
  return hasExited() ? "exited" : "timeout";
}

export function openLocalBrowser(url) {
  // Fixed original save origin, not a configurable URL or fallback port.
  if (url !== GAME_URL) throw new Error("Refusing to open a different game origin.");
  const command = process.platform === "win32" ? "powershell.exe" :
    process.platform === "darwin" ? "open" : "xdg-open";
  const args = process.platform === "win32"
    ? ["-NoProfile", "-NonInteractive", "-Command", "Start-Process 'http://localhost:3000/'"]
    : [url];
  return spawn(command, args, { stdio: "ignore", windowsHide: true });
}

export function spawnGameServer(launchId) {
  return spawn(process.execPath, [
    path.join(ROOT, "node_modules", "vinext", "dist", "cli.js"),
    "dev", "--hostname", "127.0.0.1", "--port", String(GAME_PORT),
  ], {
    cwd: ROOT, stdio: "inherit", windowsHide: true,
    env: { ...process.env, HSTONE_LOCAL_LAUNCH_ID: launchId },
  });
}

export async function launchGame({
  noBrowser = false, findOccupied = occupiedLoopbackPort,
  startServer = spawnGameServer, waitReady = waitForGameReady,
  checkIpv6 = () => portOccupied("::1"), openBrowser = openLocalBrowser,
  log = console.log, error = console.error, manageSignals = true,
} = {}) {
  const conflict = await findOccupied();
  if (conflict) {
    error("Port 3000 is already occupied. Close the other service (or open your existing game manually), then double-click start-game.cmd again.");
    error("The game was not opened on a different address. Your saves stay at " + GAME_URL);
    return 1;
  }

  const launchId = randomUUID();
  let child;
  try { child = startServer(launchId); }
  catch (reason) { error("Could not start the game:", reason); return 1; }

  let exited = false;
  let exitCode = 1;
  let stopping = false;
  let resolveExit;
  const exit = new Promise(resolve => { resolveExit = resolve; });
  const onExit = code => {
    if (exited) return;
    exited = true;
    exitCode = stopping ? 0 : (code ?? 1);
    resolveExit(exitCode);
  };
  child.once("exit", onExit);
  child.once("error", reason => { error("Could not start the game:", reason); onExit(1); });

  const stop = () => {
    stopping = true;
    if (!exited) child.kill();
  };
  async function stopAndWait() {
    stop();
    if (exited) return;
    // A failed boot must not turn into an infinite wait on our own child.
    const wait = ms => Promise.race([exit.then(() => true), sleep(ms, false, { ref: false })]);
    if (await wait(3000)) return;
    if (!exited) child.kill("SIGKILL");
    if (!(await wait(3000))) error("Game process did not exit automatically. Close its console.");
  }
  const onInterrupt = () => { void stopAndWait(); };
  if (manageSignals) {
    process.once("SIGINT", onInterrupt);
    process.once("SIGTERM", onInterrupt);
  }

  log("Starting Battlegrounds Solo at " + GAME_URL);
  log("Waiting for the actual game page. Press Ctrl+C to stop.");
  try {
    const result = await waitReady({ launchId, hasExited: () => exited || stopping });
    if (stopping) { await stopAndWait(); return 0; }
    if (result !== "ready" || exited) {
      error(result === "foreign" ? "Port 3000 answered with a different service or a different game instance." :
        result === "timeout" ? "Game page did not become ready within 120 seconds." :
          "Game server exited before the page was ready.");
      error("No browser was opened. Original save address: " + GAME_URL);
      await stopAndWait();
      return 1;
    }
    if (await checkIpv6()) {
      error("Another service on IPv6 port 3000 could take over localhost. No browser was opened. Your original save address is unchanged.");
      await stopAndWait();
      return 1;
    }
    if (exited || stopping) { if (stopping) await stopAndWait(); return stopping ? 0 : 1; }

    log("Game ready at " + GAME_URL);
    if (!noBrowser) {
      try {
        const browser = openBrowser(GAME_URL);
        const warn = () => log("Could not open your browser automatically. Open " + GAME_URL + " manually.");
        browser.once("error", warn);
        browser.once("exit", code => { if (code !== 0) warn(); });
        browser.unref?.();
      } catch { log("Open " + GAME_URL + " manually."); }
    }
    return await exit;
  } catch (reason) {
    error("Game launch failed:", reason);
    await stopAndWait();
    return 1;
  } finally {
    if (manageSignals) {
      process.removeListener("SIGINT", onInterrupt);
      process.removeListener("SIGTERM", onInterrupt);
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  if (args.some(arg => arg !== "--no-browser")) {
    console.error("Usage: node scripts/start-game.mjs [--no-browser]");
    process.exitCode = 1;
  } else {
    try {
      process.exitCode = await launchGame({ noBrowser: args.includes("--no-browser") });
    } catch (reason) {
      console.error("Game launch failed:", reason);
      process.exitCode = 1;
    }
  }
}
