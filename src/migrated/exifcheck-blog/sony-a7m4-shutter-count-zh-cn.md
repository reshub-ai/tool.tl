---
title: "Sony A7M4 快门信息：网页能读取什么，有哪些限制"
description: "区分 Sony A7M4 的快门速度与累计次数，了解网页解析限制，并使用只读 ExifTool 流程复核原始文件。"
date: "2026-03-21"
updated: "2026-10-28"
author: "ExifCheck Team"
tags: ["sony", "a7m4", "快门数", "exif", "相机"]
locale: "zh-cn"
---

## 这个页面能查出 A7M4 的累计快门数吗

**ExifCheck 目前没有经过验证的 Sony A7M4 专用快门计数解码器。** 显示 MakerNote 不等于解出机械快门累计次数。现已补充[公开来源 ILCE-7M4 文件报告](/zh-cn/lab/metadata-check/#camera-file-sony-a7-iv)：来源文件返回 59 个字段，包括 1/100 秒、f/4、ISO 640，但原文件清理和编辑均被拒绝。获授权的精简元数据下载副本另列结果，没有确定累计快门数。

网页操作请先使用相机直出的 JPEG。ARW 尚不是本网页经过验证的处理流程；请保留原始 ARW，交给本地元数据工具检查。

<p>
  <a href="/zh-cn/tools/exif-viewer/" style="display:inline-block;padding:12px 20px;border-radius:12px;background:#0f62fe;color:#fff;text-decoration:none;font-weight:700;">检查原始 JPEG 元数据</a>
</p>

## 先检查文件，再解释数字

1. 从存储卡复制一张 JPEG，并保留原件。不要用截图、聊天预览图或重新导出的照片代替。
2. 打开查看器，检查机身字段。A7M4 可核对 Model 是否记录为 ILCE-7M4；元数据可以修改，型号相符并不能证明文件真实性。
3. 查看全部字段并导出 JSON。需要后续对照时，一并记录文件名和工具版本。
4. 如果 MakerNote 只是很长的数字串，不要把其中某个数字当作快门次数。
5. 没有找到计数字段时，结论是**未知**，不是零次。

## A7M4 参数检查表

| 字段 | 检查内容 | 不能据此认定的事情 |
| --- | --- | --- |
| Model | 记录的型号是否为 ILCE-7M4 | 文件真实或机身归属 |
| SerialNumber | 是否存在序列号；公开前应遮盖 | 与某台机身不可伪造的关联 |
| ExposureTime / ShutterSpeedValue | 单张照片的曝光时间或快门速度值 | 机身累计快门次数 |
| DateTimeOriginal | 文件记录的相机时间 | 经独立验证的拍摄时间线 |
| MakerNote | 返回的是厂商数据、已解码字段还是原始字节 | 只要存在就能得到快门数 |
| ImageCount / ShutterCount | 完整字段名、所属组及适用机型的定义 | 所有计数都代表机械快门损耗 |
| Software | 记录的固件或软件标识 | 照片一定被编辑过，或其他字段一定已被删除 |

## 用本地 ExifTool 进一步复核

安装 [ExifTool](https://exiftool.org/) 后，在自己的原始文件上执行下面的只读命令。示例文件名需替换为实际路径：

```sh
exiftool -a -G1 -s "DSC00001.JPG"
```

检查原始 ARW 时，换成对应文件名即可。这些选项用于保留重复字段、显示所属组以及使用字段名；命令没有写入或删除操作。

在输出中寻找计数相关字段，并先查阅 [Sony 字段参考](https://exiftool.org/TagNames/Sony.html)。其他 Sony 机型的字段定义不能直接当作 A7M4 的兼容证明。没有适用于当前机型且含义明确的计数时，本次检查仍未确定累计次数。

## 二手机身检查时怎么用

向卖家索取一张新拍摄的相机原图，并保留文件来源和检查结果。DSC09999.JPG 这样的文件名不是终身拍摄计数器。即使读到了计数，也不能替代机身外观、工作状态和维修记录检查，更不能用含义不明的数字推算剩余快门寿命。

## 能力范围与参考资料

网页使用 [exifr](https://github.com/MikeKovarik/exifr)，没有 A7M4 专用快门解码实现。本地命令依据 [ExifTool 读取文档](https://exiftool.org/exiftool_pod.html)。链接报告针对一份有署名的公开文件，不是本站持有实机、RAW 支持或整款机型兼容性认证。
