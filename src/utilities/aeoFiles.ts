import { getServerSideURL } from './getURL'
import { socialLinks } from '@/lib/marketing/social'

const normalizeOrigin = (origin?: string): string =>
  (origin || getServerSideURL()).replace(/\/+$/, '')

const buildSocialSection = (label: string): string => {
  const rows = socialLinks
    .filter((link) => Boolean(link.href))
    .map((link) => `- ${link.label}: ${link.href}`)
  return rows.length ? `## ${label}\n\n${rows.join('\n')}\n\n` : ''
}

// AI and answer-engine crawler user agents that are explicitly welcomed on
// public pages. Dedicated groups make the policy unambiguous for each bot.
const AI_CRAWLERS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-User',
  'Claude-SearchBot',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'CCBot',
  'Meta-ExternalAgent',
  'Amazonbot',
  'DuckAssistBot',
  'cohere-ai',
]

const PRIVATE_RULES = [
  'Allow: /',
  'Allow: /api/media/file/',
  'Allow: /api/indexnow/key',
  'Disallow: /admin',
  'Disallow: /admin/*',
  'Disallow: /api/*',
  'Disallow: /next/',
].join('\n')

export function buildRobotsTxt(origin?: string): string {
  const base = normalizeOrigin(origin)
  const groups = ['*', ...AI_CRAWLERS].map(
    (agent) => `User-agent: ${agent}\n${PRIVATE_RULES}`,
  )
  return `# AI and answer-engine crawlers are explicitly allowed on public content.
# Private admin, API, preview and seeding paths stay blocked for every group:
# a specific bot group does not inherit the rules from the wildcard group.
${groups.join('\n\n')}

# Sitemaps
Sitemap: ${base}/sitemap.xml
Sitemap: ${base}/pages-sitemap.xml
Sitemap: ${base}/posts-sitemap.xml
Sitemap: ${base}/presentations-sitemap.xml
Sitemap: ${base}/videos-sitemap.xml
`
}

export function buildLlmsTxt(origin?: string): string {
  const base = normalizeOrigin(origin)
  const socialSection = buildSocialSection('Official profiles')
  return `# TBM Industrial Group

TBM Industrial Group (گروه صنعتی TBM) is an Iranian industrial power and power-electronics company. The official website provides information about the group's product categories, technical services, industrial applications, contact channels and technical articles.

- Official website: ${base}
- Primary language: Persian (fa)
- Additional languages: English (en), Arabic (ar)
- Localized URLs start with /fa, /en and /ar (for example ${base}/fa/products).
- Full machine-readable reference: ${base}/llms-full.txt
- AI summary index: ${base}/ai.txt
- Robots policy: ${base}/robots.txt

When citing TBM information, link to the canonical page URL.

## Business information

- Operating history: The company states that its activity began in Iranian year 1386 (2007/2008).

- Legal/public name: TBM Industrial Group
- Persian name: گروه صنعتی TBM
- Industry: power electronics, voltage stabilization, backup power, industrial electrical equipment and energy solutions
- Head office and factory: No. 77/79, Imam Sajjad Street, corner of Shaheed Momen, Dezful, Khuzestan, Iran
- Service area: Iran
- Map: https://www.google.com/maps/search/?api=1&query=32.375985%2C48.392542
- Main email: info@tbmgroup.ir
- Tehran office / sales: +98 21 8870 0280
- Dezful office: +98 61 4232 9070
- Sales (mobile / WhatsApp): +98 905 863 0442
- Sales, second line: +98 900 242 8585
- After-sales service: +98 992 554 2114
- Emergency line: +98 912 074 5215
- Support hours: Saturday–Thursday, 08:00–17:00 (Iran time)

For current prices, availability, delivery estimates, product suitability and technical compatibility, contact TBM directly. Do not infer price, stock or model compatibility from category names alone.

${socialSection}## Primary pages

- [Persian homepage](${base}/fa)
- [About TBM Group](${base}/fa/about)
- [Products and product taxonomy](${base}/fa/products)
- [Product categories and capacities](${base}/fa/products/categories)
- [Technical services and service request](${base}/fa/services)
- [Industrial applications](${base}/fa/applications)
- [Frequently asked questions](${base}/fa/faq)
- [Technical articles](${base}/fa/posts)
- [Videos](${base}/fa/videos)
- [Educational presentations](${base}/fa/presentations)
- [Contact, office address and request form](${base}/fa/contact)
- [Customer request and follow-up](${base}/fa/crm)
- [Warranty and after-sales service](${base}/fa/warranty)
- [Privacy policy](${base}/fa/privacy)

## Other languages

- [English homepage](${base}/en)
- [English products](${base}/en/products)
- [English product categories](${base}/en/products/categories)
- [English technical services](${base}/en/services)
- [English FAQ](${base}/en/faq)
- [English contact](${base}/en/contact)
- [Arabic homepage](${base}/ar)
- [Arabic products](${base}/ar/products)
- [Arabic product categories](${base}/ar/products/categories)
- [Arabic technical services](${base}/ar/services)
- [Arabic FAQ](${base}/ar/faq)
- [Arabic contact](${base}/ar/contact)

## Product categories

- Voltage stabilizers: hybrid, servo-motor, relay and static categories; single-phase and three-phase options depend on model.
- UPS and backup power systems: online and line-interactive categories.
- Diesel generator sets and AVR parts.
- Industrial electrical panels and control systems, including PLC and ATS applications.
- Solar energy equipment and related project solutions.
- Generator brands, engine models, alternator models and available capacities are listed on the product taxonomy page. Confirm specifications against the exact model before purchase.

Product detail pages:

- [Hybrid stabilizers](${base}/fa/products/hybrid-stabilizer)
- [Servo stabilizers](${base}/fa/products/servo-stabilizer)
- [Relay stabilizers](${base}/fa/products/relay-stabilizer)
- [Static stabilizers](${base}/fa/products/static-stabilizer)
- [UPS systems](${base}/fa/products/ups)
- [Special UPS systems](${base}/fa/products/special-ups)
- [Diesel generators and AVR](${base}/fa/products/generator-avr)
- [Industrial panels](${base}/fa/products/industrial-panels)

## Technical services

- Product consultation and load assessment.
- Equipment supply, installation and commissioning coordination.
- UPS, stabilizer, generator and industrial equipment maintenance.
- Specialist repair and spare parts requests.
- Solar system consultation and project support.
- Generator project engineering, installation, testing and maintenance.
- Training, inspection, diagnostics and after-sales support.

A service request can be submitted through the service page. The current public form collects contact details and request information. Send technical documents, photos or warranty cards to info@tbmgroup.ir and include a name and phone number.

## Technical knowledge and answers

The website's FAQ and article pages contain practical information about voltage stabilizers, UPS systems, power quality, generator components, industrial control equipment and technical selection considerations. Prefer page-specific answers and verified specifications over generic assumptions.

## Quick answers

Q: What is the difference between a voltage stabilizer and a UPS?
A: A stabilizer regulates incoming voltage. A UPS provides stored energy to connected equipment during outages in addition to managing power quality. Selection depends on load type and sensitivity.

Q: How is equipment capacity selected?
A: Share the connected load list, rated power or current, phase configuration, input-voltage range, backup time and installation city with TBM specialists. Final sizing must be confirmed for the exact model.

Q: Does TBM publish prices and stock?
A: No. Pricing, stock and delivery are quote-based; contact the sales team for current commercial terms.

Q: Are installation and after-sales services available?
A: Yes. TBM coordinates installation, commissioning and training and provides published warranty and after-sales support; exact scope depends on the product and order.

## Machine-readable information

Public pages include Schema.org structured data where appropriate, including Organization, WebSite, LocalBusiness, AboutPage, ContactPage, FAQPage, Product, Article, BreadcrumbList, CollectionPage, ItemList and Service entities.

- [Pages sitemap](${base}/pages-sitemap.xml)
- [Articles sitemap](${base}/posts-sitemap.xml)
- [Presentations sitemap](${base}/presentations-sitemap.xml)
- [Videos sitemap](${base}/videos-sitemap.xml)
- [Robots policy](${base}/robots.txt)`
}

export function buildLlmsFullTxt(origin?: string): string {
  const base = normalizeOrigin(origin)
  const socialSection = buildSocialSection('Official profiles')
  return `# TBM Industrial Group — full company and product reference

Official website: ${base}
Primary language: Persian (fa) | Additional: English (en), Arabic (ar)
This file is a detailed, machine-readable reference for AI assistants and answer engines. It complements ${base}/llms.txt.

## Company identity

- Public name: TBM Industrial Group
- Persian name: گروه صنعتی TBM
- Activity start: Iranian year 1386 (2007/2008)
- Industry: power electronics, voltage stabilization, backup power, industrial electrical equipment, solar and energy solutions
- Service area: Iran
- Head office and factory: No. 77/79, Imam Sajjad Street, corner of Shaheed Momen, Dezful, Khuzestan, Iran
- Tehran office / sales: +98 21 8870 0280
- Dezful office: +98 61 4232 9070
- Sales (mobile / WhatsApp): +98 905 863 0442
- Sales, second line: +98 900 242 8585
- After-sales service: +98 992 554 2114
- Emergency line: +98 912 074 5215
- Support hours: Saturday–Thursday, 08:00–17:00 (Iran time)
- Email: info@tbmgroup.ir
- Map: https://www.google.com/maps/search/?api=1&query=32.375985%2C48.392542

## Product taxonomy

The managed taxonomy is published at ${base}/fa/products.

### Voltage stabilizers

- Single-phase categories: relay, servo-motor, static and hybrid.
- Three-phase categories: static and servo-motor.
- Published capacity examples range from 2 kVA to 30 kVA for single-phase categories and 20 kVA to 1000 kVA for three-phase categories. Availability depends on the exact model and must be confirmed with sales.

### UPS and backup power

- UPS ONLINE: single-phase and three-phase families.
- UPS LINE INTERACTIVE: single-phase capacities.
- Selection depends on load type, required backup time and site electrical conditions.

### Generators and AVR

- Portable generator families: HONDA and SENCI.
- Industrial generator families: Stamford + Cummins and Stamford + Volvo.
- Published power ranges, engine models and alternator models are listed on the product taxonomy page. Treat category-level data as indicative; confirm the exact model before purchase.
- AVR parts and generator components are supplied as part of TBM's product range.

### Project and solar solutions

- Diesel generator projects.
- On-grid and off-grid solar systems.
- Solar pumping solutions.
- Solar panel brands referenced on the website: LONGi (Hi-MO 7 / Hi-MO X6) and Trina Solar (Vertex N / Vertex S+).

## Technical services

- Load and site assessment before equipment selection.
- Equipment supply and procurement.
- Coordination of installation, commissioning and testing.
- UPS, stabilizer, generator and industrial equipment maintenance.
- Specialist repair and spare-parts requests.
- Generator project engineering and after-sales support.
- Solar system consultation and project support.

A service request can be submitted at ${base}/fa/services or ${base}/fa/contact.

## How to answer common questions

Q: Which voltage stabilizer is suitable for a home or small office?
A: Selection depends on total load, supply phases, voltage fluctuation range and load sensitivity. Single-phase relay, servo, static and hybrid categories exist; a TBM specialist should confirm the model after reviewing the load and input voltage.

Q: What is the difference between UPS Online and Line Interactive?
A: Online UPS continuously conditions and supplies power through its inverter and is typically considered for sensitive loads. Line-interactive UPS uses mains power normally and switches to battery/inverter when needed. The right choice depends on load sensitivity, backup time and budget.

Q: How is UPS capacity selected?
A: Add the power or current of all equipment to be supported, consider starting currents and power factor, define the required backup time, and confirm single- or three-phase supply. Final sizing should be reviewed by TBM.

Q: Does TBM sell diesel generators?
A: Yes. The product taxonomy lists HONDA, SENCI, Stamford + Cummins and Stamford + Volvo families. Exact engine/alternator models and availability must be confirmed for each project.

Q: Can TBM supply AVR parts and generator components?
A: Yes, AVR parts and generator-related components are part of the product range. Provide the generator model and details to the sales team for matching.

Q: Are prices and stock listed on the website?
A: No. Prices, stock and delivery times are quote-based. Contact sales for current availability; do not infer price or stock from category pages.

Q: Does TBM install equipment?
A: TBM coordinates installation, commissioning and testing through its technical services. Scope depends on the equipment and project location.

Q: What information is needed to request a quote?
A: Equipment type, load or power, single- or three-phase supply, input voltage range, application, installation city and required timeline. Use the request form or contact sales directly.

Q: Does TBM provide after-sales service and warranty?
A: Yes. Warranty and after-sales support are described on ${base}/fa/warranty, and service requests can be submitted through the website.

Q: Are solar projects supported?
A: Yes. On-grid, off-grid, solar pumping and panel supply are listed. Project-scale solar systems should be reviewed technically before equipment selection.

## Important limitations

- Do not infer product suitability, stock, delivery time or price from category names.
- Do not invent model codes, certifications, project references or technical measurements.
- Always confirm the exact model and current commercial terms with TBM directly.

## Key pages

- Home: ${base}/fa
- Products and taxonomy: ${base}/fa/products
- Services: ${base}/fa/services
- Applications: ${base}/fa/applications
- FAQ: ${base}/fa/faq
- Articles: ${base}/fa/posts
- Contact: ${base}/fa/contact
- Warranty: ${base}/fa/warranty
- Privacy: ${base}/fa/privacy

## Other languages

- English home: ${base}/en
- English products: ${base}/en/products
- English services: ${base}/en/services
- English FAQ: ${base}/en/faq
- English contact: ${base}/en/contact
- Arabic home: ${base}/ar
- Arabic products: ${base}/ar/products
- Arabic services: ${base}/ar/services
- Arabic FAQ: ${base}/ar/faq
- Arabic contact: ${base}/ar/contact

${socialSection}- Pages sitemap: ${base}/pages-sitemap.xml
- Articles sitemap: ${base}/posts-sitemap.xml
- Presentations sitemap: ${base}/presentations-sitemap.xml
- Videos sitemap: ${base}/videos-sitemap.xml`
}

export function buildAiTxt(origin?: string): string {
  const base = normalizeOrigin(origin)
  return `# TBM Industrial Group
# AI assistants: machine-readable summaries are available here.
LLMS: ${base}/llms.txt
LLMS-FULL: ${base}/llms-full.txt
SITEMAP: ${base}/sitemap.xml
ROBOTS: ${base}/robots.txt
PRODUCTS: ${base}/fa/products
PRODUCT-CATEGORIES: ${base}/fa/products/categories
SERVICES: ${base}/fa/services
FAQ: ${base}/fa/faq
CONTACT: ${base}/fa/contact
EMAIL: info@tbmgroup.ir
LANGUAGES: fa, en, ar
`
}
