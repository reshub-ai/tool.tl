import { SITE_URL } from './src/config/site.ts';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import cloudflare from '@astrojs/cloudflare';
import exifcheckBlog from './src/data/exifcheck-blog.json' with { type: 'json' };

const exifcheckBlogCategoryPages = [
  `${SITE_URL}/blog?category=exifcheck`,
  `${SITE_URL}/ja/blog?category=exifcheck`,
  `${SITE_URL}/zh-CN/blog?category=exifcheck`,
  `${SITE_URL}/zh-TW/blog?category=exifcheck`,
];
const exifcheckBlogArticlePages = exifcheckBlog.map((article) =>
  `${SITE_URL}${article.locale === 'en' ? '' : `/${article.locale}`}/blog/${article.slug}`
);

export default defineConfig({
  site: SITE_URL,
  trailingSlash: 'never',
  // Pages 直接托管目录/index.html 时会补尾斜杠；文件布局与规范 URL 保持一致。
  build: { format: 'file' },
  output: 'static',
  adapter: cloudflare({
    platformProxy: {
      enabled: false,
    },
    routes: {
      extend: {
        exclude: [
          { pattern: '/pagefind/*' },
        ],
      },
    },
  }),
  integrations: [
    react(),
    sitemap({
      customPages: [...exifcheckBlogCategoryPages, ...exifcheckBlogArticlePages],
      filter: (page) => {
        if (new URL(page).pathname.startsWith('/content-backup/')) return false;
        const pathname = new URL(page).pathname.replace(/\/+$/, '') || '/';
        return !pathname.includes('/404') && pathname !== '/q';
      },
      i18n: {
        defaultLocale: 'en',
        locales: {
          en: 'en',
          'zh-CN': 'zh-Hans',
          'zh-TW': 'zh-Hant',
          ja: 'ja',
        },
      },
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'zh-CN', 'zh-TW', 'ja'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
});
