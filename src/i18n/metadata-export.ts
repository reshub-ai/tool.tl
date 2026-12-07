const en = {
  action: 'Export spreadsheet-text CSV',
  note: 'CSV is UTF-8 with a BOM. Every metadata key and value receives a visible “text: ” prefix for text viewing in spreadsheets; CSV cells are therefore not raw values. JSON keeps the reader-returned fields and values without this prefix. Neither export covers all possible metadata.',
  caution: 'Metadata can contain formula-like text. Do not remove the prefix and assume protection remains, or enable untrusted external content. Importing, saving and reopening in other software can change interpretation; this is not universal spreadsheet-safety certification. Exports may contain private metadata.',
  reference: 'Why CSV formulas need care (OWASP)',
};
export const metadataExportCopy = {
  en,
  'zh-cn': {
    action: '导出表格文本 CSV',
    note: 'CSV 使用带 BOM 的 UTF-8；所有元数据字段名和值都会加上可见的“text: ”前缀，供表格软件按文本查看，因此不是原值交换格式。JSON 保留读取器返回的字段和值，不加此 CSV 前缀；两种导出都不代表全部元数据。',
    caution: '元数据可能含公式样式文字。不要删除前缀后仍认为存在防护，也不要启用来源不明的外部内容。其他软件导入、保存及重新打开时可能改变解释方式；这不是所有表格软件的安全认证。导出文件可能包含隐私信息。',
    reference: '为什么 CSV 公式需要注意（OWASP）',
  },
  'zh-tw': {
    action: '匯出試算表文字 CSV',
    note: 'CSV 使用帶 BOM 的 UTF-8；所有中繼資料欄位名與值均加上可見的「text: 」前綴，供試算表軟體按文字查看，因此不是原值交換格式。JSON 保留讀取器返回的欄位與值，不加此前綴；兩種匯出都不代表全部中繼資料。',
    caution: '中繼資料可能包含公式樣式文字。不要刪除前綴後仍認為存在防護，也不要啟用來源不明的外部內容。其他軟體匯入、儲存與重新開啟時可能改變解釋方式；這不是所有試算表軟體的安全認證。匯出檔可能包含隱私資訊。',
    reference: '為何 CSV 公式需要注意（OWASP）',
  },
  ja: {
    action: '表計算用テキスト CSV を保存',
    note: 'CSV は BOM 付き UTF-8。すべてのメタデータのキーと値に可視の「text: 」接頭辞を付け、表計算で文字列として確認する形式にします。CSV は生値の交換形式ではありません。JSON は接頭辞なしの読み取り結果を保持しますが、どちらも全メタデータの網羅を保証しません。',
    caution: 'メタデータに数式に見える文字列が含まれる場合があります。接頭辞を削除しても保護が続くと考えたり、不明な外部コンテンツを有効にしたりしないでください。他のソフトへの取込、保存、再度開く操作で解釈は変わり得ます。全表計算ソフトの安全認証ではなく、出力は機密情報を含む場合があります。',
    reference: 'CSV の数式に注意する理由（OWASP）',
  },
};
