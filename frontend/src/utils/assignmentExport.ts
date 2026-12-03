// Print-ready Institutional Assignment Exporter (.pdf, .docx, .pptx)
// Generates formal university/health-college cover pages, typography, margins, and citations with 0 MB server storage.

import { exportAsPptx } from "./documentExport"

export interface GroupMember {
    name: string
    indexNumber: string
}

export interface AssignmentCoverMeta {
    institution: string
    department: string
    programme: string
    level: string
    courseCode: string
    courseTitle: string
    assignmentTitle: string
    submissionMode: "INDIVIDUAL" | "GROUP"
    studentName: string
    indexNumber: string
    groupName: string
    groupMembers: GroupMember[]
    lecturerName: string
    submissionDate: string
    citationStyle: string
    fontFamily: "Times New Roman" | "Arial"
    lineSpacing: "1.5" | "2.0"
}

function sanitizeFile(raw: string): string {
    const clean = (raw || "NursifyGH_Assignment")
        .replace(/[^a-zA-Z0-9\s_-]/g, "")
        .trim()
        .replace(/\s+/g, "_")
        .slice(0, 52)
    return clean || "NursifyGH_Assignment"
}

function escapeXml(str: string): string {
    return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;")
}

function stripMd(line: string): string {
    return line
        .replace(/^#{1,6}\s*/, "")
        .replace(/\*\*(.*?)\*\*/g, "$1")
        .replace(/__(.*?)__/g, "$1")
        .replace(/`([^`]+)`/g, "$1")
        .trim()
}

function triggerDownload(blob: Blob, filename: string) {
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

function buildZip(files: Array<{ path: string; content: string }>, mimeType: string): Blob {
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
        lv.setUint32(14, checksum, true)
        lv.setUint32(18, dataBytes.length, true)
        lv.setUint32(22, dataBytes.length, true)
        lv.setUint16(26, nameBytes.length, true)
        localHeader.set(nameBytes, 30)
        localParts.push(localHeader, dataBytes)

        const centralHeader = new Uint8Array(46 + nameBytes.length)
        const cv = new DataView(centralHeader.buffer)
        cv.setUint32(0, 0x02014b50, true)
        cv.setUint16(4, 20, true)
        cv.setUint16(6, 20, true)
        cv.setUint16(8, 0x0800, true)
        cv.setUint32(16, checksum, true)
        cv.setUint32(20, dataBytes.length, true)
        cv.setUint32(24, dataBytes.length, true)
        cv.setUint16(28, nameBytes.length, true)
        cv.setUint32(42, offset, true)
        centralHeader.set(nameBytes, 46)
        centralParts.push(centralHeader)

        offset += localHeader.length + dataBytes.length
    }

    const centralSize = centralParts.reduce((acc, p) => acc + p.length, 0)
    const endRecord = new Uint8Array(22)
    const ev = new DataView(endRecord.buffer)
    ev.setUint32(0, 0x06054b50, true)
    ev.setUint16(8, files.length, true)
    ev.setUint16(10, files.length, true)
    ev.setUint32(12, centralSize, true)
    ev.setUint32(16, offset, true)

    const allParts = [...localParts, ...centralParts, endRecord]
    const totalLen = allParts.reduce((s, p) => s + p.byteLength, 0)
    const combined = new Uint8Array(new ArrayBuffer(totalLen))
    let pos = 0
    for (const p of allParts) {
        combined.set(p, pos)
        pos += p.byteLength
    }
    return new Blob([combined], { type: mimeType })
}

function toPdfSafe(text: string): string {
    return text
        .replace(/[•●▪]/g, "-")
        .replace(/[–—‑]/g, "-")
        .replace(/[‘’]/g, "'")
        .replace(/[“”]/g, '"')
        .replace(/→/g, "->")
        .replace(/≤/g, "<=")
        .replace(/≥/g, ">=")
        .replace(/±/g, "+/-")
        .replace(/×/g, "x")
        .replace(/°/g, " deg")
        .replace(/[^\x20-\x7E]/g, " ")
}

function escapePdf(text: string): string {
    return toPdfSafe(text)
        .replace(/\\/g, "\\\\")
        .replace(/\(/g, "\\(")
        .replace(/\)/g, "\\)")
}

function wrapLines(text: string, maxChars: number): string[] {
    const words = text.split(/\s+/).filter(Boolean)
    if (words.length === 0) return [""]
    const out: string[] = []
    let cur = ""
    for (const w of words) {
        if (!cur) cur = w
        else if (cur.length + 1 + w.length <= maxChars) cur += " " + w
        else {
            out.push(cur)
            cur = w
        }
    }
    if (cur) out.push(cur)
    return out
}

export function exportAssignmentPdf(meta: AssignmentCoverMeta, bodyMarkdown: string) {
    const isSerif = meta.fontFamily === "Times New Roman"
    const regFont = isSerif ? "Times-Roman" : "Helvetica"
    const boldFont = isSerif ? "Times-Bold" : "Helvetica-Bold"
    const lineStep = meta.lineSpacing === "2.0" ? 21 : 17

    // Page 1: Formal Institutional Cover Page
    const coverOps: string[] = ["BT"]
    const centerLine = (txt: string, y: number, bold: boolean, size: number) => {
        const safe = toPdfSafe(txt)
        const approxW = safe.length * size * 0.47
        const x = Math.max(54, (595 - approxW) / 2)
        coverOps.push(`${bold ? "/F2" : "/F1"} ${size} Tf 1 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)} Tm (${escapePdf(safe)}) Tj`)
    }

    let cy = 735
    for (const line of wrapLines(meta.institution.toUpperCase(), 44)) {
        centerLine(line, cy, true, 15)
        cy -= 22
    }
    cy -= 6
    for (const line of wrapLines(meta.department.toUpperCase(), 50)) {
        centerLine(line, cy, true, 12)
        cy -= 18
    }
    cy -= 8
    centerLine(`${meta.programme} (${meta.level})`, cy, false, 11.5)
    cy -= 38

    centerLine("========================================================", cy, false, 10)
    cy -= 26
    const courseBanner = [meta.courseCode, meta.courseTitle].filter(Boolean).join(": ") || "ACADEMIC ASSIGNMENT"
    for (const line of wrapLines(courseBanner.toUpperCase(), 46)) {
        centerLine(line, cy, true, 13)
        cy -= 20
    }
    cy -= 14
    for (const line of wrapLines(meta.assignmentTitle, 48)) {
        centerLine(line, cy, true, 12.5)
        cy -= 19
    }
    cy -= 10
    centerLine("========================================================", cy, false, 10)
    cy -= 42

    const leftMeta: string[] = []
    if (meta.submissionMode === "GROUP") {
        leftMeta.push(`GROUP: ${meta.groupName || "Study Group"}`)
        leftMeta.push("GROUP MEMBERS:")
        const validMembers = meta.groupMembers.filter((m) => m.name.trim() || m.indexNumber.trim())
        if (validMembers.length > 0) {
            validMembers.forEach((m, idx) => {
                leftMeta.push(`  ${idx + 1}. ${m.name.trim() || "Member"}  —  Index No: ${m.indexNumber.trim() || "N/A"}`)
            })
        } else {
            leftMeta.push(`  1. ${meta.studentName || "Student"}  —  Index No: ${meta.indexNumber || "N/A"}`)
        }
    } else {
        leftMeta.push(`STUDENT NAME: ${meta.studentName || "________________________"}`)
        leftMeta.push(`INDEX NUMBER: ${meta.indexNumber || "________________________"}`)
    }
    leftMeta.push(`PROGRAMME / LEVEL: ${meta.programme} (${meta.level})`)
    leftMeta.push(`LECTURER / PRECEPTOR: ${meta.lecturerName || "________________________"}`)
    leftMeta.push(`CITATION FORMAT: ${meta.citationStyle}`)
    leftMeta.push(`DATE OF SUBMISSION: ${meta.submissionDate || new Date().toLocaleDateString("en-GB")}`)

    for (const row of leftMeta) {
        for (const wrapped of wrapLines(row, 68)) {
            coverOps.push(`/F2 11 Tf 1 0 0 1 72 ${cy.toFixed(1)} Tm (${escapePdf(wrapped)}) Tj`)
            cy -= 20
        }
    }
    coverOps.push("ET")

    // Body Pages
    const formatted: Array<{ text: string; bold: boolean }> = [
        { text: meta.assignmentTitle.toUpperCase(), bold: true },
        { text: "", bold: false },
    ]
    for (const raw of bodyMarkdown.split(/\r?\n/)) {
        const trimmed = raw.trim()
        if (!trimmed) {
            formatted.push({ text: "", bold: false })
            continue
        }
        const isHeading = /^#{1,4}\s+/.test(trimmed) || (/^\*\*.*\*\*$/.test(trimmed) && trimmed.length < 95)
        const plain = stripMd(trimmed)
        for (const w of wrapLines(plain, isHeading ? 66 : 78)) {
            formatted.push({ text: w, bold: isHeading })
        }
    }

    const linesPerPage = meta.lineSpacing === "2.0" ? 31 : 38
    const bodyPages: Array<Array<{ text: string; bold: boolean }>> = []
    for (let i = 0; i < formatted.length; i += linesPerPage) {
        bodyPages.push(formatted.slice(i, i + linesPerPage))
    }
    if (bodyPages.length === 0) bodyPages.push([{ text: meta.assignmentTitle, bold: true }])

    const pageStreams: string[] = [coverOps.join("\n")]
    const totalAllPages = 1 + bodyPages.length

    bodyPages.forEach((pLines, pIdx) => {
        const ops: string[] = [
            "BT",
            `/F1 9 Tf 1 0 0 1 72 798 Tm (${escapePdf(`${meta.courseCode || meta.institution}  |  ${meta.studentName || meta.groupName}`)}) Tj`,
        ]
        let y = 768
        for (const item of pLines) {
            if (!item.text) {
                y -= 11
                continue
            }
            ops.push(`${item.bold ? "/F2 12" : "/F1 11.5"} Tf 1 0 0 1 72 ${y.toFixed(1)} Tm (${escapePdf(item.text)}) Tj`)
            y -= item.bold ? lineStep + 4 : lineStep
        }
        ops.push(
            `/F1 9.5 Tf 1 0 0 1 268 38 Tm (Page ${pIdx + 2} of ${totalAllPages}) Tj`,
            "ET"
        )
        pageStreams.push(ops.join("\n"))
    })

    const objects: string[] = []
    const pageObjNums: number[] = []
    let nextId = 5

    for (let i = 0; i < pageStreams.length; i++) {
        pageObjNums.push(nextId)
        nextId += 2
    }

    objects[1] = "<< /Type /Catalog /Pages 2 0 R >>"
    objects[2] = `<< /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(" ")}] /Count ${pageObjNums.length} >>`
    objects[3] = `<< /Type /Font /Subtype /Type1 /BaseFont /${regFont} >>`
    objects[4] = `<< /Type /Font /Subtype /Type1 /BaseFont /${boldFont} >>`

    pageStreams.forEach((stream, i) => {
        const pObj = pageObjNums[i]
        const cObj = pObj + 1
        objects[pObj] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${cObj} 0 R >>`
        objects[cObj] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`
    })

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

    triggerDownload(new Blob([pdf], { type: "application/pdf" }), `${sanitizeFile(meta.courseCode || meta.assignmentTitle)}.pdf`)
}

export function exportAssignmentDocx(meta: AssignmentCoverMeta, bodyMarkdown: string) {
    const fontName = meta.fontFamily
    const lineTwips = meta.lineSpacing === "2.0" ? "480" : "360"
    const rFonts = `<w:rFonts w:ascii="${fontName}" w:hAnsi="${fontName}" w:cs="${fontName}"/>`

    const centerPara = (text: string, sizeHalfPts: number, bold = true, spaceAfter = 140) =>
        `<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:after="${spaceAfter}"/></w:pPr><w:r><w:rPr>${rFonts}${bold ? "<w:b/>" : ""}<w:sz w:val="${sizeHalfPts}"/><w:szCs w:val="${sizeHalfPts}"/></w:rPr><w:t xml:space="preserve">${escapeXml(text)}</w:t></w:r></w:p>`

    const metaRow = (label: string, value: string) =>
        `<w:p><w:pPr><w:spacing w:after="120" w:line="320" w:lineRule="auto"/></w:pPr><w:r><w:rPr>${rFonts}<w:b/><w:sz w:val="24"/></w:rPr><w:t xml:space="preserve">${escapeXml(label)}: </w:t></w:r><w:r><w:rPr>${rFonts}<w:sz w:val="24"/></w:rPr><w:t xml:space="preserve">${escapeXml(value)}</w:t></w:r></w:p>`

    const coverBlocks: string[] = [
        centerPara(meta.institution.toUpperCase(), 32, true, 120),
        centerPara(meta.department.toUpperCase(), 26, true, 100),
        centerPara(`${meta.programme} — ${meta.level}`, 24, false, 360),
        centerPara([meta.courseCode, meta.courseTitle].filter(Boolean).join(": ").toUpperCase(), 28, true, 180),
        centerPara(meta.assignmentTitle, 26, true, 420),
    ]

    if (meta.submissionMode === "GROUP") {
        coverBlocks.push(metaRow("GROUP NAME", meta.groupName || "Study Group"))
        const members = meta.groupMembers.filter((m) => m.name.trim() || m.indexNumber.trim())
        if (members.length > 0) {
            members.forEach((m, idx) => {
                coverBlocks.push(metaRow(`MEMBER ${idx + 1}`, `${m.name.trim() || "Member"} (Index No: ${m.indexNumber.trim() || "N/A"})`))
            })
        } else {
            coverBlocks.push(metaRow("MEMBER 1", `${meta.studentName || "Student"} (Index No: ${meta.indexNumber || "N/A"})`))
        }
    } else {
        coverBlocks.push(metaRow("STUDENT NAME", meta.studentName || "________________________"))
        coverBlocks.push(metaRow("INDEX NUMBER", meta.indexNumber || "________________________"))
    }

    coverBlocks.push(
        metaRow("PROGRAMME & LEVEL", `${meta.programme} (${meta.level})`),
        metaRow("LECTURER / PRECEPTOR", meta.lecturerName || "________________________"),
        metaRow("CITATION STANDARD", meta.citationStyle),
        metaRow("SUBMISSION DATE", meta.submissionDate || new Date().toLocaleDateString("en-GB")),
        `<w:p><w:r><w:br w:type="page"/></w:r></w:p>`,
        centerPara(meta.assignmentTitle.toUpperCase(), 26, true, 240)
    )

    const bodyBlocks: string[] = []
    for (const raw of bodyMarkdown.split(/\r?\n/)) {
        const trimmed = raw.trim()
        if (!trimmed) {
            bodyBlocks.push(`<w:p/>`)
            continue
        }
        const isHeading = /^#{1,4}\s+/.test(trimmed) || (/^\*\*.*\*\*$/.test(trimmed) && trimmed.length < 95)
        const isBullet = /^[-*•]\s+/.test(trimmed)
        const plain = stripMd(trimmed.replace(/^[-*•]\s+/, ""))

        if (isHeading) {
            bodyBlocks.push(
                `<w:p><w:pPr><w:spacing w:before="220" w:after="100" w:line="${lineTwips}" w:lineRule="auto"/></w:pPr><w:r><w:rPr>${rFonts}<w:b/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr><w:t xml:space="preserve">${escapeXml(plain)}</w:t></w:r></w:p>`
            )
        } else if (isBullet) {
            bodyBlocks.push(
                `<w:p><w:pPr><w:ind w:left="420"/><w:spacing w:after="100" w:line="${lineTwips}" w:lineRule="auto"/></w:pPr><w:r><w:rPr>${rFonts}<w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr><w:t xml:space="preserve">•  ${escapeXml(plain)}</w:t></w:r></w:p>`
            )
        } else {
            bodyBlocks.push(
                `<w:p><w:pPr><w:jc w:val="both"/><w:spacing w:after="140" w:line="${lineTwips}" w:lineRule="auto"/></w:pPr><w:r><w:rPr>${rFonts}<w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr><w:t xml:space="preserve">${escapeXml(plain)}</w:t></w:r></w:p>`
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

    // 1-inch margins = 1440 twips on A4 (11906 x 16838)
    const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${coverBlocks.join("\n    ")}
    ${bodyBlocks.join("\n    ")}
    <w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr>
  </w:body>
</w:document>`

    const blob = buildZip(
        [
            { path: "[Content_Types].xml", content: contentTypes },
            { path: "_rels/.rels", content: rels },
            { path: "word/document.xml", content: documentXml },
        ],
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    )
    triggerDownload(blob, `${sanitizeFile(meta.courseCode || meta.assignmentTitle)}.docx`)
}

export function exportAssignmentPptx(meta: AssignmentCoverMeta, bodyMarkdown: string) {
    const sub = `${meta.institution} • ${meta.courseCode || meta.programme} (${meta.level})`
    exportAsPptx(meta.assignmentTitle, sub, bodyMarkdown)
}
