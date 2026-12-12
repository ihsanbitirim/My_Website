import { test, expect } from '@playwright/test';
import { sitemapPaths, rememberLang } from './helpers';

test('every internal link and anchor resolves', async ({ page, request }) => {
  test.setTimeout(240_000);
  const pages = [...sitemapPaths(), '/de/danke/', '/en/thank-you/', '/tr/tesekkurler/'];
  const checked = new Map<string, number>();
  const placeholders: string[] = [];
  const problems: string[] = [];
  await rememberLang(page, 'de');

  for (const path of pages) {
    await page.goto(path);
    const links = await page.locator('a[href]').evaluateAll((els) =>
      els.map((a) => ({ href: a.getAttribute('href')!, abs: (a as HTMLAnchorElement).href, target: a.getAttribute('target'), rel: a.getAttribute('rel') ?? '' })),
    );
    for (const l of links) {
      if (l.href === '#') {
        placeholders.push(path);
        continue;
      }
      const url = new URL(l.abs);
      if (url.origin !== new URL(page.url()).origin) {
        if (l.target === '_blank' && !l.rel.includes('noopener')) problems.push(`${path}: target=_blank without noopener → ${l.href}`);
        continue;
      }
      if (l.href.startsWith('mailto:')) continue;
      if (!checked.has(url.pathname)) checked.set(url.pathname, (await request.get(url.pathname)).status());
      if (checked.get(url.pathname) !== 200) problems.push(`${path}: broken link → ${url.pathname} (${checked.get(url.pathname)})`);
      if (url.hash && url.pathname === new URL(page.url()).pathname) {
        const id = decodeURIComponent(url.hash.slice(1));
        if (id && id !== 'main' && !(await page.locator(`[id="${id}"]`).count())) problems.push(`${path}: missing anchor #${id}`);
      }
    }
    // anchors pointing to other pages' sections must exist there too
    for (const l of links) {
      const url = new URL(l.abs);
      if (url.hash && url.origin === new URL(page.url()).origin && url.pathname !== new URL(page.url()).pathname) {
        const html = await (await request.get(url.pathname)).text();
        const id = decodeURIComponent(url.hash.slice(1));
        if (!html.includes(`id="${id}"`)) problems.push(`${path}: ${url.pathname} has no #${id}`);
      }
    }
  }
  console.log(`Checked ${checked.size} unique internal URLs; ${placeholders.length} placeholder "#" links (store/app URLs to be filled in).`);
  expect(problems).toEqual([]);
});

test('every button does something (has type, name and is enabled)', async ({ page }) => {
  for (const path of ['/de/', '/en/catalogue/', '/tr/uygulamalar/spritie/']) {
    await page.goto(path);
    const buttons = page.locator('button:visible');
    for (let i = 0; i < (await buttons.count()); i++) {
      const b = buttons.nth(i);
      await expect(b).toHaveAttribute('type', /button|submit/);
      await expect(b).toHaveAccessibleName(/\S/);
      await expect(b).toBeEnabled();
    }
  }
});
