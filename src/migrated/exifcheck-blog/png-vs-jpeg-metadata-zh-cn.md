---
title: "PNG vs JPEG 元数据：哪种格式对您的隐私更安全？"
description: "比较 JPEG 与 PNG 的 EXIF、eXIf、文本和 XMP 数据，学习检查分享副本，并理解格式转换与浏览器清理的限制。"
date: "2026-03-09"
updated: "2026-11-10"
author: "ExifCheck 团队"
tags: ["元数据", "隐私", "png", "jpeg", "安全"]
locale: "zh-cn"
---

## 先用两张公开 PNG 验证

下载 [plain.png](/samples/compatibility/plain.png) 和 [metadata.png](/samples/compatibility/metadata.png)，用 [EXIF 查看器](/zh-cn/tools/exif-viewer/) 打开并对比。两张都是 120 × 80 的 PNG：参考读取器对前者返回尺寸，对后者还返回 Artist、DateTimeOriginal、Make 和 Model。不要只看扩展名，直接对比这些字段。

可在[公开测试矩阵](/zh-cn/lab/metadata-check/#compatibility-matrix)重跑读取。它们是两份独立的人工样本，不是转换前后对照，也不代表所有 PNG。

## 扩展名不是隐私评级

JPEG 可以没有 GPS，PNG 也可以包含 EXIF 位置数据或身份相关文字。应按图像需求选格式，再检查实际文件。仅修改扩展名不会清理任何内容；格式转换能否改善隐私，取决于转换器复制、替换或丢弃了哪些元数据。

PNG 截图不自动安全，JPEG 也不自动泄露位置。真正的问题是：这次导出到底保留了什么？

## 元数据分别存在哪里？

| 数据结构 | JPEG | PNG |
| --- | --- | --- |
| EXIF | 常见于 APP1 段 | 支持 eXIf 数据块 |
| XMP | 可位于 APP1 段 | 可存于 iTXt 文本块 |
| 其他描述信息 | 可能有 IPTC、Photoshop 数据和注释 | tEXt、zTXt、iTXt 可包含文本 |
| 渲染信息 | 色彩配置和图像结构 | 色彩配置、伽马、透明度等结构 |
| 位置或身份线索 | 取决于字段和可见画面 | 取决于字段和可见画面 |

[W3C PNG 规范第 11.3.4.5 节](https://www.w3.org/TR/png-3/#eXIf)明确规定 EXIF 配置数据块；[文本信息章节](https://www.w3.org/TR/png-3/#11textinfo)还说明文本存储及 XMP 关键字 `XML:com.adobe.xmp`。没有 JPEG 式的 APP1 段，不代表 PNG 不支持 EXIF。

还可对照读取工具作者维护的[ExifTool JPEG 字段文档](https://exiftool.sourceforge.net/TagNames/JPEG.html)及[PNG 字段文档](https://exiftool.sourceforge.net/TagNames/PNG.html)。格式能容纳某类数据，不代表每个应用都写入或读取它。

## 转换之前先检查

1. 保留原件，在[EXIF 查看器](/zh-cn/tools/exif-viewer/)中打开准备分享的副本。
2. 查看 GPS、相机、时间及全部返回字段。不只看 GPS 提示，还要找作者、版权、描述及软件标识。
3. 不把空结果当作“文件里没有数据”的证明。查看器使用的 exifr 有格式和结构限制，不是完整的 PNG 数据块审计器。
4. 若需要更严格的隐私检查，使用第二个本地读取器，对比原件和最终导出的文件。

安装 ExifTool 后，可执行以下只读检查：

```sh
exiftool -a -G1 -s "original.png"
exiftool -a -G1 -s "shared.png"
```

[ExifTool 官方参数文档](https://exiftool.sourceforge.net/exiftool_pod.html)说明重复字段显示、分组名及简短字段名。阅读时连同分组一起看：相似的位置或描述可能分散在多个元数据体系中。输出里的本地文件系统时间，也不同于文件内嵌的拍摄时间。

EXIF 可以修改，GPS 可能缺失或被编辑；没有单独时区偏移的拍摄日期，也不一定能对应精确的全球时刻。详见[EXIF 字段判读教程](/zh-cn/blog/what-is-exif-data/)，不要把记录直接当作事实。

## 清理流程有什么代价？

[EXIF 移除器](/zh-cn/tools/exif-remover/)接受 JPEG、PNG 和 WebP，通过浏览器解码、canvas 绘制及重新编码生成新图像，不是简单删除原文件的某些段或数据块。

JPEG、WebP 即使选择最高质量，也可能发生有损压缩变化。PNG 压缩本身无损，但不保证字节相同、原色彩配置被保留，或整个渲染过程的像素与源文件一致。应比较颜色、细节、尺寸、文件大小及透明区域，而不是把所有清理都称为无损。[HTML 序列化规则](https://html.spec.whatwg.org/multipage/canvas.html#serialising-bitmaps-to-a-file)描述的是 canvas 输出新的位图文件。

工具依赖浏览器解码器应用方向。合成案例中已检查显示方向保持，但未覆盖所有浏览器与格式组合。如果导出后发生旋转或镜像，请参阅[方向排查教程](/zh-cn/blog/understanding-exif-orientation-tag/)。

[JPEG EXIF 编辑器](/zh-cn/tools/exif-editor/)只处理所提供的 JPEG 字段，不编辑 PNG，也不是全面隐私审计工具。清空其 EXIF GPS 分组，不会清理其他元数据体系或可见文字中的位置信息。

## 截图为什么不是可靠捷径？

截图生成的是显示画面的新图像，可能不带原图元数据，但截图工具也可能添加自己的信息，画面中的姓名、地图和地址则仍然存在。缩放、裁剪及颜色处理还会改变图像。保存为 PNG 本身并不导致第二次 JPEG 有损压缩，也不能证明隐私安全。

## 验证交付文件，而不是只看格式

下载后，在查看器及必要时的第二个读取器中重新打开这个文件。尺寸、颜色等技术数据仍然存在，不一定代表个人位置还在；“还有标签”既不能自动证明清理失败，也不能证明安全。可见画面和文件名需要另行检查。

[合成元数据实验室](/zh-cn/lab/metadata-check/)提供已知输入的对照案例，不是真实相机测试，也不是所有浏览器的验证。分享平台若再次处理文件，还应检查接收者可下载的版本。PNG 后缀或一个令人放心的标签计数，都不能代替验证。
