// eslint-disable-next-line @typescript-eslint/no-require-imports -- Playwright CommonJS runner
const { test, expect } = require('@playwright/test');

test('Supabase catalogue mapping supplies real variants, availability and colourway media', async ({ page }) => {
  await page.route('http://127.0.0.1:54331/storage/v1/object/public/harlen-product-media/local-blue.webp', route =>
    route.fulfill({ path: 'public/images/product-blue.webp', contentType: 'image/webp' }));

  await page.goto('/shop');
  await expect(page.locator('.shop-products-grid article')).toHaveCount(1);
  await expect(page.getByText('Signature Poplin')).toHaveCount(0);
  await page.getByRole('link', { name: 'Explore Fixture Poplin' }).click();
  await expect(page.getByRole('heading', { name: 'Fixture Poplin' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'M — available' })).toBeEnabled();
  await expect(page.getByRole('button', { name: 'L — out of stock' })).toBeDisabled();
  await page.getByRole('button', { name: 'Select Sky Blue' }).click();
  await expect(page.getByRole('button', { name: 'M — out of stock' })).toBeDisabled();
  await expect(page.locator('.pdp-main-photo img')).toHaveAttribute('src', /local-blue\.webp/);
  await page.getByRole('button', { name: 'L — available' }).click();
  await page.getByRole('button', { name: 'Add to bag' }).click();
  await expect(page.getByRole('dialog', { name: 'Shopping bag' })).toContainText('Sky Blue / L');
});

test('configured admin requires a server-verified staff session', async ({ page }) => {
  for (const route of ['/admin', '/admin/catalog', '/admin/inventory', '/admin/orders', '/admin/team', '/admin/settings']) {
    await page.goto(route);
    await expect(page).toHaveURL(/\/admin\/login/);
  }
});
