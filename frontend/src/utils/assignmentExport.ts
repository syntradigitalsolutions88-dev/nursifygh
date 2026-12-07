// Print-ready Institutional Assignment Exporter (.pdf, .docx, .pptx)
// Renders formal cover pages (with optional school crest, bordered group members table, and Declaration of Originality),
// unnumbered cover page + Arabic page numbers starting on Body Page 1, page break before References with 0.5" hanging indents,
// structured tables for NANDA Care Plans and Clinical Drug Studies, and plain-white academic seminar slides.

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
    includeDeclaration?: boolean
    crestDataUrl?: string
}

type DocBlock =
    | { kind: "heading"; text: string }
    | { kind: "bullet"; text: string }
    | { kind: "paragraph"; text: string }
    | { kind: "table"; headers: string[]; rows: string[][] }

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

function isSeparatorRow(cells: string[]): boolean {
    return cells.every((c) => /^[:\-\s]+$/.test(c.trim()) && c.trim().length > 0)
}

function splitPipeRow(line: string): string[] {
    const raw = line.trim().replace(/^\|/, "").replace(/\|$/, "")
    return raw.split("|").map((c) => stripMd(c))
}

function isReferencesHeading(text: string): boolean {
    const clean = text.replace(/^[0-9.]+\s*/, "").trim().toLowerCase()
    return clean.startsWith("references") || clean.startsWith("bibliography") || clean.startsWith("reference list")
}

function parseMarkdownBlocks(markdown: string): DocBlock[] {
    const blocks: DocBlock[] = []
    const lines = markdown.split(/\r?\n/)
    let i = 0

    while (i < lines.length) {
        const trimmed = lines[i].trim()
        if (!trimmed) {
            i++
            continue
        }

        if (trimmed.includes("|") && splitPipeRow(trimmed).length >= 2) {
            const tableRows: string[][] = []
            while (i < lines.length) {
                const cur = lines[i].trim()
                if (!cur.includes("|")) break
                const cells = splitPipeRow(cur)
                if (cells.length >= 2 && !isSeparatorRow(cells)) {
                    tableRows.push(cells)
                }
                i++
            }
            if (tableRows.length >= 1) {
                const colCount = Math.max(...tableRows.map((r) => r.length))
                const padRow = (r: string[]) => {
                    const copy = [...r]
                    while (copy.length < colCount) copy.push("")
                    return copy.slice(0, colCount)
                }
                const headers = padRow(tableRows[0])
                const dataRows = tableRows.slice(1).map(padRow)
                blocks.push({ kind: "table", headers, rows: dataRows })
            }
            continue
        }

        if (/^#{1,4}\s+/.test(trimmed) || (/^\*\*.*\*\*$/.test(trimmed) && trimmed.length < 95)) {
            blocks.push({ kind: "heading", text: stripMd(trimmed) })
        } else if (/^[-*•]\s+/.test(trimmed)) {
            blocks.push({ kind: "bullet", text: stripMd(trimmed.replace(/^[-*•]\s+/, "")) })
        } else {
            blocks.push({ kind: "paragraph", text: stripMd(trimmed) })
        }
        i++
    }

    return blocks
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

type ZipEntry = { path: string; content: string | Uint8Array }

function buildZip(files: ZipEntry[], mimeType: string): Blob {
    const encoder = new TextEncoder()
    const localParts: Uint8Array[] = []
    const centralParts: Uint8Array[] = []
    let offset = 0

    for (const f of files) {
        const nameBytes = encoder.encode(f.path)
        const dataBytes = typeof f.content === "string" ? encoder.encode(f.content) : f.content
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

function decodeJpegDataUrl(dataUrl?: string): { bytes: Uint8Array; width: number; height: number } | null {
    if (!dataUrl || !dataUrl.startsWith("data:image/")) return null
    const commaIdx = dataUrl.indexOf(",")
    if (commaIdx === -1) return null
    const b64 = dataUrl.slice(commaIdx + 1)
    try {
        const binary = atob(b64)
        const bytes = new Uint8Array(binary.length)
        for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i)
        }
        let width = 240
        let height = 240
        let i = 2
        while (i + 9 < bytes.length) {
            if (bytes[i] !== 0xff) {
                i++
                continue
            }
            const marker = bytes[i + 1]
            const segLen = (bytes[i + 2] << 8) | bytes[i + 3]
            if (marker === 0xc0 || marker === 0xc2) {
                height = (bytes[i + 5] << 8) | bytes[i + 6]
                width = (bytes[i + 7] << 8) | bytes[i + 8]
                break
            }
            if (segLen < 2) break
            i += 2 + segLen
        }
        return { bytes, width: Math.max(1, width), height: Math.max(1, height) }
    } catch {
        return null
    }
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
    const jpeg = decodeJpegDataUrl(meta.crestDataUrl)

    // Page 1: Unnumbered Institutional Cover Page
    const coverOps: string[] = ["BT"]
    const centerLine = (txt: string, y: number, bold: boolean, size: number) => {
        const safe = toPdfSafe(txt)
        const approxW = safe.length * size * 0.47
        const x = Math.max(54, (595 - approxW) / 2)
        coverOps.push(`${bold ? "/F2" : "/F1"} ${size} Tf 1 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)} Tm (${escapePdf(safe)}) Tj`)
    }

    let cy = 762
    for (const line of wrapLines(meta.institution.toUpperCase(), 44)) {
        centerLine(line, cy, true, 14.5)
        cy -= 20
    }
    cy -= 3
    for (const line of wrapLines(meta.department.toUpperCase(), 50)) {
        centerLine(line, cy, true, 11.5)
        cy -= 16
    }
    cy -= 5
    centerLine(`${meta.programme} (${meta.level})`, cy, false, 11)
    coverOps.push("ET")

    if (jpeg) {
        const maxSide = 82
        const aspect = jpeg.width / jpeg.height
        const imgW = aspect >= 1 ? maxSide : maxSide * aspect
        const imgH = aspect >= 1 ? maxSide / aspect : maxSide
        const imgX = (595 - imgW) / 2
        const imgY = cy - imgH - 8
        coverOps.push(`q ${imgW.toFixed(1)} 0 0 ${imgH.toFixed(1)} ${imgX.toFixed(1)} ${imgY.toFixed(1)} cm /Im1 Do Q`)
        cy = imgY - 16
    } else {
        cy -= 20
    }

    coverOps.push("BT")
    centerLine("========================================================", cy, false, 10)
    cy -= 20
    const courseBanner = [meta.courseCode, meta.courseTitle].filter(Boolean).join(": ") || "ACADEMIC ASSIGNMENT"
    for (const line of wrapLines(courseBanner.toUpperCase(), 46)) {
        centerLine(line, cy, true, 12.5)
        cy -= 18
    }
    cy -= 6
    for (const line of wrapLines(meta.assignmentTitle, 48)) {
        centerLine(line, cy, true, 12)
        cy -= 17
    }
    cy -= 4
    centerLine("========================================================", cy, false, 10)
    cy -= 24

    const leftMeta: string[] = []
    if (meta.submissionMode === "GROUP") {
        leftMeta.push(`GROUP: ${meta.groupName || "Study Group"}`)
        leftMeta.push("GROUP MEMBERS:")
        const validMembers = meta.groupMembers.filter((m) => m.name.trim() || m.indexNumber.trim())
        if (validMembers.length > 0) {
            validMembers.forEach((m, idx) => {
                leftMeta.push(`  ${idx + 1}. ${m.name.trim() || "Member"}  -  Index No: ${m.indexNumber.trim() || "N/A"}`)
            })
        } else {
            leftMeta.push(`  1. ${meta.studentName || "Student"}  -  Index No: ${meta.indexNumber || "N/A"}`)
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
            coverOps.push(`/F2 10.5 Tf 1 0 0 1 72 ${cy.toFixed(1)} Tm (${escapePdf(wrapped)}) Tj`)
            cy -= 17
        }
    }

    if (meta.includeDeclaration !== false && cy > 110) {
        cy -= 12
        coverOps.push(`/F2 9.5 Tf 1 0 0 1 72 ${cy.toFixed(1)} Tm (DECLARATION OF ORIGINALITY) Tj`)
        cy -= 14
        const declText =
            "I/We declare that this assignment is my/our original academic work and that all clinical guidelines, textbooks, and literature sources used have been properly cited."
        for (const dLine of wrapLines(declText, 76)) {
            coverOps.push(`/F1 9.5 Tf 1 0 0 1 72 ${cy.toFixed(1)} Tm (${escapePdf(dLine)}) Tj`)
            cy -= 14
        }
        cy -= 10
        coverOps.push(`/F1 9.5 Tf 1 0 0 1 72 ${cy.toFixed(1)} Tm (Signature: _______________________      Date: ___________________) Tj`)
    }
    coverOps.push("ET")

    // Build body pages (1-inch margins = 72pt; Arabic page numbering starts at 1 on Body Page 1)
    const blocks = parseMarkdownBlocks(bodyMarkdown)
    const bodyPageOps: string[][] = []
    let curOps: string[] = []
    let y = 755
    const leftMargin = 72
    const contentWidth = 451 // 595 - 2*72 (strict 1-inch margins)
    const bottomLimit = 72
    let inReferences = false

    const startNewBodyPage = () => {
        if (curOps.length > 0) {
            bodyPageOps.push(curOps)
        }
        curOps = []
        y = 755
    }

    startNewBodyPage()

    curOps.push("BT")
    for (const tLine of wrapLines(meta.assignmentTitle.toUpperCase(), 56)) {
        curOps.push(`/F2 12 Tf 1 0 0 1 ${leftMargin} ${y.toFixed(1)} Tm (${escapePdf(tLine)}) Tj`)
        y -= 18
    }
    y -= 8
    curOps.push("ET")

    for (const blk of blocks) {
        if (blk.kind === "table") {
            const cols = Math.max(1, blk.headers.length)
            const colW = contentWidth / cols
            const maxCharsPerCell = Math.max(10, Math.floor((colW - 10) / 5.2))
            const cellLineH = 11.5
            const padV = 6

            const drawSinglePdfRow = (
                ops: string[],
                wrappedCells: string[][],
                rowH: number,
                xStart: number,
                yTop: number,
                wCol: number,
                lh: number,
                pv: number,
                isHdr: boolean
            ) => {
                const yBottom = yTop - rowH
                for (let cIdx = 0; cIdx < cols; cIdx++) {
                    const cx = xStart + cIdx * wCol
                    ops.push("q")
                    ops.push("0.65 w")
                    ops.push("0.35 0.39 0.45 RG")
                    if (isHdr) {
                        ops.push("0.06 0.37 0.33 rg")
                        ops.push(`${cx.toFixed(1)} ${yBottom.toFixed(1)} ${wCol.toFixed(1)} ${rowH.toFixed(1)} re B`)
                    } else {
                        ops.push("1 1 1 rg")
                        ops.push(`${cx.toFixed(1)} ${yBottom.toFixed(1)} ${wCol.toFixed(1)} ${rowH.toFixed(1)} re B`)
                    }
                    ops.push("Q")

                    ops.push("BT")
                    if (isHdr) {
                        ops.push("1 1 1 rg")
                        ops.push(`/F2 9.5 Tf`)
                    } else {
                        ops.push("0.08 0.10 0.14 rg")
                        ops.push(`/F1 9 Tf`)
                    }
                    let ty = yTop - pv - 8.5
                    for (const wLine of wrappedCells[cIdx]) {
                        ops.push(`1 0 0 1 ${(cx + 5).toFixed(1)} ${ty.toFixed(1)} Tm (${escapePdf(wLine)}) Tj`)
                        ty -= lh
                    }
                    ops.push("0 0 0 rg")
                    ops.push("ET")
                }
            }

            const renderRow = (cells: string[], isHeader: boolean) => {
                const wrappedCells = cells.map((c) => wrapLines(c || "-", maxCharsPerCell))
                const maxLines = Math.max(1, ...wrappedCells.map((wc) => wc.length))
                const rowH = maxLines * cellLineH + padV * 2

                if (y - rowH < bottomLimit) {
                    startNewBodyPage()
                    if (!isHeader && blk.headers.length > 0) {
                        const hWrapped = blk.headers.map((c) => wrapLines(c || "-", maxCharsPerCell))
                        const hLines = Math.max(1, ...hWrapped.map((wc) => wc.length))
                        const hRowH = hLines * cellLineH + padV * 2
                        drawSinglePdfRow(curOps, hWrapped, hRowH, leftMargin, y, colW, cellLineH, padV, true)
                        y -= hRowH
                    }
                }
                drawSinglePdfRow(curOps, wrappedCells, rowH, leftMargin, y, colW, cellLineH, padV, isHeader)
                y -= rowH
            }

            y -= 4
            renderRow(blk.headers, true)
            for (const r of blk.rows) {
                renderRow(r, false)
            }
            y -= 10
            continue
        }

        const isHeading = blk.kind === "heading"
        if (isHeading && isReferencesHeading(blk.text)) {
            inReferences = true
            if (curOps.length > 0) {
                startNewBodyPage()
            }
        }

        const prefix = blk.kind === "bullet" && !inReferences ? "- " : ""
        const wrapped = wrapLines(prefix + blk.text, isHeading ? 60 : 72)
        const neededH = wrapped.length * (isHeading ? lineStep + 4 : lineStep) + (isHeading ? 12 : 6)

        if (y - neededH < bottomLimit) {
            startNewBodyPage()
        }

        curOps.push("BT")
        if (isHeading) y -= 4
        wrapped.forEach((w, lineIdx) => {
            const xPos = !isHeading && inReferences && lineIdx > 0 ? leftMargin + 28 : leftMargin
            curOps.push(`${isHeading ? "/F2 12" : "/F1 11.5"} Tf 1 0 0 1 ${xPos} ${y.toFixed(1)} Tm (${escapePdf(w)}) Tj`)
            y -= isHeading ? lineStep + 3 : lineStep
        })
        y -= isHeading ? 6 : 5
        curOps.push("ET")
    }

    if (curOps.length > 0) {
        bodyPageOps.push(curOps)
    }
    if (bodyPageOps.length === 0) {
        bodyPageOps.push(["BT", `/F2 12 Tf 1 0 0 1 ${leftMargin} 750 Tm (${escapePdf(meta.assignmentTitle)}) Tj`, "ET"])
    }

    const pageStreams: string[] = [coverOps.join("\n")]
    const totalBodyPages = bodyPageOps.length

    bodyPageOps.forEach((bOps, pIdx) => {
        const headerOp = [
            "BT",
            `/F1 8.5 Tf 1 0 0 1 ${leftMargin} 798 Tm (${escapePdf(`${meta.courseCode || meta.institution}  |  ${meta.studentName || meta.groupName}`)}) Tj`,
            "ET",
        ]
        // Academic pagination: Cover page unnumbered; Arabic Page 1 begins on Introduction page
        const footerOp = [
            "BT",
            `/F1 9.5 Tf 1 0 0 1 272 42 Tm (Page ${pIdx + 1} of ${totalBodyPages}) Tj`,
            "ET",
        ]
        pageStreams.push([...headerOp, ...bOps, ...footerOp].join("\n"))
    })

    const objects: Array<string | Uint8Array> = []
    const pageObjNums: number[] = []
    let nextId = 5

    for (let i = 0; i < pageStreams.length; i++) {
        pageObjNums.push(nextId)
        nextId += 2
    }

    let imgObjNum = 0
    if (jpeg) {
        imgObjNum = nextId
        nextId += 1
    }

    objects[1] = "<< /Type /Catalog /Pages 2 0 R >>"
    objects[2] = `<< /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(" ")}] /Count ${pageObjNums.length} >>`
    objects[3] = `<< /Type /Font /Subtype /Type1 /BaseFont /${regFont} >>`
    objects[4] = `<< /Type /Font /Subtype /Type1 /BaseFont /${boldFont} >>`

    pageStreams.forEach((stream, i) => {
        const pObj = pageObjNums[i]
        const cObj = pObj + 1
        const xObjPart = i === 0 && imgObjNum ? ` /XObject << /Im1 ${imgObjNum} 0 R >>` : ""
        objects[pObj] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >>${xObjPart} >> /Contents ${cObj} 0 R >>`
        objects[cObj] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`
    })

    if (jpeg && imgObjNum) {
        const headerStr = `<< /Type /XObject /Subtype /Image /Width ${jpeg.width} /Height ${jpeg.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.bytes.length} >>\nstream\n`
        const footerStr = `\nendstream`
        const hBytes = new TextEncoder().encode(headerStr)
        const fBytes = new TextEncoder().encode(footerStr)
        const combinedImg = new Uint8Array(hBytes.length + jpeg.bytes.length + fBytes.length)
        combinedImg.set(hBytes, 0)
        combinedImg.set(jpeg.bytes, hBytes.length)
        combinedImg.set(fBytes, hBytes.length + jpeg.bytes.length)
        objects[imgObjNum] = combinedImg
    }

    const encoder = new TextEncoder()
    const chunks: Uint8Array[] = [encoder.encode("%PDF-1.4\n")]
    const offsets: number[] = [0]
    let currentOffset = chunks[0].length

    for (let id = 1; id < objects.length; id++) {
        offsets[id] = currentOffset
        const objStart = encoder.encode(`${id} 0 obj\n`)
        const objBody = typeof objects[id] === "string" ? encoder.encode(objects[id] as string) : (objects[id] as Uint8Array)
        const objEnd = encoder.encode("\nendobj\n")
        chunks.push(objStart, objBody, objEnd)
        currentOffset += objStart.length + objBody.length + objEnd.length
    }

    const xrefStart = currentOffset
    let xrefStr = `xref\n0 ${objects.length}\n0000000000 65535 f \n`
    for (let id = 1; id < objects.length; id++) {
        xrefStr += `${String(offsets[id]).padStart(10, "0")} 00000 n \n`
    }
    const trailerStr = `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`
    chunks.push(encoder.encode(xrefStr + trailerStr))

    const totalSize = chunks.reduce((s, c) => s + c.length, 0)
    const pdfBytes = new Uint8Array(totalSize)
    let cursor = 0
    for (const c of chunks) {
        pdfBytes.set(c, cursor)
        cursor += c.length
    }

    triggerDownload(new Blob([pdfBytes], { type: "application/pdf" }), `${sanitizeFile(meta.courseCode || meta.assignmentTitle)}.pdf`)
}

export function exportAssignmentDocx(meta: AssignmentCoverMeta, bodyMarkdown: string) {
    const fontName = meta.fontFamily
    const lineTwips = meta.lineSpacing === "2.0" ? "480" : "360"
    const rFonts = `<w:rFonts w:ascii="${fontName}" w:hAnsi="${fontName}" w:cs="${fontName}"/>`
    const jpeg = decodeJpegDataUrl(meta.crestDataUrl)

    const centerPara = (text: string, sizeHalfPts: number, bold = true, spaceAfter = 140) =>
        `<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:after="${spaceAfter}"/></w:pPr><w:r><w:rPr>${rFonts}${bold ? "<w:b/>" : ""}<w:sz w:val="${sizeHalfPts}"/><w:szCs w:val="${sizeHalfPts}"/></w:rPr><w:t xml:space="preserve">${escapeXml(text)}</w:t></w:r></w:p>`

    const metaRow = (label: string, value: string) =>
        `<w:p><w:pPr><w:spacing w:after="110" w:line="320" w:lineRule="auto"/></w:pPr><w:r><w:rPr>${rFonts}<w:b/><w:sz w:val="24"/></w:rPr><w:t xml:space="preserve">${escapeXml(label)}: </w:t></w:r><w:r><w:rPr>${rFonts}<w:sz w:val="24"/></w:rPr><w:t xml:space="preserve">${escapeXml(value)}</w:t></w:r></w:p>`

    let crestBlock = ""
    if (jpeg) {
        const maxSideEmu = 980000
        const aspect = jpeg.width / jpeg.height
        const cx = aspect >= 1 ? maxSideEmu : Math.round(maxSideEmu * aspect)
        const cy = aspect >= 1 ? Math.round(maxSideEmu / aspect) : maxSideEmu
        crestBlock =
            `<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:after="180"/></w:pPr>` +
            `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing">` +
            `<wp:extent cx="${cx}" cy="${cy}"/>` +
            `<wp:docPr id="1" name="SchoolCrest"/>` +
            `<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">` +
            `<a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">` +
            `<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">` +
            `<pic:nvPicPr><pic:cNvPr id="0" name="crest.jpg"/><pic:cNvPicPr/></pic:nvPicPr>` +
            `<pic:blipFill><a:blip r:embed="rIdCrest" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>` +
            `<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>` +
            `</pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`
    }

    const buildWordTable = (headers: string[], rows: string[][], headerFill = "0F766E"): string => {
        const cols = Math.max(1, headers.length)
        const totalDxa = 9026
        const colDxa = Math.floor(totalDxa / cols)
        const gridCols = Array.from({ length: cols }, () => `<w:gridCol w:w="${colDxa}"/>`).join("")

        const tblPr =
            `<w:tblPr>` +
            `<w:tblW w:w="${totalDxa}" w:type="dxa"/>` +
            `<w:tblLayout w:type="fixed"/>` +
            `<w:tblBorders>` +
            `<w:top w:val="single" w:sz="6" w:space="0" w:color="475569"/>` +
            `<w:bottom w:val="single" w:sz="6" w:space="0" w:color="475569"/>` +
            `<w:left w:val="single" w:sz="6" w:space="0" w:color="475569"/>` +
            `<w:right w:val="single" w:sz="6" w:space="0" w:color="475569"/>` +
            `<w:insideH w:val="single" w:sz="4" w:space="0" w:color="94A3B8"/>` +
            `<w:insideV w:val="single" w:sz="4" w:space="0" w:color="94A3B8"/>` +
            `</w:tblBorders>` +
            `<w:tblCellMar><w:top w:w="85" w:type="dxa"/><w:bottom w:w="85" w:type="dxa"/><w:left w:w="110" w:type="dxa"/><w:right w:w="110" w:type="dxa"/></w:tblCellMar>` +
            `</w:tblPr>`

        const makeRowXml = (cells: string[], isHdr: boolean) => {
            const tcXml = Array.from({ length: cols }, (_, idx) => {
                const txt = cells[idx] || "-"
                const shd = isHdr ? `<w:shd w:val="clear" w:color="auto" w:fill="${headerFill}"/>` : ""
                const color = isHdr ? `<w:color w:val="FFFFFF"/>` : `<w:color w:val="0F172A"/>`
                const bold = isHdr ? `<w:b/>` : ""
                return (
                    `<w:tc><w:tcPr><w:tcW w:w="${colDxa}" w:type="dxa"/>${shd}</w:tcPr>` +
                    `<w:p><w:pPr><w:spacing w:after="40" w:line="240" w:lineRule="auto"/></w:pPr>` +
                    `<w:r><w:rPr>${rFonts}${bold}${color}<w:sz w:val="20"/><w:szCs w:val="20"/></w:rPr>` +
                    `<w:t xml:space="preserve">${escapeXml(txt)}</w:t></w:r></w:p></w:tc>`
                )
            }).join("")
            const trPr = isHdr ? `<w:trPr><w:tblHeader/><w:cantSplit/></w:trPr>` : `<w:trPr><w:cantSplit/></w:trPr>`
            return `<w:tr>${trPr}${tcXml}</w:tr>`
        }

        const allRowsXml = [makeRowXml(headers, true), ...rows.map((r) => makeRowXml(r, false))].join("")
        return `<w:tbl>${tblPr}<w:tblGrid>${gridCols}</w:tblGrid>${allRowsXml}</w:tbl><w:p/>`
    }

    const coverBlocks: string[] = [
        centerPara(meta.institution.toUpperCase(), 32, true, 110),
        centerPara(meta.department.toUpperCase(), 26, true, 90),
        centerPara(`${meta.programme} — ${meta.level}`, 24, false, 180),
        ...(crestBlock ? [crestBlock] : []),
        centerPara([meta.courseCode, meta.courseTitle].filter(Boolean).join(": ").toUpperCase(), 28, true, 160),
        centerPara(meta.assignmentTitle, 26, true, 260),
    ]

    if (meta.submissionMode === "GROUP") {
        coverBlocks.push(metaRow("GROUP NAME", meta.groupName || "Study Group"))
        const members = meta.groupMembers.filter((m) => m.name.trim() || m.indexNumber.trim())
        const tableRows =
            members.length > 0
                ? members.map((m, idx) => [String(idx + 1), m.name.trim() || "Member", m.indexNumber.trim() || "N/A"])
                : [["1", meta.studentName || "Student", meta.indexNumber || "N/A"]]
        coverBlocks.push(buildWordTable(["S/N", "Student Full Name", "Index Number"], tableRows, "1E293B"))
    } else {
        coverBlocks.push(metaRow("STUDENT NAME", meta.studentName || "________________________"))
        coverBlocks.push(metaRow("INDEX NUMBER", meta.indexNumber || "________________________"))
    }

    coverBlocks.push(
        metaRow("PROGRAMME & LEVEL", `${meta.programme} (${meta.level})`),
        metaRow("LECTURER / PRECEPTOR", meta.lecturerName || "________________________"),
        metaRow("CITATION STANDARD", meta.citationStyle),
        metaRow("SUBMISSION DATE", meta.submissionDate || new Date().toLocaleDateString("en-GB"))
    )

    if (meta.includeDeclaration !== false) {
        coverBlocks.push(
            `<w:p><w:pPr><w:spacing w:before="200" w:after="60"/></w:pPr><w:r><w:rPr>${rFonts}<w:b/><w:sz w:val="22"/></w:rPr><w:t>DECLARATION OF ORIGINALITY</w:t></w:r></w:p>`,
            `<w:p><w:pPr><w:jc w:val="both"/><w:spacing w:after="160" w:line="300" w:lineRule="auto"/></w:pPr><w:r><w:rPr>${rFonts}<w:sz w:val="21"/></w:rPr><w:t xml:space="preserve">I/We declare that this assignment is my/our original academic work and that all clinical guidelines, textbooks, and literature sources used have been properly cited.</w:t></w:r></w:p>`,
            `<w:p><w:pPr><w:spacing w:after="120"/></w:pPr><w:r><w:rPr>${rFonts}<w:sz w:val="21"/></w:rPr><w:t xml:space="preserve">Signature: ___________________________          Date: _______________________</w:t></w:r></w:p>`
        )
    }

    // Section break so Cover Page is unnumbered and Body Page 1 starts Arabic numbering at 1
    coverBlocks.push(
        `<w:p><w:pPr><w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr></w:pPr></w:p>`,
        centerPara(meta.assignmentTitle.toUpperCase(), 26, true, 240)
    )

    const blocks = parseMarkdownBlocks(bodyMarkdown)
    const bodyBlocks: string[] = []
    let inReferences = false

    for (const blk of blocks) {
        if (blk.kind === "table") {
            bodyBlocks.push(buildWordTable(blk.headers, blk.rows))
        } else if (blk.kind === "heading") {
            if (isReferencesHeading(blk.text)) {
                inReferences = true
                bodyBlocks.push(`<w:p><w:r><w:br w:type="page"/></w:r></w:p>`)
            }
            bodyBlocks.push(
                `<w:p><w:pPr><w:spacing w:before="220" w:after="100" w:line="${lineTwips}" w:lineRule="auto"/></w:pPr><w:r><w:rPr>${rFonts}<w:b/><w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr><w:t xml:space="preserve">${escapeXml(blk.text)}</w:t></w:r></w:p>`
            )
        } else if (blk.kind === "bullet") {
            if (inReferences) {
                bodyBlocks.push(
                    `<w:p><w:pPr><w:ind w:left="720" w:hanging="720"/><w:spacing w:after="140" w:line="${lineTwips}" w:lineRule="auto"/></w:pPr><w:r><w:rPr>${rFonts}<w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr><w:t xml:space="preserve">${escapeXml(blk.text)}</w:t></w:r></w:p>`
                )
            } else {
                bodyBlocks.push(
                    `<w:p><w:pPr><w:ind w:left="420"/><w:spacing w:after="100" w:line="${lineTwips}" w:lineRule="auto"/></w:pPr><w:r><w:rPr>${rFonts}<w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr><w:t xml:space="preserve">•  ${escapeXml(blk.text)}</w:t></w:r></w:p>`
                )
            }
        } else {
            if (inReferences) {
                bodyBlocks.push(
                    `<w:p><w:pPr><w:ind w:left="720" w:hanging="720"/><w:spacing w:after="140" w:line="${lineTwips}" w:lineRule="auto"/></w:pPr><w:r><w:rPr>${rFonts}<w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr><w:t xml:space="preserve">${escapeXml(blk.text)}</w:t></w:r></w:p>`
                )
            } else {
                bodyBlocks.push(
                    `<w:p><w:pPr><w:jc w:val="both"/><w:spacing w:after="140" w:line="${lineTwips}" w:lineRule="auto"/></w:pPr><w:r><w:rPr>${rFonts}<w:sz w:val="24"/><w:szCs w:val="24"/></w:rPr><w:t xml:space="preserve">${escapeXml(blk.text)}</w:t></w:r></w:p>`
                )
            }
        }
    }

    const footerXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:p>
    <w:pPr><w:jc w:val="center"/></w:pPr>
    <w:r><w:rPr>${rFonts}<w:sz w:val="20"/></w:rPr><w:fldChar w:fldCharType="begin"/></w:r>
    <w:r><w:rPr>${rFonts}<w:sz w:val="20"/></w:rPr><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r>
    <w:r><w:rPr>${rFonts}<w:sz w:val="20"/></w:rPr><w:fldChar w:fldCharType="separate"/></w:r>
    <w:r><w:rPr>${rFonts}<w:sz w:val="20"/></w:rPr><w:t>1</w:t></w:r>
    <w:r><w:rPr>${rFonts}<w:sz w:val="20"/></w:rPr><w:fldChar w:fldCharType="end"/></w:r>
  </w:p>
</w:ftr>`

    const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  ${jpeg ? `<Default Extension="jpg" ContentType="image/jpeg"/>` : ""}
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>
</Types>`

    const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`

    const docRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rIdFooter1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>
  ${jpeg ? `<Relationship Id="rIdCrest" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/crest.jpg"/>` : ""}
</Relationships>`

    const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    ${coverBlocks.join("\n    ")}
    ${bodyBlocks.join("\n    ")}
    <w:sectPr>
      <w:footerReference w:type="default" r:id="rIdFooter1"/>
      <w:pgNumType w:start="1"/>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/>
    </w:sectPr>
  </w:body>
</w:document>`

    const zipEntries: ZipEntry[] = [
        { path: "[Content_Types].xml", content: contentTypes },
        { path: "_rels/.rels", content: rels },
        { path: "word/_rels/document.xml.rels", content: docRels },
        { path: "word/footer1.xml", content: footerXml },
        { path: "word/document.xml", content: documentXml },
    ]
    if (jpeg) {
        zipEntries.push({ path: "word/media/crest.jpg", content: jpeg.bytes })
    }

    const blob = buildZip(
        zipEntries,
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    )
    triggerDownload(blob, `${sanitizeFile(meta.courseCode || meta.assignmentTitle)}.docx`)
}

export function exportAssignmentPptx(meta: AssignmentCoverMeta, bodyMarkdown: string) {
    // Plain, white, uncrowded academic seminar slides with speaker notes
    const blocks = parseMarkdownBlocks(bodyMarkdown)
    const slides: Array<{ title: string; bullets: string[]; notes: string }> = []

    const presenterLine =
        meta.submissionMode === "GROUP"
            ? `${meta.groupName || "Study Group"}: ${
                  meta.groupMembers
                      .filter((m) => m.name.trim())
                      .map((m) => `${m.name}${m.indexNumber ? ` (${m.indexNumber})` : ""}`)
                      .join(", ") || meta.studentName || "Students"
              }`
            : `Presented by: ${meta.studentName || "Student"}${meta.indexNumber ? ` (${meta.indexNumber})` : ""}`

    slides.push({
        title: meta.assignmentTitle,
        bullets: [
            meta.institution,
            `${meta.department} • ${meta.programme} (${meta.level})`,
            [meta.courseCode, meta.courseTitle].filter(Boolean).join(": "),
            presenterLine,
            `Lecturer: ${meta.lecturerName || "Course Lecturer"} • ${meta.submissionDate}`,
        ].filter(Boolean),
        notes: `Good day. Today we present on ${meta.assignmentTitle} for ${meta.courseCode || meta.programme}.`,
    })

    let curTitle = "Overview"
    let curBullets: string[] = []
    let curNotes: string[] = []

    const flushSlide = () => {
        if (curBullets.length > 0) {
            slides.push({
                title: curTitle,
                bullets: curBullets.slice(0, 6),
                notes: curNotes.join(" ").slice(0, 1200) || curTitle,
            })
        }
        curBullets = []
        curNotes = []
    }

    for (const blk of blocks) {
        if (blk.kind === "heading") {
            flushSlide()
            curTitle = blk.text
        } else if (blk.kind === "table") {
            flushSlide()
            const tableBullets = blk.rows.slice(0, 5).map((r) => r.filter(Boolean).join(" — "))
            slides.push({
                title: curTitle,
                bullets: tableBullets.length > 0 ? tableBullets : [blk.headers.join(" | ")],
                notes: blk.rows.map((r) => r.join(": ")).join(". "),
            })
        } else {
            curNotes.push(blk.text)
            const shortPoint = blk.text.length > 135 ? `${blk.text.slice(0, 132)}...` : blk.text
            curBullets.push(shortPoint)
            if (curBullets.length >= 5) {
                flushSlide()
            }
        }
    }
    flushSlide()

    const presentationXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:sldIdLst>
    ${slides.map((_, idx) => `<p:sldId id="${256 + idx}" r:id="rId${idx + 1}"/>`).join("\n    ")}
  </p:sldIdLst>
  <p:sldSz cx="12192000" cy="6858000"/>
  <p:notesSz cx="6858000" cy="9144000"/>
</p:presentation>`

    const presRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${slides.map((_, idx) => `<Relationship Id="rId${idx + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide${idx + 1}.xml"/>`).join("\n  ")}
</Relationships>`

    const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>
  ${slides.map((_, idx) => `<Override PartName="/ppt/slides/slide${idx + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`).join("\n  ")}
  ${slides.map((_, idx) => `<Override PartName="/ppt/notesSlides/notesSlide${idx + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.notesSlide+xml"/>`).join("\n  ")}
</Types>`

    const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>
</Relationships>`

    const entries: ZipEntry[] = [
        { path: "[Content_Types].xml", content: contentTypes },
        { path: "_rels/.rels", content: rootRels },
        { path: "ppt/presentation.xml", content: presentationXml },
        { path: "ppt/_rels/presentation.xml.rels", content: presRels },
    ]

    slides.forEach((sl, idx) => {
        const sNum = idx + 1
        const bulletParas = sl.bullets
            .map(
                (b) =>
                    `<a:p><a:pPr marL="285750" indent="-285750"><a:spcBef><a:spcPts val="1000"/></a:spcBef><a:buChar char="•"/></a:pPr>` +
                    `<a:r><a:rPr lang="en-GB" sz="2000"><a:solidFill><a:srgbClr val="1E293B"/></a:solidFill><a:latin typeface="Calibri"/></a:rPr><a:t>${escapeXml(b)}</a:t></a:r></a:p>`
            )
            .join("")

        const slideXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld>
    <p:bg><p:bgPr><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill><a:effectLst/></p:bgPr></p:bg>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="2" name="Title"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="title"/></p:nvPr></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="685800" y="457200"/><a:ext cx="10820400" cy="1143000"/></a:xfrm></p:spPr>
        <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="en-GB" sz="2800" b="1"><a:solidFill><a:srgbClr val="0F172A"/></a:solidFill><a:latin typeface="Calibri"/></a:rPr><a:t>${escapeXml(sl.title)}</a:t></a:r></a:p></p:txBody>
      </p:sp>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="3" name="Content"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph idx="1"/></p:nvPr></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="685800" y="1752600"/><a:ext cx="10820400" cy="4343400"/></a:xfrm></p:spPr>
        <p:txBody><a:bodyPr wrap="square"/><a:lstStyle/>${bulletParas}</p:txBody>
      </p:sp>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="4" name="Footer"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="685800" y="6248400"/><a:ext cx="10820400" cy="365760"/></a:xfrm></p:spPr>
        <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="en-GB" sz="1200"><a:solidFill><a:srgbClr val="64748B"/></a:solidFill></a:rPr><a:t>${escapeXml(`${meta.institution}  |  Slide ${sNum} of ${slides.length}`)}</a:t></a:r></a:p></p:txBody>
      </p:sp>
    </p:spTree>
  </p:cSld>
</p:sld>`

        const slideRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/notesSlide" Target="../notesSlides/notesSlide${sNum}.xml"/>
</Relationships>`

        const notesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:notes xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="2" name="Notes"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="body" idx="1"/></p:nvPr></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="685800" y="685800"/><a:ext cx="5486400" cy="7500000"/></a:xfrm></p:spPr>
        <p:txBody><a:bodyPr wrap="square"/><a:lstStyle/><a:p><a:r><a:rPr lang="en-GB" sz="1400"/><a:t>${escapeXml(sl.notes)}</a:t></a:r></a:p></p:txBody>
      </p:sp>
    </p:spTree>
  </p:cSld>
</p:notes>`

        entries.push(
            { path: `ppt/slides/slide${sNum}.xml`, content: slideXml },
            { path: `ppt/slides/_rels/slide${sNum}.xml.rels`, content: slideRelsXml },
            { path: `ppt/notesSlides/notesSlide${sNum}.xml`, content: notesXml }
        )
    })

    const blob = buildZip(
        entries,
        "application/vnd.openxmlformats-officedocument.presentationml.presentation"
    )
    triggerDownload(blob, `${sanitizeFile(meta.courseCode || meta.assignmentTitle)}_Slides.pptx`)
}
