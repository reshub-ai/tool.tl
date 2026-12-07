import en from '../i18n/en.json';
import ja from '../i18n/ja.json';
import zhCN from '../i18n/zh-cn.json';
import zhTW from '../i18n/zh-tw.json';
import { SUPPORTED_LOCALES, DEFAULT_LOCALE } from './locales';

type NestedRecord = { [key: string]: string | string[] | NestedRecord | NestedRecord[] };

const translations: Record<string, NestedRecord> = {
  en,
  ja,
  'zh-cn': zhCN,
  'zh-tw': zhTW,
};

function getNestedValue(obj: NestedRecord, path: string): unknown {
  return path.split('.').reduce<unknown>((current, key) => {
    if (current && typeof current === 'object' && !Array.isArray(current)) {
      return (current as NestedRecord)[key];
    }
    return undefined;
  }, obj);
}

export function t(key: string, locale: string = DEFAULT_LOCALE, params?: Record<string, string | number>): string {
  const lang = translations[locale] || translations[DEFAULT_LOCALE];
  let value = getNestedValue(lang, key);

  // Fallback to English if key not found in current locale
  if (value === undefined && locale !== DEFAULT_LOCALE) {
    value = getNestedValue(translations[DEFAULT_LOCALE], key);
  }

  if (typeof value !== 'string') {
    return key;
  }

  if (!params) return value;

  return Object.entries(params).reduce<string>(
    (str, [k, v]) => str.replace(`{${k}}`, String(v)),
    value
  );
}

export function tArray(key: string, locale: string = DEFAULT_LOCALE): unknown[] {
  const lang = translations[locale] || translations[DEFAULT_LOCALE];
  let value = getNestedValue(lang, key);

  if (!Array.isArray(value) && locale !== DEFAULT_LOCALE) {
    value = getNestedValue(translations[DEFAULT_LOCALE], key);
  }

  return Array.isArray(value) ? value : [];
}

export function getLocaleFromUrl(url: URL): string {
  const [, locale] = url.pathname.split('/');
  if (locale && SUPPORTED_LOCALES.includes(locale as never)) return locale;
  return DEFAULT_LOCALE;
}

export function localePath(path: string, locale: string = DEFAULT_LOCALE): string {
  const full = `/${locale}${path}`;
  // Ensure trailing slash to match Cloudflare Pages URL normalization
  return full.endsWith('/') ? full : `${full}/`;
}
