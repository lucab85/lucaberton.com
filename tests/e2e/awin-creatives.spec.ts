import { test, expect } from '@playwright/test';

// Official Awin text-link creatives for DigitalOcean (advertiser 123996).
const doTextOffers = [
  { slug: 'eks-vs-aks-vs-gke-2026', campaign: 'kubernetes', id: '4757512', group: '603195' },
  { slug: 'cloudnativepg-postgresql-kubernetes-operator', campaign: 'database', id: '4757509', group: '603193' },
  { slug: 'gpu-kubernetes-getting-started-nvidia-2026', campaign: 'gpu', id: '4839514', group: '601069' },
  { slug: 'finops-ai-gpu-workloads-cost-optimization-2026', campaign: 'serverless_inference', id: '4774289', group: '604641' },
  { slug: 'install-k3s-ubuntu', campaign: 'droplets', id: '4736629', group: '601069' },
  { slug: 'hermes-agent-low-memory-vps-troubleshooting', campaign: 'droplets', id: '4736629', group: '601069' },
  { slug: 'fine-tuning-vs-rag-vs-prompt-engineering', campaign: 'gradient_ai', id: '4757510', group: '603194' },
];

for (const offer of doTextOffers) {
  test(`DigitalOcean ${offer.campaign} text creative on ${offer.slug} is disclosed and tracked`, async ({ page }) => {
    let awinRequests = 0;
    await page.route('https://www.awin1.com/**', async (route) => {
      awinRequests++;
      await route.abort();
    });
    await page.goto(`/blog/${offer.slug}/`, { waitUntil: 'domcontentloaded' });
    const card = page.locator(`[data-do-text-offer="${offer.campaign}"]`);
    await expect(card).toHaveCount(1);
    await expect(card).toBeVisible();
    await expect(card).toContainText('Advertisement · Affiliate link');
    await expect(page.locator('[aria-label="Affiliate disclosure"]').first()).toBeVisible();
    const link = card.locator('a');
    await expect(link).toHaveAttribute('href', `https://www.awin1.com/cread.php?s=${offer.id}&v=123996&q=${offer.group}&r=1937397`);
    await expect(link).toHaveAttribute('rel', /\bsponsored\b/);
    await expect(link).toHaveAttribute('data-track-event', 'affiliate_click');
    await expect(link).toHaveAttribute('data-tp-company', 'digitalocean');
    await expect(link).toHaveAttribute('data-tp-offer-id', `digitalocean_${offer.campaign}_${offer.id}`);
    // A text creative never contacts Awin before the reader clicks.
    await expect(card.locator('img')).toHaveCount(0);
    expect(awinRequests).toBe(0);
    // At most one DigitalOcean placement per article.
    await expect(page.locator('[data-tp-company="digitalocean"]')).toHaveCount(1);
  });
}

test('general cloud banner uses the official 468x60 creative in a mid-width column', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.route('https://www.awin1.com/cshow.php?**', route => route.abort());
  await page.goto('/blog/coolify-open-source-heroku-self-hosted-paas-2026/', { waitUntil: 'domcontentloaded' });
  const banner = page.locator('do-managed-agents-banner[data-campaign="general_cloud"]');
  await banner.evaluate((el) => { el.style.width = '540px'; });
  await banner.getByRole('button', { name: 'Allow and load advertising banner' }).click();
  const query = 's=4757508&v=123996&q=601070&r=1937397';
  await expect(banner.locator('img')).toHaveAttribute('src', 'https://www.awin1.com/cshow.php?' + query);
  await expect(banner.locator('img')).toHaveAttribute('width', '468');
  await expect(banner.locator('a')).toHaveAttribute('href', 'https://www.awin1.com/cread.php?' + query);
});

const whizlabs = [
  { slug: 'kube-proxy-iptables-nftables-kubernetes-services', course: 'cka', id: '4043688' },
  { slug: 'Fix-Helm-Timed-Out-Waiting-for-Condition', course: 'ckad', id: '4043690' },
];

for (const offer of whizlabs) {
  test(`Whizlabs ${offer.course.toUpperCase()} banner loads only after consent on ${offer.slug}`, async ({ page }) => {
    const query = `s=${offer.id}&v=76012&q=530210&r=1937397`;
    let requests = 0;
    await page.route('https://www.awin1.com/cshow.php?**', async (route) => {
      if (route.request().url().includes(`s=${offer.id}`)) requests++;
      await route.abort();
    });
    await page.goto(`/blog/${offer.slug.toLowerCase()}/`, { waitUntil: 'domcontentloaded' });
    const banner = page.locator(`whizlabs-cert-banner[data-course="${offer.course}"]`);
    await expect(banner).toHaveCount(1);
    await expect(page.locator('[aria-label="Affiliate disclosure"]').first()).toBeVisible();
    const link = banner.locator('a');
    await expect(link).toHaveAttribute('href', 'https://www.awin1.com/cread.php?' + query);
    await expect(link).toHaveAttribute('rel', /\bsponsored\b/);
    await expect(link).toHaveAttribute('data-track-event', 'affiliate_click');
    await expect(link).toHaveAttribute('data-tp-company', 'whizlabs');
    await expect(link).toHaveAttribute('data-tp-offer-id', `whizlabs_${offer.course}_${offer.id}`);
    const image = banner.locator('img');
    await expect(image).not.toHaveAttribute('src', /.+/);
    await expect(image).toBeHidden();
    expect(requests).toBe(0);
    await banner.getByRole('button', { name: 'Allow and load advertising banner' }).click();
    await expect(image).toHaveAttribute('src', 'https://www.awin1.com/cshow.php?' + query);
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => requests).toBe(1);
  });
}

test('partner page lists Whizlabs with a disclosed Awin link', async ({ page }) => {
  await page.goto('/partner-with-luca/', { waitUntil: 'domcontentloaded' });
  const link = page.locator('#commercial-partners a[data-tp-offer-id="whizlabs_affiliate"]');
  await expect(link).toHaveCount(1);
  await expect(link).toHaveAttribute('href', 'https://www.awin1.com/cread.php?awinmid=76012&awinaffid=1937397');
  await expect(link).toHaveAttribute('rel', /\bsponsored\b/);
  await expect(link).toHaveAttribute('data-tp-company', 'whizlabs');
});
