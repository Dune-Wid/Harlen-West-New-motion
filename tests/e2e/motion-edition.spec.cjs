// eslint-disable-next-line @typescript-eslint/no-require-imports -- Playwright CommonJS runner
const { test, expect } = require('@playwright/test');
// eslint-disable-next-line @typescript-eslint/no-require-imports -- Axe support for Playwright
const { AxeBuilder } = require('@axe-core/playwright');

test('campaign supports manual selection, continuing autoplay, and pause', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  await page.getByRole('button', { name: 'Essential only' }).click();
  await expect(page.getByRole('heading', { name: /Tailored for confidence\./i })).toBeVisible();
  await page.getByRole('button', { name: /02 Everyday confidence/ }).click();
  await expect(page.getByRole('heading', { name: /Gallery hours\./i })).toBeVisible();
  await page.clock.fastForward(8600);
  await expect(page.getByRole('button', { name: /03 Considered details/ })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Pause campaign rotation' }).click();
  await page.clock.fastForward(10000);
  await expect(page.getByRole('heading', { name: /The finer details\./i })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Play campaign rotation' })).toBeVisible();
});

test('reduced motion disables autoplay and uses the mobile crop and static craft', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.install();
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Play campaign rotation' })).toBeVisible();
  await page.clock.fastForward(9000);
  await expect(page.getByRole('heading', { name: /Tailored for confidence\./i })).toBeVisible();
  await expect.poll(() => page.locator('.edition-hero-image img').evaluate(img => img.currentSrc)).toMatch(/confidence-portrait(?:-small)?\.webp/);
  await expect(page.getByText('Still view', { exact: true })).toBeVisible();
  await expect(page.locator('.fabric-stage canvas')).toHaveCount(0);
});

test('craft preserves its static photograph when WebGL is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...options) {
      if (typeof kind === 'string' && kind.startsWith('webgl')) return null;
      return getContext.call(this, kind, ...options);
    };
  });
  await page.goto('/');
  await expect(page.locator('.fabric-stage canvas')).toHaveCount(0);
  await page.getByRole('button', { name: 'View in 3D' }).click();
  await expect(page.getByText('Still view', { exact: true })).toBeVisible();
  await expect(page.getByRole('img', { name: /button and woven fabric/ })).toBeVisible();
  await expect(page.locator('.fabric-stage canvas')).toHaveCount(0);
});

test('fabric loads on request, rotates, and falls back after context loss', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.fabric-stage canvas')).toHaveCount(0);
  await page.getByRole('button', { name: 'View in 3D' }).click();
  const canvas = page.getByRole('img', { name: 'Interactive illustration of folded fabric' });
  await expect(canvas).toHaveAttribute('data-revealed', 'true');
  const before = await canvas.screenshot();
  await page.getByRole('button', { name: 'Rotate fabric right' }).click();
  await expect.poll(async () => (await canvas.screenshot()).equals(before)).toBe(false);
  await canvas.evaluate(node => node.dispatchEvent(new Event('webglcontextlost', { cancelable: true })));
  await expect(canvas).toHaveCount(0);
  await expect(page.getByText('Still view', { exact: true })).toBeVisible();
});

test('mobile navigation traps focus, restores it, and opens an occasion', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 720 });
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Open navigation menu' });
  await trigger.click();
  const panel = page.getByRole('dialog', { name: 'Mobile navigation' });
  await expect(panel.getByRole('button', { name: 'Close navigation' })).toBeFocused();
  for (let i = 0; i < 11; i++) {
    await page.keyboard.press('Tab');
    // Chromium can move focus to browser chrome between the last and first item.
    expect(await panel.evaluate(node => node.contains(document.activeElement) || document.activeElement === document.body)).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await panel.getByRole('link', { name: 'Weekend' }).click();
  await expect(page).toHaveURL(/\/collections\/weekend$/);
  await expect(page.getByRole('heading', { name: 'Weekend', exact: true })).toBeVisible();
});

test('search returns the catalogue, handles no matches, and restores focus', async ({ page }) => {
  await page.goto('/');
  const search = page.getByRole('button', { name: 'Search shirts' });
  await search.click();
  const input = page.getByRole('textbox', { name: 'Search products' });
  await expect(input).toBeFocused();
  await input.fill('blue oxford');
  await expect(page.getByRole('dialog').getByRole('link', { name: /Oxford.*LKR/ }).first()).toBeVisible();
  await input.fill('no such shirt');
  await expect(page.getByText(/No shirts found/)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(search).toBeFocused();
});

test('search failure does not expose demo products as a fallback catalogue', async ({ page }) => {
  await page.route('**/api/catalog', route => route.fulfill({ status: 503, json: { error: 'Catalogue temporarily unavailable' } }));
  await page.goto('/');
  await page.getByRole('button', { name: 'Search shirts' }).click();
  await page.getByRole('textbox', { name: 'Search products' }).fill('poplin');
  await expect(page.getByRole('dialog').getByRole('alert')).toContainText('temporarily unavailable');
  await expect(page.getByRole('dialog').getByRole('link')).toHaveCount(0);
});

test('shop filters, empty results, and sorting update shareable state', async ({ page }) => {
  await page.goto('/shop?family=Poplin&sort=low');
  const products = page.locator('.shop-products-grid .product-card');
  await expect(page.getByRole('radio', { name: 'Poplin' })).toBeChecked();
  await expect(page.getByLabel('Sort products')).toHaveValue('low');
  const count = await products.count();
  expect(count).toBeGreaterThan(0);
  await page.getByRole('radio', { name: 'All fabrics' }).click();
  await expect(page.getByRole('radio', { name: 'All fabrics' })).toBeChecked();
  await page.getByLabel('Sort products').selectOption('high');
  await expect(page).toHaveURL(/sort=high/);
  await expect.poll(() => products.count()).toBeGreaterThan(count);
  const prices = (await products.locator('.product-price').allTextContents()).map(price => Number(price.replace(/[^0-9]/g, '')));
  expect(prices).toEqual([...prices].sort((a, b) => b - a));
  await page.getByRole('radio', { name: 'Linen' }).click();
  await expect(page.getByRole('radio', { name: 'Linen' })).toBeChecked();
  await page.getByRole('button', { name: 'Navy', exact: true }).first().click();
  await expect(products).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Clear filters' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('radio', { name: 'Linen' })).toBeChecked();
  await expect(page.getByLabel('Sort products')).toHaveValue('high');
});

test('mobile filter sheet applies a category and closes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/shop');
  await page.getByRole('button', { name: 'Filter', exact: true }).click();
  const sheet = page.getByRole('dialog', { name: 'Filters' });
  await sheet.getByRole('radio', { name: 'Oxford' }).check();
  await sheet.getByRole('button', { name: /Show .* shirts?/ }).click();
  await expect(sheet).toBeHidden();
  await expect(page).toHaveURL(/family=Oxford/);
});

test('product colour changes photo, selected size and lightbox', async ({ page }) => {
  await page.goto('/shop/signature-poplin');
  const main = page.getByRole('button', { name: /Enlarge Signature Poplin/ });
  await expect(main).toHaveAccessibleName(/White/i);
  const size = page.getByRole('button', { name: 'M — available' });
  await size.click();
  await page.getByRole('button', { name: 'Select Sky Blue' }).click();
  await expect(size).toHaveAttribute('aria-pressed', 'false');
  await expect(main).toHaveAccessibleName(/Sky Blue/i);
  await expect.poll(() => main.locator('img').evaluate(img => decodeURIComponent(img.currentSrc))).toContain('/colombo/shirt-blue.webp');
  const add = page.getByRole('button', { name: 'Add to bag' });
  await add.click();
  await expect(page.locator('.purchase-panel').getByRole('alert')).toHaveText(/Choose an available size/);
  await main.click();
  const zoom = page.getByRole('dialog', { name: /Enlarged Signature Poplin/ });
  await expect(zoom.getByRole('button', { name: 'Close enlarged photograph' })).toBeFocused();
  await zoom.getByRole('button', { name: 'Show enlarged photograph 2' }).click();
  await page.keyboard.press('Escape');
  await expect(zoom).toBeHidden();
  await expect(page.getByRole('button', { name: /View photo 2/ })).toHaveAttribute('aria-pressed', 'true');
  await expect.poll(() => page.locator('.pdp-main-photo img').evaluate(img => decodeURIComponent(img.currentSrc))).toContain('/colombo/detail-blue.webp');
});

test('wishlist, comparison and bag persist and support removal', async ({ page }) => {
  await page.goto('/shop');
  await page.getByRole('button', { name: 'Remember my lists' }).click();
  await page.getByRole('button', { name: 'Save Signature Poplin to wishlist' }).click();
  const compare = page.locator('.shop-products-grid').getByRole('button', { name: 'Compare', exact: true });
  for (let i = 0; i < 4; i++) await compare.first().click();
  await page.goto('/compare');
  await expect(page.getByRole('table').getByRole('columnheader')).toHaveCount(4);
  await page.getByRole('button', { name: /Remove .* from comparison/ }).first().click();
  await expect(page.getByRole('table').getByRole('columnheader')).toHaveCount(3);
  await page.goto('/wishlist');
  await expect(page.getByRole('link', { name: 'Explore Signature Poplin' })).toBeVisible();
  await page.getByRole('button', { name: 'Remove Signature Poplin from wishlist' }).click();
  await expect(page.getByText(/Use the heart/)).toBeVisible();
  await page.goto('/shop/signature-poplin');
  await page.getByRole('button', { name: 'M — available' }).click();
  await page.getByRole('button', { name: 'Add to bag' }).click();
  const drawer = page.getByRole('dialog', { name: 'Shopping bag' });
  await expect(drawer).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
  await page.goto('/bag');
  await page.getByRole('button', { name: 'Increase quantity' }).click();
  await expect(page.locator('.quantity span')).toHaveText('2');
  await page.reload();
  await expect(page.locator('.quantity span')).toHaveText('2');
  await expect(page.locator('.bag-summary-line strong')).toHaveText('LKR 11,800');
  await page.getByRole('button', { name: 'Remove Signature Poplin' }).click();
  await expect(page.getByText('Your bag is currently empty.')).toBeVisible();
});

test('order return cannot assert payment without a reference', async ({ page }) => {
  await page.goto('/order/confirmation?payment=success');
  await expect(page.getByRole('heading', { name: 'ORDER NOT FOUND' })).toBeVisible();
  await expect(page.getByText('Missing order reference.')).toBeVisible();
});

test('layouts stay within the viewport across specified widths', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const runtimeErrors = [];
  page.on('pageerror', error => runtimeErrors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error' && !message.text().includes('404')) runtimeErrors.push(message.text());
  });
  for (const [width, height] of [[320, 640], [390, 844], [430, 932], [768, 1024], [1024, 768], [1440, 900], [1920, 1080]]) {
    await page.setViewportSize({ width, height });
    for (const path of ['/', '/shop', '/shop/signature-poplin']) {
      await page.goto(path);
      await expect(page.locator('main h1')).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${path} at ${width}px`).toBeLessThanOrEqual(width);
    }
  }
  await page.goto('/does-not-exist');
  await expect(page.getByRole('link', { name: 'Back to the collection' })).toBeVisible();
  expect(runtimeErrors).toEqual([]);
});

test('key storefront views pass automated WCAG A and AA checks', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const path of ['/', '/shop', '/shop/signature-poplin', '/checkout', '/fit-guide', '/order/confirmation', '/collections/office', '/privacy', '/cookies', '/care']) {
    await page.goto(path);
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(result.violations.map(violation => ({ id: violation.id, nodes: violation.nodes.map(node => node.target) })), path).toEqual([]);
  }
});

test('lookbook shows all three photographs in one row with direct links on phone and desktop', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('button', { name: 'Essential only' }).click();
  const lookbook = page.getByRole('region', { name: /A day in Colombo\./i });
  const images = lookbook.getByRole('img');
  await expect(images).toHaveCount(3);
  for (const [width, height] of [[390, 844], [1440, 900]]) {
    await page.setViewportSize({ width, height });
    await lookbook.scrollIntoViewIfNeeded();
    const bounds = [];
    for (const image of await images.all()) {
      await expect(image).toBeVisible();
      bounds.push(await image.boundingBox());
    }
    expect(bounds.every(box => box.y === bounds[0].y && box.x + box.width <= width)).toBe(true);
    for (const [label, slug] of [['Office', 'office'], ['Smart Casual', 'smart-casual'], ['Weekend', 'weekend']]) {
      await expect(lookbook.getByRole('link', { name: new RegExp(`^Shop ${label}$`, 'i') })).toHaveAttribute('href', `/collections/${slug}`);
    }
  }
  await lookbook.getByRole('link', { name: /Shop Weekend/i }).click();
  await expect(page).toHaveURL(/\/collections\/weekend$/);
});

test('browser storage is opt-in for saved lists and revoking it keeps the bag', async ({ page }) => {
  await page.goto('/shop');
  const product = page.getByRole('button', { name: 'Save Signature Poplin to wishlist' });
  await product.click();
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('harlen-west-demo-v1') || '{}'));
  expect((await saved()).wishIds).toBeUndefined();

  await page.getByRole('button', { name: 'Remember my lists' }).click();
  await expect.poll(async () => (await saved()).wishIds).toHaveLength(1);
  await page.goto('/shop/signature-poplin');
  await page.getByRole('button', { name: 'M — available' }).click();
  await page.getByRole('button', { name: 'Add to bag' }).click();
  await expect(page.getByRole('dialog', { name: 'Shopping bag' })).toBeVisible();
  await page.keyboard.press('Escape');
  const trigger = page.getByRole('button', { name: 'Cookie settings', exact: true });
  await trigger.click();
  const settings = page.getByRole('dialog', { name: 'Cookie settings' });
  await expect(settings.getByRole('button', { name: 'Close cookie settings' })).toBeFocused();
  await settings.getByRole('button', { name: 'Essential only' }).click();
  await expect(settings).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect.poll(async () => (await saved()).wishIds).toBeUndefined();
  await page.goto('/bag');
  await expect(page.getByRole('link', { name: 'Signature Poplin', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Remember my lists' })).toHaveCount(0);
  await page.goto('/wishlist');
  await expect(page.getByText(/Use the heart/)).toBeVisible();
});
