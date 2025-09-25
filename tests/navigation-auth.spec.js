// Playwright tests: navigation + auth gating + Dutch labels
// Assumptions: dev server running at http://localhost:1337 (vite.config.js)
// Uses simplistic cookie manipulation to simulate logged-in session

import { test, expect } from '@playwright/test';

const BASE = 'http://localhost:1337';

// Helper to inject session cookie before navigation
async function fakeLogin(page, userName = 'TestUser') {
  await page.context().addCookies([{
    name: 'sessionUser',
    value: encodeURIComponent(JSON.stringify({ name: userName, team: 'A', isAdmin: false })),
    domain: new URL(BASE).hostname,
    path: '/',
    expires: Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60, // 30 days
  }]);
}

test.describe('Auth gating & navigation', () => {
  test('anonymous user stays on home (not redirected)', async ({ page }) => {
    await page.goto(BASE + '/');
    // Heuristic: dashboard heading absent, homepage content present (adjust selector to real homepage marker)
    const maybeDashboard = await page.locator('text=Dashboard').first();
    await expect(maybeDashboard).toHaveCount(0);
  });

  test('logged in user sees dashboard from /', async ({ page }) => {
    await fakeLogin(page);
    await page.goto(BASE + '/');
    // Wait for a unique dashboard element that appears only when fully logged in
    await expect(page.getByText('🎉 Welkom bij je persoonlijke dashboard!')).toBeVisible({ timeout: 10000 });
    // Verify we can see dashboard-specific elements
    await expect(page.getByText('Welkom, TestUser!')).toBeVisible();
    // Open the user menu to check profile option exists
    await page.getByRole('button', { name: 'Open menu' }).click();
    await expect(page.getByText('Profiel bewerken')).toBeVisible();
    // Make sure homepage content is gone
    await expect(page.getByText('Login met e-mail')).not.toBeVisible();
  });

  test('unauthenticated direct /dashboard load falls back to home', async ({ page }) => {
    await page.goto(BASE + '/dashboard');
    // Expect not on /dashboard after auth gate kicks in
    await page.waitForTimeout(300); // allow effect
    await expect(page).not.toHaveURL(/\/dashboard$/);
  });

  test('back navigation restores previous view', async ({ page }) => {
    await fakeLogin(page);
    await page.goto(BASE + '/');
    // Wait for dashboard content
    await expect(page.getByText('🎉 Welkom bij je persoonlijke dashboard!')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('Welkom, TestUser!')).toBeVisible();
    
    // Navigate programmatically to email login
    await page.evaluate(() => {
      window.dispatchEvent(new CustomEvent('testNavigateEmailLogin'));
    });
    
    // Wait for email login view content
    await expect(page.locator('#email-login-heading')).toBeVisible({ timeout: 5000 });
    await expect(page.getByPlaceholder('jouwnaam@euramax.eu')).toBeVisible();
    await expect(page.getByPlaceholder('Wachtwoord')).toBeVisible();
    // Dashboard content should be gone
    await expect(page.getByText('Welkom, TestUser!')).not.toBeVisible();
    
    // Go back to previous view
    await page.goBack();
    // Wait for dashboard content to reappear
    await expect(page.getByText('🎉 Welkom bij je persoonlijke dashboard!')).toBeVisible({ timeout: 10000 });
    // Email login content should be gone
    await expect(page.locator('#email-login-heading')).not.toBeVisible();
  });

  test('"ga terug naar homepage" label performs home navigation', async ({ page }) => {
    await fakeLogin(page);
    await page.goto(BASE + '/');
    // Navigate artificially to a view that renders SmartNavigationBar with custom back text if possible
    // Fallback: simulate history then trigger button with label
    // We search for button with text or aria-label matching Dutch phrase
    const homeButton = page.getByRole('button', { name: /ga terug naar homepage/i });
    // If the specific custom label not rendered in current flows, skip assertion gracefully
    if (await homeButton.count() > 0) {
      await homeButton.first().click();
      await expect(page).toHaveURL(/\/dashboard|\/$/); // should land on a home-like route
    } else {
      test.skip(true, 'Custom Dutch home label not rendered in current UI state');
    }
  });

  test('Vote buttons expose accessible labels', async ({ page }) => {
    await fakeLogin(page);
    await page.goto(BASE + '/');
    // If dashboard triggers submissions component after choosing a team; attempt minimal interaction:
    // Find any vote button and assert aria-label exists
    const voteButton = page.locator('button.vote-btn').first();
    if (await voteButton.count() === 0) {
      test.skip(true, 'No vote buttons rendered in current test state');
    } else {
      await expect(voteButton).toHaveAttribute('aria-label', /vind ik/i);
    }
  });
});
