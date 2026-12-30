const BRAND_SUFFIX = /\s*(?:\||–|-|—)\s*(?:TBM Group|TBM Industrial Group|گروه صنعتی TBM|مجموعة TBM الصناعية|TBM)\s*$/i

export const stripBrandSuffix = (value: string): string =>
  value.replace(BRAND_SUFFIX, '').trim() || value

/**
 * Builds one complete document title. The root layout does not append a second
 * brand suffix, so titles stay stable across static pages, CMS pages and
 * fallback/not-found states.
 */
export const withBrand = (value: string): string => {
  const clean = stripBrandSuffix(value)
  return /\bTBM\b/i.test(clean) && clean.length <= 70 ? clean : clean + ' | TBM Group'
}
