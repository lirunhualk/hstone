import vinext from "vinext";
import { defineConfig } from "vite";
import hostingConfig from "./.openai/hosting.json";
import { sites } from "./build/sites-vite-plugin";

const SITE_CREATOR_PLACEHOLDER_DATABASE_ID =
  "00000000-0000-4000-8000-000000000000";

const { d1, r2 } = hostingConfig;

// macOS Seatbelt blocks FSEvents, so Codex previews need polling for HMR.
const isCodexSeatbeltSandbox = process.env.CODEX_SANDBOX === "seatbelt";

const localBindingConfig = {
  main: "./worker/index.ts",
  compatibility_flags: ["nodejs_compat"],
  d1_databases: d1
    ? [
        {
          binding: d1,
          database_name: "site-creator-d1",
          database_id: SITE_CREATOR_PLACEHOLDER_DATABASE_ID,
        },
      ]
    : [],
  r2_buckets: r2
    ? [
        {
          binding: r2,
          bucket_name: "site-creator-r2",
        },
      ]
    : [],
};

export default defineConfig(async () => {
  // Keep Wrangler and Miniflare state project-local. These are non-secret tool
  // settings; application environment belongs in ignored `.env*` files.
  process.env.WRANGLER_WRITE_LOGS ??= "false";
  process.env.WRANGLER_LOG_PATH ??= ".wrangler/logs";
  process.env.MINIFLARE_REGISTRY_PATH ??= ".wrangler/registry";

  // The standalone local game has no D1/R2 or server data dependency.
  // Keep hosted preview behavior unchanged but skip workerd for the explicit local launcher.
  const launchId = process.env.HSTONE_LOCAL_LAUNCH_ID ?? "";
  const localLauncher = /^[a-f0-9-]{36}$/u.test(launchId);

  // Cloudflare's local workerd binary is not published for Windows on ARM.
  // Keep the Sites-compatible plugin for supported machines and production,
  // while allowing this Surface to run the game with vinext directly.
  const canRunWorkerdLocally = !(
    process.platform === "win32" && process.arch === "arm64"
  );
  const cloudflarePlugins = canRunWorkerdLocally && !localLauncher
    ? [
        (
          await import("@cloudflare/vite-plugin")
        ).cloudflare({
          viteEnvironment: { name: "rsc", childEnvironments: ["ssr"] },
          config: localBindingConfig,
        }),
      ]
    : [];

  // A per-launch non-secret nonce marks responses from this exact local
  // server. The launcher still verifies the SSR HTML game identity and status.
  return {
    server: {
      ...(isCodexSeatbeltSandbox ? { watch: { useFsEvents: false, usePolling: true } } : {}),
      ...(localLauncher ? { strictPort: true } : {}),
    },
    plugins: [
      ...(localLauncher ? [{
        name: "hstone-local-launch-identity",
        configureServer(server: import("vite").ViteDevServer) {
          server.middlewares.use((request, response, next) => {
            if (request.url === "/") response.setHeader("x-hstone-local-launch", launchId);
            next();
          });
        },
      }] : []),
      vinext(),
      sites(),
      ...cloudflarePlugins,
    ],
  };
});
