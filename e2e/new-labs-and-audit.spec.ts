import { test, expect } from "@playwright/test";

test.describe("Novos Labs, Responsividade e Auditoria de Console", () => {
  test("Home e Navbar sem overflow horizontal em 1280px, 910px e 390px", async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    for (const vp of [
      { width: 1280, height: 800 },
      { width: 910, height: 800 },
      { width: 390, height: 844 },
    ]) {
      await page.setViewportSize(vp);
      await page.goto("/");
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(overflow).toBe(false);
    }
    expect(consoleErrors).toEqual([]);
  });

  test("Arena de Desafios: Speedrun 1v1, DevBot AI e sem overflow", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/challenges");

    await page.getByRole("button", { name: /Speedrun 1v1/i }).click();
    await expect(page.getByText("Shadow Duel 1v1")).toBeVisible();

    await page.getByRole("button", { name: /DevBot AI/i }).click();
    await expect(page.getByText("DevBot AI Mentor")).toBeVisible();

    await page.setViewportSize({ width: 390, height: 844 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);
  });

  test("DSA Visualizer Lab: 3 abas interativas e sem overflow", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/dsa-visualizer");

    await expect(page.getByRole("heading", { name: "DSA Visualizer Lab" })).toBeVisible();
    await page.getByRole("button", { name: /Árvore Binária \(BST\)/i }).click();
    await expect(page.locator("svg[viewBox='0 0 640 320']")).toBeVisible();

    await page.getByRole("button", { name: /Lista Encadeada/i }).click();
    await expect(page.getByText("HEAD", { exact: true })).toBeVisible();

    await page.setViewportSize({ width: 390, height: 844 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);
  });

  test("Regex Master Lab: highlight ao vivo e validação", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/regex-lab");

    await expect(page.getByRole("heading", { name: "Regex Master Lab" })).toBeVisible();
    const input = page.getByPlaceholder("Digite sua regex aqui...");
    await input.fill("\\d+");

    await expect(page.getByText("Aprovado!")).toBeVisible();
    await expect(page.locator("mark").first()).toBeVisible();

    await page.setViewportSize({ width: 390, height: 844 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);
  });

  test("CSS Arena, Git Visualizer e Code Blanks sem overflow no mobile", async ({ page }) => {
    for (const route of ["/css-arena", "/git-visualizer", "/code-blanks"]) {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(route);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(overflow).toBe(false);
    }
  });
});
