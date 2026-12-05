import { spawnSync } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const projectRoot = new URL("../", import.meta.url);
const configuredBasePath = process.env.PAGES_BASE_PATH ?? "";
const basePath = configuredBasePath === "/" ? "" : configuredBasePath;

const build = spawnSync(
  process.execPath,
  [require.resolve("next/dist/bin/next"), "build"],
  {
    cwd: projectRoot,
    env: { ...process.env, NEXT_PUBLIC_PAGES_BASE_PATH: basePath },
    stdio: "inherit",
  },
);
if (build.error) throw build.error;
if (build.status !== 0) process.exit(build.status ?? 1);

// Next copies public/ during export. Keep any machine-local card cache out of the artifact.
rmSync(new URL("out/card-art/", projectRoot), { recursive: true, force: true });
writeFileSync(new URL("out/.nojekyll", projectRoot), "");
