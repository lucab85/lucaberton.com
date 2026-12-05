import { test, expect } from '@playwright/test';

test.describe('partner with Luca', () => {
  test('tracks verified commercial partner links', async ({ page }) => {
    await page.goto('/partner-with-luca/', { waitUntil: 'domcontentloaded' });
    const rootly = page.locator('#commercial-partners a[data-tp-offer-id="rootly_partner_referral"]');
    const tiiny = page.locator('#commercial-partners a[data-tp-offer-id="tiiny_host_affiliate"]');
    await expect(rootly).toHaveAttribute('href', 'https://rootly.com/ai-sre?utm_source=lucaberton&utm_medium=referral&utm_campaign=kubecon-eu-2026&utm_content=blog-recap');
    await expect(tiiny).toHaveAttribute('href', 'https://tiiny.host?fpr=luca-97b16e');
    for (const link of [rootly, tiiny]) {
      await expect(link).toHaveAttribute('data-track-event', 'affiliate_click');
      await expect(link).toHaveAttribute('rel', /\bsponsored\b/);
    }
    await expect(page.locator('#commercial-partners')).toContainText('LUCA10');
    await page.goto('/blog/rootly-kubecon-europe-2026-ai-sre-incident-management/');
    const rootlyLinks = page.locator('a[data-tp-offer-id="rootly_partner_referral"]');
    await expect(rootlyLinks).toHaveCount(2);
    for (const link of await rootlyLinks.all()) {
      await expect(link).toHaveAttribute('href', 'https://rootly.com/ai-sre?utm_source=lucaberton&utm_medium=referral&utm_campaign=kubecon-eu-2026&utm_content=blog-recap');
      await expect(link).toHaveAttribute('rel', /\bsponsored\b/);
    }
    await page.goto('/blog/google-stitch-pomelli-opal-whisk-ai-tools-2026/');
    const tiinyLink = page.locator('a[data-tp-offer-id="tiiny_host_affiliate"]');
    await expect(tiinyLink).toHaveCount(1);
    await expect(tiinyLink).toHaveAttribute('href', 'https://tiiny.host?fpr=luca-97b16e');
    await expect(tiinyLink).toHaveAttribute('rel', /\bsponsored\b/);
  });

  test('tracks Buildliy affiliate links on the partner page and design roundup', async ({ page }) => {
    for (const path of ['/partner-with-luca/', '/blog/40-ai-web-design-tools-ui-inspiration-2026/']) {
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      const link = page.locator('a[data-tp-offer-id="buildliy_affiliate"]');
      await expect(link).toHaveCount(1);
      await expect(link).toHaveAttribute('href', 'https://www.buildliy.com/r/4zm2h2');
      await expect(link).toHaveAttribute('rel', /\bsponsored\b/);
      await expect(link).toHaveAttribute('data-track-event', 'affiliate_click');
      await expect(link).toHaveAttribute('data-tp-company', 'buildliy');
      await expect(link).toHaveAttribute('data-tp-offer-type', 'affiliate');
      await expect(page.getByText(/50 bonus credits/).first()).toBeVisible();
    }
  });

  test('tracks Screenpipe affiliate links with an upfront disclosure', async ({ page }) => {
    for (const [path, placement] of [
      ['/partner-with-luca/', 'related_offer'],
      ['/blog/claude-code-complete-guide-hooks-mcp-sdk-2026/', 'inline'],
    ]) {
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      const link = page.locator('a[data-tp-offer-id="screenpipe_affiliate"]');
      await expect(link).toHaveCount(1);
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute('href', 'https://go.screenpi.pe/luca-berton');
      await expect(link).toHaveAttribute('rel', /\bsponsored\b/);
      await expect(link).toHaveAttribute('data-track-event', 'affiliate_click');
      await expect(link).toHaveAttribute('data-tp-company', 'screenpipe');
      await expect(link).toHaveAttribute('data-tp-offer-type', 'affiliate');
      await expect(link).toHaveAttribute('data-tp-cta-position', placement);
      const disclosure = page.locator('[aria-label="Affiliate disclosure"]').first();
      await expect(disclosure).toBeVisible();
      expect(await disclosure.evaluate((el) => {
        const target = document.querySelector('a[data-tp-offer-id="screenpipe_affiliate"]');
        return !!target && !!(el.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING);
      })).toBe(true);
    }
  });

  test('tracks the MRPeasy affiliate partner link', async ({ page }) => {
    await page.goto('/partner-with-luca/', { waitUntil: 'domcontentloaded' });
    const link = page.locator('#commercial-partners a[data-tp-offer-id="mrpeasy_affiliate"]');
    await expect(link).toHaveCount(1);
    await expect(link).toHaveAttribute('href', 'https://try.mrpeasy.com/0wh78g0svtll');
    await expect(link).toHaveAttribute('rel', /\bsponsored\b/);
    await expect(link).toHaveAttribute('data-track-event', 'affiliate_click');
    await expect(link).toHaveAttribute('data-tp-company', 'mrpeasy');
    await expect(link).toHaveAttribute('data-tp-offer-type', 'affiliate');
  });

  test('tracks DigitalOcean affiliate links with an upfront disclosure', async ({ page }) => {
    for (const path of [
      '/partner-with-luca/',
      '/blog/openclaw-vps-deployment-always-on-ai-agent/',
      '/blog/coolify-open-source-heroku-self-hosted-paas-2026/',
      '/blog/openclaw-hardware-guide-mac-mini-vs-pi-vs-vps/',
    ]) {
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      const link = page.locator('a[data-tp-offer-id="digitalocean_affiliate"]');
      await expect(link).toHaveCount(1);
      await expect(link).toHaveAttribute('href', 'https://www.awin1.com/cread.php?awinmid=123996&awinaffid=1937397');
      await expect(link).toHaveAttribute('rel', /\bsponsored\b/);
      await expect(link).toHaveAttribute('data-track-event', 'affiliate_click');
      await expect(link).toHaveAttribute('data-tp-company', 'digitalocean');
      await expect(link).toHaveAttribute('data-tp-offer-type', 'affiliate');
      const disclosure = page.locator('[aria-label="Affiliate disclosure"]').first();
      await expect(disclosure).toBeVisible();
      await expect(disclosure).toContainText('We earn commissions when you shop through the links below');
      const before = await disclosure.evaluate((el) => {
        const target = document.querySelector('a[data-tp-offer-id="digitalocean_affiliate"]');
        return !!target && !!(el.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING);
      });
      expect(before).toBe(true);
    }
  });

  test('loads the DigitalOcean Awin banner only after explicit opt-in', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    let requests = 0;
    await page.route('https://www.awin1.com/cshow.php?**', async (route) => {
      if (route.request().url().includes('s=4977900')) requests++;
      await route.abort();
    });
    await page.goto('/blog/gemini-spark-vs-openclaw-hosted-vs-self-hosted-personal-agents/', { waitUntil: 'domcontentloaded' });
    const banner = page.locator('do-managed-agents-banner');
    await expect(page.locator('[aria-label="Affiliate disclosure"]').first()).toBeVisible();
    const image = banner.locator('img');
    await expect(image).not.toHaveAttribute('src', /.+/);
    await expect(image).toBeHidden();
    expect(requests).toBe(0);
    const link = banner.locator('a');
    await expect(link).toHaveAttribute('href', 'https://www.awin1.com/cread.php?s=4977900&v=123996&q=622311&r=1937397');
    await expect(link).toHaveAttribute('rel', /\bsponsored\b/);
    await expect(link).toHaveAttribute('data-track-event', 'affiliate_click');
    await banner.getByRole('button', { name: 'Allow and load advertising banner' }).click();
    await expect(image).toHaveAttribute('src', 'https://www.awin1.com/cshow.php?s=4977900&v=123996&q=622311&r=1937397');
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => requests).toBe(1);
  });

  test('uses the official 300x250 Managed Agents creative on narrow screens', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    const requests: string[] = [];
    await page.route('https://www.awin1.com/cshow.php?**', async (route) => {
      if (/s=4977895|s=4977900/.test(route.request().url())) requests.push(route.request().url());
      await route.abort();
    });
    await page.goto('/blog/gemini-spark-vs-openclaw-hosted-vs-self-hosted-personal-agents/', { waitUntil: 'domcontentloaded' });
    const banner = page.locator('do-managed-agents-banner');
    const image = banner.locator('img');
    await expect(image).not.toHaveAttribute('src', /.+/);
    expect(requests).toHaveLength(0);
    await banner.getByRole('button', { name: 'Allow and load advertising banner' }).click();
    await expect(image).toHaveAttribute('src', 'https://www.awin1.com/cshow.php?s=4977895&v=123996&q=622311&r=1937397');
    await expect(image).toHaveAttribute('width', '300');
    await expect(image).toHaveAttribute('height', '250');
    await expect(banner.locator('a')).toHaveAttribute('href', 'https://www.awin1.com/cread.php?s=4977895&v=123996&q=622311&r=1937397');
    await expect(banner.locator('a')).toHaveAttribute('data-tp-offer-id', 'digitalocean_managed_agents_4977895');
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => requests.length).toBe(1);
    expect(requests[0]).toContain('s=4977895');
  });

  for (const creative of [
    { slug: 'llm-inference-cost-optimization-kubernetes-2026', campaign: 'inference', id: '4955787', group: '604641' },
    { slug: 'coolify-open-source-heroku-self-hosted-paas-2026', campaign: 'general_cloud', id: '4757507', group: '601070' },
  ]) {
    test('loads the correct DigitalOcean ' + creative.campaign + ' graphic only after consent', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      const query = 's=' + creative.id + '&v=123996&q=' + creative.group + '&r=1937397';
      const imageUrl = 'https://www.awin1.com/cshow.php?' + query;
      const clickUrl = 'https://www.awin1.com/cread.php?' + query;
      let requests = 0;
      await page.route('https://www.awin1.com/cshow.php?**', async (route) => {
        if (route.request().url() === imageUrl) requests++;
        await route.abort();
      });
      await page.goto('/blog/' + creative.slug + '/', { waitUntil: 'domcontentloaded' });
      const banner = page.locator('do-managed-agents-banner[data-campaign="' + creative.campaign + '"]');
      const image = banner.locator('img');
      const link = banner.locator('a');
      await expect(banner).toHaveCount(1);
      await expect(page.locator('[aria-label="Affiliate disclosure"]').first()).toBeVisible();
      await expect(link).toHaveAttribute('href', clickUrl);
      await expect(link).toHaveAttribute('rel', /\bsponsored\b/);
      await expect(link).toHaveAttribute('data-tp-offer-id', 'digitalocean_' + creative.campaign + '_' + creative.id);
      await expect(link).toHaveAttribute('data-tp-cta-position', 'inline');
      await expect(image).not.toHaveAttribute('src', /.+/);
      await expect(image).toBeHidden();
      expect(requests).toBe(0);
      await banner.getByRole('button', { name: 'Allow and load advertising banner' }).click();
      await expect(image).toHaveAttribute('src', imageUrl);
      await expect(image).toHaveAttribute('width', '300');
      await expect(image).toHaveAttribute('height', '250');
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => requests).toBe(1);
    });
  }


  for (const creative of [
    { slug: 'llm-inference-cost-optimization-kubernetes-2026', campaign: 'inference', wide: '4955790', tall: '4955788', group: '604641' },
    { slug: 'coolify-open-source-heroku-self-hosted-paas-2026', campaign: 'general_cloud', wide: '4937156', tall: '4757505', group: '601070' },
  ]) {
    for (const format of ['wide', 'tall'] as const) {
      test('selects DigitalOcean ' + creative.campaign + ' ' + format + ' creative with matching click URL', async ({ page }) => {
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.route('https://www.awin1.com/cshow.php?**', route => route.abort());
        await page.goto('/blog/' + creative.slug + '/', { waitUntil: 'domcontentloaded' });
        const banner = page.locator('do-managed-agents-banner[data-campaign="' + creative.campaign + '"]');
        await banner.evaluate((el, chosen) => {
          // Explicitly size this fixture independently of the production article column.
          el.style.width = chosen === 'wide' ? '800px' : '340px';
          el.style.maxWidth = 'none';
          if (chosen === 'tall') el.dataset.placement = 'sidebar';
        }, format);
        const image = banner.locator('img');
        await expect(image).not.toHaveAttribute('src', /.+/);
        await banner.getByRole('button', { name: 'Allow and load advertising banner' }).click();
        const id = creative[format];
        const query = 's=' + id + '&v=123996&q=' + creative.group + '&r=1937397';
        await expect(image).toHaveAttribute('src', 'https://www.awin1.com/cshow.php?' + query);
        await expect(image).toHaveAttribute('width', format === 'wide' ? '728' : '300');
        await expect(image).toHaveAttribute('height', format === 'wide' ? '90' : '600');
        await expect(banner.locator('a')).toHaveAttribute('href', 'https://www.awin1.com/cread.php?' + query);
        await expect(banner.locator('a')).toHaveAttribute('data-tp-offer-id', 'digitalocean_' + creative.campaign + '_' + id);
      });
    }
  }

  test('expires the Revolut referral after the campaign deadline', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-12-04T12:00:00Z') });
    await page.goto('/partner-with-luca/', { waitUntil: 'domcontentloaded' });
    const referral = page.locator('#revolut-referral');
    const link = referral.locator('a');
    await expect(referral).toBeVisible();
    await expect(link).toHaveAttribute('href', 'https://business.revolut.com/signup?promo=B2B-DEC1-26-AR-H3&ext=2b2cd484-5834-335b-9d24-93b07f7eccc0&context=B2B_REFERRAL');
    await expect(link).toHaveAttribute('data-track-event', 'affiliate_click');
    await expect(link).toHaveAttribute('rel', /\bsponsored\b/);
    await expect(link).toHaveAttribute('data-tp-offer-id', 'revolut_business_dec2026');
    // The campaign ends at midnight CET (23:00 UTC on December 31).
    await page.clock.setSystemTime(new Date('2026-12-31T22:59:59Z'));
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(referral).toBeVisible();
    await page.clock.setSystemTime(new Date('2026-12-31T23:00:00Z'));
    await page.reload({ waitUntil: 'domcontentloaded' });
    await expect(referral).toBeHidden();
  });

  test('exposes partnership offers and a tracked inquiry form', async ({ page }) => {
    await page.goto('/partner-with-luca/', { waitUntil: 'domcontentloaded' });

    await expect(
      page.getByRole('heading', { name: /put your product in front of engineers/i })
    ).toBeVisible();

    await expect(page.getByText('Sponsored Technical Content')).toBeVisible();
    await expect(page.getByText('YouTube Reviews & Integrations')).toBeVisible();
    await expect(page.getByText('Affiliate & Referral Partnerships')).toBeVisible();
    await expect(page.getByText('Content Licensing & Paid Media')).toBeVisible();

    const form = page.locator('#contact-form');
    await expect(form).toHaveCount(1);
    await expect(form).toHaveAttribute('data-tracking-form-id', 'partnership');

    await expect(
      page.locator('footer a[href="/partner-with-luca/"]')
    ).toHaveText('Partner');
  });
});

for (const creative of [
  { format: 'compact', id: '4977898', container: 550, width: 468, height: 60, placement: 'inline' },
  { format: 'wide', id: '4977904', container: 800, width: 728, height: 90, placement: 'wide' },
  { format: 'tall', id: '4977902', container: 680, width: 600, height: 900, placement: 'sidebar' },
]) {
  test('Managed Agents ' + creative.format + ' creative uses matching Awin URLs after consent', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    const requests: string[] = [];
    await page.route('https://www.awin1.com/cshow.php?**', async route => {
      if (route.request().url().includes('v=123996')) requests.push(route.request().url());
      await route.abort();
    });
    await page.goto('/blog/gemini-spark-vs-openclaw-hosted-vs-self-hosted-personal-agents/', { waitUntil: 'domcontentloaded' });
    const banner = page.locator('do-managed-agents-banner');
    await banner.evaluate((el, fixture) => {
      el.style.width = fixture.container + 'px';
      el.style.maxWidth = 'none';
      el.dataset.placement = fixture.placement;
    }, creative);
    const image = banner.locator('img');
    const link = banner.locator('a');
    const query = 's=' + creative.id + '&v=123996&q=622311&r=1937397';
    await expect(image).not.toHaveAttribute('src', /.+/);
    expect(requests).toHaveLength(0);
    await banner.getByRole('button', { name: 'Allow and load advertising banner' }).click();
    await expect(image).toHaveAttribute('src', 'https://www.awin1.com/cshow.php?' + query);
    await expect(image).toHaveAttribute('width', String(creative.width));
    await expect(image).toHaveAttribute('height', String(creative.height));
    await expect(link).toHaveAttribute('href', 'https://www.awin1.com/cread.php?' + query);
    await expect(link).toHaveAttribute('data-tp-offer-id', 'digitalocean_managed_agents_' + creative.id);
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => requests.length).toBe(1);
  });
}
