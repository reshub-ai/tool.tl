---
title: "Sony A7M4 Shutter Metadata: What This Viewer Can and Cannot Read"
description: "Check Sony A7M4 metadata without confusing exposure time with shutter count. Includes browser limits and a read-only ExifTool workflow."
date: "2026-03-21"
updated: "2026-10-28"
author: "ExifCheck Team"
tags: ["sony", "a7m4", "shutter-count", "exif", "camera"]
locale: "en"
---

## Can this page tell you the A7M4's lifetime shutter count?

**ExifCheck does not currently provide a verified Sony A7M4 shutter-count decoder.** Displaying a MakerNote block is not decoding a mechanical actuation counter. A new [public-source ILCE-7M4 file report](/en/lab/metadata-check/#camera-file-sony-a7-iv) records 59 returned fields, including 1/100 s, f/4 and ISO 640, but original-file cleaning and editing were refused. Its licensed, metadata-reduced download has separate results and establishes no lifetime shutter count.

Use the browser tool to inspect a camera-original JPEG. ARW processing is not a verified workflow in this web tool; keep the original ARW for a local metadata reader instead.

<p>
  <a href="/en/tools/exif-viewer/" style="display:inline-block;padding:12px 20px;border-radius:12px;background:#0f62fe;color:#fff;text-decoration:none;font-weight:700;">Inspect an original JPEG</a>
</p>

## Check the file before interpreting a number

1. Copy a JPEG directly from the memory card and keep the original unchanged. Do not use a screenshot or a messenger preview.
2. Open the viewer and inspect the camera fields. For an A7M4, check whether Model records ILCE-7M4; metadata is editable, so this alone does not authenticate the camera.
3. Inspect all available fields and export JSON. Retain the filename and tool version with any result you want to compare later.
4. If MakerNote is just a long list of numbers, do not treat those bytes as a shutter count.
5. If a counter is missing, record the result as **unknown**, not zero.

## A7M4 field interpretation

| Field | What to check | What it cannot establish |
| --- | --- | --- |
| Model | Whether the recorded model matches ILCE-7M4 | Authenticity or ownership |
| SerialNumber | Whether a serial is present; redact it before sharing | A tamper-proof link to a body |
| ExposureTime / ShutterSpeedValue | Exposure duration or shutter-speed value | Lifetime shutter actuations |
| DateTimeOriginal | The recorded camera time | An independently verified timeline |
| MakerNote | Whether vendor data is returned, decoded or raw | A count merely because the block exists |
| ImageCount / ShutterCount | Exact tag, group and model-specific definition | That every counter measures mechanical wear |
| Software | Firmware or software identification, when recorded | Proof of editing or proof that other tags were removed |

## Local follow-up with ExifTool

After installing [ExifTool](https://exiftool.org/), run this read-only command on your own original file. Replace the example filename with the actual path:

```sh
exiftool -a -G1 -s "DSC00001.JPG"
```

For an original ARW, substitute its filename. The options retain duplicate tags, show their groups and use tag names. No assignment or deletion option is included.

Search the output for count-related tags, but check their definitions in the [Sony tag reference](https://exiftool.org/TagNames/Sony.html) before interpreting a value. A field documented for another Sony model is not evidence of A7M4 compatibility. If there is no documented applicable counter, this workflow has not established the lifetime count.

## When buying a used body

Ask for a fresh camera-original photo and keep its provenance with the result. A filename such as DSC09999.JPG is not a lifetime counter. Even a readable counter does not replace inspection of the camera's condition and service history. Do not estimate remaining shutter life from an unexplained number.

## Scope and references

The browser tool uses [exifr](https://github.com/MikeKovarik/exifr), without an A7M4-specific shutter decoder. The local command follows the [ExifTool reading documentation](https://exiftool.org/exiftool_pod.html). The linked report concerns one attributed public file, not a camera we own, RAW support or a model-wide compatibility certification.
