import { test, expect, type Page } from '@playwright/test';
import { LANGS, dict, rememberLang } from './helpers';

async function openForm(page: Page, lang: string, query = '') {
  await page.goto(`/${lang}/${query}#contact`);
  await page.locator('[data-form]').scrollIntoViewIfNeeded();
}

for (const lang of LANGS) {
  test.describe(`contact form (${lang})`, () => {
    const d = dict(lang);
    const e = d.form.errors;

    test('validation messages are shown in the page language', async ({ page }) => {
      await rememberLang(page, lang);
      await openForm(page, lang);
      await page.locator('[data-submit]').click();

      const summary = page.locator('[data-summary]');
      await expect(summary).toBeVisible();
      await expect(summary).toHaveText(e.summary.replace('{count}', '5'));
      await expect(page.locator('[data-error-for="type"]')).toHaveText(e.type);
      await expect(page.locator('[data-error-for="name"]')).toHaveText(e.name);
      await expect(page.locator('[data-error-for="email"]')).toHaveText(e.email);
      await expect(page.locator('[data-error-for="message"]')).toHaveText(e.message);
      await expect(page.locator('[data-error-for="consent"]')).toHaveText(e.consent);
      await expect(page.locator('#f-name')).toHaveAttribute('aria-invalid', 'true');
      // focus moves to the first invalid field
      await expect(page.locator('#type-app')).toBeFocused();

      // invalid email + too short message
      await page.locator('label[for="type-website"]').click();
      await page.locator('#f-name').fill('Ada Lovelace');
      await page.locator('#f-email').fill('ada@');
      await page.locator('#f-message').fill('zu kurz');
      await page.locator('[data-submit]').click();
      await expect(page.locator('[data-error-for="email"]')).toHaveText(e.emailInvalid);
      await expect(page.locator('[data-error-for="message"]')).toHaveText(e.messageShort);
      await expect(page.locator('[data-error-for="name"]')).toBeHidden();
      await expect(summary).toHaveText(e.summary.replace('{count}', '3'));

      // live re-validation clears an error once fixed
      await page.locator('#f-email').fill('ada@example.com');
      await expect(page.locator('[data-error-for="email"]')).toBeHidden();
    });

    test('successful submission (Formspree mocked)', async ({ page }) => {
      await rememberLang(page, lang);
      let payload = '';
      await page.route('https://formspree.io/**', async (route) => {
        payload = route.request().postData() ?? '';
        await route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
      });
      await openForm(page, lang, '?type=automation&ref=reporting');
      await expect(page.locator('#type-automation')).toBeChecked();
      await page.locator('#f-name').fill('Ada Lovelace');
      await page.locator('#f-email').fill('ada@example.com');
      await page.locator('#f-message').fill('Wir möchten unseren Wochenbericht automatisieren.');
      await page.locator('#f-consent').check();
      await page.locator('[data-submit]').click();
      await expect(page.locator('[data-form-status]')).toHaveText(d.form.success);
      expect(payload).toContain('reporting');
      expect(payload).toContain('ada@example.com');
      await expect(page.locator('#f-name')).toHaveValue('');
    });

    test('server error shows a helpful message', async ({ page }) => {
      await rememberLang(page, lang);
      await page.route('https://formspree.io/**', (route) => route.fulfill({ status: 500, body: 'nope' }));
      await openForm(page, lang);
      await page.locator('label[for="type-other"]').click();
      await page.locator('#f-name').fill('Ada');
      await page.locator('#f-email').fill('ada@example.com');
      await page.locator('#f-message').fill('A request that is long enough to pass.');
      await page.locator('#f-consent').check();
      await page.locator('[data-submit]').click();
      await expect(page.locator('[data-form-status]')).toContainText(d.form.failure.split('{email}')[0].trim());
      await expect(page.locator('[data-submit]')).toBeEnabled();
    });
  });
}

test('honeypot: bots get a fake success and nothing is sent', async ({ page }) => {
  await rememberLang(page, 'en');
  let sent = false;
  await page.route('https://formspree.io/**', (route) => {
    sent = true;
    return route.fulfill({ status: 200, body: '{}' });
  });
  await openForm(page, 'en');
  await page.locator('label[for="type-app"]').click();
  await page.locator('#f-name').fill('Bot');
  await page.locator('#f-email').fill('bot@example.com');
  await page.locator('#f-message').fill('Buy cheap things now, very cheap things!');
  await page.locator('#f-consent').check();
  await page.locator('#f-gotcha').evaluate((el: HTMLInputElement) => (el.value = 'spam'));
  await page.locator('[data-submit]').click();
  await expect(page.locator('[data-form-status]')).toHaveText(dict('en').form.success);
  expect(sent).toBe(false);
});
