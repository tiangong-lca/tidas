export {
  baiduVerificationMetadata,
  breadcrumbJsonLd,
  breadcrumbTrail,
  classifyPageDescription,
  defaultLanguage,
  headOtherMetadata,
  homePath,
  languageAlternates,
  localeMetadata,
  locales,
  maximumPageDescriptionLength,
  organizationId,
  pageDescription,
  serializeJsonLd,
  siteDescription,
  siteOrigin,
  techArticleJsonLd,
  toHrefLang,
  websiteJsonLd,
  withTrailingSlash,
} from '@/lib/seo-policy.mjs';

export function pageImagePath(lang: string, slugs: string[]): string {
  return `/${['og', lang, 'docs', ...slugs, 'image.png'].filter(Boolean).join('/')}`;
}
