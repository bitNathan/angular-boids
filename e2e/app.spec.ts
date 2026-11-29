import { expect, test } from '@playwright/test';

test.describe('Boids app', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('has the Boids title and header', async ({ page }) => {
    await expect(page).toHaveTitle(/Boids/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Boids');
    await expect(page.getByAltText('Boids logo')).toBeVisible();
  });

  test('shows the landing page by default', async ({ page }) => {
    await expect(page.locator('app-landing')).toBeVisible();
    await expect(page.locator('app-boid-sim')).toHaveCount(0);
  });

  test('toggle sim swaps landing for the simulation canvas and back', async ({ page }) => {
    const toggle = page.getByRole('button', { name: 'Toggle Sim' });

    await toggle.click();
    await expect(page.locator('app-landing')).toHaveCount(0);
    const canvas = page.locator('app-boid-sim canvas');
    await expect(canvas).toBeVisible();
    const box = await canvas.boundingBox();
    expect(box?.width).toBeGreaterThan(0);
    expect(box?.height).toBeGreaterThan(0);

    await toggle.click();
    await expect(page.locator('app-boid-sim')).toHaveCount(0);
    await expect(page.locator('app-landing')).toBeVisible();
  });

  test('sim survives being toggled repeatedly', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    const toggle = page.getByRole('button', { name: 'Toggle Sim' });

    for (let i = 0; i < 3; i++) {
      await toggle.click();
      await expect(page.locator('app-boid-sim canvas')).toBeVisible();
      await toggle.click();
      await expect(page.locator('app-landing')).toBeVisible();
    }
    await toggle.click();
    await expect(page.locator('app-boid-sim canvas')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('dark mode button toggles the dark-mode class', async ({ page }) => {
    const darkBtn = page.getByRole('button', { name: 'Dark Mode' });
    await darkBtn.click();
    await expect(page.locator('body')).toHaveClass(/dark-mode/);
    await darkBtn.click();
    await expect(page.locator('body')).not.toHaveClass(/dark-mode/);
  });
});
