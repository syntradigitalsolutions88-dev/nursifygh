// Zero-dependency client-side exporters for real PDF (.pdf), Word (.docx), and PowerPoint (.pptx) files.
// Uses 0 MB of backend/Supabase storage and works offline on Android, iPhone, and Desktop.

function sanitizeFilename(raw: string): string {
    const clean = (raw || "NursifyGH_Study_Notes")
        .replace(/[^a-zA-Z0-9\s_-]/g, "")
        .trim()
        .replace(/\s+/g, "_")
        .slice(0, 48)
    return clean || "NursifyGH_Study_Notes"
}

function escapeXml(str: string): string {
    return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;")
}

function stripMarkdownTokens(line: string): string {
    return line
        .replace(/^#{1,6}\s*/, "")
        .replace(/\*\*(.*?)\*\*/g, "$1")
        .replace(/__(.*?)__/g, "$1")
        .replace(/`([^`]+)`/g, "$1")
        .trim()
}

function triggerBlobDownload(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    setTimeout(() => {
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
    }, 250)
}

const CRC_TABLE = (() => {
    const table = new Uint32Array(256)
    for (let i = 0; i < 256; i++) {
        let c = i
        for (let k = 0; k < 8; k++) {
            c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
        }
        table[i] = c >>> 0
    }
    return table
})()

function crc32(bytes: Uint8Array): number {
    let crc = 0xffffffff
    for (let i = 0; i < bytes.length; i++) {
        crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8)
    }
    return (crc ^ 0xffffffff) >>> 0
}

function buildZipBlob(files: Array<{ path: string; content: string }>, mimeType: string): Blob {
    const encoder = new TextEncoder()
    const localParts: Uint8Array[] = []
    const centralParts: Uint8Array[] = []
    let offset = 0

    for (const f of files) {
        const nameBytes = encoder.encode(f.path)
        const dataBytes = encoder.encode(f.content)
        const checksum = crc32(dataBytes)

        const localHeader = new Uint8Array(30 + nameBytes.length)
        const lv = new DataView(localHeader.buffer)
        lv.setUint32(0, 0x04034b50, true)
        lv.setUint16(4, 20, true)
        lv.setUint16(6, 0x0800, true)
        lv.setUint16(8, 0, true)
        lv.setUint16(10, 0, true)
        lv.setUint16(12, 0, true)
        lv.setUint32(14, checksum, true)
        lv.setUint32(18, dataBytes.length, true)
        lv.setUint32(22, dataBytes.length, true)
        lv.setUint16(26, nameBytes.length, true)
        lv.setUint16(28, 0, true)
        localHeader.set(nameBytes, 30)

        localParts.push(localHeader, dataBytes)

        const centralHeader = new Uint8Array(46 + nameBytes.length)
        const cv = new DataView(centralHeader.buffer)
        cv.setUint32(0, 0x02014b50, true)
        cv.setUint16(4, 20, true)
        cv.setUint16(6, 20, true)
        cv.setUint16(8, 0x0800, true)
        cv.setUint16(10, 0, true)
        cv.setUint16(12, 0, true)
        cv.setUint16(14, 0, true)
        cv.setUint32(16, checksum, true)
        cv.setUint32(20, dataBytes.length, true)
        cv.setUint32(24, dataBytes.length, true)
        cv.setUint16(28, nameBytes.length, true)
        cv.setUint16(30, 0, true)
        cv.setUint16(32, 0, true)
        cv.setUint16(34, 0, true)
        cv.setUint16(36, 0, true)
        cv.setUint32(38, 0, true)
        cv.setUint32(42, offset, true)
        centralHeader.set(nameBytes, 46)

        centralParts.push(centralHeader)
        offset += localHeader.length + dataBytes.length
    }

    const centralSize = centralParts.reduce((acc, p) => acc + p.length, 0)
    const endRecord = new Uint8Array(22)
    const ev = new DataView(endRecord.buffer)
    ev.setUint32(0, 0x06054b50, true)
    ev.setUint16(4, 0, true)
    ev.setUint16(6, 0, true)
    ev.setUint16(8, files.length, true)
    ev.setUint16(10, files.length, true)
    ev.setUint32(12, centralSize, true)
    ev.setUint32(16, offset, true)
    ev.setUint16(20, 0, true)

    const allParts = [...localParts, ...centralParts, endRecord]
    const totalLength = allParts.reduce((sum, part) => sum + part.byteLength, 0)
    const combined = new Uint8Array(new ArrayBuffer(totalLength))
    let writePos = 0
    for (const part of allParts) {
        combined.set(part, writePos)
        writePos += part.byteLength
    }
    return new Blob([combined], { type: mimeType })
}

function toWinAnsiSafe(text: string): string {
    const subMap: Record<string, string> = {
        "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4",
        "₅": "5", "₆": "6", "₇": "7", "₈": "8", "₉": "9",
    }
    return text
        .replace(/[₀-₉]/g, (ch) => subMap[ch] || "")
        .replace(/[•●▪]/g, "-")
        .replace(/[–—‑]/g, "-")
        .replace(/[‘’]/g, "'")
        .replace(/[“”]/g, '"')
        .replace(/→/g, "->")
        .replace(/≤/g, "<=")
        .replace(/≥/g, ">=")
        .replace(/±/g, "+/-")
        .replace(/×/g, "x")
        .replace(/÷/g, "/")
        .replace(/°/g, " deg")
        .replace(/[^\x20-\x7E]/g, " ")
}

function escapePdfText(text: string): string {
    return toWinAnsiSafe(text)
        .replace(/\\/g, "\\\\")
        .replace(/\(/g, "\\(")
        .replace(/\)/g, "\\)")
}

function wrapTextLines(text: string, maxChars: number): string[] {
    const words = text.split(/\s+/).filter(Boolean)
    if (words.length === 0) return [""]
    const lines: string[] = []
    let current = ""
    for (const w of words) {
        if (!current) {
            current = w
        } else if (current.length + 1 + w.length <= maxChars) {
            current += " " + w
        } else {
            lines.push(current)
            current = w
        }
    }
    if (current) lines.push(current)
    return lines
}

export function exportAsPdf(title: string, subtitle: string, markdownText: string) {
    const cleanTitle = stripMarkdownTokens(title) || "NursifyGH AI Study Guide"
    const cleanSub = stripMarkdownTokens(subtitle) || "NursifyGH • Study. Practise. Excel."

    const formattedLines: Array<{ text: string; bold: boolean }> = [
        { text: cleanTitle, bold: true },
        { text: cleanSub, bold: false },
        { text: "--------------------------------------------------------------------------------", bold: false },
    ]

    for (const raw of markdownText.split(/\r?\n/)) {
        const trimmed = raw.trim()
        if (!trimmed) {
            formattedLines.push({ text: "", bold: false })
            continue
        }
        const isHeading = /^#{1,4}\s+/.test(trimmed) || (/^\*\*.*\*\*$/.test(trimmed) && trimmed.length < 90)
        const plain = stripMarkdownTokens(trimmed)
        const wrapped = wrapTextLines(plain, isHeading ? 72 : 84)
        for (const w of wrapped) {
            formattedLines.push({ text: w, bold: isHeading })
        }
    }

    const linesPerPage = 44
    const pages: Array<Array<{ text: string; bold: boolean }>> = []
    for (let i = 0; i < formattedLines.length; i += linesPerPage) {
        pages.push(formattedLines.slice(i, i + linesPerPage))
    }
    if (pages.length === 0) pages.push([{ text: cleanTitle, bold: true }])

    const objects: string[] = []
    const pageObjNums: number[] = []
    let nextObjNum = 5

    const pageContents: string[] = []
    for (let pIdx = 0; pIdx < pages.length; pIdx++) {
        const pageLines = pages[pIdx]
        const streamOps: string[] = [
            "BT",
            "/F2 9 Tf",
            "1 0 0 1 48 804 Tm",
            "(NursifyGH Clinical & Academic Study Sheet) Tj",
        ]
        let y = 782
        for (const item of pageLines) {
            if (!item.text) {
                y -= 10
                continue
            }
            const fontTag = item.bold ? "/F2 11 Tf" : "/F1 10.5 Tf"
            streamOps.push(`${fontTag} 1 0 0 1 48 ${y.toFixed(1)} Tm (${escapePdfText(item.text)}) Tj`)
            y -= item.bold ? 16 : 14.5
        }
        streamOps.push(
            `/F1 8.5 Tf 1 0 0 1 48 32 Tm (Generated by NursifyGH (nursifygh.vercel.app)  |  Page ${pIdx + 1} of ${pages.length}) Tj`,
            "ET"
        )
        pageContents.push(streamOps.join("\n"))
        pageObjNums.push(nextObjNum)
        nextObjNum += 2
    }

    objects[1] = "<< /Type /Catalog /Pages 2 0 R >>"
    objects[2] = `<< /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(" ")}] /Count ${pageObjNums.length} >>`
    objects[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"
    objects[4] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>"

    for (let i = 0; i < pageObjNums.length; i++) {
        const pObj = pageObjNums[i]
        const cObj = pObj + 1
        const stream = pageContents[i]
        objects[pObj] =
            `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] ` +
            `/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${cObj} 0 R >>`
        objects[cObj] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`
    }

    let pdf = "%PDF-1.4\n"
    const offsets: number[] = [0]
    for (let id = 1; id < objects.length; id++) {
        offsets[id] = pdf.length
        pdf += `${id} 0 obj\n${objects[id]}\nendobj\n`
    }
    const xrefStart = pdf.length
    pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`
    for (let id = 1; id < objects.length; id++) {
        pdf += `${String(offsets[id]).padStart(10, "0")} 00000 n \n`
    }
    pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`

    const blob = new Blob([pdf], { type: "application/pdf" })
    triggerBlobDownload(blob, `${sanitizeFilename(cleanTitle)}.pdf`)
}

export function exportAsDocx(title: string, subtitle: string, markdownText: string) {
    const cleanTitle = stripMarkdownTokens(title) || "NursifyGH AI Study Notes"
    const cleanSub = stripMarkdownTokens(subtitle) || "NursifyGH • Study. Practise. Excel."

    const bodyParagraphs: string[] = [
        `<w:p><w:pPr><w:spacing w:after="80"/></w:pPr><w:r><w:rPr><w:b/><w:color w:val="047857"/><w:sz w:val="32"/></w:rPr><w:t>${escapeXml(cleanTitle)}</w:t></w:r></w:p>`,
        `<w:p><w:pPr><w:spacing w:after="200"/></w:pPr><w:r><w:rPr><w:i/><w:color w:val="475569"/><w:sz w:val="20"/></w:rPr><w:t>${escapeXml(cleanSub)}</w:t></w:r></w:p>`,
    ]

    for (const raw of markdownText.split(/\r?\n/)) {
        const trimmed = raw.trim()
        if (!trimmed) {
            bodyParagraphs.push(`<w:p/>`)
            continue
        }
        const isHeading = /^#{1,4}\s+/.test(trimmed)
        const isBullet = /^[-*•]\s+/.test(trimmed)
        const plain = stripMarkdownTokens(trimmed.replace(/^[-*•]\s+/, ""))

        if (isHeading) {
            bodyParagraphs.push(
                `<w:p><w:pPr><w:spacing w:before="160" w:after="60"/></w:pPr><w:r><w:rPr><w:b/><w:color w:val="0F172A"/><w:sz w:val="26"/></w:rPr><w:t>${escapeXml(plain)}</w:t></w:r></w:p>`
            )
        } else if (isBullet) {
            bodyParagraphs.push(
                `<w:p><w:pPr><w:ind w:left="360"/><w:spacing w:after="60"/></w:pPr><w:r><w:rPr><w:sz w:val="22"/></w:rPr><w:t xml:space="preserve">•  ${escapeXml(plain)}</w:t></w:r></w:p>`
            )
        } else {
            bodyParagraphs.push(
                `<w:p><w:pPr><w:spacing w:after="90"/></w:pPr><w:r><w:rPr><w:sz w:val="22"/></w:rPr><w:t xml:space="preserve">${escapeXml(plain)}</w:t></w:r></w:p>`
            )
        }
    }

    const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`

    const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`

    const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${bodyParagraphs.join("\n    ")}
    <w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134"/></w:sectPr>
  </w:body>
</w:document>`

    const blob = buildZipBlob(
        [
            { path: "[Content_Types].xml", content: contentTypes },
            { path: "_rels/.rels", content: rels },
            { path: "word/document.xml", content: documentXml },
        ],
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    )
    triggerBlobDownload(blob, `${sanitizeFilename(cleanTitle)}.docx`)
}

export function exportAsPptx(title: string, subtitle: string, markdownText: string) {
    const cleanTitle = stripMarkdownTokens(title) || "NursifyGH Lecture Slides"
    const cleanSub = stripMarkdownTokens(subtitle) || "NursifyGH • Study. Practise. Excel."

    interface SlideData {
        heading: string
        bullets: string[]
    }
    const contentSlides: SlideData[] = []
    let current: SlideData = { heading: cleanTitle, bullets: [] }

    for (const raw of markdownText.split(/\r?\n/)) {
        const trimmed = raw.trim()
        if (!trimmed) continue
        const isHeading = /^#{1,4}\s+/.test(trimmed) || (/^\*\*.*\*\*$/.test(trimmed) && trimmed.length < 85)
        const plain = stripMarkdownTokens(trimmed.replace(/^[-*•]\s+/, ""))
        if (!plain) continue

        if (isHeading) {
            if (current.bullets.length > 0) {
                contentSlides.push(current)
            }
            current = { heading: plain, bullets: [] }
        } else {
            current.bullets.push(plain)
            if (current.bullets.length >= 6) {
                contentSlides.push(current)
                current = { heading: `${current.heading} (Cont.)`, bullets: [] }
            }
        }
    }
    if (current.bullets.length > 0 || contentSlides.length === 0) {
        contentSlides.push(current)
    }

    const totalSlides = 1 + contentSlides.slice(0, 14).length

    const makeTitleSlideXml = () => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld>
    <p:bg><p:bgPr><a:solidFill><a:srgbClr val="047857"/></a:solidFill><a:effectLst/></p:bgPr></p:bg>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr/>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="2" name="Title"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="685800" y="1828800"/><a:ext cx="10820400" cy="1828800"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
        <p:txBody><a:bodyPr wrap="square"/><a:lstStyle/>
          <a:p><a:r><a:rPr lang="en-GB" sz="3600" b="1"><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill></a:rPr><a:t>${escapeXml(cleanTitle)}</a:t></a:r></a:p>
        </p:txBody>
      </p:sp>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="3" name="Subtitle"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="685800" y="3810000"/><a:ext cx="10820400" cy="914400"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
        <p:txBody><a:bodyPr wrap="square"/><a:lstStyle/>
          <a:p><a:r><a:rPr lang="en-GB" sz="1800"><a:solidFill><a:srgbClr val="FACC15"/></a:solidFill></a:rPr><a:t>${escapeXml(cleanSub)}</a:t></a:r></a:p>
        </p:txBody>
      </p:sp>
    </p:spTree>
  </p:cSld>
</p:sld>`

    const makeContentSlideXml = (s: SlideData, index: number) => {
        const paras = s.bullets
            .map(
                (b) =>
                    `<a:p><a:pPr marL="285750" indent="-285750"><a:buChar char="•"/></a:pPr><a:r><a:rPr lang="en-GB" sz="1800"><a:solidFill><a:srgbClr val="1E293B"/></a:solidFill></a:rPr><a:t>${escapeXml(b)}</a:t></a:r></a:p>`
            )
            .join("")
        return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr/>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="2" name="Header"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="685800" y="457200"/><a:ext cx="10820400" cy="822960"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
        <p:txBody><a:bodyPr wrap="square"/><a:lstStyle/>
          <a:p><a:r><a:rPr lang="en-GB" sz="2400" b="1"><a:solidFill><a:srgbClr val="047857"/></a:solidFill></a:rPr><a:t>${escapeXml(s.heading)}</a:t></a:r></a:p>
        </p:txBody>
      </p:sp>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="3" name="Body"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="685800" y="1463040"/><a:ext cx="10820400" cy="4572000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
        <p:txBody><a:bodyPr wrap="square"/><a:lstStyle/>${paras}</p:txBody>
      </p:sp>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="4" name="Footer"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="685800" y="6217920"/><a:ext cx="10820400" cy="365760"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
        <p:txBody><a:bodyPr/><a:lstStyle/>
          <a:p><a:r><a:rPr lang="en-GB" sz="1200"><a:solidFill><a:srgbClr val="64748B"/></a:solidFill></a:rPr><a:t>NursifyGH Study Deck  |  Slide ${index + 2} of ${totalSlides}</a:t></a:r></a:p>
        </p:txBody>
      </p:sp>
    </p:spTree>
  </p:cSld>
</p:sld>`
    }

    const files: Array<{ path: string; content: string }> = []
    const slideOverrides: string[] = []
    const presRels: string[] = []
    const sldIdList: string[] = []

    const slideLayoutsRel = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>
</Relationships>`

    const slideXmls = [
        makeTitleSlideXml(),
        ...contentSlides.slice(0, 14).map((s, idx) => makeContentSlideXml(s, idx)),
    ]

    slideXmls.forEach((xml, i) => {
        const num = i + 1
        files.push({ path: `ppt/slides/slide${num}.xml`, content: xml })
        files.push({ path: `ppt/slides/_rels/slide${num}.xml.rels`, content: slideLayoutsRel })
        slideOverrides.push(
            `<Override PartName="/ppt/slides/slide${num}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`
        )
        presRels.push(
            `<Relationship Id="rId${num + 2}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide${num}.xml"/>`
        )
        sldIdList.push(`<p:sldId id="${255 + num}" r:id="rId${num + 2}"/>`)
    })

    files.push({
        path: "[Content_Types].xml",
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>
  <Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/>
  <Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/>
  ${slideOverrides.join("\n  ")}
</Types>`,
    })

    files.push({
        path: "_rels/.rels",
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>
</Relationships>`,
    })

    files.push({
        path: "ppt/presentation.xml",
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst>
  <p:sldIdLst>${sldIdList.join("")}</p:sldIdLst>
  <p:sldSz cx="12192000" cy="6858000" type="screen16x9"/>
  <p:notesSz cx="6858000" cy="9144000"/>
</p:presentation>`,
    })

    files.push({
        path: "ppt/_rels/presentation.xml.rels",
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="slideMasters/slideMaster1.xml"/>
  ${presRels.join("\n  ")}
</Relationships>`,
    })

    files.push({
        path: "ppt/slideMasters/slideMaster1.xml",
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sldMaster xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/></p:spTree></p:cSld>
  <p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst>
</p:sldMaster>`,
    })

    files.push({
        path: "ppt/slideMasters/_rels/slideMaster1.xml.rels",
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>
</Relationships>`,
    })

    files.push({
        path: "ppt/slideLayouts/slideLayout1.xml",
        content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sldLayout xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" type="blank">
  <p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/></p:spTree></p:cSld>
</p:sldLayout>`,
    })

    const blob = buildZipBlob(
        files,
        "application/vnd.openxmlformats-officedocument.presentationml.presentation"
    )
    triggerBlobDownload(blob, `${sanitizeFilename(cleanTitle)}.pptx`)
}
