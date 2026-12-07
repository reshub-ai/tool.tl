import { createMarkdownProcessor, parseFrontmatter } from '@astrojs/markdown-remark';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const sourceDir = path.resolve('src/migrated/exifcheck-blog');
const outputFile = path.resolve('src/data/exifcheck-blog.json');
const localeMap = { en: 'en', ja: 'ja', 'zh-cn': 'zh-CN', 'zh-tw': 'zh-TW' };
const aliases = {
  'best-exif-viewer-tools-comparison': 'check-hidden-personal-data-photos',
  'best-exif-editor-software-2026': 'fix-wrong-photo-dates-gps-metadata',
  'how-to-batch-remove-metadata-on-windows': 'how-to-remove-exif-data',
  'protecting-your-kids-privacy-online-photos': 'how-to-remove-exif-data',
  'exif-data-for-real-estate-listings': 'how-to-remove-exif-data',
  'sell-online-safely-remove-photo-location': 'how-to-remove-exif-data',
  'remove-gps-from-email-photos': 'how-to-remove-exif-data',
  'android-vs-iphone-photo-privacy': 'check-hidden-personal-data-photos',
  'future-of-photo-privacy-ai': 'what-is-exif-data',
  'how-to-detect-phone-gps-photos': 'check-hidden-personal-data-photos',
  'how-to-view-exif-on-iphone-without-apps': 'check-hidden-personal-data-photos',
  'metadata-vs-content': 'what-is-exif-data',
  'exif-data-guide-photographers': 'what-is-exif-data',
  'privacy-first-photography-workflow': 'how-to-remove-exif-data',
  'top-5-privacy-tips-2026': 'check-hidden-personal-data-photos',
  'recovering-missing-photo-dates-exif': 'fix-wrong-photo-dates-gps-metadata',
};
function targetPath(sourcePath, fallbackLocale) {
  const suffixMatch = sourcePath.match(/^([^?#]*)([?#].*)?$/);
  const pathname = suffixMatch?.[1] || sourcePath;
  const suffix = suffixMatch?.[2] || '';
  let m = pathname.match(/^\/(en|ja|zh-cn|zh-tw)\/blog\/([^/?#]+)\/?$/i);
  if (m) {
    const slug = aliases[m[2]] || m[2];
    return ((localeMap[m[1].toLowerCase()] === 'en' ? '' : `/${localeMap[m[1].toLowerCase()]}`) + `/blog/${slug}`) + suffix;
  }
  m = pathname.match(/^\/(en|ja|zh-cn|zh-tw)\/tools\/exif-(viewer|remover|editor)\/?$/i);
  if (m) {
    const locale = localeMap[m[1].toLowerCase()];
    return (locale === 'en' ? '' : `/${locale}`) + `/exif-${m[2].toLowerCase()}` + suffix;
  }
  m = pathname.match(/^\/(en|ja|zh-cn|zh-tw)\/(lab\/metadata-check|camera-guides)\/?$/i);
  if (m) {
    const locale = localeMap[m[1].toLowerCase()];
    return (locale === 'en' ? '' : `/${locale}`) + '/exif-viewer' + suffix;
  }
  m = pathname.match(/^\/(en|ja|zh-cn|zh-tw)\/(about|contact|privacy-policy|terms-of-service)\/?$/i);
  if (m) {
    const locale = localeMap[m[1].toLowerCase()];
    const page = { about: 'about', contact: 'contact', 'privacy-policy': 'privacy', 'terms-of-service': 'terms' }[m[2].toLowerCase()];
    return (locale === 'en' ? '' : `/${locale}`) + `/${page}` + suffix;
  }
  m = pathname.match(/^\/(en|ja|zh-cn|zh-tw)\/?$/i);
  if (m) {
    const locale = localeMap[m[1].toLowerCase()];
    return (locale === 'en' ? '/' : `/${locale}`) + suffix;
  }
  return sourcePath;
}
const processor = await createMarkdownProcessor();
const entries = [];
for (const filename of (await readdir(sourceDir)).filter((name) => name.endsWith('.md')).sort()) {
  const raw = await readFile(path.join(sourceDir, filename), 'utf8');
  const { frontmatter: fm, content } = parseFrontmatter(raw);
  const stem = filename.slice(0, -3);
  const match = stem.match(/^(.*?)(?:-(ja|zh-cn|zh-tw))?$/);
  const slug = match[1];
  const sourceLocale = match[2] || 'en';
  const locale = localeMap[sourceLocale];
  if (!locale) throw new Error(`Unknown locale in ${filename}`);
  let markdown = content.trim();
  markdown = markdown.replace(/\]\(([^)\s]+)([^)]*)\)/g, (full, href, tail) => {
    try {
      if (/^https?:\/\/(?:www\.)?exifcheck\.com/i.test(href)) {
        const url = new URL(href);
        const rewritten = targetPath(url.pathname, sourceLocale);
        if (rewritten === url.pathname) return `](https://www.tool.tl${url.pathname}${url.search}${url.hash}${tail})`;
        return `](${rewritten}${url.search}${url.hash}${tail})`;
      }
      if (href.startsWith('/')) return `](${targetPath(href, sourceLocale)}${tail})`;
    } catch {}
    return full;
  });
  markdown = markdown.replace(/\bExifCheck(?:\.com)?\b/gi, 'tool.tl');
  const rendered = await processor.render(markdown);
  const html = rendered.code.replace(/(href|src)="([^"]+)"/g, (full, attr, value) => {
    try {
      if (/^(?:https?:\/\/)?(?:www\.)?exifcheck\.com/i.test(value)) {
        const url = new URL(value, 'https://www.exifcheck.com');
        const mapped = targetPath(url.pathname, sourceLocale);
        const prefix = url.pathname === '/' ? 'https://www.tool.tl' : '';
        return `${attr}="${prefix}${mapped}${url.search}${url.hash}"`;
      }
      if (value.startsWith('/')) {
        const url = new URL(value, 'https://www.exifcheck.com');
        const mapped = targetPath(url.pathname, sourceLocale);
        return `${attr}="${mapped}${url.search}${url.hash}"`;
      }
    } catch {}
    return full;
  });
  const date = fm.date instanceof Date ? fm.date.toISOString().slice(0, 10) : String(fm.date || '2025-01-01').slice(0, 10);
  const updated = fm.updated instanceof Date ? fm.updated.toISOString().slice(0, 10) : String(fm.updated || date).slice(0, 10);
  const categoryName = { en: 'EXIF Guides', ja: 'EXIFガイド', 'zh-CN': 'EXIF 教程', 'zh-TW': 'EXIF 教學' }[locale];
  const author = locale === 'en' ? 'tool.tl Editorial Team' : locale === 'ja' ? 'tool.tl 編集チーム' : locale === 'zh-CN' ? 'tool.tl 编辑团队' : 'tool.tl 編輯團隊';
  entries.push({
    id: -entries.length - 1,
    slug,
    locale,
    title: String(fm.title || slug).replace(/\bExifCheck(?:\.com)?\b/gi, 'tool.tl'),
    summary: String(fm.description || '').replace(/\bExifCheck(?:\.com)?\b/gi, 'tool.tl'),
    content: html,
    cover_image: undefined,
    category_id: -1,
    category_key: 'exifcheck',
    category_name: categoryName,
    views: 0,
    likes: 0,
    dislikes: 0,
    created_at: date,
    updated_at: updated,
    author,
    is_migrated: true,
  });
}
await writeFile(outputFile, `${JSON.stringify(entries, null, 2)}\n`);
console.log(`Generated ${entries.length} localized articles at ${outputFile}`);
