import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import profile from '../src/data/profile.json' with { type: 'json' };
import tools from '../src/data/tools.json' with { type: 'json' };

test.describe('identity', () => {
  test('shows both names, the headline, programme and advisor', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Cheryl/);
    await expect(page).toHaveTitle(/Wan-Chun/);
    await expect(page.locator('h1')).toHaveText(profile.headline);
    await expect(page.getByText(profile.displayName).first()).toBeVisible();
    await expect(page.getByText(profile.programme, { exact: false })).toBeVisible();
    const advisor = page.getByRole('link', { name: profile.advisor.name });
    await expect(advisor).toHaveAttribute('href', profile.advisor.url);
    await expect(page.locator('h1')).toHaveCount(1);
  });
});

test.describe('hidden until there is content', () => {
  test('no publications, studies, CV, ORCID or Scholar yet', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#publications')).toHaveCount(0);
    await expect(page.locator('#studies')).toHaveCount(0);
    const nav = page.getByRole('navigation', { name: 'Main' });
    await expect(nav.getByRole('link', { name: 'Publications' })).toHaveCount(0);
    await expect(nav.getByRole('link', { name: 'CV' })).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'ORCID' })).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'Google Scholar' })).toHaveCount(0);
  });

  test('no placeholders or the old games review', async ({ page }) => {
    await page.goto('/');
    const text = await page.locator('body').innerText();
    expect(text).not.toMatch(/\[[^\]]+\]/);
    expect(text.toLowerCase()).not.toContain('lorem');
    expect(await page.locator('a[href*="how-can-games"]').count()).toBe(0);
  });
});

test.describe('toolkit', () => {
  test('one tool open at a time', async ({ page }) => {
    await page.goto('/');
    const buttons = page.locator('[data-tool]');
    await expect(buttons).toHaveCount(tools.length);
    await expect(buttons.first()).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator(`#tool-${tools[0].id}`)).toBeVisible();
    await expect(page.locator(`#tool-${tools[1].id}`)).toBeHidden();

    await buttons.nth(3).click();
    await expect(buttons.nth(3)).toHaveAttribute('aria-pressed', 'true');
    await expect(buttons.first()).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator(`#tool-${tools[3].id}`)).toBeVisible();
    await expect(page.locator(`#tool-${tools[3].id}`)).toContainText(tools[3].outcome);
    await expect(page.locator(`#tool-${tools[0].id}`)).toBeHidden();
  });

  test('every tool is readable without JavaScript', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const page = await ctx.newPage();
    await page.goto('/');
    for (const t of tools) await expect(page.locator(`#tool-${t.id}`)).toBeVisible();
    await ctx.close();
  });

  test('every quote is shown with its source', async ({ page }) => {
    await page.goto('/');
    for (const t of tools.filter((x) => 'quote' in x)) {
      await page.locator(`[data-tool="${t.id}"]`).click();
      const panel = page.locator(`#tool-${t.id}`);
      await expect(panel.locator('blockquote')).toContainText((t as any).quote);
      await expect(panel.locator('figcaption')).toHaveText((t as any).quoteBy);
    }
  });
});

test.describe('links', () => {
  test('in-page links land on a section, external links use https', async ({ page }) => {
    await page.goto('/');
    const hrefs = await page.locator('a[href]').evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
    for (const h of hrefs) {
      if (h.startsWith('#')) expect(await page.locator(h).count(), `target of ${h}`).toBeGreaterThan(0);
      else if (h.startsWith('/')) expect((await page.request.get(h)).status(), h).toBe(200);
      else expect(h, h).toMatch(/^(https:|mailto:)/);
    }
  });

  test('every image loads and has alt text', async ({ page }) => {
    await page.goto('/');
    const imgs = await page.locator('img').evaluateAll((els) => els.map((e) => ({ src: e.getAttribute('src')!, alt: e.getAttribute('alt') })));
    for (const i of imgs) {
      expect(i.alt, `alt on ${i.src}`).not.toBeNull();
      expect((await page.request.get(i.src)).status(), i.src).toBe(200);
    }
    for (const t of tools.filter((x) => 'image' in x)) expect((t as any).imageAlt, t.id).toBeTruthy();
  });

  test('unknown pages get the 404 page with a way home', async ({ page }) => {
    const res = await page.goto('/works/timesaw');
    expect(res?.status()).toBe(404);
    await expect(page.getByRole('link', { name: 'Back to the home page' })).toHaveAttribute('href', '/');
  });

  test('sitemap, robots and custom domain file exist', async ({ request }) => {
    expect(await (await request.get('/sitemap.xml')).text()).toContain('https://cherylfang.com/');
    expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap: https://cherylfang.com/sitemap.xml');
    expect((await (await request.get('/CNAME')).text()).trim()).toBe('cherylfang.com');
  });
});

test.describe('accessibility', () => {
  for (const path of ['/', '/404']) {
    test(`no serious or critical issues on ${path}`, async ({ page }) => {
      await page.goto(path);
      const results = await new AxeBuilder({ page }).analyze();
      const bad = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(' | ')}`)).toEqual([]);
    });
  }

  test('keyboard reaches the skip link, then the logo, with a visible focus ring', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    await expect(page.locator('.skip')).toBeFocused();
    await page.keyboard.press('Tab');
    const logo = page.locator('.logo');
    await expect(logo).toBeFocused();
    expect(await logo.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe('solid');
  });

  test('reduced motion turns the logo wobble off', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await ctx.newPage();
    await page.goto('/');
    await page.locator('.logo').hover();
    expect(await page.locator('.logo img').evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
    await ctx.close();
  });

  test('the logo wobbles on hover otherwise', async ({ page }) => {
    await page.goto('/');
    await page.locator('.logo').hover();
    expect(await page.locator('.logo img').evaluate((el) => getComputedStyle(el).animationName)).toBe('wobble');
  });
});

test.describe('layout', () => {
  for (const path of ['/', '/404']) {
    test(`no sideways scrolling at 360px on ${path}`, async ({ page }) => {
      await page.setViewportSize({ width: 360, height: 800 });
      await page.goto(path);
      const width = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(width).toBeLessThanOrEqual(360);
    });
  }
});

test.describe('metadata and privacy', () => {
  test('title, description, canonical, preview image and both names in structured data', async ({ page, request }) => {
    await page.goto('/');
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', profile.description);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://cherylfang.com/');
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', 'https://cherylfang.com/og.png');
    expect((await request.get('/og.png')).status()).toBe(200);
    const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
    expect(ld.name).toBe('Cheryl Fang');
    expect(ld.alternateName).toBe('Wan-Chun Fang');
    expect(ld.sameAs).toContain(profile.linkedin);
  });

  test('no cookies and no third-party scripts', async ({ page, context }) => {
    const external: string[] = [];
    page.on('request', (r) => { if (!r.url().startsWith('http://localhost')) external.push(r.url()); });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    expect(await context.cookies()).toEqual([]);
    expect(external).toEqual([]);
  });
});
