---
title: "Sony A7M4 快門資訊：網頁能讀取什麼，有哪些限制"
description: "區分 Sony A7M4 的快門速度與累積次數，了解網頁解析限制，並使用唯讀 ExifTool 流程核對原始檔。"
date: "2026-03-21"
updated: "2026-10-28"
author: "ExifCheck Team"
tags: ["sony", "a7m4", "快門數", "exif", "相機"]
locale: "zh-tw"
---

## 這個頁面能查出 A7M4 的累積快門數嗎

**ExifCheck 目前沒有經過驗證的 Sony A7M4 專用快門計數解碼器。** 顯示 MakerNote 不等於解出機械快門累積次數。現已補充[公開來源 ILCE-7M4 檔案報告](/zh-tw/lab/metadata-check/#camera-file-sony-a7-iv)：來源檔案傳回 59 個欄位，包括 1/100 秒、f/4、ISO 640，但原檔清理與編輯均被拒絕。獲授權的精簡中繼資料下載副本另列結果，未確定累積快門數。

網頁操作請先使用相機直出的 JPEG。ARW 尚不是本網頁經過驗證的處理流程；請保留原始 ARW，交由本機中繼資料工具檢查。

<p>
  <a href="/zh-tw/tools/exif-viewer/" style="display:inline-block;padding:12px 20px;border-radius:12px;background:#0f62fe;color:#fff;text-decoration:none;font-weight:700;">檢查原始 JPEG 中繼資料</a>
</p>

## 先檢查檔案，再解釋數字

1. 從記憶卡複製一張 JPEG 並保留原檔。不要以截圖、聊天預覽圖或重新匯出的照片代替。
2. 開啟檢視器並查看機身欄位。A7M4 可核對 Model 是否記錄為 ILCE-7M4；中繼資料可以修改，型號相符並不能證明檔案真實性。
3. 查看所有欄位並匯出 JSON。需要後續比對時，同時記錄檔名和工具版本。
4. 如果 MakerNote 只是一長串數字，不要把其中某個數字當作快門次數。
5. 沒有找到計數欄位時，結論是**未知**，不是零次。

## A7M4 參數檢查表

| 欄位 | 檢查內容 | 無法據此認定的事情 |
| --- | --- | --- |
| Model | 記錄的型號是否為 ILCE-7M4 | 檔案真實或機身所有權 |
| SerialNumber | 是否存在序號；公開前應遮蔽 | 與某台機身不可偽造的關聯 |
| ExposureTime / ShutterSpeedValue | 單張照片的曝光時間或快門速度值 | 機身累積快門次數 |
| DateTimeOriginal | 檔案記錄的相機時間 | 經獨立驗證的拍攝時間線 |
| MakerNote | 傳回的是廠商資料、已解碼欄位還是原始位元組 | 只要存在就能得到快門數 |
| ImageCount / ShutterCount | 完整欄位名、所屬群組及適用機型的定義 | 所有計數都代表機械快門耗損 |
| Software | 記錄的韌體或軟體標識 | 照片一定經過編輯，或其他欄位一定已被刪除 |

## 使用本機 ExifTool 進一步核對

安裝 [ExifTool](https://exiftool.org/) 後，對自己的原始檔執行以下唯讀命令。範例檔名需換成實際路徑：

```sh
exiftool -a -G1 -s "DSC00001.JPG"
```

檢查原始 ARW 時，換成對應檔名即可。這些選項用於保留重複欄位、顯示所屬群組及使用欄位名；命令沒有寫入或刪除操作。

在輸出中尋找計數相關欄位，並先查閱 [Sony 欄位參考](https://exiftool.org/TagNames/Sony.html)。其他 Sony 機型的欄位定義不能直接作為 A7M4 的相容證明。沒有適用於目前機型且意義明確的計數時，本次檢查仍未確定累積次數。

## 檢查二手機身時如何使用

向賣家索取一張新拍攝的相機原圖，並保留檔案來源和檢查結果。DSC09999.JPG 這類檔名不是終身拍攝計數器。即使讀到了計數，也不能取代機身外觀、運作狀態和維修紀錄檢查，更不能用意義不明的數字推算剩餘快門壽命。

## 能力範圍與參考資料

網頁使用 [exifr](https://github.com/MikeKovarik/exifr)，沒有 A7M4 專用快門解碼實作。本機指令依據 [ExifTool 讀取文件](https://exiftool.org/exiftool_pod.html)。連結報告針對一份有署名的公開檔案，並非本站持有實機、RAW 支援或整款機型相容性認證。
