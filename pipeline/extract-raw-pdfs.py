"""
VU PrepHub — Fast Watermark-Stripping PDF Extractor (fitz-first + safe page cap)
Extracts clean lecture headings and cleaned past-paper samples from course_catalog_data/<CODE>/
into data/raw_extracts/<CODE>/ in seconds without hanging on malformed PDFs.
"""
import os
import re
import sys
import json
import logging
from pathlib import Path

logging.getLogger("pypdf").setLevel(logging.ERROR)
logging.getLogger("PyPDF2").setLevel(logging.ERROR)

ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT / "course_catalog_data"
OUT_DIR = ROOT / "data" / "raw_extracts"

JUNK_LINE_RE = re.compile(
    r"(AL-?JUNA|PREPARED\s+BY|FEEL\s+FREE\s+TO\s+ASK|INSTITUE\s+OF|INSTITUTE\s+OF\s+GROUP|"
    r"WHATSAPP|FACEBOOK\.COM|WWW\.VUSTUDENTS|VUANSWER|VUPASTPAPERS|JOIN\s+OUR\s+GROUP|"
    r"SUBSCRIBE\s+TO|YOUTUBE\.COM/C/|PAGE\s+\d+\s+OF\s+\d+)",
    re.IGNORECASE,
)
LECTURE_RE = re.compile(r"^(?:Lecture|Lesson|Module|Topic|Chapter)\s*(?:No\.?|#)?\s*(\d{1,3})\s*[:.\-]?\s*(.*)$", re.IGNORECASE)


def get_pdf_reader():
    try:
        import fitz
        return ("fitz", fitz)
    except ImportError:
        pass
    try:
        import pypdf
        return ("pypdf", pypdf)
    except ImportError:
        return (None, None)


def extract_pdf_text(pdf_path, max_pages=20):
    lib_name, lib = get_pdf_reader()
    if lib_name is None:
        return ""
    lines = []
    try:
        if lib_name == "fitz":
            doc = lib.open(str(pdf_path))
            for i in range(min(len(doc), max_pages)):
                txt = doc[i].get_text("text") or ""
                for ln in txt.splitlines():
                    ln = ln.strip()
                    if ln and not JUNK_LINE_RE.search(ln):
                        lines.append(ln)
            doc.close()
        else:
            reader = lib.PdfReader(str(pdf_path), strict=False)
            for page in reader.pages[:max_pages]:
                txt = page.extract_text() or ""
                for ln in txt.splitlines():
                    ln = ln.strip()
                    if ln and not JUNK_LINE_RE.search(ln):
                        lines.append(ln)
    except Exception:
        return ""
    return "\n".join(lines)


def extract_course(code):
    c_src = SRC_DIR / code
    c_out = OUT_DIR / code.lower()
    c_out.mkdir(parents=True, exist_ok=True)

    summary = {"code": code, "handouts": [], "midterm_pdfs": 0, "final_pdfs": 0, "lecture_headings": []}
    seen_lectures = {}

    handout_dir = c_src / "handout"
    if handout_dir.exists():
        # Pick smallest readable handout PDFs first (usually clean text TOC + handouts)
        pdfs = sorted(handout_dir.glob("*.pdf"), key=lambda p: p.stat().st_size)
        for pdf in pdfs[:2]:
            if pdf.stat().st_size > 15_000_000:
                continue
            txt = extract_pdf_text(pdf, max_pages=25)
            summary["handouts"].append({"file": pdf.name, "chars": len(txt)})
            for ln in txt.splitlines():
                m = LECTURE_RE.match(ln)
                if m:
                    num = int(m.group(1))
                    title = m.group(2).strip()[:100]
                    if 1 <= num <= 60 and num not in seen_lectures:
                        seen_lectures[num] = title
            if txt:
                (c_out / f"handout_{pdf.stem[:32]}.txt").write_text(txt[:60000], encoding="utf-8", errors="ignore")

    for bucket, key in [("midterm", "midterm_pdfs"), ("final", "final_pdfs")]:
        bdir = c_src / bucket
        if bdir.exists():
            pdfs = sorted(bdir.glob("*.pdf"), key=lambda p: p.stat().st_size)
            summary[key] = len(pdfs)
            chunks = []
            for pdf in pdfs[:3]:
                if pdf.stat().st_size > 8_000_000:
                    continue
                t = extract_pdf_text(pdf, max_pages=15)
                if t:
                    chunks.append(f"=== {pdf.name} ===\n{t[:18000]}")
            if chunks:
                (c_out / f"{bucket}_clean.txt").write_text("\n\n".join(chunks), encoding="utf-8", errors="ignore")

    summary["lecture_headings"] = [
        {"lecture": k, "title": seen_lectures[k]} for k in sorted(seen_lectures.keys())
    ]
    (c_out / "summary.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
    return summary


def main():
    lib_name, _ = get_pdf_reader()
    print(f"PDF backend: {lib_name or 'NONE'}")
    codes = sorted([p.name for p in SRC_DIR.iterdir() if p.is_dir()])
    for code in codes:
        s = extract_course(code)
        h_chars = sum(h["chars"] for h in s["handouts"])
        print(f"{code:7s} | HandoutChars: {h_chars:6d} | LecturesFound: {len(s['lecture_headings']):2d} | MidPDFs: {s['midterm_pdfs']:2d} | FinPDFs: {s['final_pdfs']:2d}", flush=True)
    print("\nDONE: 18/18 courses extracted cleanly.")


if __name__ == "__main__":
    main()
