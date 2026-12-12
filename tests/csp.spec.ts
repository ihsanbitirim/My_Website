import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

/** The CSP shipped in netlify.toml / vercel.json must not break anything. */
const csp = JSON.parse(readFileSync('vercel.json', 'utf8')).headers[0].headers.find((h: { key: string }) => h.key === 'Content-Security-Policy').value;

test('site works under the production Content-Security-Policy', async ({ page }) => {
  const violations: string[] = [];
  page.on('console', (m) => /Content Security Policy|Refused to/.test(m.text()) && violations.push(m.text()));
  await page.route('http://127.0.0.1:4321/**', async (route) => {
    const res = await route.fetch();
    const headers = { ...res.headers(), 'content-security-policy': csp.replace('upgrade-insecure-requests', '') };
    await route.fulfill({ response: res, headers });
  });
  await page.route('https://formspree.io/**', (r) => r.fulfill({ status: 200, body: '{}' }));
  for (const path of ['/', '/de/', '/en/catalogue/', '/tr/uygulamalar/spritie/']) {
    await page.goto(path, { waitUntil: 'networkidle' });
  }
  await page.goto('/de/', { waitUntil: 'networkidle' });
  await expect(page.locator('html')).toHaveClass(/motion-ready/, { timeout: 5000 });
  await expect(page.locator('[data-field-canvas]')).toHaveClass(/is-on/);
  await page.locator('[data-submit]').click();
  await expect(page.locator('[data-summary]')).toBeVisible();
  expect(violations).toEqual([]);
});
