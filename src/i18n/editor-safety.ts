const en = {
  title: 'Editor checks & verified output',
  limits: 'Check actual JPEG structure, not just name or MIME. One file up to 30 MiB. Unknown EXIF tags, MakerNotes, MPF and layouts that cannot round-trip are refused, never silently replaced with empty EXIF. Use the viewer for inspection or supported selective cleanup.',
  encoding: 'New text: printable ASCII only, up to 4096 characters, without silent script conversion. Capture date: valid YYYY:MM:DD HH:mm:ss or YYYY-MM-DDTHH:mm:ss local clock value, without timezone suffix. Unedited values remain; this form does not set a timezone.',
  verified: 'Verified: supported standard tags round-trip, JPEG coding/scan bytes and non-EXIF segments preserved. Check the downloaded appearance and metadata separately.',
  remaining: 'Output still returns location-related fields:', none: 'No selected location fields returned; not a file-wide privacy check.',
  scope: 'EXIF edits do not remove XMP/IPTC, embedded/auxiliary images or visible details. Verification is not authenticity, identical-display or anonymity certification.',
  proof: 'Download editor verification record', hash: 'Coding/scan SHA-256 (before and after)', privateReport: 'File names, changed field names and an image fingerprint are included, not edited values. Keep the record private.', viewer: 'Inspect original or output in the viewer',
  errors: { size: 'Choose one non-empty file up to 30 MiB. No edited copy created.', format: 'The actual header is not JPEG. Renaming does not convert a file.', read: 'JPEG/EXIF structure could not be read for editing. No blank EXIF fallback or copy created. This alone does not prove image damage.',
    complex: 'Private/unknown tags or an unverifiable layout: editing refused to avoid silently dropping or relocating metadata. Use the viewer instead.', date: 'Enter a real date as YYYY:MM:DD HH:mm:ss or YYYY-MM-DDTHH:mm:ss, without timezone or extra characters.', gps: 'Latitude must be finite and within -90 to 90; longitude within -180 to 180. Empty values remove the corresponding EXIF coordinate.', text: 'These EXIF text fields accept printable ASCII only, up to 4096 characters. No copy generated and no silent conversion.', 'exif-size': 'Resulting EXIF exceeds the JPEG segment limit. No copy offered.', 'no-changes': 'No supported changes selected.', 'unsupported-field': 'This field cannot be edited here.', verification: 'Output verification failed. No edited download offered; source not overwritten.' },
};
export const editorSafetyCopy = {
  en,
  'zh-cn': {
    title: '编辑前检查与输出验证', limits: '检查实际 JPEG 结构，不只看文件名或 MIME；单文件上限 30 MiB。未知 EXIF 标签、MakerNote、MPF 及无法完整回写核对的结构会拒绝编辑，不静默清空重建。可到查看器只读检查或使用支持的定向清理。',
    encoding: '新写入文字仅支持可打印 ASCII，最多 4096 字符，不擅自转换其他文字。拍摄日期使用有效的 YYYY:MM:DD HH:mm:ss 或 YYYY-MM-DDTHH:mm:ss 本地钟表值，不带时区后缀；未编辑的值保留，此表单不设置时区。',
    verified: '已验证：支持的标准标签回读一致，JPEG 编码 / 扫描字节及非 EXIF 数据段保留。仍请另外检查下载后的显示和元数据。', remaining: '副本仍返回这些定位相关字段：', none: '未返回选定定位字段；这不是全文件隐私检查。', scope: '编辑 EXIF 不会删除 XMP/IPTC、内嵌 / 辅助图像或可见画面信息。验证不等于真伪认证、显示完全相同或匿名保证。',
    proof: '下载编辑验证记录', hash: '编码 / 扫描 SHA-256（处理前后）', privateReport: '记录包含文件名、修改字段名和图像指纹，不含编辑后的元数据值，请妥善保管。', viewer: '在查看器复查原件或副本',
    errors: { size: '请选择一个非空且不超过 30 MiB 的文件，未生成编辑副本。', format: '实际文件头不是 JPEG；修改后缀不会转换图片格式。', read: '未能读取可供编辑的 JPEG / EXIF 结构；未清空重建 EXIF，也未生成编辑副本。不能据此认定图片损坏。', complex: '此文件包含私有 / 未知标签，或当前写入器无法验证的结构。为避免静默丢失或移动元数据，已拒绝编辑；可到查看器只读检查。', date: '请输入真实日历日期：YYYY:MM:DD HH:mm:ss 或 YYYY-MM-DDTHH:mm:ss，不带时区或额外字符。', gps: '纬度须为 -90 至 90、经度须为 -180 至 180 的有限数字；留空删除对应 EXIF 坐标。', text: '这些 EXIF 文字字段目前仅支持可打印 ASCII，最多 4096 字符；未生成副本，也未擅自转换其他文字。', 'exif-size': '结果 EXIF 超出 JPEG 数据段上限，未提供编辑副本。', 'no-changes': '尚未选择支持的修改。', 'unsupported-field': '此处不能编辑该字段。', verification: '输出验证未通过，未提供编辑下载，原件未被覆盖。' },
  },
  'zh-tw': {
    title: '編輯前檢查與輸出驗證', limits: '檢查實際 JPEG 結構，不只看檔名或 MIME；單檔上限 30 MiB。未知 EXIF 標籤、MakerNote、MPF 及無法完整回寫核對的結構會拒絕編輯，不暗中清空重建。可到檢視器唯讀檢查或使用支援的定向清理。',
    encoding: '新寫入文字僅支援可列印 ASCII，最多 4096 字元，不擅自轉換其他文字。拍攝日期使用有效的 YYYY:MM:DD HH:mm:ss 或 YYYY-MM-DDTHH:mm:ss 當地鐘錶值，不帶時區後綴；未編輯的值保留，此表單不設定時區。',
    verified: '已驗證：支援的標準標籤回讀一致，JPEG 編碼 / 掃描位元組及非 EXIF 區段保留。仍請另外檢查下載後的顯示與中繼資料。', remaining: '副本仍返回這些定位相關欄位：', none: '未返回選定定位欄位；這不是全檔案隱私檢查。', scope: '編輯 EXIF 不會刪除 XMP/IPTC、內嵌 / 輔助影像或可見畫面資訊。驗證不等於真偽認證、顯示完全相同或匿名保證。',
    proof: '下載編輯驗證紀錄', hash: '編碼 / 掃描 SHA-256（處理前後）', privateReport: '紀錄包含檔名、修改欄位名與影像指紋，不含編輯後的中繼資料值，請妥善保管。', viewer: '在檢視器複查原件或副本',
    errors: { size: '請選擇一個非空且不超過 30 MiB 的檔案，未產生編輯副本。', format: '實際檔頭不是 JPEG；修改副檔名不會轉換圖片格式。', read: '未能讀取可供編輯的 JPEG / EXIF 結構；未清空重建 EXIF，也未產生編輯副本。不能據此認定圖片損壞。', complex: '此檔案包含私有 / 未知標籤，或目前寫入器無法驗證的結構。為避免暗中丟失或移動中繼資料，已拒絕編輯；可到檢視器唯讀檢查。', date: '請輸入真實日曆日期：YYYY:MM:DD HH:mm:ss 或 YYYY-MM-DDTHH:mm:ss，不帶時區或額外字元。', gps: '緯度須為 -90 至 90、經度須為 -180 至 180 的有限數字；留空刪除對應 EXIF 座標。', text: '這些 EXIF 文字欄位目前僅支援可列印 ASCII，最多 4096 字元；未產生副本，也未擅自轉換其他文字。', 'exif-size': '結果 EXIF 超出 JPEG 區段上限，不提供編輯副本。', 'no-changes': '尚未選擇支援的修改。', 'unsupported-field': '此處不能編輯該欄位。', verification: '輸出驗證未通過，不提供編輯下載，原件未被覆寫。' },
  },
  ja: {
    title: '編集前の検査と出力検証', limits: '名前や MIME ではなく JPEG の実構造を検査します。最大30 MiB。不明 EXIF タグ、MakerNote、MPF、往復検証できない構造は拒否し、空の EXIF に再構築しません。ビューアでの読み取りや対応する選択削除を利用できます。',
    encoding: '新しい文字列は印字可能 ASCII のみ、最大4096文字。他の文字への無断変換はしません。撮影日時は有効な YYYY:MM:DD HH:mm:ss または YYYY-MM-DDTHH:mm:ss の現地時刻で、時差の接尾辞は不可。未編集値は保持し、時差は設定しません。',
    verified: '検証済み：対応標準タグの再読込が一致し、JPEG 符号化 / スキャンと EXIF 以外のセグメントを保持。保存後の表示とメタデータも別途確認してください。', remaining: '出力に次の位置関連項目が残っています：', none: '選択位置項目は返されませんでした。ファイル全体のプライバシー検査ではありません。', scope: 'EXIF 編集は XMP/IPTC、埋め込み / 補助画像、可視情報を削除しません。検証は真偽、同一表示、匿名性の認証ではありません。',
    proof: '編集検証記録を保存', hash: '符号化 / スキャン SHA-256（前後）', privateReport: '記録はファイル名、変更項目名、画像の指紋を含みますが、変更後の値は含みません。非公開で保管してください。', viewer: '元ファイルやコピーをビューアで確認',
    errors: { size: '空でない30 MiB以内のファイルを1つ選んでください。コピーは未作成です。', format: '実際のヘッダーは JPEG ではありません。拡張子変更は形式変換ではありません。', read: '編集可能な JPEG / EXIF 構造を読めませんでした。空の EXIF に再構築せずコピーも未作成です。破損は断定できません。', complex: '独自 / 不明タグ、または検証できない構造です。情報の消失や移動を避けるため編集を拒否しました。ビューアで確認できます。', date: '実在する日時を YYYY:MM:DD HH:mm:ss または YYYY-MM-DDTHH:mm:ss で入力し、時差や余分な文字は付けないでください。', gps: '緯度は -90〜90、経度は -180〜180 の有限数。空欄は対応 EXIF 座標を削除します。', text: 'この EXIF 文字列欄は印字可能 ASCII のみ、最大4096文字。コピーは未作成で、他の文字を無断変換しません。', 'exif-size': '出力 EXIF が JPEG セグメント上限を超えます。コピーは提供しません。', 'no-changes': '対応する変更が未選択です。', 'unsupported-field': 'この項目はここでは編集できません。', verification: '出力検証に失敗しました。編集ダウンロードは提供せず、元ファイルは上書きしていません。' },
  },
};
