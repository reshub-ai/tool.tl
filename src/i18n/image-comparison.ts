const en = {
  title: 'Image and file-size comparison', intro: 'Compare decoded dimensions, exact file sizes and synchronized close-ups of the two selected files.',
  before: 'Original image', after: 'Sharing-copy image', dimensions: 'Displayed dimensions', bytes: 'File size', change: 'Copy size minus original',
  loading: 'Waiting for image decoding…', failed: 'This browser could not display this image. Dimensions and close-up are unavailable; this does not determine whether metadata exists.',
  zoom: 'Shared zoom', x: 'Horizontal focus', y: 'Vertical focus', reset: 'Reset view', unknown: 'Unavailable',
  limits: '100% means one decoded image pixel per CSS pixel, not per physical screen pixel. Both views use the same relative focus. If dimensions or cropping differ, matching percentages do not guarantee matching subjects. Browser decoding, color management and scaling affect the preview. This is a visual comparison, not a quality score or proof of identical pixels. Animated images may play independently; this is not a frame-by-frame comparison.',
};
export const imageComparisonCopy = {
  en,
  'zh-cn': {
    title: '画面与文件体积对照', intro: '对照所选两个文件的实际解码尺寸、精确文件大小，并同步放大查看局部画面。',
    before: '原件画面', after: '分享副本画面', dimensions: '显示尺寸', bytes: '文件大小', change: '副本大小减去原件',
    loading: '等待浏览器解码图片…', failed: '此浏览器无法显示这张图片，无法提供尺寸与局部画面；这不代表元数据不存在。',
    zoom: '同步缩放', x: '水平查看位置', y: '垂直查看位置', reset: '重置视图', unknown: '不可用',
    limits: '100% 表示一个解码图像像素对应一个 CSS 像素，不是屏幕物理像素。两侧按相同比例定位；尺寸或裁剪不同时，相同百分比不保证对应同一景物。浏览器解码、色彩管理与缩放会影响预览。这是目视对照，不是画质评分，也不证明像素完全一致。动画可能独立播放，不属于逐帧对比。',
  },
  'zh-tw': {
    title: '畫面與檔案大小比較', intro: '比較所選兩個檔案的實際解碼尺寸、精確檔案大小，並同步放大查看局部畫面。',
    before: '原件畫面', after: '分享副本畫面', dimensions: '顯示尺寸', bytes: '檔案大小', change: '副本大小減去原件',
    loading: '等待瀏覽器解碼圖片…', failed: '此瀏覽器無法顯示此圖片，無法提供尺寸與局部畫面；不代表中繼資料不存在。',
    zoom: '同步縮放', x: '水平查看位置', y: '垂直查看位置', reset: '重設視圖', unknown: '無法取得',
    limits: '100% 表示一個解碼影像像素對應一個 CSS 像素，並非螢幕實體像素。兩側按相同比例定位；尺寸或裁切不同時，相同百分比不保證對應同一景物。瀏覽器解碼、色彩管理與縮放會影響預覽。這是目視比較，不是畫質評分，亦不能證明像素完全一致。動畫可能獨立播放，並非逐格比較。',
  },
  ja: {
    title: '画像とファイルサイズの比較', intro: '選択した2ファイルのデコード後の寸法、正確なファイルサイズ、同じ位置の拡大表示を比較します。',
    before: '元の画像', after: '共有用コピーの画像', dimensions: '表示寸法', bytes: 'ファイルサイズ', change: 'コピーから元のサイズを引いた差',
    loading: 'ブラウザーでのデコード待ち…', failed: 'このブラウザーでは画像を表示できず、寸法と拡大表示は利用できません。メタデータの有無を示すものではありません。',
    zoom: '共通の拡大率', x: '横方向の表示位置', y: '縦方向の表示位置', reset: '表示をリセット', unknown: '取得不可',
    limits: '100% はデコード後の1画像ピクセルが1 CSS ピクセルに対応し、画面の物理ピクセルとは異なります。左右は同じ相対位置を表示します。寸法や切り抜きが異なると、同じ割合でも被写体が一致するとは限りません。ブラウザーのデコード、色管理、拡大縮小は表示に影響します。目視比較であり、画質スコアや画素一致の証明ではありません。アニメーションは別々に再生される場合があり、フレーム単位の比較ではありません。',
  },
};
