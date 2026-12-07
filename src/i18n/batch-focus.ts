export const batchFocusCopy = {
  en: {
    intro: 'Focus a batch on location, identifiers, dates or text. Failed reads remain visible as unknown, not negative results. This uses only the merged fields returned by the current reader.',
    label: 'Which returned fields need review?', all: 'No category focus', count: 'Displayed / workspace files', matched: 'Files matching category', unknown: 'Failed reads kept for review',
    empty: 'No file returned matching fields for this category. Failed reads still need review. Omission from this view does not prove the information is absent.',
    scope: 'Choosing a category exits the status filter; a status button exits category focus. This changes the list only, not files or cleanup choices. The downloaded checklist still contains ALL workspace files, including hidden file names, field names and read diagnostics; it may be sensitive.',
  },
  'zh-cn': {
    intro: '聚焦批次中的定位、标识、日期或文字字段。读取失败项始终保留为未知，不当作未返回。只依据当前读取器返回的合并字段筛选。',
    label: '优先复查哪类返回字段？', all: '不按类别聚焦', count: '显示 / 工作区文件', matched: '类别匹配文件', unknown: '保留复查的读取失败项',
    empty: '没有文件返回当前类别的匹配字段，读取失败项仍需复查。未显示在此列表中，不证明相关信息不存在。',
    scope: '选择类别会退出状态筛选；点击状态按钮会退出类别聚焦。只改变列表，不修改文件或清理选项。下载清单仍包含全部工作区文件，包括当前隐藏的文件名、字段名和读取诊断，可能涉及敏感信息。',
  },
  'zh-tw': {
    intro: '聚焦批次中的定位、識別、日期或文字欄位。讀取失敗項目一律保留為未知，不當作未傳回。僅依目前讀取器傳回的合併欄位篩選。',
    label: '優先複查哪類傳回欄位？', all: '不依類別聚焦', count: '顯示 / 工作區檔案', matched: '類別相符檔案', unknown: '保留複查的讀取失敗項目',
    empty: '沒有檔案傳回目前類別的相符欄位，讀取失敗項目仍需複查。未顯示於此清單，不證明相關資訊不存在。',
    scope: '選擇類別會退出狀態篩選；點擊狀態按鈕會退出類別聚焦。只改變清單，不修改檔案或清理選項。下載清單仍包含全部工作區檔案，包括目前隱藏的檔名、欄位名與讀取診斷，可能涉及敏感資訊。',
  },
  ja: {
    intro: '一括確認を位置情報、識別情報、日時、テキストに絞れます。読み取り失敗は不在ではなく不明として必ず残します。現在の読み取りツールが返した統合項目のみが対象です。',
    label: '優先して確認する取得項目', all: '分類で絞り込まない', count: '表示 / 作業領域のファイル', matched: '分類に一致するファイル', unknown: '確認用に残した読み取り失敗',
    empty: 'この分類に一致する項目を返したファイルはありません。読み取り失敗は引き続き確認が必要です。非表示でも情報の不在を証明しません。',
    scope: '分類を選ぶと状態の絞り込みを解除し、状態ボタンを押すと分類の絞り込みを解除します。一覧のみを変え、ファイルや削除の選択は変更しません。保存リストには作業領域の全ファイルが含まれ、非表示のファイル名、項目名、読み取り診断も含むため、取り扱いにご注意ください。',
  },
};
