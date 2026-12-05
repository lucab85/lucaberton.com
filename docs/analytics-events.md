# Analytics events — canonical schema

Source of truth for GA4 event names, parameters, and monetization priority on
lucaberton.com. Implementation: `src/components/ConversionTracker.astro`
(declarative `data-track-event` / `data-tp-*` attributes; property
`G-M9Q5F672JT`). Do not invent new event names — differentiate with
parameters (`company`, `offer_id`, `target_offer`).

**Enforced:** the controlled vocabularies live in
`src/config/analytics-taxonomy.json` and `scripts/validate-analytics.cjs`
checks every tracked element against them in the pre-commit hook (`--staged`)
and CI (`pnpm validate:analytics`). Topic clusters come from
`src/utils/topicCluster.ts`; target offers are the taxonomy list plus the
service/pillar URLs in `src/utils/serviceMatches.ts` slugified
(`/services/kubernetes-workshops/` → `services_kubernetes_workshops`). To use a
new value, add it there first — the validator rejects anything else, including
spec-style attribute names (`data-target-offer`) that the tracker cannot read,
un-annotated Calendly links, and unknown `<BlogPromoCard variant>` names.

## Monetization priority

1. Qualified consulting leads from organic (north star)
2. Discovery calls / assessment submissions
3. Blog → commercial-page CTR
4. Email capture
5. Bootcamp applications
6. Affiliate revenue

An enterprise-intent article (GPU/OpenShift AI/MLOps governance) shows an
assessment CTA first, even when an affiliate offer could monetize the same
visitor.

### Partner channel restrictions

- **Pocket:** the affiliate programme does **not** allow referrals from Google Ads.
  Use Pocket affiliate links only in organic/editorial placements (site content,
  newsletter, social/editorial traffic as permitted by the programme), never in
  Google Ads campaigns. Current tracked launch offer:
  `offer_id=pocket_launch`, `company=pocket`.

- **Flatpay:** PartnerStack explicitly permits the personal referral link on
  the site, in content, and in newsletters. Current tracked offer:
  `offer_id=flatpay_partner_referral`, `company=flatpay`,
  destination `https://try.flatpay.com/lmd1w8x5omhj`. The partner terms in
  the Feb 2026 welcome email use country-specific lead/demo payouts, so do not
  hard-code commission amounts into public site copy; keep them in the partner
  registry/outreach notes and re-confirm before quoting externally.

- **Linux Foundation:** evergreen Awin tracking uses advertiser ID `85919`
  with publisher ID `1937397`. Current tracked offer:
  `offer_id=linux_foundation_training`, `company=linux_foundation`.
  Sponsored banner campaigns (`src/components/PromoBanner.astro`) take their
  `company` and `offer_id` from `tracking` in `static/promo/promos.json`
  (docs/promo-banners.md); the Oct 28–29, 2026 Halloween flash promo is
  `offer_id=lf_halloween_2026_treats35luca`.
  Use the supplied Awin creative/link for evergreen Linux/Kubernetes training
  placements. Do not reuse expired campaign codes (for example the September
  2026 promo codes) unless a current partner email explicitly reactivates them.

## Events

| Event | Fires when | Key params | GA4 role |
|---|---|---|---|
| `consulting_cta_click` | CTA toward services/assessment/Calendly clicked (un-annotated Calendly links count too: `cta_variant=inline_calendly_link`) | `target_offer`, `cta_position`, `cta_variant` | micro-conversion |
| `booking_start` | Calendly scheduler actually opened — popup init, or native-navigation fallback (`booking_source`) | `booking_type`, `booking_source` | micro-conversion |
| `booked_call` | Calendly confirmed the booking: `calendly.event_scheduled` postMessage from the popup (`src/components/CalendlyPopup.astro`, works on the free plan) — or `/call-booked/` viewed via the paid-plan success redirect | `booking_type`, `booking_source` | **key event** |
| `contact_form_submit` | business inquiry form accepted by Web3Forms (`data.success`) — `form_id=contact` on `/contact/`, `form_id=partnership` on `/partner-with-luca/` | `form_id` | **key event** |
| `assessment_submit` | Not emitted since Nov 2026: the Production AI Readiness Check left the site when `/production-ai-assessment/` started to 301 to openempower.com. Kept so historical GA4 data keeps its name | `target_offer` | key event (historical) |
| `email_signup_start` | newsletter CTA/form opened | `form_id` | micro-conversion |
| `email_signup` | `/newsletter-thank-you/` viewed (Kit success redirect) | `form_id` | **key event** |
| `bootcamp_click` | link toward `/ai-platform-engineer-bootcamp/` (auto) | `cta_variant` | micro-conversion |
| `bootcamp_apply_start` | first focus inside the application form | — | micro-conversion |
| `bootcamp_application_submitted` | application POST succeeded (name kept for data continuity; add a separate purchase event only if paid enrollment moves on-site) | — | **key event** |
| `affiliate_click` | outbound affiliate/partner CTA clicked — one event for ALL partners | `company`, `offer_id`, `offer_type`, `cta_position`, `cta_variant`, `destination_url` | key event (lowest priority) |
| `offer_click` | an own offer clicked in the team-rollout box (`TeamRolloutBox.astro`), a topic offer box (`TopicOfferBox.astro`), the price cards on `/claude-code-for-teams/` or a buy button on `/claude-code-team-kit/` | `offer` (`claude_code_teams_seat`, `claude_code_teams_cohort`, `claude_code_guardrails_pack`, `team-kit` (Claude Code Team Kit, from the team-rollout box), `team-kit-individual`, `team-kit-team` (buy buttons on `/claude-code-team-kit/`), `forward_to_admin`, `leanpub_*`, `gpu_cluster_review`, `aap_upgrade_review`), `placement` (`hero`, `post_solution`, `post_conclusion`, `inline`, …), `team` (`true` on a Leanpub team-pack link, 3–25 copies; `offer` is the ebook's), `destination_url` | key event (no value: the sale completes on openempower.com, Leanpub, Gumroad or Stripe) |
| `kit_checkout_complete` | `/claude-code-team-kit/thanks/` viewed (Stripe Payment Link success redirect), once per session | — | purchase intent, no value (the payment is recorded in Stripe) |

### Event values

`ConversionTracker.astro` (`EVENT_VALUES_EUR`) adds `value` + `currency=EUR`
to every key event, so GA4's **Key event value** (not "Total revenue", which
only counts purchase events) ranks pages, CTAs and channels by expected money:

| Event | value (EUR) | Assumption |
|---|---|---|
| `booked_call` | 500 | Nov 2026: 1 of 11 calls was a paid lead (€1k); the shared link also books podcast guests, vendors, recruiters. Site bookings skew more commercial |
| `contact_form_submit` | 250 | half a call (mixed intent, incl. partnership) |
| `bootcamp_application_submitted` | 300 | €595 entry tier × ~50% application → enrollment |
| `email_signup` | 10 | long-tail: a small share books a call later |
| `affiliate_click` | 1 | typical commission per click |

These are estimates. Revisit them once the CRM shows real call → project
rates, and change the constant and this table together. A `value` passed
explicitly by a caller wins over the default.

CTA clicks are operational metrics; `booked_call`, `contact_form_submit`,
`email_signup`, and `bootcamp_application_submitted` are the numbers to quote
as "conversions" (`assessment_submit` until Nov 2, 2026).

### Own-product cards are not `affiliate_click`

`<BlogPromoCard variant="copypastelearn" course="…" />` promotes Luca's own
courses on copypastelearn.com. It deliberately carries no `data-track-event`:
`affiliate_click` is the key event behind the weekly "paid clicks" report, and
a click on an own product is not a paid click. The click is still counted by
`InteractionTracker.astro` (`site_interaction`, `interaction_action=outbound_click`,
`interaction_label=copypastelearn_course_<key>`), and the link carries
`utm_source=lucaberton.com&utm_medium=referral&utm_campaign=group-crosslink&utm_content=<key>`,
so copypastelearn.com's analytics attribute the visit (same idea as
`UdienzaBanner.astro`). The course table is in `src/components/BlogPromoCard.astro`.

## Shared parameters (every event)

- `page_path`, `page_type` (`article` / `page` / `confirmation`)
- `topic_cluster` — from `src/utils/topicCluster.ts`, stamped on the article
  element (`data-page-context`) in `src/pages/blog/[slug].astro` and
  `src/layouts/BlogLayout.astro`
- First-touch attribution (localStorage, 30-day TTL): `original_landing_page`,
  `original_topic_cluster`, `original_referrer`, `utm_source/medium/campaign`
  (when present), `first_consulting_cta` — so a booking on `/contact/` still
  reports which article created it. No PII is ever sent.

`cta_position` controlled set: `top_banner`, `hero`, `inline_25`, `inline_50`,
`inline_75`, `inline` (depth unknown — auto-tracked links in post bodies),
`post_solution`, `post_conclusion`, `sidebar`, `sticky_bar`, `related_offer`,
`unlabeled` (auto-tracked Calendly link outside an article body — annotate it).

## Buyer pages live on openempower.com

Since Nov 2026 each of Luca's sites has one role: lucaberton.com is the person
and AI-coding content, and Open Empower (https://www.openempower.com/) takes
all buyer intent. `/production-ai-assessment/` and `/ai-readiness-assessment/`
301 to `https://www.openempower.com/services/assessment` (`static/_redirects`;
`scripts/validate-seo-fixes.cjs` keeps the redirects and forbids links to the
old paths). `/services/` is the "Work with Luca" page that hands buyers to
Open Empower. Assessment CTAs (`blogConsultingCtas.ts`, `topicBanners.ts`,
`eventTopics.ts`, `OffersStrip.astro`) link straight to openempower.com and
keep their `target_offer`, so GA4 reports stay comparable; `destination_url`
shows the new target. New offers: `open_empower_services` (Open Empower's
services overview). The conversion itself now happens on openempower.com and
is counted in that site's GA4 property.

## Programmatic events

Programmatic events fired from JS/TSX (no HTML element to scan) use the same
declarative names via `window.lucaTrack(name, params)` — the validator checks
`lucaTrack(...)` call sites the same way it checks `data-track-event`, but
deliberately does not scan bare `gtag()` calls: several older landing pages
call gtag directly with their own page-local event names that predate and
sit outside this taxonomy.

## Consulting CTAs on high-traffic posts

`src/utils/blogConsultingCtas.ts` holds one offer per post (keyed by slug):
headline, body, benefit chips, `ctaLabel` / `ctaHref` (Open Empower's
assessment, or a page on this site), `targetOffer` and `ctaVariant` (the copy experiment name —
never a layout word like `dark`). For a configured post,
`src/pages/blog/[slug].astro` renders `BlogConsultationCta` with that offer
and injects it mid-article (after the H2 at ~45% of the post's H2 count) with
`cta_position=inline_50`; the post-conclusion consultation CTA and the
bootcamp CTA are suppressed there so the page has one primary consulting
action. Every other post keeps the generic, `serviceMatches.ts`-driven closing
CTA (`target_offer=ai_platform_assessment`, `cta_variant=schedule_free_assessment`,
Calendly popup).

Both links on the card emit `consulting_cta_click` (secondary:
`<cta_variant>_service_detail`, `target_offer` = the destination slugified,
e.g. `services`). The secondary link comes from the offer's
`secondaryLabel` / `secondaryHref`; without them it falls back to the
`serviceMatches.ts` service, which is "AI Integration & GPU Platforms" for
most AI posts — so set them. Configured posts also skip the generic
`RelatedServices` cards. `topic_cluster` always comes from the page.
The card is an `<aside>`, so its heading is excluded from the table of
contents. The validator fails on offers or variants in that file that are not
in the taxonomy, on keys that are not real post slugs, and on `ctaHref` /
`secondaryHref` values that are not pages on this site.

## Focused CTAs on the Claude Code / Codex error posts

`src/utils/postCtaPlans.ts` gives a few error posts one offer instead of the
usual stack (topic banner, sponsored banner, doctor strip, product banner,
newsletter card, consulting card, course cards, paid-offer cards, sticky bar,
closing CTA). `src/pages/blog/[slug].astro` and `Layout.astro` (`quietOffers`)
switch the rest off.

| Post | Plan | What shows |
|---|---|---|
| `claude-code-remote-control-enable-2026` | `team_rollout` | `TeamRolloutBox` right before the H2 after `how-an-admin-enables-it` |
| `fix-claude-code-subscription-disabled-copilot-credit-limit` | `team_rollout` | `TeamRolloutBox` right before the H2 after `fix-claude-code-subscription-access-disabled` |
| `claude-code-econnreset-fix` | `single` | the "Claude Code Masterclass" ebook (`TopicOfferBox`) after `fix-it-in-this-order` |
| `codex-device-code-auth-chatgpt-security-2026` | `single` | two offers after `run-the-login-again`: the free first lesson of "Codex CLI for Engineers" on CopyPasteLearn (`copypastelearn_codex`, `utm_campaign=copypastelearn-codex`, since 5 Dec 2026), then the same ebook |

The team-rollout box also offers the ebook, before the Guardrails Pack. The box fires `offer_click` with `placement=post_solution`. Outbound links
carry `utm_source=lucaberton.com&utm_medium=referral&utm_campaign=claude-code-teams&utm_content=<post slug>`
(`withTeamsUtm` in `src/data/claudeCodeTeams.ts`, which also holds the seat
and cohort prices and the public session dates; past dates drop out at build
time). The Guardrails Pack link is internal and carries no UTMs. Why: in the 28
days to Nov 25, 2026 these four posts brought ~830 organic sessions, but only
15 of 1,096 pageviews reached a team or guardrails offer.

## Topic default offers

`src/utils/topicOffers.ts` picks a default end-of-post offer from a post's
slug, category and tags (posts with a CTA plan are handled first). A matching
post ends with one `TopicOfferBox` (at most two offers, `placement=post_conclusion`)
and drops the generic stack the same way (`quietOffers`); explicit consulting
cards from `blogConsultingCtas.ts` and the Hostinger strip on Hermes /
OpenClaw posts stay.

| Topic | Rule (first match wins) | Offers |
|---|---|---|
| `ai_coding` | `claude_code` cluster, or Codex, GitHub Copilot, Cursor, Windsurf, Gemini CLI, coding agents, vibe coding… | "Claude Code Masterclass" (leanpub.com/claude-code/c/lucaberton, the site coupon) |
| `gpu_ai_infra` | `gpu_kubernetes` cluster, or GPU / NVIDIA / vLLM / inference / RHEL AI / OpenShift AI / AI infrastructure terms | GPU cluster design review (`/services/gpu-cluster-review/`, EUR 10,000) + "Kubernetes AI" |
| `aap` | Ansible posts about AAP, Tower, automation controller, Event-Driven Ansible | AAP 2.6 Upgrade Review (€2,900, openempower.com) + "Ansible Automation Platform By Example" (leanpub.com/Ansible-Automation-Platform/c/lucaberton) |
| `ansible` | other Ansible posts | AWX → "Ansible AWX By Examples"; containers / Kubernetes → "Ansible by Examples" (the containers and Kubernetes ebook is retired on Leanpub); RHEL → "Red Hat Enterprise Linux 10 Handbook"; else "Ansible by Examples" |
| `rhel` | RHEL / Red Hat posts | "Red Hat Enterprise Linux 10 Handbook" |

External links carry `utm_source=lucaberton.com&utm_medium=referral&utm_campaign=<leanpub-<book slug> | aap-review>&utm_content=<post slug>`.
The GPU review is a page on this site, so it has no UTMs. No Leanpub prices
are shown. Why (Nov 2026): Leanpub ebooks are the best-selling self-serve
product (41 sales in 90 days, 26 of them "Claude Code Masterclass"), and
Gumroad payouts are paused, so Gumroad products no longer lead.

## Paid offers (kit and expert call)

`src/data/sales.ts` holds the checkout links for the Production AI Platform
Kit and the Claude Code Guardrails Pack, and the booking link for the paid 1:1 call. Empty link = offer hidden.
Both use `consulting_cta_click`:

| CTA | `target_offer` | `cta_position` | `cta_variant` |
|---|---|---|---|
| Kit card on AI/platform posts (`SalesOffers.astro`) | `production_ai_kit` | `post_conclusion` | `kit_card` |
| Buy button, hero of `/production-ai-kit/` | `production_ai_kit` | `hero` | `kit_checkout_hero` |
| Buy button, bottom of `/production-ai-kit/` | `production_ai_kit` | `post_conclusion` | `kit_checkout_footer` |
| Pack card on Claude Code posts (`SalesOffers.astro`) | `claude_code_guardrails_pack` | `post_conclusion` | `claude_pack_card` |
| Top strip on claude_code pages (`topicBanners.ts`) | `claude_code_guardrails_pack` | `top_banner` | `banner_claude_pack` |
| Strip after the first paragraph (`ProductStrip.astro`) | `claude_code_guardrails_pack` | `inline` | `claude_pack_strip` |
| Banner before the second H2 (`ProductBanner.astro`) | `claude_code_guardrails_pack` / `production_ai_kit` | `inline_25` | `claude_pack_inline_*` / `kit_inline` |
| Bottom bar on claude_code pages (`StickyCta.astro`) | `claude_code_guardrails_pack` | `sticky_bar` | `claude_pack_sticky` |
| Buy buttons on `/claude-code-guardrails-pack/` | `claude_code_guardrails_pack` | `hero` / `post_conclusion` | `claude_pack_checkout_hero` / `claude_pack_checkout_footer` |
| Paid call card on every post (`SalesOffers.astro`) | `expert_call` | `post_conclusion` | `expert_call_card` |

Purchases and paid bookings complete on the shop and on Cal.com, so the
conversion itself is counted there, not in GA4.

## Claude Code Team Kit (Stripe Payment Links)

`src/data/claudeCodeTeamKit.ts` holds the two Payment Link URLs
(`INDIVIDUAL_PAYMENT_LINK_URL`, €29; `TEAM_PAYMENT_LINK_URL`, €149). While a
URL is empty, that plan's buttons on `/claude-code-team-kit/` say "Request
access" and go to `/contact/?topic=claude-code-team-kit`, and the page has no
Product/Offer JSON-LD for it. Every buy button fires `offer_click` with
`offer=team-kit-individual` or `team-kit-team` and `placement=hero`, `inline`
(price cards) or `post_conclusion`. Set each link's "After payment" redirect
to `https://lucaberton.com/claude-code-team-kit/thanks/`, which fires
`kit_checkout_complete` (no value). Links to the page from the homepage strip
(`OffersStrip.astro`) and `/claude-code-for-teams/` use
`consulting_cta_click` with `target_offer=claude_code_team_kit`.

## Calendly booking flow

Every `calendly.com/lucaberton` link on the site opens as a Calendly popup
(assets lazy-loaded on first click). The popup URL carries attribution as UTM
params (`utm_campaign` = original topic cluster, `utm_content` = original
landing page) so the booking record inside Calendly shows which article
created it. Add `data-calendly-native` to a link to opt out of the popup;
modifier-clicks and no-JS visitors always get the native link.

## Adding a tracked CTA

```html
<a href="…"
   data-track-event="affiliate_click"
   data-tp-company="racknerd"
   data-tp-offer-id="racknerd_vps_4gb"
   data-tp-offer-type="affiliate"
   data-tp-cta-position="post_solution"
   data-tp-cta-variant="skip_free_tier_queue">…</a>
```

Forms: `data-track-start-event` (first focus) and `data-track-submit-event`.
Async success handlers: `window.lucaTrack(name, params)`.
Confirmation pages: `data-track-pageview-event` on the `data-page-context`
element (deduped per session against refreshes).

## Local and test traffic

`src/components/AnalyticsGate.astro` (in `<head>` of `Layout.astro` and of the
standalone `/kubernetes-recipes/` and `/practical-rhel-ai/` pages) sets
`window.__lucaNoAnalytics` when the page runs on `localhost`, `127.0.0.0/8`,
`0.0.0.0`, `::1`, `*.localhost`, `*.local`, a Tailscale `*.ts.net` host or a
`file://` URL, or in an automated browser (`navigator.webdriver`, which
Playwright sets). Then `gtag()` is a no-op (no `config`, no events),
`window['ga-disable-G-M9Q5F672JT'] = true` is set as a second lock,
ConversionTracker and InteractionTracker skip their `gtag('event')` calls, and
PostHog, Microsoft Clarity and the LinkedIn tag do not load. ConversionTracker
still pushes every event to `window.dataLayer`, which is what the E2E tests
assert on. Before the first version of this gate (Nov 2, 2026), 205 of the 214
`contact_form_submit` key events from Sep 28 to Oct 30, 2026 came from
hostname `127.0.0.1` (E2E runs against `astro preview`); GA4 still showed 19
of 22 from `127.0.0.1` for Oct 31 to Nov 27, 2026. For reports covering those
periods, filter on hostname `lucaberton.com`.

## External setup (not in this repo)

- **Kit**: set each form's success redirect to
  `https://lucaberton.com/newsletter-thank-you/`.
- **Calendly**: nothing required on the free plan — `booked_call` comes from
  the popup. On a paid plan you may additionally set each event type's
  confirmation redirect to `https://lucaberton.com/call-booked/`
  (optionally `?booking_type=<slug>`). The popup marks the `/call-booked/`
  pageview as already counted for the session, so a redirect in the same tab
  does not double-count; a redirect opened in a *new* tab still would.
- **GA4 admin**: `scripts/ga4-ensure.config.json` (workflow "GA4 settings")
  creates the key events and custom dimensions on merge to main, including
  `offer_click` and the `offer` / `placement` dimensions. Otherwise mark the key events above as key events (`contact_form_submit`
  was added 2026-09-27 — create it by name like the others; `booked_call`
  must be a key event too; `assessment_submit` no longer fires); register custom
  dimensions `topic_cluster`, `cta_position`, `cta_variant`, `target_offer`,
  `company`, `offer_id`, `page_type`, `original_landing_page`,
  `original_topic_cluster`, `booking_type`, `booking_source`,
  `first_consulting_cta`, `form_id`.
- Baseline 28–60 days before setting targets; then fix funnel leakage (CTA
  CTR, form completion) before chasing more traffic.
