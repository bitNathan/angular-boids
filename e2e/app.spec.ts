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

    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await toggle.click();
    await expect(page.locator('app-landing')).toHaveCount(0);
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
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
    await expect(darkBtn).toHaveAttribute('aria-pressed', 'false');
    await darkBtn.click();
    await expect(page.locator('body')).toHaveClass(/dark-mode/);
    await expect(darkBtn).toHaveAttribute('aria-pressed', 'true');
    await darkBtn.click();
    await expect(page.locator('body')).not.toHaveClass(/dark-mode/);
  });

  // colours from src/styles.css
  const light = { bg: 'rgb(255, 249, 238)', surface: 'rgb(255, 255, 255)' };
  const dark = {
    bg: 'rgb(7, 17, 31)',
    surface: 'rgb(16, 32, 59)',
    text: 'rgb(237, 244, 255)',
    link: 'rgb(255, 209, 102)',
    buttonText: 'rgb(16, 32, 51)',
  };

  test('dark mode applies to the sim canvas while it is showing', async ({ page }) => {
    await page.getByRole('button', { name: 'Toggle Sim' }).click();
    const canvas = page.locator('app-boid-sim canvas');
    const body = page.locator('body');
    // the canvas is see-through, so the sim sits on the normal page background
    await expect(canvas).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(body).toHaveCSS('background-color', light.bg);
    await expect(canvas).toHaveCSS('filter', 'none');

    await page.getByRole('button', { name: 'Dark Mode' }).click();
    await expect(body).toHaveCSS('background-color', dark.bg);
    await expect(canvas).toHaveCSS('filter', 'invert(1)');

    await page.getByRole('button', { name: 'Dark Mode' }).click();
    await expect(body).toHaveCSS('background-color', light.bg);
    await expect(canvas).toHaveCSS('filter', 'none');
  });

  test('dark mode is kept when switching between landing and sim', async ({ page }) => {
    const toggle = page.getByRole('button', { name: 'Toggle Sim' });
    await page.getByRole('button', { name: 'Dark Mode' }).click();

    await toggle.click();
    await expect(page.locator('app-boid-sim canvas')).toHaveCSS('filter', 'invert(1)');

    await toggle.click();
    for (const item of await page.locator('app-landing .item').all()) {
      await expect(item).toHaveCSS('background-color', dark.surface);
    }

    await page.getByRole('button', { name: 'Dark Mode' }).click();
    await toggle.click();
    await toggle.click();
    for (const item of await page.locator('app-landing .item').all()) {
      await expect(item).toHaveCSS('background-color', light.surface);
    }
  });

  test('dark mode keeps text, links and buttons readable', async ({ page }) => {
    const darkBtn = page.getByRole('button', { name: 'Dark Mode' });
    await darkBtn.click();

    // icons use the text colour, and the primary colours while hovered
    // (the mouse is still on the button just clicked)
    await expect(page.getByRole('button', { name: 'Toggle Sim' })).toHaveCSS('color', dark.text);
    await expect(darkBtn).toHaveCSS('color', dark.buttonText);
    await expect(page.locator('app-footer a').first()).toHaveCSS('color', dark.link);
    await expect(page.locator('app-landing .item p').first()).toHaveCSS('color', dark.text);
    await expect(page.locator('app-landing .item a').first()).toHaveCSS('color', dark.link);
  });

  for (const width of [1280, 375, 320]) {
    test(`header fits and stays centred at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 700 });
      const title = await page.getByRole('heading', { level: 1 }).boundingBox();
      const header = await page.locator('.header-div').boundingBox();
      expect(title && header).toBeTruthy();
      const titleMid = title!.x + title!.width / 2;
      const headerMid = header!.x + header!.width / 2;
      expect(Math.abs(titleMid - headerMid)).toBeLessThan(2);

      for (const name of ['Toggle Sim', 'Dark Mode']) {
        const box = await page.getByRole('button', { name }).boundingBox();
        expect(box!.width).toBeGreaterThanOrEqual(44);
        expect(box!.height).toBeGreaterThanOrEqual(44);
        expect(box!.x + box!.width).toBeLessThanOrEqual(width);
      }
    });
  }
});

test.describe('OS theme preference', () => {
  test.describe('dark OS', () => {
    test.use({ colorScheme: 'dark' });

    test('starts in dark mode', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('body')).toHaveClass(/dark-mode/);
      await expect(page.getByRole('button', { name: 'Dark Mode' })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
    });

    test('applies dark mode before the app loads (no light flash)', async ({ page }) => {
      // block the app bundle, so only index.html can have set the class
      await page.route(/main.*\.js$/, (route) => route.abort());
      await page.goto('/');
      await expect(page.locator('body')).toHaveClass(/dark-mode/);
      await expect(page.locator('app-root')).toBeEmpty();
    });

    test('the button still switches to light mode', async ({ page }) => {
      await page.goto('/');
      await page.getByRole('button', { name: 'Dark Mode' }).click();
      await expect(page.locator('body')).not.toHaveClass(/dark-mode/);
    });
  });

  test.describe('light OS', () => {
    test.use({ colorScheme: 'light' });

    test('starts in light mode', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('app-header button').first()).toBeVisible();
      await expect(page.locator('body')).not.toHaveClass(/dark-mode/);
    });

    test('follows the OS when it switches theme', async ({ page }) => {
      await page.goto('/');
      await expect(page.locator('app-header button').first()).toBeVisible();

      await page.emulateMedia({ colorScheme: 'dark' });
      await expect(page.locator('body')).toHaveClass(/dark-mode/);

      await page.emulateMedia({ colorScheme: 'light' });
      await expect(page.locator('body')).not.toHaveClass(/dark-mode/);
    });

    test('stops following the OS once the user picks a theme', async ({ page }) => {
      await page.goto('/');
      await page.getByRole('button', { name: 'Dark Mode' }).click();
      await expect(page.locator('body')).toHaveClass(/dark-mode/);

      await page.emulateMedia({ colorScheme: 'dark' });
      await page.emulateMedia({ colorScheme: 'light' });
      await expect(page.locator('body')).toHaveClass(/dark-mode/);
    });
  });
});
