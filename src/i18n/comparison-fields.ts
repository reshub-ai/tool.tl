export const comparisonFieldsCopy = {
  en: {
    intro: 'Find comparison rows by change state and original or localized field name. Search matches names only, not metadata values; it stays in this page, not in URLs or saved settings.',
    search: 'Find comparison fields (names only)', placeholder: 'For example: GPSLatitude, author, or date',
    status: 'Comparison rows to display', reset: 'Reset comparison filters', count: 'Displayed / all compared fields', working: 'Filtering comparison rows…',
    empty: 'No rows match these name and status filters. Try all states or reset the filters. This does not prove information is absent or removed.',
    scope: 'Filters do not change the totals above, the review prompts or either report. Reports still cover all compared fields of the current pair; the full report may include private values hidden from this view.',
    options: { changes: 'Changes only', all: 'All states', removed: 'No longer returned', changed: 'Changed', added: 'Newly returned', unchanged: 'Unchanged' },
  },
  'zh-cn': {
    intro: '按变化状态及原始键名或中文字段名查找对比行。搜索只匹配字段名，不匹配元数据值；仅留在本页，不写入网址或保存的设置。',
    search: '查找对比字段（仅字段名）', placeholder: '例如：GPSLatitude、作者或日期',
    status: '显示哪些对比行', reset: '重置对比筛选', count: '显示 / 全部对比字段', working: '正在筛选对比行…',
    empty: '没有符合当前字段名和状态条件的对比行。可选全部状态或重置筛选；这不证明信息不存在或已删除。',
    scope: '筛选不改变上方计数、待复查提示或两种报告。报告仍覆盖当前配对的全部对比字段；完整报告可能包含当前未显示的隐私值。',
    options: { changes: '仅变化', all: '全部状态', removed: '不再返回', changed: '已变化', added: '新增返回', unchanged: '未变化' },
  },
  'zh-tw': {
    intro: '依變更狀態及原始鍵名或中文欄位名查找比較列。搜尋只比對欄位名，不比對中繼資料值；僅留於本頁，不寫入網址或儲存的設定。',
    search: '查找比較欄位（僅欄位名）', placeholder: '例如：GPSLatitude、作者或日期',
    status: '顯示哪些比較列', reset: '重設比較篩選', count: '顯示 / 全部比較欄位', working: '正在篩選比較列…',
    empty: '沒有符合目前欄位名與狀態條件的比較列。可選所有狀態或重設篩選；這不證明資訊不存在或已刪除。',
    scope: '篩選不改變上方計數、待複核提示或兩種報告。報告仍涵蓋目前配對的全部比較欄位；完整報告可能包含目前未顯示的隱私值。',
    options: { changes: '僅變更', all: '所有狀態', removed: '不再傳回', changed: '已變更', added: '新增傳回', unchanged: '未變更' },
  },
  ja: {
    intro: '変更状態と元のキーまたは日本語の項目名で比較行を探せます。検索対象は項目名のみで、メタデータの値ではありません。検索はページ内に留まり、URL や保存設定に書き込みません。',
    search: '比較項目を検索（項目名のみ）', placeholder: '例：GPSLatitude、作者、日時',
    status: '表示する比較行', reset: '比較の絞り込みをリセット', count: '表示 / 比較した全項目', working: '比較行を絞り込み中…',
    empty: 'この項目名と状態に一致する比較行はありません。全状態を選ぶか絞り込みをリセットしてください。情報の不在や削除の証明ではありません。',
    scope: '絞り込みは上の合計、確認対象の一覧、どちらのレポートも変更しません。レポートは現在のペアの比較項目全体を含み、完全版には非表示の非公開値も含まれる場合があります。',
    options: { changes: '変更のみ', all: 'すべての状態', removed: '取得されなくなった項目', changed: '変更あり', added: '新たに取得した項目', unchanged: '変更なし' },
  },
};
