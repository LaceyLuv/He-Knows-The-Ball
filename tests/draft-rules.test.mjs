import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const gameDataUrl = new URL("../app/game-data.ts", import.meta.url);
const pageUrl = new URL("../app/page.tsx", import.meta.url);

const [gameDataSource, pageSource] = await Promise.all([
  readFile(gameDataUrl, "utf8"),
  readFile(pageUrl, "utf8"),
]);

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

function propertyArrays(source, propertyName) {
  const arrays = [];
  const property = new RegExp(`\\b${propertyName}\\s*:`, "g");

  for (const match of source.matchAll(property)) {
    const start = source.indexOf("[", match.index + match[0].length);
    assert.notEqual(start, -1, `${propertyName} must be initialized with an array`);
    arrays.push(findBalanced(source, start, "[", "]"));
  }

  return arrays;
}

function countTopLevelArrayItems(arraySource) {
  const body = arraySource.slice(1, -1).trim();
  if (!body) return 0;

  let count = 0;
  let depth = 0;
  let quote = null;
  let escaped = false;
  let itemStart = 0;

  for (let index = 0; index < body.length; index += 1) {
    const character = body[index];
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
    } else if ("[{(".includes(character)) {
      depth += 1;
    } else if ("]})".includes(character)) {
      depth -= 1;
    } else if (character === "," && depth === 0) {
      if (body.slice(itemStart, index).trim()) count += 1;
      itemStart = index + 1;
    }
  }

  if (body.slice(itemStart).trim()) count += 1;
  return count;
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

test("every draft pool presents exactly four candidates", () => {
  const pools = exportedInitializer(gameDataSource, "DRAFT_POOLS", "[", "]");
  const candidates = propertyArrays(pools, "candidates");

  assert.ok(candidates.length > 0, "DRAFT_POOLS must contain candidate groups");
  for (const candidateGroup of candidates) {
    assert.equal(
      countTopLevelArrayItems(candidateGroup),
      4,
      "each round must offer exactly four player choices",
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
});
