import { test, expect } from "@playwright/test";
import fs from "fs";
import path from "path";

const visualDir = path.resolve(process.cwd(), "test-results/visual");

test.describe("ParallelLife v2 Cinematic Short-Film E2E & Visual Verification", () => {
  test.beforeAll(() => {
    fs.mkdirSync(visualDir, { recursive: true });
  });

  test("health endpoint, Banglish NLU API, and admin security", async ({ request }) => {
    const healthRes = await request.get("/api/health");
    expect(healthRes.status()).toBe(200);
    const healthJson = await healthRes.json();
    expect(healthJson.ok).toBe(true);
    expect(healthJson.data.publishedEvents).toBeGreaterThanOrEqual(300);

    // Banglish NLU API verification
    const nluRes = await request.post("/api/nlu/parse", {
      data: { field: "upbringing", text: "Choto belay grame boro hoici" },
    });
    expect(nluRes.status()).toBe(200);
    const nluJson = await nluRes.json();
    expect(nluJson.data.parsed.settlementType).toBe("VILLAGE");

    // Unauthenticated Admin API must be blocked
    const adminRes = await request.get("/api/admin/overview");
    expect(adminRes.status()).toBe(401);
  });

  test("conversational Banglish intro, animated cinematic story, custom decision, branching, 5-scene Final Reveal & Share Studio PNG download", async ({
    page,
  }, testInfo) => {
    const isMobile = testInfo.project.name.includes("mobile");

    // 1. Cinematic Landing Page
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("different path");

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2
    );
    expect(overflow).toBe(false);

    await page.screenshot({
      path: path.join(visualDir, isMobile ? "v2-landing-mobile.png" : "v2-landing-desktop.png"),
    });

    // Toggle Bangla and verify natural Bengali headline
    await page.getByTestId("locale-toggle").click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("অন্য পথে");
    await page.getByTestId("locale-toggle").click();

    // 2. Guest Start -> Conversational Banglish Character Introduction
    await page.getByTestId("hero-primary-cta").click();
    await page.waitForURL("**/app/create**");

    await page.getByTestId("intro-input-name").fill("Pranto");
    await page.getByTestId("creator-next-btn").click();

    await page.getByTestId("intro-input-age").fill("ami 23 bochor");
    await page.getByTestId("creator-next-btn").click();

    await page.getByTestId("intro-input-upbringing").fill("Choto belay grame boro hoici");
    await page.getByTestId("creator-next-btn").click();

    await page.getByTestId("intro-input-dream").fill("Amar iccha chilo pilot hoite");
    await page.getByTestId("creator-next-btn").click();

    await page.getByTestId("intro-input-current").fill("Varsity te pori");
    await page.getByTestId("creator-next-btn").click();

    await page.getByTestId("intro-input-alternate").fill("Age theke coding sikha uchit chilo");
    await page.getByTestId("creator-next-btn").click();

    if (!isMobile) {
      await page.screenshot({ path: path.join(visualDir, "v2-intro-confirm.png") });
    }

    await page.getByTestId("creator-launch-btn").click();

    // 3. Cinematic Animated Story Player (Personalized Opening Scene: Village + Pilot + Coding)
    await page.waitForURL("**/app/story/**");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Wings", { timeout: 20000 });

    if (!isMobile) {
      await page.screenshot({ path: path.join(visualDir, "v2-story-scene.png") });
    }

    // Choose Option A -> Consequence Scene -> Next Chapter
    await page.getByTestId("story-choice-0").click();
    await expect(page.getByTestId("consequence-scene")).toBeVisible({ timeout: 20000 });
    await page.getByTestId("continue-after-consequence-btn").click();

    // 4. Write a Custom Decision in Banglish on Scene 2!
    await expect(page.getByTestId("open-custom-decision-btn")).toBeVisible({ timeout: 20000 });
    await page.getByTestId("open-custom-decision-btn").click();
    await page
      .getByTestId("custom-decision-input")
      .fill("Ami coding practice korbo ar bideshe scholarship er jonno try korbo");
    await page.getByTestId("submit-custom-decision-btn").click();
    await expect(page.getByTestId("consequence-scene")).toBeVisible({ timeout: 20000 });
    await page.getByTestId("continue-after-consequence-btn").click();

    // 5. Simple Branching via Decision History Drawer
    await page.getByTestId("decision-history-btn").click();
    await page.getByTestId("branch-node-1").click();
    await page.getByTestId("confirm-branch-btn").click();
    await page.waitForURL("**/app/story/**");

    // 6. Animated 5-Scene Final Life Reveal -> Skip to Final Personalized Composite Poster & Replay
    await page.getByTestId("open-reveal-btn").click();
    await page.waitForURL("**/app/reveal/**");
    await expect(page.getByTestId("skip-reveal-btn")).toBeVisible({ timeout: 20000 });
    await page.getByTestId("skip-reveal-btn").click();
    await expect(page.getByTestId("final-reveal-poster")).toBeVisible({ timeout: 20000 });

    if (!isMobile) {
      await page.screenshot({ path: path.join(visualDir, "v2-final-reveal-poster.png") });
    }

    // Verify replayable button works
    await page.getByTestId("replay-reveal-btn").click();
    await expect(page.getByTestId("skip-reveal-btn")).toBeVisible();
    await page.getByTestId("skip-reveal-btn").click();

    // 7. Share Studio -> Exact-pixel PNG download + Opt-in public link
    await page.getByTestId("open-share-studio-btn").click();
    await page.waitForURL("**/app/share-studio**");

    const downloadPromise = page.waitForEvent("download");
    await page.getByTestId("download-png-btn").click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toContain("1080x1920.png");

    await page.getByTestId("publish-consent-checkbox").check();
    await page.getByTestId("publish-share-btn").click();
    const shareLink = page.getByTestId("published-share-link");
    await expect(shareLink).toBeVisible({ timeout: 20000 });
    const href = await shareLink.getAttribute("href");
    if (href) {
      await page.goto(href);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    }
  });
});
