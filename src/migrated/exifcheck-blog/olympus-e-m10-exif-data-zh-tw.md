---
title: "如何查看 Olympus E-M10 相機的 EXIF 資料"
description: "檢查 Olympus E-M10 原始 JPEG，區分機身世代，比對原圖與匯出圖欄位，並了解 ORF 處理限制。"
date: "2026-03-21"
updated: "2026-10-28"
author: "ExifCheck Team"
tags: ["olympus", "e-m10", "exif", "相機", "中繼資料"]
locale: "zh-tw"
---

## 先確認 E-M10 的世代與檔案類型

本文說明如何檢查 **Olympus OM-D E-M10 的原始 JPEG**。Mark II、Mark III 及後續機身是不同機型，請核對 Model 與對應說明書，不要假定各代欄位相同。現已補充[公開來源 E-M10 檔案報告](/zh-tw/lab/metadata-check/#camera-file-olympus-e-m10)：一份獲授權檔案實際傳回 Model E-M10、1/100 秒、f/3.5、ISO 200 與 17 mm。來源檔案與精簡中繼資料副本分別記錄結果；並非本站自行拍攝，也不代表整款機型相容性認證。

初代 E-M10 說明書介紹了副檔名為 ORF 的 RAW 檔案及 RAW+JPEG 記錄方式。如果有同一次拍攝的成對檔案，網頁檢查先用 JPEG，原始 ORF 留作備份。本網頁尚未驗證 ORF 解析流程，把副檔名改成 JPG 也不會轉換格式。

<p>
  <a href="/zh-tw/tools/exif-viewer/" style="display:inline-block;padding:12px 20px;border-radius:12px;background:#0f62fe;color:#fff;text-decoration:none;font-weight:700;">檢查原始 JPEG 中繼資料</a>
</p>

## 逐步檢查 JPEG

1. 從記憶卡複製照片，另留一份不做修改的原檔。
2. 開啟檢視器並選擇 JPEG，在機身欄位中檢查 Make、Model 及可讀取的鏡頭資訊。
3. 把曝光時間、光圈和 ISO 一起看，不能只憑快門時間解釋雜訊或清晰度。
4. 將拍攝時間與實際記憶、相機時鐘比對；這個時間不一定是 UTC。
5. 匯出 JSON，保留目前讀取器傳回的欄位。缺少資訊可能與檔案有關，也可能是解析能力限制。

## E-M10 參數檢查表

下列數值只是欄位閱讀範例，不是真實 E-M10 樣本的實測資料。

| 欄位 | 如何閱讀 | 注意事項 |
| --- | --- | --- |
| Make / Model | 核對品牌與具體世代 | 中繼資料可修改，不能證明照片來源 |
| LensModel | 與實際使用的鏡頭比對 | 沒有鏡頭名不等於沒裝鏡頭 |
| ExposureTime | 例如 1/125 秒，表示單次曝光時間 | 不是快門累積次數 |
| FNumber / ISO | 一起回顧光圈與感光度 | 不能只靠這些值判斷畫質 |
| FocalLength | 查看記錄的毫米焦距 | 不要與 35mm 等效焦距欄位混用 |
| DateTimeOriginal | 查看相機記錄的拍攝時間 | 相機時鐘及缺少的時區資訊會影響解讀 |
| Orientation | 檢查顯示旋轉方向 | 與機身型號、曝光設定無關 |
| Software | 查看韌體或軟體標識 | 欄位存在不能證明照片做過後製 |
| MakerNote | 檢查讀取器傳回的廠商資料 | 原始位元組不等於已驗證的累積快門數 |

## 比對原圖與匯出圖

先讀取原始 JPEG，再讀取修圖軟體匯出的副本。分別匯出 JSON，並比對 Model、DateTimeOriginal、鏡頭、GPS 和 Software。兩份報告請使用不同名稱，避免混淆。

某欄位只在原圖中出現，表示兩個檔案的結果有差異，不能單憑這一點斷定變化原因。如果兩份報告都缺少某欄位，也不要認定相機從未記錄它：可以換一個讀取器，區分檔案本身與解析器的限制。EXIF 不是照片真實性證書。

需要讀取 ORF 或交叉檢查時，可使用本機中繼資料工具。安裝 [ExifTool](https://exiftool.org/) 後，下列命令只讀取指定檔案：

```sh
exiftool -a -G1 -s "photo.ORF"
```

## 公開分享前再次檢查

檢查實際的 GPS、序號、作者和時間欄位，不要因為是專用相機就預設沒有隱私資料。需要清理時，對副本使用[中繼資料移除工具](/zh-tw/tools/exif-remover/)，下載後再用檢視器複查。JPEG 清理會重新編碼，請保留原檔。照片畫面中的人臉、門牌和地點不會隨中繼資料一起消失。

## 參考與能力範圍

記錄格式請參考[初代 E-M10 官方說明書](https://download.omsystem.com/pages/inst/em10/manual_em10_ENU.pdf)，本機命令請參考 [ExifTool 讀取文件](https://exiftool.org/exiftool_pod.html)。本文不宣稱已驗證網頁 ORF 支援、全部廠商欄位解碼或累積快門次數偵測。
