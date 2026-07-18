import { expect, test, type Page } from "@playwright/test";

const SEED = "playwright-complete-flow";
const ANALYTICS_KEY = "he-knows-the-ball:draft-analytics:v1";

async function installShareCapture(page: Page) {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "share", {
      configurable: true,
      value: async (payload: ShareData) => {
        (window as typeof window & { __sharedUrls?: string[] }).__sharedUrls ??= [];
        (window as typeof window & { __sharedUrls: string[] }).__sharedUrls.push(
          String(payload.url),
        );
      },
    });
  });
}

async function startSeedChallenge(page: Page, seed = SEED) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(`/play?seed=${encodeURIComponent(seed)}`);
  const startButton = page.getByRole("button", { name: "챌린지 시작" });
  await expect(startButton).toBeEnabled();
  await startButton.click();
  await expect(page.getByRole("button", { name: /팀 뽑기/ })).toBeVisible();
}

async function revealFirstRound(page: Page) {
  await page.getByRole("button", { name: /팀 뽑기/ }).click();
  await page.getByRole("button", { name: /연도 뽑기/ }).click();
  for (let card = 1; card <= 4; card += 1) {
    await page.getByRole("button", { name: new RegExp(`${card}번 선수 뽑기`) }).click();
  }
  await expect(page.getByRole("radio")).toHaveCount(4);
}

async function pickFirstCandidate(page: Page) {
  const candidates = page.getByRole("radio");
  await expect(candidates).toHaveCount(4);
  await candidates.first().click();
  await page.getByRole("button", { name: /선택 확정/ }).click();
}

async function waitForNextChoiceOrArrangement(page: Page, completed: boolean) {
  if (completed) {
    await expect(page.getByRole("button", { name: "이 배치로 완료" })).toBeVisible();
  } else {
    await expect(page.getByRole("radio")).toHaveCount(4);
  }
}

async function swapDuringDraft(page: Page, mobile: boolean) {
  const swappable = page.locator(".pitch-slot.swap-enabled");
  await expect(swappable).toHaveCount(2);
  const source = swappable.nth(0);
  const target = swappable.nth(1);
  const sourceName = await source.locator(".slot-copy strong").textContent();
  const targetName = await target.locator(".slot-copy strong").textContent();
  expect(sourceName).toBeTruthy();
  expect(targetName).toBeTruthy();

  if (mobile) {
    await source.click();
    await target.click();
  } else {
    await source.dragTo(target);
  }

  await expect(source.locator(".slot-copy strong")).toHaveText(targetName!);
  await expect(target.locator(".slot-copy strong")).toHaveText(sourceName!);
}

test("completes, rearranges, saves, and shares a verified result", async ({ page }, testInfo) => {
  test.setTimeout(90_000);
  await installShareCapture(page);
  await startSeedChallenge(page);
  await revealFirstRound(page);
  await page.getByRole("button", { name: "챌린지 공유" }).click();
  await expect.poll(() => page.evaluate(() =>
    (window as typeof window & { __sharedUrls?: string[] }).__sharedUrls?.length ?? 0,
  )).toBe(1);

  let swapped = false;
  for (let pick = 0; pick < 11; pick += 1) {
    if (!swapped && await page.locator(".pitch-slot.swap-enabled").count() === 2) {
      await swapDuringDraft(page, testInfo.project.name.startsWith("mobile"));
      swapped = true;
    }
    await pickFirstCandidate(page);
    await waitForNextChoiceOrArrangement(page, pick === 10);
  }

  expect(swapped).toBe(true);
  await page.getByRole("button", { name: "이 배치로 완료" }).click();
  await expect(page.getByRole("heading", { name: /4-3-3 완성/ })).toBeVisible();

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: /스쿼드 이미지 저장/ }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("he-knows-the-ball-best-xi.png");

  await page.getByRole("button", { name: "결과 링크 공유" }).click();
  const resultUrl = await page.evaluate(() =>
    (window as typeof window & { __sharedUrls: string[] }).__sharedUrls.at(-1),
  );
  expect(resultUrl).toMatch(/\/result\/[A-Za-z0-9_-]+$/);

  const analyticsPayload = await page.evaluate(
    (key) => localStorage.getItem(key),
    ANALYTICS_KEY,
  );
  expect(analyticsPayload).toBeTruthy();
  expect(analyticsPayload).not.toContain(SEED);
  const eventNames = (JSON.parse(analyticsPayload!) as Array<{ event: string }>).map(
    ({ event }) => event,
  );
  let eventCursor = -1;
  for (const expectedEvent of [
    "draft_started",
    "draft_round_reached",
    "challenge_shared",
    "lineup_swapped",
    "draft_completed",
    "lineup_finalized",
    "image_saved",
    "result_shared",
  ]) {
    eventCursor = eventNames.indexOf(expectedEvent, eventCursor + 1);
    expect(eventCursor, `${expectedEvent} analytics event`).toBeGreaterThan(-1);
  }

  await page.goto(resultUrl!);
  await expect(page.getByText("검증된 액션 로그로 다시 만든 공유 스쿼드입니다.")).toBeVisible();
  await expect(page.getByRole("link", { name: "같은 seed로 도전" })).toBeVisible();
});

test("restores the last safe draft state after reload", async ({ page }) => {
  await startSeedChallenge(page, "playwright-resume-flow");
  await revealFirstRound(page);
  await pickFirstCandidate(page);
  await expect(page.getByRole("radio")).toHaveCount(4);

  await page.reload();
  await expect(page.getByText("1 / 11 영입")).toBeVisible();
  await page.getByRole("button", { name: "이어서 하기" }).click();
  await expect(page.getByRole("radio")).toHaveCount(4);
  await expect(page.getByLabel("드래프트 진행 1 / 11")).toBeVisible();
});

test("discards malformed local progress instead of blocking start", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("he-knows-the-ball:free-draft", "{broken");
  });
  await page.goto("/");

  await expect(page.getByRole("button", { name: /START · 드래프트 시작/ })).toBeVisible();
  await expect(page.getByText("저장된 드래프트")).toHaveCount(0);
  await expect.poll(() => page.evaluate(() =>
    localStorage.getItem("he-knows-the-ball:free-draft"),
  )).toBeNull();
});
