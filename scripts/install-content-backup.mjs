import { readdirSync, mkdirSync, renameSync, existsSync, rmdirSync } from 'node:fs';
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
