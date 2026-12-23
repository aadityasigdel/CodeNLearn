import { expect, test } from "@playwright/test";

test.describe("frontend release accessibility smoke checks", () => {
    test("home exposes a primary heading and keyboard-operable navigation", async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 });
        await page.goto("/home");

        await expect(page.getByRole("heading", { name: /Master Coding with Code N Learn/i })).toBeVisible();
        const menu = page.getByRole("button", { name: /Open navigation menu/i });
        await expect(menu).toHaveAttribute("aria-expanded", "false");
        await menu.focus();
        await page.keyboard.press("Enter");
        await expect(page.getByRole("button", { name: /Close navigation menu/i })).toHaveAttribute("aria-expanded", "true");
    });

    test("learning routes expose landmark headings", async ({ page }) => {
        await page.goto("/python");
        await expect(page.getByRole("heading", { name: /Introduction to Python/i })).toBeVisible();

        await page.goto("/study");
        await expect(page.getByRole("heading", { name: /My Study Space/i })).toBeVisible();
    });
});
