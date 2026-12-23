import io
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from collections import deque
from html.parser import HTMLParser

try:
    from pypdf import PdfReader
except ImportError:
    PdfReader = None

BASE_URL = "https://www.nsic.co.in"
SEED_URLS = [
    "https://www.nsic.co.in/",
    "https://www.nsic.co.in/Info/Sitemap",
    "https://www.nsicspronline.com/",
    "https://www.msmemart.com/",
    "https://www.scsthub.in/",
]

ALLOWED_HOSTS = {
    "www.nsic.co.in",
    "nsic.co.in",
    "www.nsicspronline.com",
    "nsicspronline.com",
    "www.msmemart.com",
    "msmemart.com",
    "www.scsthub.in",
    "scsthub.in",
}

SKIP_EXTENSIONS = (
    ".pdf", ".jpg", ".jpeg", ".png", ".gif", ".svg", ".ico", ".webp",
    ".css", ".js", ".zip", ".rar", ".7z", ".doc", ".docx", ".xls", ".xlsx",
    ".ppt", ".pptx", ".mp4", ".mp3", ".avi", ".woff", ".woff2", ".ttf", ".eot",
)

SKIP_PATH_PATTERNS = (
    "/info/screenreader",
    "/media/videogallery",
    "/media/details/",
    "/media/index/",
    "/media/swachhbharatmission/",
    "/tenders/archieved",
    "/careers/archieved",
    "/careers/backlogs",
)


def normalize_url(url: str) -> str:
    parsed = urllib.parse.urlparse(url.strip())
    scheme = "https"
    netloc = parsed.netloc.lower()
    if netloc == "nsic.co.in":
        netloc = "www.nsic.co.in"
    path = parsed.path or "/"
    if path != "/" and path.endswith("/"):
        path = path.rstrip("/")
    return urllib.parse.urlunparse((scheme, netloc, path, "", parsed.query, ""))


def should_crawl(url: str) -> bool:
    parsed = urllib.parse.urlparse(url)
    if parsed.netloc.lower() not in ALLOWED_HOSTS:
        return False
    lower_path = parsed.path.lower()
    if any(lower_path.endswith(ext) for ext in SKIP_EXTENSIONS):
        return False
    if any(pat in lower_path for pat in SKIP_PATH_PATTERNS):
        return False
    if parsed.query:
        return False
    return True


def extract_main_html(html: str) -> str:
    m = re.search(r"<main\b[^>]*>(.*?)</main>", html, re.I | re.S)
    if m:
        return m.group(1)
    m = re.search(r"<body\b[^>]*>(.*?)</body>", html, re.I | re.S)
    return m.group(1) if m else html


class ContentParser(HTMLParser):
    def __init__(self, page_url: str):
        super().__init__()
        self.page_url = page_url
        self.skip_depth = 0
        self.in_title = False
        self.title_parts = []
        self.blocks = []
        self.current_block = []
        self.in_table = False
        self.tables = []
        self.cur_table = []
        self.cur_row = []
        self.cur_cell = []
        self.in_cell = False
        self.links = []
        self.cur_link_href = None
        self.cur_link_text = []

    def _flush_block(self):
        text = re.sub(r"\s+", " ", "".join(self.current_block)).strip()
        if text:
            self.blocks.append(text)
        self.current_block = []

    def handle_starttag(self, tag, attrs):
        tag = tag.lower()
        attr_dict = dict(attrs)
        if tag in ("script", "style", "noscript", "svg"):
            self.skip_depth += 1
            return
        if self.skip_depth > 0:
            return
        if tag == "title":
            self.in_title = True
            return
        if tag in ("h1", "h2", "h3", "h4", "h5", "h6", "p", "li", "div", "section", "br", "hr"):
            self._flush_block()
        if tag == "table":
            self._flush_block()
            self.in_table = True
            self.cur_table = []
        elif tag == "tr" and self.in_table:
            self.cur_row = []
        elif tag in ("td", "th") and self.in_table:
            self.in_cell = True
            self.cur_cell = []
        elif tag == "a" and "href" in attr_dict:
            href = attr_dict["href"].strip()
            if href and not href.startswith(("#", "javascript:")):
                self.cur_link_href = urllib.parse.urljoin(self.page_url, href)
                self.cur_link_text = []

    def handle_endtag(self, tag):
        tag = tag.lower()
        if tag in ("script", "style", "noscript", "svg") and self.skip_depth > 0:
            self.skip_depth -= 1
            return
        if self.skip_depth > 0:
            return
        if tag == "title":
            self.in_title = False
            return
        if tag == "a" and self.cur_link_href is not None:
            label = re.sub(r"\s+", " ", "".join(self.cur_link_text)).strip()
            self.links.append({"text": label, "url": self.cur_link_href})
            self.cur_link_href = None
            self.cur_link_text = []
        if tag in ("td", "th") and self.in_table and self.in_cell:
            cell_text = re.sub(r"\s+", " ", "".join(self.cur_cell)).strip()
            self.cur_row.append(cell_text)
            self.in_cell = False
            self.cur_cell = []
        elif tag == "tr" and self.in_table:
            if any(c for c in self.cur_row):
                self.cur_table.append(self.cur_row)
            self.cur_row = []
        elif tag == "table" and self.in_table:
            if self.cur_table:
                self.tables.append(self.cur_table)
                for row in self.cur_table:
                    row_text = " | ".join(c for c in row if c)
                    if row_text:
                        self.blocks.append(row_text)
            self.in_table = False
            self.cur_table = []
        elif tag in ("h1", "h2", "h3", "h4", "h5", "h6", "p", "li", "div", "section"):
            self._flush_block()

    def handle_data(self, data):
        if self.skip_depth > 0:
            return
        if self.in_title:
            self.title_parts.append(data)
            return
        if self.cur_link_href is not None:
            self.cur_link_text.append(data)
        if self.in_table and self.in_cell:
            self.cur_cell.append(data)
        else:
            self.current_block.append(data)


def fetch_page(url: str) -> str:
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) NSIC-Chatbot-Indexer/1.0"
        },
    )
    with urllib.request.urlopen(req, timeout=15) as resp:
        ctype = resp.headers.get("Content-Type", "")
        if "text/html" not in ctype.lower() and "application/xhtml" not in ctype.lower():
            return ""
        return resp.read().decode("utf-8", errors="ignore")


def fetch_pdf_text(url: str, max_bytes: int = 6_000_000, max_pages: int = 20) -> str:
    if PdfReader is None:
        return ""
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) NSIC-Chatbot-Indexer/1.0"
        },
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        clen = resp.headers.get("Content-Length")
        if clen and int(clen) > max_bytes:
            return ""
        data = resp.read(max_bytes + 1)
        if len(data) > max_bytes:
            return ""
    reader = PdfReader(io.BytesIO(data))
    parts = []
    for page in reader.pages[:max_pages]:
        txt = (page.extract_text() or "").strip()
        if txt:
            parts.append(re.sub(r"\s+", " ", txt))
    return "\n".join(parts).strip()


def get_section(url: str) -> str:
    parsed = urllib.parse.urlparse(url)
    host = parsed.netloc.lower()
    if "nsic.co.in" not in host:
        return "Portals"
    path = parsed.path.strip("/")
    if not path:
        return "Home"
    return path.split("/")[0]


def main():
    max_pages = int(sys.argv[1]) if len(sys.argv) > 1 else 160
    max_pdfs = int(sys.argv[2]) if len(sys.argv) > 2 else 45
    visited = set()
    queue = deque(normalize_url(u) for u in SEED_URLS)
    pages = []
    pdf_candidates = []
    seen_pdfs = set()

    while queue and len(visited) < max_pages:
        url = queue.popleft()
        if url in visited or not should_crawl(url):
            continue
        visited.add(url)

        try:
            html = fetch_page(url)
        except Exception as exc:
            print(f"[SKIP] {url}: {exc}", file=sys.stderr)
            continue

        if not html:
            continue

        all_links_parser = ContentParser(url)
        all_links_parser.feed(html)
        full_title = re.sub(r"\s+", " ", "".join(all_links_parser.title_parts)).strip()

        is_main_site = "nsic.co.in" in urllib.parse.urlparse(url).netloc.lower()
        for link in all_links_parser.links:
            norm = normalize_url(link["url"])
            if norm.lower().endswith(".pdf") and "nsic.co.in" in norm.lower():
                if norm not in seen_pdfs and not any(k in norm.lower() for k in ("annualreport", "annual_report")):
                    seen_pdfs.add(norm)
                    pdf_candidates.append((norm, link["text"] or norm.split("/")[-1]))
            elif is_main_site and norm not in visited and should_crawl(norm):
                queue.append(norm)

        main_html = extract_main_html(html)
        main_parser = ContentParser(url)
        main_parser.feed(main_html)
        main_parser._flush_block()

        deduped_blocks = []
        for b in main_parser.blocks:
            if not deduped_blocks or deduped_blocks[-1] != b:
                deduped_blocks.append(b)

        text = "\n".join(deduped_blocks).strip()
        if len(text) < 40:
            continue

        useful_links = []
        seen_links = set()
        for link in main_parser.links:
            u = link["url"]
            if u not in seen_links and (u.lower().endswith(".pdf") or "nsic.co.in" not in u.lower()):
                seen_links.add(u)
                useful_links.append(link)

        pages.append({
            "url": url,
            "title": full_title or url.split("/")[-1],
            "section": get_section(url),
            "text": text,
            "tables": main_parser.tables,
            "links": useful_links[:30],
        })
        print(f"[{len(pages)}] {url} ({len(text)} chars, {len(main_parser.tables)} tables)")
        time.sleep(0.1)

    if PdfReader is not None and pdf_candidates:
        print(f"\nExtracting up to {max_pdfs} PDFs (found {len(pdf_candidates)} candidates)...")
        pdf_count = 0
        for pdf_url, pdf_label in pdf_candidates[:max_pdfs]:
            try:
                pdf_text = fetch_pdf_text(pdf_url)
                if len(pdf_text) < 80:
                    continue
                pdf_count += 1
                pages.append({
                    "url": pdf_url,
                    "title": f"{pdf_label} (PDF)",
                    "section": "PDF",
                    "text": pdf_text[:25000],
                    "tables": [],
                    "links": [],
                })
                print(f"[PDF {pdf_count}] {pdf_url} ({len(pdf_text)} chars)")
                time.sleep(0.1)
            except Exception as exc:
                print(f"[PDF SKIP] {pdf_url}: {exc}", file=sys.stderr)

    out_path = os.path.join(
        os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
        "knowledge-base",
        "nsic-pages.json",
    )
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(pages, f, ensure_ascii=False, indent=2)
    print(f"\nSaved {len(pages)} pages/PDFs to {out_path}")


if __name__ == "__main__":
    main()
