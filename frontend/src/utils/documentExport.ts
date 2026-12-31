// Executive client-side exporters for styled PDF (.pdf), Word (.docx), and PowerPoint (.pptx) decks.

function sanitizeFilename(raw: string): string {
    return (raw || "NursifyGH_Study_Pack").replace(/[^a-zA-Z0-9\s_-]/g, "").trim().replace(/\s+/g, "_").slice(0, 48) || "NursifyGH_Study_Pack"
}

function escapeXml(str: string): string {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;")
}

function stripMarkdownTokens(line: string): string {
    return line.replace(/^#{1,6}\s*/, "").replace(/\*\*(.*?)\*\*/g, "$1").replace(/__(.*?)__/g, "$1").replace(/`([^`]+)`/g, "$1").trim()
}

function triggerBlobDownload(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url) }, 250)
}

const CRC_TABLE = (() => {
    const t = new Uint32Array(256)
    for (let i = 0; i < 256; i++) {
        let c = i
        for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
        t[i] = c >>> 0
    }
    return t
})()

function crc32(bytes: Uint8Array): number {
    let crc = 0xffffffff
    for (let i = 0; i < bytes.length; i++) crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8)
    return (crc ^ 0xffffffff) >>> 0
}

function buildZipBlob(files: Array<{ path: string; content: string }>, mimeType: string): Blob {
    const enc = new TextEncoder()
    const localParts: Uint8Array[] = []
    const centralParts: Uint8Array[] = []
    let offset = 0
    for (const f of files) {
        const nb = enc.encode(f.path)
        const db = enc.encode(f.content)
        const cs = crc32(db)
        const lh = new Uint8Array(30 + nb.length)
        const lv = new DataView(lh.buffer)
        lv.setUint32(0, 0x04034b50, true); lv.setUint16(4, 20, true); lv.setUint16(6, 0x0800, true)
        lv.setUint32(14, cs, true); lv.setUint32(18, db.length, true); lv.setUint32(22, db.length, true); lv.setUint16(26, nb.length, true)
        lh.set(nb, 30); localParts.push(lh, db)

        const ch = new Uint8Array(46 + nb.length)
        const cv = new DataView(ch.buffer)
        cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true); cv.setUint16(8, 0x0800, true)
        cv.setUint32(16, cs, true); cv.setUint32(20, db.length, true); cv.setUint32(24, db.length, true)
        cv.setUint16(28, nb.length, true); cv.setUint32(42, offset, true)
        ch.set(nb, 46); centralParts.push(ch)
        offset += lh.length + db.length
    }
    const cSize = centralParts.reduce((a, p) => a + p.length, 0)
    const er = new Uint8Array(22)
    const ev = new DataView(er.buffer)
    ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, files.length, true); ev.setUint16(10, files.length, true)
    ev.setUint32(12, cSize, true); ev.setUint32(16, offset, true)
    const parts = [...localParts, ...centralParts, er]
    const out = new Uint8Array(new ArrayBuffer(parts.reduce((s, p) => s + p.byteLength, 0)))
    let pos = 0
    for (const p of parts) { out.set(p, pos); pos += p.byteLength }
    return new Blob([out], { type: mimeType })
}

function toWinAnsiSafe(text: string): string {
    const sub: Record<string, string> = { "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4", "₅": "5", "₆": "6", "₇": "7", "₈": "8", "₉": "9" }
    return text.replace(/[₀-₉]/g, (c) => sub[c] || "").replace(/[•●▪]/g, "-").replace(/[–—‑]/g, "-").replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
        .replace(/→/g, "->").replace(/≤/g, "<=").replace(/≥/g, ">=").replace(/±/g, "+/-").replace(/×/g, "x").replace(/÷/g, "/").replace(/°/g, " deg").replace(/[^\x20-\x7E]/g, " ")
}

function escPdf(text: string): string {
    return toWinAnsiSafe(text).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)")
}

function wrapLines(text: string, maxChars: number): string[] {
    const words = text.split(/\s+/).filter(Boolean)
    if (!words.length) return [""]
    const out: string[] = []
    let cur = ""
    for (const w of words) {
        if (!cur) cur = w
        else if (cur.length + 1 + w.length <= maxChars) cur += " " + w
        else { out.push(cur); cur = w }
    }
    if (cur) out.push(cur)
    return out
}

export function exportAsPdf(title: string, subtitle: string, markdownText: string) {
    const cleanTitle = stripMarkdownTokens(title) || "NursifyGH Study Pack"
    const cleanSub = stripMarkdownTokens(subtitle) || "NursifyGH Clinical & Academic Study Guide"

    type LineItem = { text: string; kind: "heading" | "bullet" | "body" | "blank" }
    const items: LineItem[] = []
    for (const raw of markdownText.split(/\r?\n/)) {
        const t = raw.trim()
        if (!t) { items.push({ text: "", kind: "blank" }); continue }
        const isH = /^#{1,4}\s+/.test(t) || (/^\*\*.*\*\*$/.test(t) && t.length < 90)
        const isB = /^[-*•]\s+/.test(t)
        const plain = stripMarkdownTokens(t.replace(/^[-*•]\s+/, ""))
        if (isH) wrapLines(plain, 68).forEach((w) => items.push({ text: w, kind: "heading" }))
        else if (isB) wrapLines(plain, 78).forEach((w, i) => items.push({ text: i === 0 ? w : `  ${w}`, kind: "bullet" }))
        else wrapLines(plain, 82).forEach((w) => items.push({ text: w, kind: "body" }))
    }

    const pages: LineItem[][] = []
    let curPage: LineItem[] = []
    let curWeight = 8 // reserve space for cover banner on page 1
    for (const it of items) {
        const w = it.kind === "heading" ? 2.2 : it.kind === "blank" ? 0.8 : 1.25
        if (curWeight + w > 48 && curPage.length > 0) {
            pages.push(curPage); curPage = []; curWeight = 3
        }
        curPage.push(it); curWeight += w
    }
    if (curPage.length || !pages.length) pages.push(curPage)

    const objects: string[] = []
    const pageObjNums: number[] = []
    let nextObj = 5
    const streams: string[] = []

    pages.forEach((pItems, pIdx) => {
        const ops: string[] = []
        let y = 786
        if (pIdx === 0) {
            // Emerald executive header banner + gold accent stripe
            ops.push("0.016 0.471 0.341 rg 36 734 523 78 re f")
            ops.push("0.961 0.620 0.043 rg 36 730 523 4 re f")
            const titleLines = wrapLines(cleanTitle, 44).slice(0, 2)
            ops.push("BT 1 1 1 rg /F2 15 Tf")
            titleLines.forEach((tl, idx) => ops.push(`1 0 0 1 50 ${786 - idx * 18} Tm (${escPdf(tl)}) Tj`))
            ops.push(`0.992 0.902 0.541 rg /F1 9.5 Tf 1 0 0 1 50 744 Tm (${escPdf(cleanSub.slice(0, 82))}) Tj ET`)
            y = 708
        } else {
            ops.push("0.016 0.471 0.341 rg 36 804 523 1.5 re f")
            ops.push(`BT 0.016 0.471 0.341 rg /F2 9 Tf 1 0 0 1 36 810 Tm (${escPdf(cleanTitle.slice(0, 74))}) Tj ET`)
            y = 784
        }

        for (const it of pItems) {
            if (it.kind === "blank") { y -= 8; continue }
            if (it.kind === "heading") {
                y -= 4
                ops.push(`0.925 0.992 0.961 rg 36 ${y - 4} 523 18 re f`)
                ops.push(`0.016 0.471 0.341 rg 36 ${y - 4} 4 18 re f`)
                ops.push(`BT 0.024 0.306 0.231 rg /F2 11 Tf 1 0 0 1 46 ${y + 1} Tm (${escPdf(it.text)}) Tj ET`)
                y -= 20
            } else if (it.kind === "bullet") {
                const isFirstLine = !it.text.startsWith("  ")
                if (isFirstLine) ops.push(`0.016 0.471 0.341 rg 44 ${y + 2} 4 4 re f`)
                ops.push(`BT 0.118 0.161 0.231 rg /F1 10 Tf 1 0 0 1 54 ${y} Tm (${escPdf(it.text.trim())}) Tj ET`)
                y -= 14.5
            } else {
                ops.push(`BT 0.118 0.161 0.231 rg /F1 10 Tf 1 0 0 1 40 ${y} Tm (${escPdf(it.text)}) Tj ET`)
                y -= 14.5
            }
        }

        ops.push("0.796 0.835 0.882 rg 36 44 523 0.8 re f")
        ops.push(`BT 0.392 0.455 0.545 rg /F1 8.5 Tf 1 0 0 1 36 30 Tm (NursifyGH Clinical & Academic Study Pack (nursifygh.vercel.app)   |   Page ${pIdx + 1} of ${pages.length}) Tj ET`)
        const s = ops.join("\n")
        streams.push(s)
        pageObjNums.push(nextObj)
        nextObj += 2
    })

    objects[1] = "<< /Type /Catalog /Pages 2 0 R >>"
    objects[2] = `<< /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(" ")}] /Count ${pageObjNums.length} >>`
    objects[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"
    objects[4] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>"
    pageObjNums.forEach((pObj, i) => {
        objects[pObj] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${pObj + 1} 0 R >>`
        objects[pObj + 1] = `<< /Length ${streams[i].length} >>\nstream\n${streams[i]}\nendstream`
    })

    let pdf = "%PDF-1.4\n"
    const offsets: number[] = [0]
    for (let id = 1; id < objects.length; id++) { offsets[id] = pdf.length; pdf += `${id} 0 obj\n${objects[id]}\nendobj\n` }
    const xrefStart = pdf.length
    pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`
    for (let id = 1; id < objects.length; id++) pdf += `${String(offsets[id]).padStart(10, "0")} 00000 n \n`
    pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`
    triggerBlobDownload(new Blob([pdf], { type: "application/pdf" }), `${sanitizeFilename(cleanTitle)}.pdf`)
}

export function exportAsDocx(title: string, subtitle: string, markdownText: string) {
    const cleanTitle = stripMarkdownTokens(title) || "NursifyGH Study Notes"
    const cleanSub = stripMarkdownTokens(subtitle) || "NursifyGH | Study. Practise. Excel."
    const paras: string[] = [
        `<w:p><w:pPr><w:shd w:val="clear" w:color="auto" w:fill="047857"/><w:spacing w:before="80" w:after="60"/></w:pPr><w:r><w:rPr><w:b/><w:color w:val="FFFFFF"/><w:sz w:val="32"/></w:rPr><w:t xml:space="preserve">  ${escapeXml(cleanTitle)}</w:t></w:r></w:p>`,
        `<w:p><w:pPr><w:spacing w:after="200"/></w:pPr><w:r><w:rPr><w:i/><w:color w:val="047857"/><w:sz w:val="20"/></w:rPr><w:t>${escapeXml(cleanSub)}</w:t></w:r></w:p>`,
    ]
    for (const raw of markdownText.split(/\r?\n/)) {
        const t = raw.trim()
        if (!t) { paras.push(`<w:p/>`); continue }
        const isH = /^#{1,4}\s+/.test(t)
        const isB = /^[-*•]\s+/.test(t)
        const plain = stripMarkdownTokens(t.replace(/^[-*•]\s+/, ""))
        if (isH) {
            paras.push(`<w:p><w:pPr><w:shd w:val="clear" w:color="auto" w:fill="ECFDF5"/><w:spacing w:before="180" w:after="70"/></w:pPr><w:r><w:rPr><w:b/><w:color w:val="064E3B"/><w:sz w:val="25"/></w:rPr><w:t xml:space="preserve"> ${escapeXml(plain)}</w:t></w:r></w:p>`)
        } else if (isB) {
            paras.push(`<w:p><w:pPr><w:ind w:left="360"/><w:spacing w:after="65"/></w:pPr><w:r><w:rPr><w:sz w:val="22"/></w:rPr><w:t xml:space="preserve">•  ${escapeXml(plain)}</w:t></w:r></w:p>`)
        } else {
            paras.push(`<w:p><w:pPr><w:spacing w:after="90"/></w:pPr><w:r><w:rPr><w:sz w:val="22"/></w:rPr><w:t xml:space="preserve">${escapeXml(plain)}</w:t></w:r></w:p>`)
        }
    }
    const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`
    const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`
    const docXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${paras.join("")}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1080" w:right="1080" w:bottom="1080" w:left="1080"/></w:sectPr></w:body></w:document>`
    triggerBlobDownload(buildZipBlob([{ path: "[Content_Types].xml", content: contentTypes }, { path: "_rels/.rels", content: rels }, { path: "word/document.xml", content: docXml }], "application/vnd.openxmlformats-officedocument.wordprocessingml.document"), `${sanitizeFilename(cleanTitle)}.docx`)
}

function sanitizeStudyPackPptxMarkdown(raw: string): string {
    const text = raw
        .replace(/Data Protection Act,\s*2012\s*\(Act\s*842\)/gi, "Data Protection Act, 2012 (Act 843)")
        .replace(/Data Protection Act\s*\(Act\s*842\)/gi, "Data Protection Act, 2012 (Act 843)")
        .replace(/Ghana Data Protection Authority\s*\(GDPA\)/gi, "Data Protection Commission (DPC)")
        .replace(/Ghana Data Protection Authority/gi, "Data Protection Commission, Ghana")
    const refMatch = text.match(/(^##\s*(?:\d+\.\s*)?(?:(?:Key|Selected|Academic|Core)\s+)?(?:References|Bibliography|Works Cited)[^\n]*\n)([\s\S]*)$/im)
    if (!refMatch || refMatch.index === undefined) return text
    const body = text.slice(0, refMatch.index).trimEnd()
    const head = refMatch[1].trim()
    const seen = new Set<string>()
    const kept: string[] = []
    for (const ln of refMatch[2].split(/\r?\n/).map((l) => l.trim()).filter(Boolean)) {
        if (ln.startsWith("## ")) break
        const stem = ln.toLowerCase().replace(/\b\d+\b/g, "#").replace(/[^a-z#]+/g, " ").trim().split(/\s+/).slice(0, 10).join(" ")
        if (seen.has(stem)) continue
        const years = ln.match(/\b(20\d{2}|21\d{2})\b/g) || []
        if (years.some((y) => Number(y) > 2026)) continue
        seen.add(stem)
        kept.push(ln)
        if (kept.length >= 8) break
    }
    return kept.length ? `${body}\n\n${head}\n\n${kept.join("\n")}` : text
}

export function exportAsPptx(title: string, subtitle: string, markdownText: string) {
    markdownText = sanitizeStudyPackPptxMarkdown(markdownText)
    const cleanTitle = stripMarkdownTokens(title) || "NursifyGH Lecture Slides"
    const cleanSub = stripMarkdownTokens(subtitle) || "NursifyGH | Study. Practise. Excel."
    interface SlideData { heading: string; bullets: string[] }
    const slides: SlideData[] = []
    let cur: SlideData = { heading: "Key Academic & Clinical Concepts", bullets: [] }
    for (const raw of markdownText.split(/\r?\n/)) {
        const t = raw.trim()
        if (!t) continue
        const isH = /^#{1,4}\s+/.test(t) || (/^\*\*.*\*\*$/.test(t) && t.length < 85)
        const plain = stripMarkdownTokens(t.replace(/^[-*•]\s+/, ""))
        if (!plain) continue
        if (isH) {
            if (cur.bullets.length) slides.push(cur)
            cur = { heading: plain, bullets: [] }
        } else {
            cur.bullets.push(plain)
            if (cur.bullets.length >= 5) {
                slides.push(cur)
                cur = { heading: `${cur.heading} (Cont.)`, bullets: [] }
            }
        }
    }
    if (cur.bullets.length || !slides.length) slides.push(cur)
    const deckSlides = slides.slice(0, 15)
    const totalSlides = 1 + deckSlides.length

    const coverXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld>
    <p:bg><p:bgPr><a:solidFill><a:srgbClr val="064E3B"/></a:solidFill><a:effectLst/></p:bgPr></p:bg>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>
      <p:sp><p:nvSpPr><p:cNvPr id="2" name="Bar"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="274320" cy="6858000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="F59E0B"/></a:solidFill></p:spPr></p:sp>
      <p:sp><p:nvSpPr><p:cNvPr id="3" name="Badge"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="822960" y="1097280"/><a:ext cx="10515600" cy="457200"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr><p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="en-GB" sz="1400" b="1"><a:solidFill><a:srgbClr val="FCD34D"/></a:solidFill></a:rPr><a:t>NURSIFYGH CLINICAL &amp; ACADEMIC PRESENTATION</a:t></a:r></a:p></p:txBody></p:sp>
      <p:sp><p:nvSpPr><p:cNvPr id="4" name="Title"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="822960" y="1737360"/><a:ext cx="10515600" cy="2194560"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr><p:txBody><a:bodyPr wrap="square"/><a:lstStyle/><a:p><a:r><a:rPr lang="en-GB" sz="3600" b="1"><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill></a:rPr><a:t>${escapeXml(cleanTitle)}</a:t></a:r></p:p></p:txBody></p:sp>
      <p:sp><p:nvSpPr><p:cNvPr id="5" name="Divider"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="822960" y="4023360"/><a:ext cx="3200400" cy="54864"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="F59E0B"/></a:solidFill></p:spPr></p:sp>
      <p:sp><p:nvSpPr><p:cNvPr id="6" name="Sub"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="822960" y="4297680"/><a:ext cx="10515600" cy="914400"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr><p:txBody><a:bodyPr wrap="square"/><a:lstStyle/><a:p><a:r><a:rPr lang="en-GB" sz="1800"><a:solidFill><a:srgbClr val="D1FAE5"/></a:solidFill></a:rPr><a:t>${escapeXml(cleanSub)}</a:t></a:r></p:p></p:txBody></p:sp>
      <p:sp><p:nvSpPr><p:cNvPr id="7" name="Foot"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="822960" y="6035040"/><a:ext cx="10515600" cy="365760"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr><p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="en-GB" sz="1200"><a:solidFill><a:srgbClr val="6EE7B7"/></a:solidFill></a:rPr><a:t>Study. Practise. Excel.  |  nursifygh.vercel.app</a:t></a:r></p:p></p:txBody></p:sp>
    </p:spTree>
  </p:cSld>
</p:sld>`

    const contentXml = (s: SlideData, idx: number) => {
        const paras = s.bullets.map((b) => `<a:p><a:pPr marL="320040" indent="-320040"><a:spcAft><a:spcPts val="1200"/></a:spcAft><a:buChar char="▪"/></a:pPr><a:r><a:rPr lang="en-GB" sz="1750"><a:solidFill><a:srgbClr val="1E293B"/></a:solidFill></a:rPr><a:t>${escapeXml(b)}</a:t></a:r></a:p>`).join("")
        return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld>
    <p:bg><p:bgPr><a:solidFill><a:srgbClr val="F8FAFC"/></a:solidFill><a:effectLst/></p:bgPr></p:bg>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>
      <p:sp><p:nvSpPr><p:cNvPr id="2" name="TopBanner"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="12192000" cy="1143000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="047857"/></a:solidFill></p:spPr></p:sp>
      <p:sp><p:nvSpPr><p:cNvPr id="3" name="GoldLine"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="0" y="1143000"/><a:ext cx="12192000" cy="45720"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="F59E0B"/></a:solidFill></p:spPr></p:sp>
      <p:sp><p:nvSpPr><p:cNvPr id="4" name="Header"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="548640" y="228600"/><a:ext cx="11094720" cy="685800"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr><p:txBody><a:bodyPr wrap="square" anchor="ctr"/><a:lstStyle/><a:p><a:r><a:rPr lang="en-GB" sz="2200" b="1"><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill></a:rPr><a:t>${escapeXml(s.heading)}</a:t></a:r></p:p></p:txBody></p:sp>
      <p:sp><p:nvSpPr><p:cNvPr id="5" name="Card"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="548640" y="1463040"/><a:ext cx="11094720" cy="4572000"/></a:xfrm><a:prstGeom prst="roundRect"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill><a:ln w="12700"><a:solidFill><a:srgbClr val="CBD5E1"/></a:solidFill></a:ln></p:spPr></p:sp>
      <p:sp><p:nvSpPr><p:cNvPr id="6" name="Body"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="822960" y="1691640"/><a:ext cx="10546080" cy="4114800"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr><p:txBody><a:bodyPr wrap="square"/><a:lstStyle/>${paras}</p:txBody></p:sp>
      <p:sp><p:nvSpPr><p:cNvPr id="7" name="Footer"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="548640" y="6263640"/><a:ext cx="11094720" cy="365760"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr><p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="en-GB" sz="1150"><a:solidFill><a:srgbClr val="64748B"/></a:solidFill></a:rPr><a:t>${escapeXml(cleanTitle.slice(0, 52))}   |   NursifyGH   |   Slide ${idx + 2} of ${totalSlides}</a:t></a:r></p:p></p:txBody></p:sp>
    </p:spTree>
  </p:cSld>
</p:sld>`
    }

    const files: Array<{ path: string; content: string }> = []
    const overrides: string[] = []; const rels: string[] = []; const sldIds: string[] = []
    const layoutRel = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/></Relationships>`
    ;[coverXml, ...deckSlides.map((s, i) => contentXml(s, i))].forEach((xml, i) => {
        const n = i + 1
        files.push({ path: `ppt/slides/slide${n}.xml`, content: xml }, { path: `ppt/slides/_rels/slide${n}.xml.rels`, content: layoutRel })
        overrides.push(`<Override PartName="/ppt/slides/slide${n}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`)
        rels.push(`<Relationship Id="rId${n + 2}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide${n}.xml"/>`)
        sldIds.push(`<p:sldId id="${255 + n}" r:id="rId${n + 2}"/>`)
    })
    files.push(
        { path: "[Content_Types].xml", content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/><Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/><Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/>${overrides.join("")}</Types>` },
        { path: "_rels/.rels", content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/></Relationships>` },
        { path: "ppt/presentation.xml", content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>${sldIds.join("")}</p:sldIdLst><p:sldSz cx="12192000" cy="6858000" type="screen16x9"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>` },
        { path: "ppt/_rels/presentation.xml.rels", content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideMaster" Target="slideMasters/slideMaster1.xml"/>${rels.join("")}</Relationships>` },
        { path: "ppt/slideMasters/slideMaster1.xml", content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sldMaster xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/></p:spTree></p:cSld><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>` },
        { path: "ppt/slideMasters/_rels/slideMaster1.xml.rels", content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout1.xml"/></Relationships>` },
        { path: "ppt/slideLayouts/slideLayout1.xml", content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><p:sldLayout xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" type="blank"><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/></p:spTree></p:cSld></p:sldLayout>` }
    )
    triggerBlobDownload(buildZipBlob(files, "application/vnd.openxmlformats-officedocument.presentationml.presentation"), `${sanitizeFilename(cleanTitle)}.pptx`)
}
