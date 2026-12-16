import exifcheckArticles from '@/data/exifcheck-blog.json';

/**
 * Content API client — fetches articles, categories, etc. from content-api microservice.
 */

const CONTENT_API_BASE =
  import.meta.env.PUBLIC_CONTENT_API_BASE ||
  `${import.meta.env.PUBLIC_API_BASE || 'https://api.tool.tl'}/content`;

/** tool.tl = site_id 2 in the shared content platform */
const SITE_ID = '2';

// 线上读取超时后由中间件返回上次构建的文档，构建时允许更长的回源时间。
function readContent(url: string) {
  const edge = typeof caches !== 'undefined' && 'default' in caches;
  return fetch(url, { signal: AbortSignal.timeout(edge ? 3000 : 20000) });
}

export interface Article {
  id: number;
  slug: string;
  title: string;
  summary: string;
  content: string;
  cover_image?: string;
  category_id: number;
  category_key: string;
  category_name?: string;
  views: number;
  likes: number;
  dislikes: number;
  created_at: string;
  updated_at: string;
  locale: string;
  author?: string;
  is_migrated?: boolean;
}

const migratedArticles = exifcheckArticles as Article[];
const migratedCategoryNames: Record<string, string> = {
  en: 'EXIF Guides',
  ja: 'EXIFガイド',
  'zh-CN': 'EXIF 教程',
  'zh-TW': 'EXIF 教學',
};

export interface Category {
  id: number;
  name: string;
  slug: string;
  desc: string;
  article_count: number;
  last_updated: string | null;
}

export async function fetchArticles(
  page = 1,
  perPage = 20,
  categorySlug?: string,
  locale = 'en'
): Promise<{ articles: Article[]; total: number; pages: number }> {
  if (categorySlug === 'exifcheck') {
    const items = migratedArticles.filter((article) => article.locale === locale);
    const offset = (page - 1) * perPage;
    return {
      articles: items.slice(offset, offset + perPage),
      total: items.length,
      pages: Math.ceil(items.length / perPage),
    };
  }

  const params = new URLSearchParams({
    site_id: SITE_ID,
    limit: String(perPage),
    offset: String((page - 1) * perPage),
    lang: locale,
  });
  if (categorySlug) params.set('category', categorySlug);

  const res = await readContent(`${CONTENT_API_BASE}/api/articles?${params}`);
  if (!res.ok) throw new Error(`Articles API error: ${res.status}`);
  const json = await res.json();
  // API returns { data: [...], ok: true, total: N }
  const items = (json.data || json.articles || []).map((d: any) => ({
    id: d.id,
    slug: d.slug,
    title: d.title,
    summary: d.summary || '',
    content: d.content || '',
    cover_image: d.cover_image || d.og_image,
    category_id: d.category_id || 0,
    category_key: d.category_key || '',
    category_name: d.category_name || d.category_key || '',
    views: d.view_count ?? d.views ?? 0,
    likes: d.like_count ?? d.likes ?? 0,
    dislikes: d.dislike_count ?? d.dislikes ?? 0,
    created_at: d.created_at || '',
    updated_at: d.updated_at || d.created_at || '',
    locale,
  }));
  return {
    articles: items,
    total: json.total || 0,
    pages: Math.ceil((json.total || 0) / perPage),
  };
}

export async function fetchArticleBySlug(slug: string, locale = 'en'): Promise<Article | null> {
  const migrated = migratedArticles.find((article) => article.slug === slug && article.locale === locale);
  if (migrated) return migrated;

  const res = await readContent(`${CONTENT_API_BASE}/api/articles/${encodeURIComponent(slug)}?site_id=${SITE_ID}&lang=${locale}`);
  if (res.status === 404) {
    return migratedArticles.find((article) => article.slug === slug && article.locale === locale) || null;
  }
  if (!res.ok) throw new Error(`Article API error: ${res.status}`);
  const json = await res.json();
  const d = json.data || json;
  return {
    id: d.id,
    slug: d.slug,
    title: d.title,
    summary: d.summary || '',
    content: d.content || '',
    cover_image: d.cover_image || d.og_image,
    category_id: d.category_id || 0,
    category_key: d.category_key || '',
    category_name: d.category_name || d.category_key || '',
    views: d.view_count ?? d.views ?? 0,
    likes: d.like_count ?? d.likes ?? 0,
    dislikes: d.dislike_count ?? d.dislikes ?? 0,
    created_at: d.created_at || '',
    updated_at: d.updated_at || d.created_at || '',
    locale,
  };
}

export async function fetchCategories(locale = 'en'): Promise<Category[]> {
  const res = await readContent(`${CONTENT_API_BASE}/api/categories?site_id=${SITE_ID}&lang=${locale}`);
  if (!res.ok) throw new Error(`Categories API error: ${res.status}`);
  const json = await res.json();
  // API returns { data: [...], ok: true } with key/name/article_count
  const items = json.data || json || [];
  const categories = items.map((c: any) => ({
    id: c.id || 0,
    name: c.name || c.key || '',
    slug: c.slug || c.key || '',
    desc: c.desc || c.description || '',
    article_count: c.article_count || 0,
    last_updated: c.last_updated || null,
  }));
  if (!categories.some((category: Category) => category.slug === 'exifcheck')) {
    categories.push({
      id: -1,
      name: migratedCategoryNames[locale] || migratedCategoryNames.en,
      slug: 'exifcheck',
      desc: migratedCategoryNames[locale] || migratedCategoryNames.en,
      article_count: migratedArticles.filter((article) => article.locale === locale).length,
      last_updated: null,
    });
  }
  return categories;
}

export async function postArticleView(slug: string): Promise<void> {
  await fetch(`${CONTENT_API_BASE}/api/articles/${encodeURIComponent(slug)}/view?site_id=${SITE_ID}`, {
    method: 'POST',
  });
}

export async function postArticleLike(slug: string): Promise<void> {
  await fetch(`${CONTENT_API_BASE}/api/articles/${encodeURIComponent(slug)}/like?site_id=${SITE_ID}`, {
    method: 'POST',
  });
}

export async function postArticleDislike(slug: string): Promise<void> {
  await fetch(`${CONTENT_API_BASE}/api/articles/${encodeURIComponent(slug)}/dislike?site_id=${SITE_ID}`, {
    method: 'POST',
  });
}

/* ─── Tool Usage Statistics ───────────────────────────────── */

export async function postToolUsage(toolId: string): Promise<void> {
  try {
    await fetch(`${CONTENT_API_BASE}/api/tool-usage/${encodeURIComponent(toolId)}?site_id=${SITE_ID}`, {
      method: 'POST',
    });
  } catch {
    // Non-critical — silently ignore failures
  }
}

export interface RankedTool {
  tool_id: string;
  usage_count: number;
  recent_usage_count: number;
}

export async function fetchToolUsageRanked(limit = 6): Promise<RankedTool[]> {
  const res = await fetch(`${CONTENT_API_BASE}/api/tool-usage/ranked?site_id=${SITE_ID}&limit=${limit}`, { signal: AbortSignal.timeout(5000) });
  if (!res.ok) return [];
  const json = await res.json();
  return json.data || [];
}
