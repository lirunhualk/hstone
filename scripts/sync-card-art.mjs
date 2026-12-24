import { mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { registeredGameplayArtCardIds, normalArtCardId, CORE_SPELL_CARD_IDS } from "../lib/game/card-art-catalog.ts";
import { CARD_ART_ID_PATTERN, remotePortraitUrls, remoteRenderUrls } from "../lib/game/card-art.ts";
import { createGame } from "../lib/game/engine.ts";
import {
  HERO_DEFINITIONS,
  HERO_POWER_DEFINITIONS,
} from "../lib/game/hero-powers.ts";
import {
  SYSTEM_EVENT_DEFINITIONS,
  SYSTEM_TAVERN_SPELL_DEFINITIONS,
  TRINKET_DEFINITIONS,
} from "../lib/game/lobby-systems.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const STARTUP = process.argv.includes("--startup");
const TIMEOUT_MS = STARTUP ? 7_000 : 20_000;
const MAX_BYTES = 2_000_000;
const RENDER_UNAVAILABLE = new Set(["BGS_034", "BG31_803"]);
const LOBBY_STARTUP_CARD_IDS = [
  ...HERO_DEFINITIONS.map((definition) => definition.cardId),
  ...SYSTEM_EVENT_DEFINITIONS.map((definition) => definition.cardId),
  ...SYSTEM_TAVERN_SPELL_DEFINITIONS.map(
    (definition) => definition.cardId,
  ),
];

const allCardIds = [
  ...new Set([
    ...registeredGameplayArtCardIds(),
    ...HERO_POWER_DEFINITIONS.map((definition) => definition.cardId),
    ...HERO_DEFINITIONS.map((definition) => definition.cardId),
    ...TRINKET_DEFINITIONS.map((definition) => definition.cardId),
    ...SYSTEM_EVENT_DEFINITIONS.map((definition) => definition.cardId),
    ...SYSTEM_TAVERN_SPELL_DEFINITIONS.map(
      (definition) => definition.cardId,
    ),
    ...CORE_SPELL_CARD_IDS,
  ].filter((cardId) => typeof cardId === "string")),
].sort();
const startupPlayer = STARTUP
  ? createGame(0x53544152).players.find((player) => player.isHuman)
  : null;
const startupCardIds = startupPlayer
  ? new Set(
      [
        ...CORE_SPELL_CARD_IDS,
        ...LOBBY_STARTUP_CARD_IDS,
        ...startupPlayer.shop.map((minion) => minion.cardId),
        startupPlayer.spellShop?.cardId,
      ].filter((cardId) => typeof cardId === "string"),
    )
  : null;
const explicitCardIds=process.argv.flatMap((arg,i)=>arg==="--card-id"?[process.argv[i+1]]:[]);
if(explicitCardIds.some(id=>!id||!allCardIds.includes(id)))throw Error("Unknown --card-id: "+explicitCardIds.filter(id=>!allCardIds.includes(id)).join(", "));
const cardIds=explicitCardIds.length?[...new Set(explicitCardIds)]:
  startupCardIds?allCardIds.filter(cardId=>startupCardIds.has(cardId)):allCardIds;

for (const cardId of cardIds) {
  if (!CARD_ART_ID_PATTERN.test(cardId)) {
    throw new Error(`Unsafe Hearthstone CardID: ${cardId}`);
  }
}

const jobs = cardIds.flatMap((cardId) => {
  const normal=normalArtCardId(cardId);
  const portraitJob = {
    kind: "webp",
    cardId,
    required: true,
    urls: [...remotePortraitUrls(cardId),...(normal?remotePortraitUrls(normal):[]),...(!STARTUP?[remotePortraitUrls(cardId)[0]]:[])],
    target: path.join(
      ROOT,
      "public",
      "card-art",
      "portraits",
      `${cardId}.webp`,
    ),
  };
  const renderJob = {
      kind: "png",
      cardId,
      required: false,
      urls: [remoteRenderUrls(cardId)[0]],
      target: path.join(
        ROOT,
        "public",
        "card-art",
        "renders",
        "zhCN",
        `${cardId}.png`,
      ),
  };
  return RENDER_UNAVAILABLE.has(cardId)
    ? [portraitJob]
    : [portraitJob, renderJob];
});

async function hasCachedFile(job) {
  try {
    validateBytes(await readFile(job.target),job.kind,"local cache");
    return true;
  } catch {
    return false;
  }
}

function validateBytes(bytes, kind, contentType) {
  if (bytes.length <= 256 || bytes.length > MAX_BYTES) {
    throw new Error(`unexpected file size ${bytes.length}`);
  }
  if (kind === "png") {
    const signature = "89504e470d0a1a0a";
    if (bytes.subarray(0, 8).toString("hex") !== signature) {
      throw new Error(`invalid PNG response (${contentType || "unknown"})`);
    }
    return;
  }
  if (
    bytes.subarray(0, 4).toString("ascii") !== "RIFF" ||
    bytes.subarray(8, 12).toString("ascii") !== "WEBP"
  ) {
    throw new Error(`invalid WebP response (${contentType || "unknown"})`);
  }
}

async function download(job) {
  if (await hasCachedFile(job)) {
    return "cached";
  }
  await mkdir(path.dirname(job.target), { recursive: true });
  const partial = `${job.target}.partial`;
  const errors=[];
  for(const url of job.urls){
    try{
      const response=await fetch(url,{
        headers:{"User-Agent":"hstone-local-fan-game/1.0"},
        signal:AbortSignal.timeout(TIMEOUT_MS),
      });
      if(!response.ok)throw Error(`${response.status} ${response.statusText}`);
      const bytes=Buffer.from(await response.arrayBuffer());
      validateBytes(bytes,job.kind,response.headers.get("content-type"));
      await writeFile(partial,bytes);
      await rename(partial,job.target);
      return "downloaded";
    }catch(error){errors.push(error instanceof Error?error.message:String(error));}
  }
  throw Error(errors.join("; "));
}

let cursor = 0;
let downloaded = 0;
let cached = 0;
const failures = [];
const optionalFailures = [];

async function worker() {
  while (cursor < jobs.length) {
    const job = jobs[cursor];
    cursor += 1;
    try {
      const result = await download(job);
      if (result === "downloaded") downloaded += 1;
      else cached += 1;
    } catch (error) {
      const issue =
        `${job.cardId}.${job.kind}: ${
          error instanceof Error ? error.message : String(error)
        }`;
      (job.required ? failures : optionalFailures).push(issue);
      try {
        await unlink(`${job.target}.partial`);
      } catch {
        // No partial file to clean up.
      }
      if (STARTUP && downloaded === 0 && cached === 0) {
        cursor = jobs.length;
      }
    }
  }
}

await Promise.all(Array.from({ length: 4 }, () => worker()));

console.log(`Card art: ${downloaded} downloaded, ${cached} cached.`);
if (failures.length > 0) {
  console.error(`Card art sync failed for ${failures.length} file(s).`);
  for (const failure of failures.slice(0, 8)) {
    console.error(`- ${failure}`);
  }
  process.exitCode = 1;
}
if (optionalFailures.length > 0) {
  console.warn(
    `Full-card render unavailable for ${optionalFailures.length} card(s); portrait fallback remains available.`,
  );
  for (const failure of optionalFailures.slice(0, 8)) {
    console.warn(`- ${failure}`);
  }
}
