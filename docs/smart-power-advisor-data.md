# TBM Smart Power Advisor — Product data and integrations

This document describes the first implementation boundary for the engineering-led advisor.

## 1. Product and SKU data

The website's public product content remains separate from the advisor's private technical SKU catalog.

In Payload Admin, open **Products**, edit a product family, and populate **مشخصات فنی SKU برای مشاور هوشمند** (`advisorData`) with an object containing a `skus` array.

Every SKU must be reviewed by TBM engineering before it can enter automatic matching:

| Field | Meaning |
|---|---|
| `sku` | Exact internal SKU code from the approved product master |
| `engineeringVerified` | Must be `true` only after engineering review |
| `category` | One of the supported product categories |
| `phase` | `single` or `three` |
| `capacityVA` | Verified nominal apparent-power rating in VA |
| `technology` | Exact approved technology, e.g. servo, relay, static, hybrid |
| `inputVoltageMin` / `inputVoltageMax` | Verified operating input range in volts |
| `outputVoltageMin` / `outputVoltageMax` | Verified output range, where applicable |
| `powerFactor` | Verified power factor, where applicable |
| `efficiency` | Verified efficiency, where applicable |
| `warrantyMonths` | Approved warranty duration |
| `technicalRestrictions` | Explicit restrictions; any unresolved restriction blocks automatic matching |
| `commercialPriority` | 0–100; only a tie-breaker after all technical filters |
| `targetProduct` / `targetSegments` | Sales-planning metadata; never a technical override |
| `campaignStart` / `campaignEnd` | Campaign dates |
| `datasheetUrl` / `catalogUrl` / `productUrl` | Official product resources |

Do not add a SKU code, model, capacity, voltage range or warranty based on a blurry picture or a marketing name. Use only a current, approved TBM product record and datasheet.

The first pre-screen matcher is intentionally limited to stabilizers. It checks:
- explicit engineering approval;
- category and single/three-phase match;
- verified capacity against the customer's calculated VA;
- a verified input range covering the measured minimum and maximum;
- exact technology match;
- no unresolved technical restrictions;
- a transparent preliminary score of at least 85%.

TBM's supplied specification requires a Technical Fit score of at least 85%, but does not define the internal scoring rubric. This implementation deliberately does not invent sub-weights or display a numeric score. Passing hard filters produces only a preliminary candidate for engineer review; the 85% gate remains inactive until TBM engineering approves a calculation method. A very oversized capacity is excluded rather than rewarded.

UPS, generator, solar, diesel-generator project, Variac and protector records may be stored in this catalog, but automatic model-level matching is not enabled for those categories yet. Those paths collect requirements and refer the visitor to a qualified TBM engineer until category-specific validation rules and SKU data are approved.

## 2. Inventory API contract needed from TBM

No inventory or ERP API was present in the repository at implementation time. The advisor therefore reports stock and delivery as **not verified**.

To enable live inventory, TBM must provide the real endpoint, authentication method, network allow-list requirements and response contract. For each requested SKU, the service must return:
- SKU and warehouse/location;
- physical stock;
- reserved stock;
- confirmed pending orders;
- available stock (must equal physical minus reserved minus confirmed pending);
- delivery/availability estimate;
- a timestamp and source identifier.

The application must never calculate availability from a marketing page, cached conversation, spreadsheet snapshot or model memory.

## 3. Price API contract needed from TBM

No approved live price service was present. A real quotation response must provide:
- exact SKU and quantity;
- price and currency;
- tax inclusion and tax amount/rate;
- shipping inclusion/cost;
- payment terms;
- quotation validity;
- last-updated timestamp and source.

Until that service is connected, the assistant must direct the visitor to the sales team for a current quotation. It must not invent a price.

## 4. Reservation and proforma

Reservation requires an atomic stock-hold operation from the inventory system, with a reservation ID, expiry time and status. A conversational message is not a reservation.

Proforma creation requires a connected ERP/CRM document API and a confirmed document ID/number. The assistant must not claim a proforma was issued until that API confirms success.

## 5. Sales notifications

Priority Lead notifications are sent only when both environment variables are configured:

- `TBM_LEAD_NOTIFICATION_WEBHOOK_URL`
- `TBM_LEAD_NOTIFICATION_WEBHOOK_TOKEN`

The application sends an HTTPS POST with:
- `event: "tbm.lead.created"`;
- `occurredAt`;
- `lead.leadId`, `name`, `phone`, `locale`, `leadScore`, `requestType`, `productCategory`, `urgency`.

The endpoint must be owned by TBM or its approved CRM/notification provider. A missing or failing webhook does not prevent CRM lead storage; the worker logs that no notification was delivered. The site does not claim that SMS, Telegram or email was sent unless the webhook returns a successful HTTP response.

## 6. Voice and image

Voice input uses the browser's Web Speech API when available. It transcribes speech into the normal text conversation; unsupported browsers show a manual text fallback.

Image analysis:
- requires explicit visitor consent;
- accepts JPEG, PNG and WebP up to 4 MB;
- validates image format and dimensions;
- sends the image to the configured vision model for in-memory analysis;
- returns extracted visible text/specifications for visitor confirmation;
- does not store the image in the public media collection.

Private CRM attachment storage is not implemented. Do not promise that uploaded images are saved with the Lead. A private, access-controlled storage provider and retention policy must be agreed before persistent document upload is added.

## 7. CRM records

After the visitor explicitly consents and submits their contact details, the application creates a Lead and links it to the conversation session. The Lead includes the extracted engineering profile, intent, product category, budget, timeframe, urgency and lead classification.

Lead classes:
- `HOT`: named near-term purchase intent and contact details;
- `WARM`: clear need but purchase timing or readiness is incomplete;
- `TECHNICAL`: engineer review, critical project or SOS;
- `INFORMATION`: research-stage or not yet qualified.

No SMS/Telegram/email notification is claimed unless the optional webhook confirms delivery.

## Phase 2: sales operations and learning-loop data

The admin dashboard now includes an authenticated Smart Advisor sales summary. It reports total and recent leads, lead classifications, overdue follow-ups, the current pipeline by stage, and a won-deal rate. The rate is calculated only from explicitly marked `won` and `lost` leads; legacy `closed` records and still-open leads are excluded from its denominator.

The Leads collection adds the following sales workflow fields:
- `status`: new, contacted, qualified, quoted, negotiation, won, lost, nurture or disqualified. The legacy `closed` value remains readable for existing records.
- `assignedTo` and `nextFollowUpAt`: ownership and the next planned customer contact.
- `closedAt`, `wonSku` and `lossReason`: manually recorded outcomes and feedback. Only enter `wonSku` after the sale is confirmed.
- `salesNotes`: internal sales follow-up notes.

The dashboard endpoint is served through Payload and requires an authenticated admin session. It returns aggregate counts only; it does not expose lead names, phone numbers or conversation transcripts.

This is structured outcome capture for a future Learning Loop, not automatic model training. Sales staff must record accurate stages and outcomes. Any future model evaluation or training must use reviewed outcome labels and an approved privacy/retention policy. The win-rate metric is descriptive and should not be treated as a measure of AI recommendation quality until enough attributable, reviewed cases exist.

## 9. First implementation limits

The first implementation provides guided intent paths, structured profile extraction, deterministic calculations, engineering escalation, private SKU catalog access, stabilizer pre-screening, Lead storage, optional notification webhook, browser voice input and consent-based transient image analysis.

It does not yet provide live stock, delivery, price, atomic reservation, proforma document creation, persistent image attachments, a post-sale learning model or automatic model matching for every product family. The Phase 2 dashboard captures sales outcomes but does not train or fine-tune a model. The remaining capabilities depend on verified company data and the missing external system contracts.
