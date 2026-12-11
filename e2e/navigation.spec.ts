import { test, expect, type Page } from "@playwright/test";

const planets = ["about", "skills", "career", "education", "achievements", "certifications", "lab", "logbook", "contact"];
const settingsDialog = (p: Page) => p.locator('[role="dialog"][aria-label="Settings"]').first();
const wait = (p: Page, ms: number) => p.waitForTimeout(ms);
const settle = async (p: Page, path: string) => { await p.goto(path); await wait(p, 3500); };

// Fake game controller: tests flip buttons on window.__pad
const PAD = `window.__pad={buttons:Array.from({length:17},()=>({pressed:false})),axes:[0,0]};navigator.getGamepads=()=>[window.__pad];`;
const padPress = async (p: Page, i: number) => {
  await p.evaluate((n) => ((window as any).__pad.buttons[n].pressed = true), i); await wait(p, 150);
  await p.evaluate((n) => ((window as any).__pad.buttons[n].pressed = false), i); await wait(p, 250);
};

test.describe("keyboard", () => {
  test("home Enter takes off to the cockpit", async ({ page }) => {
    await settle(page, "/");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/cockpit$/, { timeout: 15_000 });
  });

  for (const [i, id] of planets.entries()) {
    test(`planet ${id}: loads, right arrow travels on, Backspace returns to map`, async ({ page }) => {
      const errors: string[] = []; page.on("pageerror", (e) => errors.push(String(e)));
      await settle(page, `/planets/${id}`);
      await expect(page.locator("h1, h2").first()).toBeVisible();
      if (i < planets.length - 1) {
        await page.keyboard.press("ArrowRight");
        await expect(page).toHaveURL(new RegExp(`/planets/${planets[i + 1]}$`), { timeout: 15_000 });
        await wait(page, 3500);
      }
      await page.keyboard.press("Backspace");
      await expect(page).toHaveURL(/\/orbit$/, { timeout: 15_000 });
      expect(errors).toEqual([]);
    });
  }

  test("Space opens Resume on a planet; Escape closes it", async ({ page }) => {
    await settle(page, "/planets/about");
    await page.keyboard.press(" ");
    await expect(page).toHaveURL(/\/planets\/about$/);
    await wait(page, 1500);
    await page.keyboard.press("Escape");
    await wait(page, 800);
    await expect(page).toHaveURL(/\/planets\/about$/);
  });
});

test("Resume action downloads the PDF, not the resume page", async ({ page }) => {
  await settle(page, "/planets/about");
  await page.keyboard.press(" ");
  const resumeLink = page.getByRole("link", { name: "Resume" });
  await expect(resumeLink).toHaveAttribute("href", /\/assets\/Resume_PV\.pdf$/);
  const downloadPromise = page.waitForEvent("download");
  await resumeLink.click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/\.pdf$/i);
});

test("project details link to hosted projects and repositories in new tabs", async ({ page }) => {
  await page.goto("/lab/2048");
  const hostedProject = page.getByRole("link", { name: "2048: Open hosted project (opens in a new tab)" });
  await expect(hostedProject).toHaveAttribute("href", "https://pravinviswa.github.io/Project-10/");
  await expect(hostedProject).toHaveAttribute("target", "_blank");
  const sourceCode = page.getByRole("link", { name: "GitHub" });
  await expect(sourceCode).toHaveAttribute("href", "https://github.com/PravinViswa/Project-10");
  await expect(sourceCode).toHaveAttribute("target", "_blank");

  await page.goto("/lab/closet-connect");
  await expect(page.getByRole("heading", { name: "Closet Connect" })).toBeVisible();
  const closetConnectRepo = page.getByRole("link", { name: "GitHub" });
  await expect(closetConnectRepo).toHaveAttribute("href", "https://github.com/PravinViswa/Project-11");
  await expect(closetConnectRepo).toHaveAttribute("target", "_blank");
  await expect(page.getByRole("link", { name: /Open hosted project/ })).toHaveCount(0);
});

test("Lab project links open the configured demo and source in new tabs", async ({ page }) => {
  await page.goto("/planets/lab");
  const hostedProject = page.getByRole("link", { name: "2048: Open hosted project (opens in a new tab)" });
  await expect(hostedProject).toHaveAttribute("href", "https://pravinviswa.github.io/Project-10/");
  await expect(hostedProject).toHaveAttribute("target", "_blank");
  const closetConnectRepo = page.getByRole("link", { name: "Closet Connect: Source code (opens in a new tab)" });
  await expect(closetConnectRepo).toHaveAttribute("href", "https://github.com/PravinViswa/Project-11");
  await expect(closetConnectRepo).toHaveAttribute("target", "_blank");
});

test.describe("settings restores page controls", () => {
  test("planet: keys blocked while open, work after close, focus returns", async ({ page }) => {
    await settle(page, "/planets/about");
    const trigger = page.getByRole("button", { name: "Settings" }).last();
    await trigger.focus(); await page.keyboard.press("Enter");
    await expect(settingsDialog(page)).toBeVisible();
    await wait(page, 300);
    expect(await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'))).toBe(true);
    for (const k of ["ArrowRight", "ArrowDown", "Backspace"]) await page.keyboard.press(k);
    await wait(page, 1500);
    await expect(page).toHaveURL(/\/planets\/about$/);
    await page.keyboard.press("Escape");
    await expect(settingsDialog(page)).toHaveCount(0);
    expect(await page.evaluate(() => document.activeElement?.getAttribute("aria-label"))).toBe("Settings");
    await page.keyboard.press("ArrowRight");
    await expect(page).toHaveURL(/\/planets\/skills$/, { timeout: 15_000 });
  });

  test("planet: clicking outside closes Settings", async ({ page }) => {
    await settle(page, "/planets/about");
    await page.getByRole("button", { name: "Settings" }).last().click();
    await expect(settingsDialog(page)).toBeVisible();
    await page.mouse.click(640, 300);
    await expect(settingsDialog(page)).toHaveCount(0);
  });

  test("cockpit: keys blocked while open, ArrowDown returns to Earth after close", async ({ page }) => {
    await settle(page, "/cockpit");
    await page.getByRole("button", { name: "Settings" }).first().focus();
    await page.keyboard.press("Enter");
    await expect(settingsDialog(page)).toBeVisible();
    await page.keyboard.press("ArrowUp"); await wait(page, 1200);
    await expect(page).toHaveURL(/\/cockpit$/);
    await page.keyboard.press("Escape");
    await expect(settingsDialog(page)).toHaveCount(0);
    await page.keyboard.press("ArrowDown");
    await expect(page).toHaveURL(/\/$/, { timeout: 15_000 });
  });
});

test.describe("touch", () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 780 } });

  test("no on-screen touch pad; Settings opens and closes by tap", async ({ page }) => {
    await settle(page, "/cockpit");
    await expect(page.getByTestId("touch-controls")).toHaveCount(0);
    await page.getByRole("button", { name: "Settings" }).first().tap({ force: true });
    await expect(settingsDialog(page)).toBeVisible();
    await page.getByRole("button", { name: "Close settings" }).tap({ force: true });
    await expect(settingsDialog(page)).toHaveCount(0);
  });
});

test.describe("game controller", () => {
  test("D-pad travels; X opens Settings, pad is captured, B closes and restores", async ({ page }) => {
    await page.addInitScript(PAD);
    await settle(page, "/planets/about");
    await padPress(page, 2);
    await expect(settingsDialog(page)).toBeVisible();
    await padPress(page, 15); await wait(page, 1200);
    await expect(page).toHaveURL(/\/planets\/about$/);
    await padPress(page, 1);
    await expect(settingsDialog(page)).toHaveCount(0);
    await padPress(page, 15);
    await expect(page).toHaveURL(/\/planets\/skills$/, { timeout: 15_000 });
    await wait(page, 3500);
    await padPress(page, 1);
    await expect(page).toHaveURL(/\/orbit$/, { timeout: 15_000 });
  });
});
