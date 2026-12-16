import { writeFileSync, readdirSync, mkdirSync, renameSync, existsSync, rmdirSync } from 'node:fs';
import { join, dirname } from 'node:path';

// 保持服务端路由不变，仅在 Pages 跳过 Worker 时由静态文件接管。
function install(dir, dest) {
  for (const entry of readdirSync(dir, {withFileTypes: true})) {
    const from = join(dir, entry.name);
    const to = join(dest, entry.name);
    if (entry.isDirectory()) install(from, to);
    else {
      if (!entry.name.endsWith('.html') || existsSync(to)) throw Error(from);
      mkdirSync(dirname(to), {recursive:true});
      renameSync(from, to);
    }
  }
  rmdirSync(dir);
}
install('dist/content-backup', 'dist');
// Astro 自动生成的排除列表有数量上限。只有博客和专题需要服务端渲染。
const include = ['', '/zh-CN', '/zh-TW', '/ja'].flatMap(prefix =>
  [prefix + '/blog', prefix + '/blog/*', prefix + '/topics/*']
);
for (const route of include.filter(path => !path.endsWith('*')).flatMap(path => [path, path.replace(/blog$/, 'topics')])) {
  if (!existsSync('dist' + route + '.html')) throw Error('缺少静态回退页 ' + route);
}
writeFileSync('dist/_routes.json', JSON.stringify({version: 1, include, exclude: []}, null, 2));
