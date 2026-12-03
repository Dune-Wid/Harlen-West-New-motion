// Safe production-build smoke tests: demo catalogue, checkout and PayHere disabled.
// eslint-disable-next-line @typescript-eslint/no-require-imports -- Playwright CommonJS runner
const { test, expect } = require('@playwright/test');
const baseURL = process.env.HW_TEST_BASE_URL || 'http://127.0.0.1:3000';

test('home page renders campaign and storefront', async ({ page }) => {
  const response = await page.goto(baseURL + '/');
  expect(response?.status()).toBe(200);
  await expect(page.locator('main')).toBeVisible();
  await expect(page.locator('body')).toContainText('HARLEN WEST');
});

test('shop, product size selector and shopping bag', async ({ page }) => {
  const response = await page.goto(baseURL + '/shop');
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { name: /The shirt collection/i })).toHaveCSS('text-transform', 'uppercase');
  await page.getByRole('link', { name: 'Browse shirts' }).click();
  await expect(page).toHaveURL(/#collection-products$/);
  await expect(page.locator('body')).toContainText('Signature Poplin');
  await page.goto(baseURL + '/shop/signature-poplin');
  await expect(page.getByRole('heading', { name: 'Signature Poplin' })).toBeVisible();
  const sizeM = page.getByRole('button', { name: 'M — available' });
  await expect(sizeM).toBeEnabled();
  await sizeM.click();
  await expect(sizeM).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: /ADD TO BAG/i }).click();
  await page.goto(baseURL + '/bag');
  await expect(page.locator('body')).toContainText('Signature Poplin');
  await expect(page.locator('body')).toContainText('Size M');
});

test('checkout remains closed before launch', async ({ page }) => {
  const response = await page.goto(baseURL + '/checkout');
  expect(response?.status()).toBe(200);
  await expect(page.locator('body')).toContainText('Checkout is disabled until');
  await expect(page.getByRole('button', { name: /PLACE ORDER/i })).toBeDisabled();
});

test('staff login page is available', async ({ page }) => {
  const response = await page.goto(baseURL + '/admin/login');
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { name: 'Welcome back.' })).toBeVisible();
  await expect(page.locator('input[name="password"]')).toBeVisible();
});

test('informational pages and occasion collections load', async ({ page }) => {
  for (const path of ['/fit-guide', '/about', '/contact', '/shipping', '/returns', '/privacy', '/cookies', '/care', '/terms', '/collections/office', '/collections/weekend', '/collections/smart-casual']) {
    const response = await page.goto(baseURL + path);
    expect(response?.status(), 'HTTP status for ' + path).toBe(200);
    await expect(page.locator('main'), 'Main content for ' + path).toBeVisible();
  }
});

test('checkout API refuses requests while disabled', async ({ request }) => {
  const response = await request.post(baseURL + '/api/checkout', {
    headers: { origin: baseURL },
    data: { requestId: 'automated-test-disabled-checkout', paymentMethod: 'cod', items: [], customer: {} },
  });
  expect(response.status()).toBe(503);
  expect((await response.json()).error).toMatch(/not enabled/i);
});

test('PayHere callback refuses requests while disabled', async ({ request }) => {
  const response = await request.post(baseURL + '/api/payhere/notify', {
    data: 'order_id=FAKE&status_code=2',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
  });
  expect(response.status()).toBe(503);
});

test('mobile product page has usable size selection', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const response = await page.goto(baseURL + '/shop/signature-poplin');
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { name: 'Signature Poplin' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'M — available' })).toBeEnabled();
});
