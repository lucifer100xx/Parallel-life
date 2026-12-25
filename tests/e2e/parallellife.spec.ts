import { test, expect } from "@playwright/test";
import fs from "fs";
import path from "path";

const visualDir = path.resolve(process.cwd(), "test-results/visual");

test.describe("ParallelLife End-to-End & Visual Verification", () => {
  test.beforeAll(() => {
    fs.mkdirSync(visualDir, { recursive: true });
  });

  test("health endpoint and unauthorized admin protection", async ({ request }) => {
    const healthRes = await request.get("/api/health");
    expect(healthRes.status()).toBe(200);
    const healthJson = await healthRes.json();
    expect(healthJson.ok).toBe(true);
    expect(healthJson.data.publishedEvents).toBeGreaterThanOrEqual(300);
    expect(healthJson.data.activeTemplates).toBeGreaterThanOrEqual(20);

    // Unauthenticated request to Admin API must be blocked with 401
    const adminRes = await request.get("/api/admin/overview");
    expect(adminRes.status()).toBe(401);
  });

  test("guest onboarding, bilingual switch, story play, branching, Life Reveal, Share Studio PNG download & public share", async ({
    page,
  }, testInfo) => {
    const isMobile = testInfo.project.name.includes("mobile");

    // 1. Public Landing Page
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("different path");

    // Verify no horizontal overflow on viewport
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2
    );
    expect(overflow).toBe(false);

    await page.screenshot({
      path: path.join(visualDir, isMobile ? "landing-mobile.png" : "landing-desktop.png"),
      fullPage: false,
    });

    // 2. Toggle Bangla language and verify natural Bengali hero headline
    await page.getByTestId("locale-toggle").click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("অন্য পথে");

    if (!isMobile) {
      await page.screenshot({
        path: path.join(visualDir, "landing-bn-desktop.png"),
        fullPage: false,
      });
    }

    // Verify Memories theme toggle and back to Midnight
    await page.getByTestId("theme-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "memories");
    await page.getByTestId("theme-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "midnight");
    await page.getByTestId("locale-toggle").click();

    // 3. Start as Guest -> Character Creator
    await page.getByTestId("hero-primary-cta").click();
    await page.waitForURL("**/app/create**");

    await page.getByTestId("creator-next-btn").click();
    await page.getByTestId("character-name-input").fill("Arif Hasan");
    await page.getByTestId("creator-next-btn").click();
    await page.getByTestId("creator-next-btn").click();
    await page.getByTestId("creator-launch-btn").click();

    // 4. Story Mode -> make 2 consecutive choices
    await page.waitForURL("**/app/story/**");
    await expect(page.getByTestId("story-choice-0")).toBeVisible({ timeout: 20000 });
    if (!isMobile) {
      await page.screenshot({
        path: path.join(visualDir, "story-mode-desktop.png"),
        fullPage: false,
      });
    }

    await page.getByTestId("story-choice-0").click();
    await expect(page.getByText(/Narrative Consequence|পূর্ববর্তী সিদ্ধান্তের প্রভাব/)).toBeVisible({ timeout: 20000 });
    await page.getByTestId("story-choice-0").click();

    // 5. Branch Alternate Universe
    await page.getByTestId("branch-from-here-btn").click();
    await page.getByTestId("confirm-branch-btn").click();
    await page.waitForURL("**/app/story/**");

    // 6. Life Reveal & Life Wrapped
    await page.getByTestId("open-reveal-btn").click();
    await page.waitForURL("**/app/reveal/**");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Arif Hasan", { timeout: 20000 });
    await page.getByTestId("wrapped-tab-btn").click();

    // 7. Share Studio -> select template, verify PNG download, and opt-in publish public recap
    await page.getByTestId("open-share-studio-btn").click();
    await page.waitForURL("**/app/share-studio**");
    await expect(page.getByTestId("template-card-19")).toBeVisible();

    if (!isMobile) {
      await page.screenshot({
        path: path.join(visualDir, "share-studio-desktop.png"),
        fullPage: false,
      });
    }

    const downloadPromise = page.waitForEvent("download");
    await page.getByTestId("download-png-btn").click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toContain("1080x1920.png");

    await page.getByTestId("publish-consent-checkbox").check();
    await page.getByTestId("publish-share-btn").click();
    const shareLink = page.getByTestId("published-share-link");
    await expect(shareLink).toBeVisible({ timeout: 20000 });
    const href = await shareLink.getAttribute("href");
    expect(href).toContain("/share/");
    if (href) {
      await page.goto(href);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    }
  });
});
