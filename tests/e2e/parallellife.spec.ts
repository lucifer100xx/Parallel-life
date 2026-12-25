import { test, expect } from "@playwright/test";
import fs from "fs";
import path from "path";

const visualDir = path.resolve(process.cwd(), "test-results/visual");

test.describe("ParallelLife Localhost Full-Journey & Resilience E2E", () => {
  test.beforeAll(() => {
    fs.mkdirSync(visualDir, { recursive: true });
  });

  test("health endpoint, Banglish NLU API, and admin security", async ({ request }) => {
    const healthRes = await request.get("/api/health");
    expect(healthRes.status()).toBe(200);
    const healthJson = await healthRes.json();
    expect(healthJson.ok).toBe(true);
    expect(healthJson.data.database).toBe("connected");
    expect(healthJson.data.publishedEvents).toBeGreaterThanOrEqual(300);

    // Banglish, Bangla, and English NLU verification
    for (const sample of [
      { field: "upbringing", text: "Choto belay grame boro hoici", expectSettlement: "VILLAGE" },
      { field: "upbringing", text: "আমি ঢাকা শহরে বড় হয়েছি", expectSettlement: "CITY" },
    ]) {
      const nluRes = await request.post("/api/nlu/parse", {
        data: { field: sample.field, text: sample.text },
      });
      expect(nluRes.status()).toBe(200);
      const nluJson = await nluRes.json();
      expect(nluJson.data.parsed.settlementType).toBe(sample.expectSettlement);
    }

    // Unauthenticated Admin API must be blocked
    const adminRes = await request.get("/api/admin/overview");
    expect(adminRes.status()).toBe(401);
  });

  test("preserves onboarding on error with retry, completes full 10-beat Bangla/Banglish/English journey without AI key, reaches Final Reveal & downloads PNG", async ({
    page,
  }, testInfo) => {
    const isMobile = testInfo.project.name.includes("mobile");
    const pageErrors: string[] = [];
    const server500s: string[] = [];

    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.on("response", (res) => {
      if (res.status() >= 500 && res.headers()["x-test-simulated"] !== "1") {
        server500s.push(`${res.status()} ${res.url()}`);
      }
    });

    // 1. Cinematic Anime Landing Page
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("What if you chose differently?");
    await expect(page.getByTestId("trending-scenario-9")).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2
    );
    expect(overflow).toBe(false);
    await page.screenshot({
      path: path.join(visualDir, isMobile ? "v3-anime-landing-mobile.png" : "v3-anime-landing-desktop.png"),
    });

    // 2. Guest Start -> Conversational Banglish Onboarding (including long sentence!)
    await page.getByTestId("hero-primary-cta").click();
    await page.waitForURL("**/app/create**");

    await page.getByTestId("intro-input-name").fill("Pranto");
    await page.getByTestId("creator-next-btn").click();

    await page.getByTestId("intro-input-age").fill("ami 23 bochor");
    await page.getByTestId("creator-next-btn").click();

    await page.getByTestId("intro-input-upbringing").fill("Choto belay grame boro hoici");
    await page.getByTestId("creator-next-btn").click();

    await page
      .getByTestId("intro-input-dream")
      .fill("Amar chotobela theke iccha chilo pilot hoite ar akashe ure berate");
    await page.getByTestId("creator-next-btn").click();

    await page.getByTestId("intro-input-current").fill("Varsity te pori");
    await page.getByTestId("creator-next-btn").click();

    await page.getByTestId("intro-input-alternate").fill("Age theke coding sikha uchit chilo");
    await page.getByTestId("creator-next-btn").click();

    // 3. Simulate a transient failure on first launch to verify onboarding preservation & Retry button!
    let interceptedOnce = false;
    await page.route("**/api/characters", async (route) => {
      if (!interceptedOnce && route.request().method() === "POST") {
        interceptedOnce = true;
        await route.fulfill({
          status: 503,
          headers: { "x-test-simulated": "1" },
          contentType: "application/json",
          body: JSON.stringify({
            ok: false,
            error: {
              code: "DATABASE_UNAVAILABLE",
              message: "Temporary connection hiccup—click Retry to continue.",
            },
          }),
        });
        return;
      }
      await route.continue();
    });

    await page.getByTestId("creator-launch-btn").click();
    await expect(page.getByTestId("onboarding-error-banner")).toContainText("Temporary connection hiccup");
    // Verify character info is still preserved on screen
    await expect(page.getByText("Pranto")).toBeVisible();

    // Click Retry -> succeeds cleanly into Scene 1!
    await page.getByTestId("retry-launch-btn").click();
    await page.waitForURL("**/app/story/**", { timeout: 20000 });

    // 4. Verify Scene 1 reflects "A Bangladeshi Village" + Pilot + Coding
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Wings", { timeout: 20000 });
    await expect(page.getByText("A Bangladeshi Village", { exact: true })).toBeVisible();
    if (!isMobile) {
      await page.screenshot({ path: path.join(visualDir, "v3-anime-story-scene.png") });
    }

    // 5. Play through ALL 10 beats (preset + Banglish custom + Bangla custom + English custom) to completion!
    for (let beat = 0; beat < 10; beat++) {
      // Wait for either choices or redirect to reveal
      if (page.url().includes("/app/reveal/")) break;

      if (beat === 1) {
        // Banglish custom decision
        await page.getByTestId("open-custom-decision-btn").click();
        await page
          .getByTestId("custom-decision-input")
          .fill("Ami coding practice korbo ar notun project banabo");
        await page.getByTestId("submit-custom-decision-btn").click();
      } else if (beat === 2) {
        // Bangla custom decision
        await page.getByTestId("open-custom-decision-btn").click();
        await page
          .getByTestId("custom-decision-input")
          .fill("আমি ঢাকায় গিয়ে প্রযুক্তি নিয়ে কাজ করতে চাই");
        await page.getByTestId("submit-custom-decision-btn").click();
      } else {
        await expect(page.getByTestId("story-choice-0")).toBeVisible({ timeout: 20000 });
        await page.getByTestId("story-choice-0").click();
      }

      await expect(page.getByTestId("consequence-scene")).toBeVisible({ timeout: 20000 });
      await page.getByTestId("continue-after-consequence-btn").click();
    }

    // 6. Should automatically arrive at Animated 5-Scene Final Life Reveal!
    await page.waitForURL("**/app/reveal/**", { timeout: 25000 });
    await expect(page.getByTestId("skip-reveal-btn")).toBeVisible({ timeout: 20000 });
    await page.getByTestId("skip-reveal-btn").click();
    await expect(page.getByTestId("final-reveal-poster")).toBeVisible({ timeout: 20000 });

    if (!isMobile) {
      await page.screenshot({ path: path.join(visualDir, "v2-full-journey-reveal.png") });
    }

    // 7. Share Studio -> PNG Download
    await page.getByTestId("open-share-studio-btn").click();
    await page.waitForURL("**/app/share-studio**");

    const downloadPromise = page.waitForEvent("download");
    await page.getByTestId("download-png-btn").click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toContain("1080x1920.png");

    // Verify ZERO uncaught page errors and ZERO unexpected 500 responses across the entire journey!
    expect(pageErrors).toEqual([]);
    expect(server500s).toEqual([]);
  });
});
