# Marketing operations — analytics, attribution, email and indexing

This document describes the marketing infrastructure added to the website and
the environment values required to activate external providers.

## 1. Consent and analytics

The frontend uses a first-party, privacy-friendly event log:

- collection: **Settings → Marketing events** (`analytics-events`);
- endpoint: `POST /api/analytics/event`;
- client helper: `src/lib/marketing/analytics.ts`;
- consent banner: `src/components/MarketingConsent`.

No analytics event is sent until the visitor chooses **Accept all**. Choosing
**Necessary only** disables analytics events. The banner choice is stored in
`localStorage` under `tbm-consent-v1`; the footer's **Cookie settings** button
reopens the banner so visitors can change their mind without clearing browser
data.

Events stored: `page_view`, `product_view`, `form_start`, `form_submit`,
`generate_lead`, `chat_start`, `chat_lead`, `quote_request`,
`proforma_request`, `phone_click`, `email_click`, `whatsapp_click`,
`file_download`, `search` and `consent_update`.

Personal-data keys (`name`, `phone`, `email`, `message`, `address`,
`nationalId`) are removed from event params in the browser and again on the
server, so a caller cannot accidentally leak PII into analytics.

External analytics is optional:

```env
NEXT_PUBLIC_GA_MEASUREMENT_ID=
NEXT_PUBLIC_GTM_ID=
```

When either ID is present, GA4/GTM is loaded only after consent. Events are also
pushed to `window.dataLayer`, so a GTM container can forward them to any
approved destination.

## 2. Attribution

`src/lib/marketing/attribution.ts` stores first-touch and last-touch data:

- `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`;
- `gclid` / `fbclid`;
- referrer and landing page.

Forms send this data to the server. The Lead record stores
`attributionSource`, `attributionMedium`, `attributionCampaign`, `landingPage`
and the full `attribution` JSON. No name, phone or email is copied into these
fields.

Link convention:

```
https://tbmgroup.ir/fa/contact?utm_source=linkedin&utm_medium=social&utm_campaign=ups-q4
```

## 3. Lead capture and email

All public forms now use hardened API routes with validation, a honeypot and
per-IP rate limits:

- `POST /api/leads/request` — contact, service and generic lead forms;
- `POST /api/crm/request` — CRM request form;
- `POST /api/advisor/lead` — Smart Advisor and warranty forms.

The raw Payload collection endpoint no longer allows public creates.

The background worker sends:

- an internal sales notification for every new lead (priority in the subject);
- a localized auto-reply to the customer when an email address is present.

Email is sent through Resend when configured:

```env
RESEND_API_KEY=
LEAD_FROM_EMAIL=no-reply@tbmgroup.ir
LEAD_FROM_NAME=TBM Group
LEAD_NOTIFICATION_EMAIL=sales@tbmgroup.ir,manager@tbmgroup.ir
```

The worker must be running (`pnpm worker` locally, or the `worker` service in
Docker) for queued notifications and chat summaries.

## 4. Newsletter (double opt-in)

- collection: **Settings → Subscribers** (`subscribers`);
- signup: `POST /api/newsletter/subscribe` (rate limited, honeypot, consent required);
- confirmation/unsubscribe: `GET /api/newsletter/confirm?token=…`.

A subscriber stays **pending** until the confirmation link is opened; only then
does the status become **active**. Unsubscribing keeps the record with status
**unsubscribed** so the customer is not re-added by accident. Confirmation
links expire after 7 days, and every email includes an unsubscribe link.

Confirmation emails use the same Resend configuration as lead emails. Without
`RESEND_API_KEY` the record is still stored as pending, but no email is sent;
configure the key before announcing the newsletter publicly.

## 5. Marketing dashboard

The admin dashboard shows a 30-day marketing panel fed by
`GET /api/marketing/metrics` (authenticated):

- visitors (distinct anonymous sessions);
- page views, form submissions, new leads and conversion rate;
- newsletter active/pending counts;
- top pages and the acquisition channels recorded on leads.

Only anonymous event data and lead attribution are read; no personal data is
returned by the endpoint.

## 6. Marketing tools

`/admin/marketing-tools` provides:

- a UTM campaign link builder with channel presets (LinkedIn, Instagram,
  Telegram, Google Ads, email, QR/print) and copy/open actions;
- a live status panel for Resend, lead notification email, GA4, GTM, IndexNow,
  Google/Bing verification and configured social profiles.

`GET /api/marketing/config` is authenticated and returns booleans only; secrets
and recipient addresses never reach the browser.

## 7. Videos, Instagram and channel publishing

- collection: **Website content → Videos** (`videos`) linked to **Media** files;
- public pages: `/[locale]/videos` and `/[locale]/videos/[slug]` with `VideoObject`
  schema, sitemap entries and IndexNow submission;
- publishing API: `POST /api/social/publish` (admins only) with
  `target`: `instagram-story`, `instagram-post`, `rubika`, `bale`, `eitaa`,
  `telegram`, `telegram-story` or `whatsapp` and one of `videoId` / `mediaId`;
- destination checkboxes: each video stores `storyEnabled`, `postEnabled` and
  the channel targets `destinationEitaa`, `destinationTelegram`,
  `destinationTelegramStory`, `destinationBale`, `destinationWhatsapp`,
  `destinationRubika`. They are
  saved from the video edit form or the Video Studio checkboxes through
  `POST /api/social/targets`. The publish endpoint refuses any target whose
  checkbox is off;
- legacy endpoint: `POST /api/instagram/story` is kept for existing scripts;
- studio: `/admin/video-studio` shows requirements, connection status, video
  status, destination checkboxes per video and one **Send to ticked
  destinations** button;
- images and media files: the Media edit view includes a **Publish to Instagram
  and channels** panel (caption, story/post and channel buttons).

Each video stores its file, poster, duration, aspect ratio, language, optional
AI-generation metadata, Instagram story status, Instagram post status and the
last delivery result per channel (`channelDeliveries`). Videos also have an
`instagramCaption` field used as the post/channel caption.

Instagram prerequisites and limits:

```env
INSTAGRAM_ACCESS_TOKEN=
INSTAGRAM_BUSINESS_ACCOUNT_ID=
INSTAGRAM_API_VERSION=v21.0
```

- professional Instagram account linked to a Facebook Page;
- token permission `instagram_content_publish`;
- public HTTPS media URL (Instagram fetches the file itself; localhost fails);
- story video: 9:16 vertical, up to 60 seconds, MP4 H.264/AAC;
- feed post: image posts use `IMAGE`, video posts use `REELS` (up to 15
  minutes, caption up to 2200 characters); feed images should be between 4:5
  and 1.91:1;
- stories are ephemeral (24 hours); publishing again requires the force flag.

Channel publishing (for apps where stories/posts are unavailable or limited):

```env
RUBIKA_BOT_TOKEN=
RUBIKA_CHANNEL_ID=
BALE_BOT_TOKEN=
BALE_CHANNEL_ID=
EITAA_API_TOKEN=
EITAA_CHANNEL_ID=
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHANNEL_ID=
TELEGRAM_CHAT_ID=
TELEGRAM_BUSINESS_CONNECTION_ID=
TELEGRAM_STORY_ACTIVE_PERIOD=86400
WHATSAPP_ACCESS_TOKEN=
WHATSAPP_PHONE_NUMBER_ID=
WHATSAPP_RECIPIENTS=
```

- **Rubika**: bot API v3 (`requestSendFile` → upload → `sendFile`). Add the bot
  to the channel and promote it to admin; `RUBIKA_CHANNEL_ID` is the channel
  `chat_id`.
- **Bale**: bot API (`sendPhoto` / `sendVideo`) via `https://tapi.bale.ai`.
  The bot must be a channel admin and `BALE_CHANNEL_ID` can be the channel
  username or numeric chat id.
- **Eitaa**: EitaaYar bot API (`https://eitaayar.ir/api/{token}/sendFile`).
  Add the EitaaYar bot (`@sender`) to the channel as admin and use the channel
  `chat_id` from the EitaaYar panel (or the channel username without `@`).
  `EITAA_CHANNEL_ID` accepts a comma-separated list to post to several
  channels at once.
- **Telegram**: bot API (`sendPhoto` / `sendVideo`) via
  `https://api.telegram.org`. Add the bot to the target channel/chat as admin
  and set `TELEGRAM_CHANNEL_ID` (or `TELEGRAM_CHAT_ID`); comma-separated ids
  are supported for multiple destinations.
- **Telegram story**: bot API `postStory` with
  `TELEGRAM_BUSINESS_CONNECTION_ID` (the bot needs the `can_manage_stories`
  business right); `TELEGRAM_STORY_ACTIVE_PERIOD` is one of `21600`, `43200`,
  `86400` (default) or `172800` seconds. Videos for Telegram stories should be
  vertical, up to 60 seconds and 30 MB.
- **WhatsApp**: Meta does not provide a public API for posting to WhatsApp
  Status or WhatsApp Channels. The integration therefore uses the official
  WhatsApp Business Cloud API to send the image/video message to the phone
  numbers listed in `WHATSAPP_RECIPIENTS` (E.164 format without `+`). If you
  need a real WhatsApp Channel post, it must be done manually in the app.

When a provider's credentials are missing, that button stays disabled and the
API returns 503 without touching the video record. The server that runs the
project must be able to reach the provider endpoints (for Iranian providers
this is usually fine from inside or outside Iran; Instagram/WhatsApp need
access to Meta's Graph API, so an Iranian host without a proxy will fail).

## 8. Search engines and indexing

```env
GOOGLE_SITE_VERIFICATION=
BING_SITE_VERIFICATION=
INDEXNOW_KEY=
```

- Verification values are emitted as meta tags.
- Published posts, pages, products and presentations call IndexNow when
  `INDEXNOW_KEY` is set. The key is served at `/api/indexnow/key`.
- Sitemaps include `lastmod` and alternate language references.
- The product schema includes `sku`, absolute image URL, brand and additional
  properties.
- A branded Open Graph image is served from `/og/tbm-og.png`.

## 9. Social profiles

Official URLs are added to the footer and Organization `sameAs` schema only
when configured:

```env
NEXT_PUBLIC_LINKEDIN_URL=
NEXT_PUBLIC_INSTAGRAM_URL=
NEXT_PUBLIC_TELEGRAM_URL=
NEXT_PUBLIC_YOUTUBE_URL=
NEXT_PUBLIC_APARAT_URL=
NEXT_PUBLIC_WHATSAPP_URL=
```

## 11. AI content generation and scheduled publishing

Every supported content section has a **Generate with AI** button in its edit
view. The button produces a draft in the **AI content queue**
(`/admin/ai-queue`); it never writes to the live site by itself.

- collections: posts (title, SEO, article body), pages, products (summary,
  description paragraphs, features, applications, FAQs), presentations, videos,
  site pages (intro, highlights, benefits, FAQs);
- globals: homepage (hero, section titles, about paragraphs, services, trust
  messages) and footer;
- settings, navigation links, media, prices, slugs and relations are never
  generated or changed by AI.

Rich text is generated as heading/paragraph blocks and converted server-side into
valid Lexical JSON, so the model never writes raw editor JSON. Array fields are
replaced only when an admin applies that generation; the editor warns about this.

Workflow:

1. open a document and click **Generate with AI** (save pending edits first);
2. add optional instructions and pick the output language;
3. review the stored draft in the queue;
4. choose **Apply as draft** (draft-enabled collections only), **Publish now**
   or **Schedule publish** with a date and time.

Scheduled items are applied by the `applyScheduledAiGeneration` job every
minute. The job only processes records an administrator explicitly scheduled.
Payload’s native scheduled publishing also runs through the default job queue,
which is enabled in `jobs.autoRun`.

Environment:

```env
# Claude (Anthropic)
ANTHROPIC_API_KEY=
ANTHROPIC_BASE_URL=
CHAT_MODEL=claude-sonnet-5
CONTENT_AI_MODEL=claude-sonnet-5

# ChatGPT (OpenAI)
OPENAI_API_KEY=
OPENAI_BASE_URL=
OPENAI_MODEL=gpt-4o
OPENAI_CHAT_MODEL=
OPENAI_CONTENT_MODEL=

# auto | anthropic | openai (the admin selection in Chat management overrides this)
AI_PROVIDER=auto
```

Generation is disabled (HTTP 503) when no provider key is configured. Choose
Claude or ChatGPT in the admin **Chat management** page (stored in Content AI
Settings) or with `AI_PROVIDER`. If the selected provider key is missing, the
app falls back to the other configured provider. The model may only
return whitelisted editorial fields; unknown keys, prices, specs and structural
data are rejected server-side.

## 12. Privacy

`/[locale]/privacy` contains the privacy and cookie policy. The footer and the
consent banner link to it. The policy covers request data, anonymous analytics,
consent withdrawal, retention and contact rights.
