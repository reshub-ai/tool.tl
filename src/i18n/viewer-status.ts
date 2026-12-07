export const viewerStatus = {
  en: {
    failure: 'This file could not be parsed. An unreadable result is not evidence that metadata is absent. Try the original JPEG or an independent reader.',
    empty: 'This reader returned no fields. The file may contain unsupported data; this is not a privacy certificate.',
    verificationUnavailable: 'Image re-encoded; metadata verification unavailable. Check the download with a reader that supports this file.',
  },
  'zh-cn': {
    failure: '此文件解析失败。无法读取不代表没有元数据，请使用原始 JPEG 或另一款读取器复核。',
    empty: '本读取器没有返回字段。文件仍可能包含不支持的数据，这不是隐私安全证明。',
    verificationUnavailable: '图片已重新编码，但元数据复查不可用。请用支持此文件的读取器检查下载结果。',
  },
  'zh-tw': {
    failure: '此檔案解析失敗。無法讀取不代表沒有中繼資料，請使用原始 JPEG 或另一款讀取器複核。',
    empty: '本讀取器沒有傳回欄位。檔案仍可能包含不支援的資料，這不是隱私安全證明。',
    verificationUnavailable: '圖片已重新編碼，但中繼資料複查無法使用。請用支援此檔案的讀取器檢查下載結果。',
  },
  ja: {
    failure: 'ファイルを解析できませんでした。読み取れないことはメタデータがない証拠ではありません。元の JPEG や別のツールで確認してください。',
    empty: 'この読み取りでは項目を取得できませんでした。未対応のデータが含まれる場合があり、プライバシーの保証にはなりません。',
    verificationUnavailable: '画像は再エンコードしましたが、メタデータを再確認できません。対応する別のツールでダウンロード結果を確認してください。',
  },
};
