import { test, expect } from '@playwright/test';

const offers = [
  { slug: '40-ai-web-design-tools-ui-inspiration-2026', id: 'buildliy_affiliate', href: 'https://www.buildliy.com/r/4zm2h2', code: '4ZM2H2', company: 'buildliy' },
  { slug: 'google-stitch-pomelli-opal-whisk-ai-tools-2026', id: 'tiiny_host_affiliate', href: 'https://tiiny.host?fpr=luca-97b16e', code: 'LUCA10', company: 'tiiny_host' },
  { slug: 'zernio-vs-publer-vs-postiz-social-media-management', id: 'rizamo_affiliate', href: 'https://refer.rizamo.com/luca', code: 'LUCA10OFF', company: 'rizamo' },
];

for (const offer of offers) {
  test(`${offer.company} contextual banner has one disclosed tracked link`, async ({ page }) => {
    await page.goto(`/blog/${offer.slug}/`, { waitUntil: 'domcontentloaded' });
    const card = page.locator(`[data-contextual-affiliate-banner="${offer.id}"]`);
    await expect(card).toHaveCount(1);
    await expect(card).toBeVisible();
    await expect(card).toContainText('Advertisement · Affiliate link');
    await expect(card).toContainText('I may earn a commission');
    await expect(card.locator('code')).toHaveText(offer.code);
    const link = card.locator('a');
    await expect(link).toHaveAttribute('href', offer.href);
    await expect(link).toHaveAttribute('rel', /\bsponsored\b/);
    await expect(link).toHaveAttribute('data-track-event', 'affiliate_click');
    await expect(link).toHaveAttribute('data-tp-company', offer.company);
    await expect(link).toHaveAttribute('data-tp-offer-id', offer.id);
    await expect(page.locator(`a[data-tp-offer-id="${offer.id}"]`)).toHaveCount(1);
  });
}

test('unrelated articles do not display these affiliate banners', async ({ page }) => {
  await page.goto('/blog/podman-vs-docker-2026/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('[data-contextual-affiliate-banner]')).toHaveCount(0);
});
