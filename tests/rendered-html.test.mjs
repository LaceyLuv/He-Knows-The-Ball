import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the Korean football draft experience", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<html lang="ko">/i);
  assert.match(html, /<title>HE KNOWS THE BALL \| 축구 역사 랜덤 드래프트<\/title>/i);
  assert.match(html, /11번의 선택/);
  assert.match(html, /나의 4-3-3/);
  assert.match(
    html,
    /<button\b[^>]*>[\s\S]{0,300}\bSTART\b[\s\S]{0,300}<\/button>/i,
    "the idle screen must render a visible Start button",
  );
  assert.match(
    html,
    /START[\s\S]{0,240}(?:드래프트|팀|선수)/i,
    "the idle screen must explain that Start begins the draw",
  );
  assert.match(html, /00[\s\S]{0,80}\/\s*(?:<!-- -->)?11/);
  assert.doesNotMatch(html, /class="team-lockup/);
  assert.doesNotMatch(html, /class="candidate-card/);
  assert.doesNotMatch(html, /role="radiogroup"/);
  assert.match(html, /property="og:image" content="http:\/\/localhost:3000\/og.png"/);
  assert.doesNotMatch(html, /codex-preview|Your site is taking shape|react-loading-skeleton/i);
});

test("removes all disposable starter-preview code and metadata", async () => {
  const [page, layout, packageJson, previewFiles] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
    readdir(new URL("../app/_sites-preview/", import.meta.url)).catch(() => []),
  ]);

  assert.deepEqual(previewFiles, []);
  assert.doesNotMatch(page, /SkeletonPreview|codex-preview/);
  assert.doesNotMatch(layout, /Starter Project|codex-preview|_sites-preview/);
  assert.doesNotMatch(packageJson, /react-loading-skeleton/);
  assert.match(layout, /new URL\("\/og\.png", metadataBase\)/);
});
