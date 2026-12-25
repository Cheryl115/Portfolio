// Runs against a build that uses tests/fixtures data, to check that content
// appears automatically once it exists. Nothing in tests/fixtures ever ships.
import { test, expect } from '@playwright/test';

test('a publication appears, with Wan-Chun Fang in bold, and the nav gains Publications', async ({ page }) => {
  await page.goto('/');
  const section = page.locator('#publications');
  await expect(section).toBeVisible();
  await expect(section).toContainText('Fixture paper used only by the tests');
  await expect(section.locator('strong', { hasText: 'Wan-Chun Fang' })).toHaveCount(1);
  await expect(section.locator('strong', { hasText: 'A. Researcher' })).toHaveCount(0);
  await expect(section).toContainText('Poster');
  await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Publications' })).toHaveAttribute('href', '#publications');
});

test('a study appears and the nav gains Studies', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#studies')).toContainText('Fixture study used only by the tests');
  await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Studies' })).toBeVisible();
});

test('CV, ORCID and Google Scholar links appear once set', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'CV' })).toHaveAttribute('href', '/cv-fixture.pdf');
  await expect(page.getByRole('link', { name: 'ORCID' })).toHaveAttribute('href', /orcid\.org/);
  await expect(page.getByRole('link', { name: 'Google Scholar' })).toHaveAttribute('href', /scholar\.google\.com/);
  const ld = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(ld.sameAs).toEqual(expect.arrayContaining([expect.stringContaining('orcid.org')]));
});
