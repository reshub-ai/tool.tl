export const removerSafetyCopy = {
  en: {
    limits: 'Local limits: 20 input files, 30 MiB per input or output, 150 MiB for originals and copies together, and 40 megapixels per re-encode. Pixel checks occur after browser decoding, not as a hard decoding-memory limit. Clear or leave the page to release previews; immediate memory reclamation is not guaranteed.',
    limitError: 'This batch or output exceeds the local file/byte limits. No over-limit preview was added. Use fewer or smaller files; originals are unchanged.',
    zipError: 'The ZIP could not be prepared. Existing copies remain available for individual download.',
    quality: 'Quality applies to the next copies you generate, not to already completed downloads.',
  },
  'zh-cn': {
    limits: '本地上限：20 个输入文件，单个输入或副本 30 MiB，原件与副本合计 150 MiB，每次重新编码最多 4000 万像素。像素检查在浏览器解码后进行，不是解码内存的硬上限。清空或离开页面释放预览引用，不保证内存立即回收。',
    limitError: '这批文件或输出超出本地数量/大小限制，未添加超限预览。请减少文件或缩小图片，原件未修改。',
    zipError: '无法准备 ZIP，已生成的副本仍可逐个下载。',
    quality: '质量只用于接下来生成的副本，不会自动重做已完成的下载。',
  },
  'zh-tw': {
    limits: '本機上限：20 個輸入檔案，單一輸入或副本 30 MiB，原件與副本合計 150 MiB，每次重新編碼最多 4000 萬像素。像素檢查在瀏覽器解碼後進行，不是解碼記憶體的硬上限。清空或離開頁面會釋放預覽參照，不保證記憶體立即回收。',
    limitError: '這批檔案或輸出超過本機數量/大小限制，未加入超限預覽。請減少檔案或縮小圖片，原件未修改。',
    zipError: '無法準備 ZIP，已產生的副本仍可逐一下載。',
    quality: '品質僅用於接下來產生的副本，不會自動重做已完成的下載。',
  },
  ja: {
    limits: '端末内の上限：入力20ファイル、各入力・出力30 MiB、元ファイルとコピーの合計150 MiB、再エンコード4000万画素。画素数はブラウザーのデコード後に確認し、デコード時のメモリ上限ではありません。クリアやページ移動でプレビュー参照を解放しますが、即時のメモリ回収は保証しません。',
    limitError: '入力または出力が端末内の件数・サイズ上限を超えています。上限超過のプレビューは追加していません。ファイル数や寸法を減らしてください。元ファイルは変更していません。',
    zipError: 'ZIP を作成できませんでした。作成済みコピーは個別に保存できます。',
    quality: '品質は次に作成するコピーに適用し、作成済みのダウンロードを自動で作り直しません。',
  },
};
