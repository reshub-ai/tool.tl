---
title: "如何查看 Olympus E-M10 相机的 EXIF 数据"
description: "检查 Olympus E-M10 原始 JPEG，区分机身代数，对照原图与导出图字段，并了解 ORF 处理限制。"
date: "2026-03-21"
updated: "2026-10-28"
author: "ExifCheck Team"
tags: ["olympus", "e-m10", "exif", "相机", "元数据"]
locale: "zh-cn"
---

## 先确认 E-M10 的代数与文件类型

本文说明如何检查 **Olympus OM-D E-M10 的原始 JPEG**。Mark II、Mark III 及后续机身是不同机型，请核对 Model 和对应说明书，不要假定每一代字段相同。现已补充[公开来源 E-M10 文件报告](/zh-cn/lab/metadata-check/#camera-file-olympus-e-m10)：一份获授权文件实际返回 Model E-M10、1/100 秒、f/3.5、ISO 200 和 17 mm。来源文件与精简元数据副本分别记录结果；不是本站自行拍摄，也不代表整款机型兼容性认证。

初代 E-M10 说明书介绍了扩展名为 ORF 的 RAW 文件及 RAW+JPEG 记录方式。如果你有同一次拍摄的成对文件，网页检查先用 JPEG，原始 ORF 留作备份。本网页尚未验证 ORF 解析流程，把扩展名改成 JPG 也不会转换格式。

<p>
  <a href="/zh-cn/tools/exif-viewer/" style="display:inline-block;padding:12px 20px;border-radius:12px;background:#0f62fe;color:#fff;text-decoration:none;font-weight:700;">检查原始 JPEG 元数据</a>
</p>

## 逐步检查 JPEG

1. 从存储卡复制照片，并另留一份不做修改的原件。
2. 打开查看器并选择 JPEG，在机身字段中检查 Make、Model 及可读取的镜头信息。
3. 把曝光时间、光圈和 ISO 放在一起看，不能仅凭快门时间解释噪点或清晰度。
4. 将拍摄时间与实际记忆、相机时钟对照；这个时间不一定是 UTC。
5. 导出 JSON，保留当前读取器返回的字段。缺失信息既可能与文件有关，也可能是解析能力限制。

## E-M10 参数检查表

下列数值只是字段阅读示例，不是真实 E-M10 样片的实测数据。

| 字段 | 怎么看 | 注意事项 |
| --- | --- | --- |
| Make / Model | 核对品牌与具体代数 | 元数据可修改，不能证明照片来源 |
| LensModel | 与实际使用的镜头对照 | 没有镜头名不等于没装镜头 |
| ExposureTime | 例如 1/125 秒，表示单次曝光时长 | 不是快门累计次数 |
| FNumber / ISO | 一起复盘光圈与感光度 | 不能仅靠这些值判断画质 |
| FocalLength | 查看记录的毫米焦距 | 不要与 35mm 等效焦距字段混用 |
| DateTimeOriginal | 查看相机记录的拍摄时间 | 相机时钟与缺失的时区信息会影响解释 |
| Orientation | 检查显示旋转方向 | 与机身型号、曝光设置无关 |
| Software | 查看固件或软件标识 | 字段存在不能证明照片做过后期 |
| MakerNote | 检查读取器返回的厂商数据 | 原始字节不等于已验证的累计快门数 |

## 对照原图与导出图

先读取原始 JPEG，再读取修图软件导出的副本。分别导出 JSON，并对照 Model、DateTimeOriginal、镜头、GPS 和 Software。为两份报告使用不同名称，避免混淆。

某字段只在原图中出现，说明两个文件的结果有差异，不能单凭这一点断定变化原因。如果两份报告都缺少某字段，也不要认定相机从未记录它：可以换一个读取器，区分文件本身的限制与解析器的限制。EXIF 不是照片真实性证书。

需要读取 ORF 或交叉检查时，可以使用本地元数据工具。安装 [ExifTool](https://exiftool.org/) 后，下面的命令只读取指定文件：

```sh
exiftool -a -G1 -s "photo.ORF"
```

## 公开分享前再做一次检查

检查实际的 GPS、序列号、作者和时间字段，不要因为是专用相机就默认没有隐私数据。需要清理时，对副本使用[元数据清除工具](/zh-cn/tools/exif-remover/)，下载后再用查看器复查。JPEG 清理会重新编码，请保留原件。照片画面中的人脸、门牌和地点不会随元数据一起消失。

## 参考与能力范围

记录格式请参考[初代 E-M10 官方说明书](https://download.omsystem.com/pages/inst/em10/manual_em10_ENU.pdf)，本地命令请参考 [ExifTool 读取文档](https://exiftool.org/exiftool_pod.html)。本文不宣称已验证网页 ORF 支持、全部厂商字段解码或累计快门次数检测。
