import { defineI18n } from 'fumadocs-core/i18n';

export const i18n = defineI18n({
  defaultLanguage: 'zh',
  languages: ['zh', 'en', 'de', 'fr'],
  hideLocale: 'never',
  fallbackLanguage: null,
});

export function toHtmlLang(lang: string): string {
  return lang === 'zh' ? 'zh-CN' : lang;
}
