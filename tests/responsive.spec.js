import { test, expect } from '@playwright/test';

const viewports = [
  { name: 'mobile', width: 375, height: 667 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop-sm', width: 1024, height: 768 },
  { name: 'desktop-md', width: 1366, height: 768 },
  { name: 'desktop-lg', width: 1440, height: 900 },
  { name: 'desktop-xl', width: 1920, height: 1080 },
];

test.describe('Responsive Design Tests', () => {
  for (const viewport of viewports) {
    test(`Layout works on ${viewport.name} (${viewport.width}x${viewport.height})`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });

      // Navigate to the app
      await page.goto('/');

      // Wait for content to load
      await page.waitForLoadState('networkidle');

      // Check for horizontal scrollbar (should not exist)
      const hasHorizontalScroll = await page.evaluate(() => {
        return document.body.scrollWidth > document.body.clientWidth;
      });

      expect(hasHorizontalScroll).toBe(false);

      // Check that main content is visible
      const mainContent = page.locator('[data-testid="main-content"], main, .container, body');
      await expect(mainContent.first()).toBeVisible();

      // Take screenshot for visual regression
      await page.screenshot({
        path: `test-results/screenshot-${viewport.name}.png`,
        fullPage: true
      });
    });
  }
});

test.describe('Component Responsiveness', () => {
  test('Header adapts to different screen sizes', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/');

    // Check header elements are properly spaced
    const header = page.locator('header, [role="banner"]').first();
    await expect(header).toBeVisible();

    // Check logo is visible
    const logo = header.locator('img, svg, [alt*="logo"]').first();
    await expect(logo).toBeVisible();

    // Check navigation elements are accessible
    const navElements = header.locator('button, [role="button"]');
    const navCount = await navElements.count();
    expect(navCount).toBeGreaterThan(0);
  });

  test('Dashboard grid layout works on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/dashboard'); // Adjust route as needed

    // Check for grid layout
    const grid = page.locator('.grid, [class*="grid"]').first();
    if (await grid.isVisible()) {
      // Verify grid has proper columns
      const gridStyle = await grid.getAttribute('class');
      expect(gridStyle).toMatch(/grid-cols-|md:grid-cols/);
    }
  });

  test('Forms adapt to screen size', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto('/profile'); // Adjust route as needed

    // Check form layout
    const form = page.locator('form').first();
    if (await form.isVisible()) {
      // Check input fields are properly sized
      const inputs = form.locator('input, textarea');
      const inputCount = await inputs.count();
      expect(inputCount).toBeGreaterThan(0);

      // Verify no input is too narrow on desktop
      for (let i = 0; i < inputCount; i++) {
        const input = inputs.nth(i);
        const width = await input.evaluate(el => el.offsetWidth);
        expect(width).toBeGreaterThan(200); // Minimum usable width
      }
    }
  });
});

test.describe('Accessibility Checks', () => {
  test('Focus order is logical on desktop', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    // Tab through focusable elements
    const focusableElements = page.locator('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    const count = await focusableElements.count();

    for (let i = 0; i < Math.min(count, 10); i++) {
      await page.keyboard.press('Tab');
      const focusedElement = page.locator(':focus');
      await expect(focusedElement).toBeVisible();
    }
  });

  test('Touch targets meet minimum size requirements', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto('/');

    const buttons = page.locator('button, [role="button"]');
    const buttonCount = await buttons.count();

    for (let i = 0; i < buttonCount; i++) {
      const button = buttons.nth(i);
      const dimensions = await button.evaluate(el => ({
        width: el.offsetWidth,
        height: el.offsetHeight
      }));

      // Minimum touch target size (44px recommended)
      expect(dimensions.width).toBeGreaterThanOrEqual(44);
      expect(dimensions.height).toBeGreaterThanOrEqual(44);
    }
  });
});
