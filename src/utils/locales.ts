export const LOCALES = {
  en: { label: 'English', htmlLang: 'en', flag: '🇬🇧' },
  ja: { label: '日本語', htmlLang: 'ja', flag: '🇯🇵' },
  'zh-cn': { label: '简体中文', htmlLang: 'zh-CN', flag: '🇨🇳' },
  'zh-tw': { label: '繁體中文', htmlLang: 'zh-TW', flag: '🇹🇼' },
} as const;

export const DEFAULT_LOCALE = 'en';
export type Locale = keyof typeof LOCALES;
export const SUPPORTED_LOCALES = Object.keys(LOCALES) as Locale[];

export function getHtmlLang(locale: string): string {
  return LOCALES[locale as Locale]?.htmlLang ?? 'en';
}

export function isValidLocale(locale: string): locale is Locale {
  return locale in LOCALES;
}
