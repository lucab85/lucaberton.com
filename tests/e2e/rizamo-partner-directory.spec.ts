import { test, expect } from '@playwright/test';

test('Rizamo partner card preserves disclosure and referral attribution', async ({ page }) => {
  await page.goto('/partner-with-luca/', { waitUntil: 'domcontentloaded' });
  const link = page.locator('#commercial-partners a[data-tp-offer-id="rizamo_affiliate"]');
  await expect(link).toHaveCount(1);
  await expect(link).toHaveAttribute('href', 'https://refer.rizamo.com/luca');
  await expect(link).toHaveAttribute('rel', /\bsponsored\b/);
  await expect(link).toHaveAttribute('data-track-event', 'affiliate_click');
  await expect(link).toHaveAttribute('data-tp-company', 'rizamo');
  await expect(link).toHaveAttribute('data-tp-offer-type', 'affiliate');
  await expect(link).toHaveAttribute('data-tp-cta-position', 'related_offer');
  const card = link.locator('xpath=ancestor::article');
  await expect(card).toContainText('LUCA10OFF');
  await expect(card.locator('a[href="/blog/zernio-vs-publer-vs-postiz-social-media-management/"]')).toBeVisible();
  await expect(page.locator('[aria-label="Affiliate disclosure"]').first()).toBeVisible();
});
