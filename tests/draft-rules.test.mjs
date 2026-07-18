import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const gameDataUrl = new URL("../app/game-data.ts", import.meta.url);
const pageUrl = new URL("../components/draft/DraftBoard.tsx", import.meta.url);

const [gameDataSource, pageSource] = await Promise.all([
  readFile(gameDataUrl, "utf8"),
  readFile(pageUrl, "utf8"),
]);
const { DRAFT_POOLS } = await import(gameDataUrl);

function findBalanced(source, start, opening, closing) {
  let depth = 0;
  let quote = null;
  let escaped = false;

  for (let index = start; index < source.length; index += 1) {
    const character = source[index];

    if (quote) {
      if (escaped) {
        escaped = false;
      } else if (character === "\\") {
        escaped = true;
      } else if (character === quote) {
        quote = null;
      }
      continue;
    }

    if (character === '"' || character === "'" || character === "`") {
      quote = character;
      continue;
    }

    if (character === opening) depth += 1;
    if (character === closing) depth -= 1;

    if (depth === 0) return source.slice(start, index + 1);
  }

  assert.fail(`Could not find the closing ${closing} for ${opening} at ${start}`);
}

function exportedInitializer(source, exportName, opening, closing) {
  const declaration = new RegExp(
    `export\\s+const\\s+${exportName}\\b[^=]*=`,
  ).exec(source);
  assert.ok(declaration, `${exportName} must be exported as a constant`);

  const start = source.indexOf(opening, declaration.index + declaration[0].length);
  assert.notEqual(start, -1, `${exportName} must have a ${opening} initializer`);
  return findBalanced(source, start, opening, closing);
}

test("the fixed 4-3-3 draft has eleven slots in a 1/4/3/3 split", () => {
  const slots = exportedInitializer(gameDataSource, "DRAFT_SLOTS", "[", "]");
  const groups = [...slots.matchAll(/\bgroup\s*:\s*["'](GK|DEF|MID|FWD)["']/g)].map(
    ([, group]) => group,
  );
  const counts = Object.fromEntries(
    ["GK", "DEF", "MID", "FWD"].map((group) => [
      group,
      groups.filter((value) => value === group).length,
    ]),
  );

  assert.equal(groups.length, 11, "every draft slot must declare one position group");
  assert.deepEqual(counts, { GK: 1, DEF: 4, MID: 3, FWD: 3 });

  const declaredCounts = exportedInitializer(
    gameDataSource,
    "POSITION_GROUP_COUNTS",
    "{",
    "}",
  );
  for (const [group, expected] of Object.entries(counts)) {
    assert.match(declaredCounts, new RegExp(`\\b${group}\\s*:\\s*${expected}\\b`));
  }
});

test("every draft pool has a varied source roster for weighted four-card draws", () => {
  assert.ok(DRAFT_POOLS.length > 0, "DRAFT_POOLS must contain candidate groups");
  for (const pool of DRAFT_POOLS) {
    assert.ok(
      pool.candidates.length >= 8,
      `${pool.id} must provide at least eight source candidates`,
    );
    assert.ok(
      pool.candidates.filter((candidate) => candidate.importance !== 4).length >= 4,
      `${pool.id} must provide at least four non-core candidates`,
    );
  }
});

test("duplicate players are rejected by the selection path", () => {
  assert.match(
    gameDataSource,
    /export\s+(?:const|function)\s+isDuplicatePlayer\b/,
    "the duplicate-player helper must remain a public, testable rule",
  );
  assert.match(
    gameDataSource,
    /selectedPlayerIds\.(?:includes|has)\s*\(\s*playerId\s*\)/,
    "the helper must check the selected player ids",
  );

  const selectionPath = /(?:export\s+)?function\s+selectDraftPlayer\b[\s\S]*?\n}/.exec(
    gameDataSource,
  );
  assert.ok(selectionPath, "selectDraftPlayer must implement the selection path");
  assert.match(
    selectionPath[0],
    /isDuplicatePlayer\s*\(/,
    "selection must call the duplicate-player guard",
  );
});

test("a game is capped at two rerolls and the page uses that rule", () => {
  assert.match(
    gameDataSource,
    /export\s+const\s+MAX_REROLLS\b[^=]*=\s*2\b/,
  );
  assert.match(gameDataSource, /\brerollDraftRound\b/);
  assert.match(
    gameDataSource,
    /rerolls(?:Used|Remaining)\b/,
    "draft state must track reroll usage or remaining rerolls",
  );
  assert.match(
    pageSource,
    /\bMAX_REROLLS\b|\brerolls(?:Used|Remaining)\b/,
    "the draft UI must display or enforce the shared reroll rule",
  );
});

test("selected players can swap their assigned formation slots", () => {
  const declaration = /export\s+function\s+swapDraftPlayerSlots\b/.exec(
    gameDataSource,
  );
  assert.ok(
    declaration,
    "swapDraftPlayerSlots must remain an exported, testable state helper",
  );

  const bodyStart = gameDataSource.indexOf("{", declaration.index);
  assert.notEqual(bodyStart, -1, "swapDraftPlayerSlots must have a function body");
  const body = findBalanced(gameDataSource, bodyStart, "{", "}");
  assert.equal(
    [...body.matchAll(/\bslotId\s*:/g)].length,
    2,
    "a slot swap must rewrite both selected players' slot ids",
  );
  assert.match(body, /isGoalkeeperSlot\s*\(/, "the state helper must enforce the GK lock");
  assert.match(pageSource, /slot\.group\s*!==\s*["']GK["']/, "the UI must not enable GK dragging");
  assert.match(
    pageSource,
    /flowPhase\s*===\s*["']choosing["']/,
    "the UI must enable safe in-progress lineup editing during candidate choice",
  );
  assert.match(pageSource, /골키퍼는 GK 슬롯에 고정됩니다/);
});
