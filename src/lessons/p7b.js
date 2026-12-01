import { B, Tl, T, L, Cy, row, bars, mg } from '../kit.js';
import { EMB7, ST, FILES } from './p7shared.js';

const DATA = '#c4cdfb', GOOD = '#c1e4b1', BAD = '#ffc4b1', SIGNAL = '#fddf98', MODEL = '#d9cafb';

// ===================================================================== P7.05
const l05 = {
  id: 'p7-05', title: 'Text extraction', time: '35 minutes',
  sub: 'Raw extracted text is messy: the same header and footer on every page, words split by hyphens at line ends, tables flattened into lists of words, Tamil characters stored in different forms, and scanned pages with no text at all. Cleaning and checking the text before chunking decides what the retriever can find.',
  plain: 'Photocopying a policy binder gives you the policy plus the page numbers, the company letterhead on every page and the occasional blank page from a scanner. Before filing the copies, you would cut away the letterhead, fix the smudged words and retype the blank pages.',
  terms: [
    ['Boilerplate', 'Text repeated on every page: headers, footers, page numbers, legal notices.'],
    ['De-hyphenation', 'Joining words split across lines: "deliv-" + "ery" → "delivery".'],
    ['Table linearisation', 'Turning table rows into sentences that keep the column meaning.'],
    ['Unicode normalisation (NFC)', 'Storing characters in one standard form, so identical-looking Tamil words compare equal.'],
    ['OCR', 'Optical character recognition: reading text from images of pages (Tesseract and others).'],
    ['Haystack DocumentCleaner', 'A Haystack component that removes empty lines, extra spaces and given patterns.'],
  ],
  learn: ['Remove headers and footers and repair hyphenated words', 'Turn tables into sentences and normalise Tamil text', 'Detect pages that need OCR, and clean documents with a Haystack pipeline'],
  legend: [[DATA, 'raw text'], [BAD, 'noise'], [GOOD, 'clean text'], [MODEL, 'cleaning step']],
  steps: [
    {
      lv: 'f', t: 'Headers and footers on every page', b: ['Every page of the PDF starts with "ShopSense - Shipping and Payments (v3)" and ends with "Page 1 - Effective 2026-06-01". Left in, they end up in every chunk, so every chunk looks a little alike and similarity scores get muddy.', 'Lines that appear on every page are boilerplate: remove them.'],
      n: 'Coral: repeated on every page. Green: the content that matters.',
      warn: true,
      s: mg(row('p', ['header:\n"ShopSense -\nShipping…"', 'content:\n"Orders are\ndispatched…"', 'footer:\n"Page 1 -\nEffective…"'], { x: 0, y: 0, dx: 0, dy: 2.6, c: 'coral', w: 3.2, d: 2.2, top: 1, fs: 10 }), { p1: { c: 'green' } }),
    },
    {
      lv: 'f', t: 'Broken words and lines', b: ['PDF lines end where the printed line ended, so words get split: "dispatched with-" / "in 2 days", "avail-" / "able". Keyword search and the embedding model then see "with-" and "in" instead of "within".', 'Join hyphen-split words and merge lines that belong to one sentence.'],
      n: 'Before and after de-hyphenation.',
      clear: true,
      s: {
        a: Tl('"Cash on delivery\nis avail-\nable for orders…"', 0, 1.0, { top: 1, c: 'coral', w: 3.2, d: 2.0, fs: 10 }),
        f: B('join "-\\n"', 4.6, 1.0, { c: 'violet', w: 2.0, d: 1.4, h: 0.6, fs: 10 }),
        b: Tl('"Cash on delivery\nis available\nfor orders…"', 8.6, 1.0, { top: 1, c: 'green', w: 3.2, d: 2.2, fs: 10 }),
      },
      l: { a: L('a', 'f', { flow: 1 }), b: L('f', 'b', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'i', t: 'Tables become sentences', b: ['A flattened table reads "Silk Dry clean only Low heat Cotton Cold hand wash…": the link between fabric and instruction is lost. Rewrite each row with its column names: "Silk: washing: Dry clean only; ironing: Low heat, inside out."', 'Each row is now a self-contained fact that retrieves well; Markdown tables are an alternative for LLM context.'],
      n: 'One row, one self-contained sentence.',
      clear: true,
      s: {
        t: Tl('| Silk |\n| Dry clean only |\n| Low heat |', 0, 1.0, { top: 1, c: 'blue', w: 3.2, d: 2.2, fs: 10 }),
        s: Tl('"Silk: washing: Dry clean\nonly; ironing: Low heat,\ninside out."', 6.0, 1.0, { top: 1, c: 'green', w: 3.6, d: 2.2, fs: 10 }),
      },
      l: { a: L('t', 's', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'i', t: 'Tamil text and Unicode', b: ['The Tamil word கொடி (kodi) can be stored as 4 or 5 code points: the vowel sign ொ is either one character or two. They look identical but compare as different, so search misses matches.', 'Normalise all text to one form (NFC) during extraction, for documents and queries alike.'],
      n: 'Same word on screen, different bytes until normalised.',
      clear: true,
      s: mg(row('u', ['form A:\n4 code points', 'form B:\n5 code points', 'NFC:\none form,\nequal'], { x: 0, y: 0, dx: 3.2, c: 'amber', w: 2.8, d: 1.8, top: 1, fs: 10 }), { u2: { c: 'green' } }),
      l: { a: L('u0', 'u2', { dash: 1, c: 'muted' }), b: L('u1', 'u2', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'a', t: 'Scanned pages need OCR', b: ['A scanned page is a picture: pypdf returns an empty string. Detect it (no text, or very few letters per page) and send it to OCR, such as Tesseract, which reads the text from the image.', 'OCR makes mistakes (0 for O, broken Tamil ligatures), so mark OCR’d chunks in metadata and spot-check them.'],
      n: 'Route empty pages to OCR; check the result.',
      clear: true,
      s: {
        p: Tl('scanned page:\n0 characters', 0, 1.0, { top: 1, c: 'coral', w: 2.8, d: 1.6, fs: 10 }),
        o: B('OCR\n(Tesseract)', 4.6, 1.0, { c: 'violet', w: 2.2, d: 1.6, h: 0.8, fs: 10 }),
        t: Tl('"Cash on delivery is\navailable … Rs 10,000."\nmetadata: ocr = true', 9.0, 1.0, { top: 1, c: 'green', w: 3.8, d: 2.2, fs: 10 }),
      },
      l: { a: L('p', 'o', { flow: 1 }), b: L('o', 't', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'a', t: 'Check extraction quality', b: ['Score every page: characters, share of letters, unreadable characters (U+FFFD), and compare page counts with the source. Flag empty pages (OCR), garbled pages (re-extract with another parser) and pages that are mostly numbers.', 'A Haystack pipeline (converter → cleaner) makes these steps repeatable for every new document.'],
      n: 'Green: ok. Amber: needs OCR. Coral: garbled.',
      clear: true,
      s: mg(row('q', ['shipping p1\n424 chars\nok', 'scan p1\n0 chars\nneeds OCR', 'broken p2\n5 unreadable\nre-extract'], { x: 0, y: 0, dx: 3.2, c: 'green', w: 2.8, d: 2.0, top: 1, fs: 10 }), { q1: { c: 'amber' }, q2: { c: 'coral' } }),
    },
  ],
  math: {
    blocks: [
      { h: 'Boilerplate line', f: 'boilerplate(line) ⇔ pages containing line / total pages ≥ 0.8' },
      { h: 'Letter ratio', f: 'quality = letters / characters        low → garbled or a table of numbers' },
      { h: 'OCR needed', f: 'characters on page < 20 ⇒ no text layer' },
    ],
    example: {
      intro: 'A 2-page PDF: both pages start with "ShopSense - Shipping and Payments (v3)" and end with a page footer.',
      steps: ['Header appears on 2 / 2 pages = 1.0 ≥ 0.8 → <b>remove</b>', 'Footer lines differ (Page 1, Page 2) → remove with a pattern: Page \\d+ - Effective …', 'Each chunk now starts with its real content, so similarity reflects meaning, not the letterhead.'],
    },
  },
  code: {
    scratch: { why: 'Find lines repeated on every page and drop them, then join words split by a hyphen at the end of a line.', src: `from collections import Counter

pages = [
    "ShopSense - Shipping and Payments (v3)\\nDelivery times\\nOrders are dispatched with-\\nin 2 days.\\nPage 1 - Effective 2026-06-01",
    "ShopSense - Shipping and Payments (v3)\\nPayments\\nCash on delivery is avail-\\nable for orders up to Rs 10,000.\\nPage 2 - Effective 2026-06-01",
]
lines = Counter(l for p in pages for l in set(p.split("\\n")))
repeated = {l for l, n in lines.items() if n == len(pages)}                 # on every page: a header
for p in pages:
    kept = [l for l in p.split("\\n") if l not in repeated and not l.startswith("Page ")]
    text = "\\n".join(kept).replace("-\\n", "")                                # join words split by a hyphen at line end
    print(repr(text))
print("removed headers/footers:", repeated)` },
    library: { why: 'Turn the care table into sentences, normalise a Tamil word to NFC, and score pages to flag those that need OCR or look garbled.', src: `${EMB7}
import unicodedata

# 1. a table becomes sentences that keep the row and column meaning
rows = [r.strip("|").split("|") for r in DOCS[3]["pages"][1].split("\\n") if r.startswith("|")]
head, body = [h.strip() for h in rows[0]], rows[1:]
for r in body:
    cells = [c.strip() for c in r]
    print(f"{cells[0]}: " + "; ".join(f"{h.lower()}: {v}" for h, v in zip(head[1:], cells[1:])) + ".")

# 2. Tamil text: the same word can be stored as different code points; normalise to NFC
a = "கொடி"                                                    # kodi: the vowel sign ொ can be one or two code points
b = unicodedata.normalize("NFD", a)
print("looks the same:", a, b, "| code points:", len(a), "vs", len(b), "| equal:", a == b, "| equal after NFC:", unicodedata.normalize("NFC", b) == a)

# 3. extraction quality: flag pages that need OCR or look broken
extracted = {"shipping p1": DOCS[2]["pages"][0], "scan p1": "", "broken p2": "\\ufffd\\ufffd Sh\\ufffdpping t\\ufffd\\ufffdes"}
for name, text in extracted.items():
    letters = sum(ch.isalpha() for ch in text)
    bad = text.count("\\ufffd")                       # U+FFFD: the "unreadable character" symbol
    verdict = "needs OCR (no text layer)" if not text.strip() else "garbled, re-extract" if bad > 0.05 * len(text) else "ok"
    print(f"{name:12} {len(text):4} chars, {letters:4} letters, {bad} unreadable -> {verdict}")` },
    prod: { colab: true, why: 'A Haystack pipeline: PyPDFToDocument → DocumentCleaner removes the header and footer; DOCXToDocument keeps the care table as Markdown; and Tesseract OCR reads text from an image (install it in Colab if needed).', src: `${EMB7}
${FILES}
from haystack import Pipeline
from haystack.components.converters import PyPDFToDocument, DOCXToDocument
from haystack.components.preprocessors import DocumentCleaner

folder = "shopsense_docs"
make_files(folder)

pipe = Pipeline()                                            # Haystack: converter -> cleaner, as a pipeline
pipe.add_component("pdf", PyPDFToDocument())
pipe.add_component("clean", DocumentCleaner(remove_regex=r"ShopSense - .+ \\(v\\d+\\)|Page \\d+ - Effective [\\d-]+",
                                            unicode_normalization="NFC"))      # exact patterns for this header and footer
pipe.connect("pdf.documents", "clean.documents")
out = pipe.run({"pdf": {"sources": [f"{folder}/shipping.pdf", f"{folder}/returns-v2.pdf"]}})
doc = out["clean"]["documents"][0]
print("cleaned PDF text starts:", repr(doc.content[:120]))
print("header still there:", "ShopSense - Shipping" in doc.content, "| footer still there:", "Effective 2026" in doc.content)

docx = DOCXToDocument(table_format="markdown").run(sources=[f"{folder}/care-guide.docx"])["documents"][0]
print("DOCX table as Markdown:", [l for l in docx.content.split("\\n") if l.startswith("|")][:3])

# OCR for a scanned page: render text as an image, then read it back with Tesseract
try:
    from PIL import Image, ImageDraw
    import pytesseract
    img = Image.new("RGB", (900, 80), "white")
    ImageDraw.Draw(img).text((10, 25), "Cash on delivery is available for orders up to Rs 10,000.", fill="black", font_size=28)
    print("OCR read:", repr(pytesseract.image_to_string(img).strip()))
except Exception as e:
    print("OCR needs Tesseract: in Colab run  !apt-get install -y tesseract-ocr  and  !pip install pytesseract  (", type(e).__name__, ")")` },
  },
  industry: {
    when: ['Before chunking any extracted document.', 'Documents with letterheads, tables, Indian-language text or scans.'],
    baseline: 'Remove boilerplate, de-hyphenate, normalise Unicode to NFC, linearise tables, OCR empty pages, and keep a per-page quality report; look at a sample of cleaned pages.',
    tools: ['Haystack DocumentCleaner and converters', 'Tesseract (pytesseract), cloud OCR services', 'unicodedata, regular expressions'],
    tradeoffs: ['Aggressive cleaning can delete real content (a repeated legal line that matters).', 'OCR adds coverage but also errors and processing time.'],
    failures: ['A letterhead in every chunk, so all chunks look alike to the retriever.', 'Tables flattened into word lists.', 'Scanned pages silently indexed as empty.'],
    shopsense: 'ShopSense strips the policy letterhead and page footers, writes care tables as one sentence per fabric, normalises Tamil FAQ text to NFC, and OCRs the few scanned supplier notices, tagging them for review.',
    interview: [
      ['What cleaning would you do before chunking PDFs?', 'Remove headers and footers, fix hyphenation and line breaks, normalise Unicode, linearise or preserve tables, and route pages without text to OCR.'],
      ['How do you detect extraction problems at scale?', 'Per-page statistics (characters, letter ratio, unreadable symbols, page count vs source) with thresholds, plus sampled visual review.'],
    ],
  },
  quiz: [
    { q: 'Why remove repeated headers?', opts: ['To save disk', 'They make all chunks look alike', 'Required by PDFs', 'They break OCR'], a: 1, why: 'Muddy similarity.' },
    { q: '"avail-" / "able" should become…', opts: ['avail able', 'available', 'avail-able', 'removed'], a: 1, why: 'De-hyphenation.' },
    { q: 'A flattened table loses…', opts: ['Numbers', 'The link between row and column', 'Fonts', 'Pages'], a: 1, why: 'Rewrite rows as sentences.' },
    { q: 'Two identical-looking Tamil words compare unequal. Fix?', opts: ['Lowercase', 'Normalise to NFC', 'Translate', 'Remove them'], a: 1, why: 'One Unicode form.' },
    { q: 'pypdf returns an empty page. Likely cause?', opts: ['Bug', 'Scanned image: needs OCR', 'Too long', 'Wrong language'], a: 1, why: 'No text layer.' },
  ],
  exercise: {
    task: ['Write <code>remove_repeated(pages)</code>: return the pages with every line removed that appears on all pages.'],
    starter: `from collections import Counter


def remove_repeated(pages):
    pass


print(remove_repeated(["H\\nA\\nF", "H\\nB\\nF"]))`,
    check: `assert remove_repeated(["H\\nA\\nF", "H\\nB\\nF"]) == ["A", "B"]
assert remove_repeated(["H\\nA", "H\\nA"]) == ["", ""]
assert remove_repeated(["X\\nA", "Y\\nB", "X\\nC"]) == ["X\\nA", "Y\\nB", "X\\nC"]`,
    solution: `from collections import Counter


def remove_repeated(pages):
    counts = Counter(l for p in pages for l in set(p.split("\\n")))
    return ["\\n".join(l for l in p.split("\\n") if counts[l] < len(pages)) for p in pages]


print(remove_repeated(["H\\nA\\nF", "H\\nB\\nF"]))`,
    hint: 'Count each distinct line once per page with a Counter over set(p.split("\\n")).',
  },
};

// ===================================================================== P7.06
const l06 = {
  id: 'p7-06', title: 'Chunking strategies', time: '45 minutes',
  sub: 'Documents are split into chunks before embedding. Chunks that are too big bury the answer among other rules and waste prompt tokens; chunks cut at arbitrary points split rules in half. Good chunks follow the document’s structure (headings, sentences), carry their section title, overlap a little, and are sized by measuring retrieval on real questions.',
  plain: 'Indexing a policy binder one whole chapter per card means every search returns a chapter to read; one line per card loses context; cards cut every 60 characters break sentences in half. Cards that each hold one rule, labelled with their section, are what a busy assistant wants.',
  terms: [
    ['Chunk size / overlap', 'How much text per chunk (characters, words or tokens) and how much consecutive chunks share.'],
    ['Fixed-size chunking', 'Cutting every N characters or words, ignoring structure.'],
    ['Recursive splitting', 'Split by paragraphs, then lines, then sentences, then words, until chunks fit the size.'],
    ['Heading-based chunking', 'One chunk per section, using Markdown headings, with the heading kept as metadata.'],
    ['Semantic chunking', 'Starting a new chunk where the meaning of consecutive sentences changes.'],
    ['Parent–child (small-to-big)', 'Retrieve small chunks for precision, then pass their larger parent section to the LLM.'],
  ],
  learn: ['Compare fixed, recursive, heading-based and sentence-window chunking', 'Measure chunk size by "answer in top k" and tokens sent to the LLM', 'Use LangChain and LlamaIndex splitters and keep metadata on every chunk'],
  legend: [[DATA, 'document'], [GOOD, 'good chunk'], [BAD, 'broken chunk'], [SIGNAL, 'measurement']],
  steps: [
    {
      lv: 'f', t: 'Why chunk at all?', b: ['Embedding a whole policy gives one vector for many rules: the silk rule, the refund rule and the COD rule average into one point that matches none of them well. And sending whole documents to the LLM wastes tokens.', 'Smaller pieces, each about one topic, retrieve precisely and keep prompts short.'],
      n: 'One vector per rule beats one vector per document.',
      s: {
        d: Tl('whole policy:\nsilk, cotton, refunds,\nfees, conditions…', 0, 1.2, { top: 1, c: 'coral', w: 3.4, d: 2.2, fs: 10 }),
        c: B('chunk', 5.0, 1.2, { c: 'violet', w: 1.8, d: 1.4, h: 0.6, fs: 10 }),
        p: Tl('silk: 7 days', 8.6, -1.2, { top: 1, c: 'green', w: 2.4, d: 1.2, fs: 10 }), q: Tl('refunds: 5–7 days', 8.6, 1.2, { top: 1, c: 'green', w: 2.4, d: 1.2, fs: 10 }), r: Tl('2nd exchange:\nRs 79', 8.6, 3.6, { top: 1, c: 'green', w: 2.6, d: 1.4, fs: 10 }),
      },
      l: { a: L('d', 'c', { flow: 1 }), b: L('c', 'p', { flow: 1, c: 'green' }), e: L('c', 'q', { flow: 1, c: 'green' }), g: L('c', 'r', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'f', t: 'Fixed size and overlap', b: ['The simplest method cuts every N characters, with some overlap so that text near a boundary appears in both chunks. Cutting the returns policy every 60 characters produces "…within 7 days of delivery, if u" and "unds are paid to the…": rules cut in half.', 'Overlap softens the damage but does not fix it.'],
      n: 'Coral: chunks that start or end mid-word.',
      warn: true,
      clear: true,
      s: mg(row('f', ['"Silk sarees can be\nexchanged … if u"', '"…delivery, if unworn\nwith tags… kurt"', '"…unds are paid to\nthe original…"'], { x: 0, y: 0, dx: 3.4, c: 'coral', w: 3.0, d: 1.8, top: 1, fs: 10 }), {}),
    },
    {
      lv: 'i', t: 'Follow the structure', b: ['<b>Recursive splitting</b> tries paragraph breaks first, then lines, then sentences, then words, so cuts land at natural boundaries. <b>Heading-based</b> chunking keeps each section together and records the heading. <b>Sentence windows</b> group 1–3 sentences and prefix the section title.', 'Structure-aware chunks need clean Markdown from P7.04–P7.05.'],
      n: 'Cuts at headings and sentence ends.',
      clear: true,
      s: mg(row('s', ['recursive:\nparagraph → line\n→ sentence', 'by heading:\none section,\nheading kept', 'sentence window:\n2 sentences +\nsection title'], { x: 0, y: 0, dx: 3.4, c: 'green', w: 3.0, d: 2.0, top: 1, fs: 10 }), {}),
    },
    {
      lv: 'i', t: 'Measure, do not guess', b: ['On 8 test questions: whole pages put the answer in the top 3 for 8/8 but send about 230 words per question; fixed 25-word windows send 74 words but miss one answer entirely; heading + 2 sentences gets 8/8 with 74 words.', 'Run the same check whenever documents or models change; with real embeddings, chunk_size 100 characters missed one answer while 250 and 600 found all five.'],
      n: 'Bars: words sent to the LLM per question (answers found in the top 3 shown below).',
      clear: true,
      s: mg(bars('m', [230, 74, 74].map((v) => v / 70), { x: 0, y: 0, dx: 2.6, c: 'amber', w: 1.2, d: 1.2, labels: ['pages: 8/8', 'fixed: 7/8', 'heading+2: 8/8'] }), { m0: { c: 'coral' }, m1: { c: 'coral' }, m2: { c: 'green' } }),
    },
    {
      lv: 'a', t: 'Semantic and parent–child chunking', b: ['<b>Semantic chunking</b> embeds consecutive sentences and starts a new chunk where similarity drops: chunks follow topics, at extra embedding cost. <b>Parent–child</b> (small-to-big) indexes small chunks for precise matching but sends their whole parent section to the LLM, so it sees the surrounding conditions.', 'Both are standard options in LlamaIndex and LangChain.'],
      n: 'Match on the child, answer from the parent.',
      clear: true,
      s: {
        p: Tl('parent: "Returns and\nExchanges" section', 0, 1.4, { top: 1, c: 'blue', w: 3.2, d: 2.0, fs: 10 }),
        c1: Tl('child:\nsilk 7 days', 5.4, -0.4, { top: 1, c: 'green', w: 2.8, d: 1.4, fs: 10 }), c2: Tl('child:\nrefunds 5–7', 5.4, 1.6, { top: 1, c: 'slate', w: 2.8, d: 1.4, fs: 10 }), c3: Tl('child:\nRs 79 fee', 5.4, 3.6, { top: 1, c: 'slate', w: 2.8, d: 1.4, fs: 10 }),
        m: B('LLM gets\nthe parent', 10.4, 1.4, { c: 'violet', w: 2.2, d: 1.6, h: 0.8, fs: 10 }),
      },
      l: { a: L('p', 'c1', { dash: 1, c: 'muted' }), b: L('p', 'c2', { dash: 1, c: 'muted' }), c: L('p', 'c3', { dash: 1, c: 'muted' }), d: L('c1', 'm', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'a', t: 'Metadata travels with every chunk', b: ['Each chunk keeps doc_id, page, section, version, status, audience and language, and gets a stable id such as returns-v2#p1s0. That is what makes filters (P7.09), citations (P7.11) and replacing a changed document (P7.08) possible.', 'Rule of thumb to start: 200–500 tokens per chunk, 10–20% overlap, split by structure; then measure.'],
      n: 'Chunk text plus the metadata it inherits.',
      clear: true,
      s: mg(row('m', ['text:\n"Silk sarees can be\nexchanged within 7 days…"', 'id: returns-v2#p1s0\npage 1 · section:\nReturns and Exchanges', 'version 2 · current\naudience: customer\nlang: en'], { x: 0, y: 0, dx: 3.6, c: 'blue', w: 3.2, d: 2.2, top: 1, fs: 10 }), { m1: { c: 'amber' }, m2: { c: 'amber' } }),
    },
  ],
  math: {
    blocks: [
      { h: 'Number of chunks', f: 'chunks ≈ (document length − overlap) / (size − overlap)' },
      { h: 'Tokens sent per question', f: 'context ≈ k × chunk size' },
      { h: 'Retrieval check', f: 'hit@k = questions whose answer is in the top k chunks / questions' },
    ],
    example: {
      intro: 'A 120-page set ≈ 54,000 words. Chunks of 120 words with 20 overlap; k = 3.',
      steps: ['Chunks ≈ (54,000 − 20) / (120 − 20) ≈ <b>540</b>', 'Context per question ≈ 3 × 120 = <b>360 words</b> (≈ 470 tokens)', 'With whole 450-word pages, k = 3 sends 1,350 words: about 3× the cost for the same hit@3.'],
    },
  },
  code: {
    scratch: { why: 'Fixed 60-character chunks with 15 characters of overlap: see rules and words cut in half.', src: `text = ("Silk sarees can be exchanged within 7 days of delivery, if unworn with tags attached. "
        "Cotton sarees, kurtas and veshtis can be returned or exchanged within 30 days of delivery. "
        "Refunds are paid to the original payment method within 5 to 7 business days.")
size, overlap = 60, 15
chunks = [text[i:i + size] for i in range(0, len(text), size - overlap)]
for c in chunks:
    print(repr(c))
print(f"{len(chunks)} chunks of {size} characters, {overlap} overlapping: words and rules are cut in half")` },
    library: { why: 'Three strategies on ShopSense’s current documents (whole pages, fixed 25-word windows, heading + 2 sentences), measured by "answer in top 3" and words sent to the LLM.', src: `${EMB7}
current = [d for d in DOCS if d["status"] == "current" and d["lang"] == "en"]
TESTS = [("How long do refunds take?", "5 to 7"), ("Can I exchange a silk saree?", "7 days"),
         ("Can I return a cotton kurta?", "30 days"), ("Is cash on delivery available?", "10,000"),
         ("How fast is delivery in Tamil Nadu?", "2 to 4"), ("How do I start a return?", "open the order"),
         ("How should I iron cotton?", "Medium heat"), ("When are seller payouts made?", "every Friday")]


def fixed(words_per=25, overlap=5):
    out = []
    for d in current:
        w = " ".join(d["pages"]).replace("#", "").split()
        for s in range(0, len(w), words_per - overlap):
            out.append({"id": f"{d['id']}#w{s}", "text": " ".join(w[s:s + words_per])})
    return out


def by_page():
    return [{"id": f"{d['id']}#p{i}", "text": p} for d in current for i, p in enumerate(d["pages"], 1)]


def by_heading_sentences(n=2):
    out = []
    for d in current:
        for i, page in enumerate(d["pages"], 1):
            head = page.split("\\n")[0].lstrip("# ")
            sents = [s for s in split_sentences(page)] + [r for r in page.split("\\n") if r.startswith("|") and "---" not in r]
            for j in range(0, len(sents), n):
                out.append({"id": f"{d['id']}#p{i}s{j}", "text": f"{head}: " + " ".join(sents[j:j + n])})
    return out


print(f"{'strategy':22} chunks  answer in top 3  words sent to the LLM per question")
for name, chunks in [("whole pages", by_page()), ("fixed 25 words", fixed()), ("heading + 2 sentences", by_heading_sentences())]:
    V = embed([c["text"] for c in chunks])
    hits, words = 0, 0
    for q, expect in TESTS:
        top = np.argsort(-(V @ embed_one(q)))[:3]
        hits += any(expect.lower() in chunks[i]["text"].lower() for i in top)
        words += sum(len(chunks[i]["text"].split()) for i in top)
    print(f"{name:22} {len(chunks):6} {hits:9}/{len(TESTS)} {words / len(TESTS):18.0f}")
print("fixed windows cut sentences (one answer never reaches the top 3); whole pages send 3x the words")` },
    prod: { colab: true, why: 'LangChain RecursiveCharacterTextSplitter and MarkdownHeaderTextSplitter, LlamaIndex SentenceSplitter with metadata, and a chunk-size sweep with real embeddings (outputs shown here come from the offline stand-in).', src: `${EMB7}
${ST}
import numpy as np
from langchain_text_splitters import RecursiveCharacterTextSplitter, MarkdownHeaderTextSplitter
from llama_index.core import Document as LIDocument
from llama_index.core.node_parser import SentenceSplitter

page = DOCS[1]["pages"][0]                                     # returns policy v2, page 1, as Markdown

rec = RecursiveCharacterTextSplitter(chunk_size=160, chunk_overlap=30, separators=["\\n\\n", "\\n", ". ", " "])
parts = rec.split_text(page)
print(f"LangChain recursive: {len(parts)} chunks | first: {parts[0][:70]!r}")

md = MarkdownHeaderTextSplitter(headers_to_split_on=[("#", "section")])
sections = md.split_text("\\n\\n".join(DOCS[2]["pages"]))
print("LangChain by heading:", [(d.metadata["section"], len(d.page_content.split())) for d in sections])

nodes = SentenceSplitter(chunk_size=64, chunk_overlap=8).get_nodes_from_documents(
    [LIDocument(text=page, metadata={"doc_id": "returns-v2", "page": 1})])
print(f"LlamaIndex sentence splitter: {len(nodes)} nodes | metadata kept: {nodes[0].metadata}")

# chunk-size sweep with real embeddings: does the answer reach the top 3, and how much text goes to the LLM?
current = [d for d in DOCS if d["status"] == "current" and d["lang"] == "en"]
TESTS = [("How long do refunds take?", "5 to 7"), ("Can I exchange a silk saree?", "7 days"), ("Is cash on delivery available?", "10,000"),
         ("How do I start a return?", "open the order"), ("When are seller payouts made?", "every Friday")]
for size in [100, 250, 600]:
    sp = RecursiveCharacterTextSplitter(chunk_size=size, chunk_overlap=size // 5)
    chunks = [c for d in current for p in d["pages"] for c in sp.split_text(p)]
    V = np.asarray(encode(chunks))
    hits = sum(any(e.lower() in chunks[i].lower() for i in np.argsort(-(V @ np.asarray(encode([q]))[0]))[:3]) for q, e in TESTS)
    print(f"chunk_size {size:3}: {len(chunks):2} chunks, answer in top 3 for {hits}/{len(TESTS)}, ~{3 * np.mean([len(c) for c in chunks]):.0f} characters to the LLM")` },
  },
  industry: {
    when: ['Every RAG system; chunking is often the single biggest quality lever.', 'After changing documents, parsers or embedding models.'],
    baseline: 'Split by structure (headings, then recursive) at 200–500 tokens with 10–20% overlap, keep section titles and metadata on each chunk, and choose the size by hit@k and context tokens on a golden question set.',
    tools: ['LangChain text splitters (recursive, Markdown header)', 'LlamaIndex node parsers (SentenceSplitter, semantic, hierarchical)', 'Haystack DocumentSplitter'],
    tradeoffs: ['Small chunks: precise retrieval, less context per chunk. Large chunks: more context, more noise and tokens.', 'Semantic and parent–child chunking improve quality at the cost of complexity and compute.'],
    failures: ['Fixed-size cuts through rules and tables.', 'Chunks without section titles, so "it" and "they" lose their meaning.', 'Choosing a chunk size once and never measuring again.'],
    shopsense: 'ShopSense splits policies by heading, then into windows of up to three sentences prefixed with the section title, and re-runs its 40-question hit@3 check whenever a parser or model changes.',
    interview: [
      ['How do you choose a chunk size?', 'Start from structure-aware splitting at a few hundred tokens, then measure retrieval (hit@k, context precision) and answer quality on a golden set across sizes.'],
      ['What is parent–child retrieval?', 'Index small chunks for precise matching but return their larger parent section to the LLM, combining precision with enough context.'],
    ],
  },
  quiz: [
    { q: 'Why not embed whole documents?', opts: ['Too slow to load', 'One vector blurs many topics', 'Models refuse', 'Metadata is lost'], a: 1, why: 'Precise retrieval needs focused chunks.' },
    { q: 'Overlap between chunks helps because…', opts: ['It saves tokens', 'Text near a boundary appears in both', 'It removes headers', 'It is required'], a: 1, why: 'Softens boundary cuts.' },
    { q: 'Recursive splitting tries first to split at…', opts: ['Every 60 characters', 'Paragraph breaks', 'Words', 'Random points'], a: 1, why: 'Largest natural boundary first.' },
    { q: 'Whole pages and heading + 2 sentences both get 8/8. Prefer…', opts: ['Whole pages', 'Heading + 2 sentences: a third of the tokens', 'Either', 'Fixed windows'], a: 1, why: 'Same recall, less context.' },
    { q: 'In parent–child retrieval the LLM receives…', opts: ['Only the child', 'The parent section', 'The whole document set', 'Nothing'], a: 1, why: 'Small to match, big to answer.' },
  ],
  exercise: {
    task: ['Write <code>chunk_words(text, size, overlap)</code>: split into chunks of <code>size</code> words where each chunk starts <code>size - overlap</code> words after the previous one; stop once the last chunk reaches the end.'],
    starter: `def chunk_words(text, size, overlap):
    pass


print(chunk_words("a b c d e f g", 3, 1))`,
    check: `assert chunk_words("a b c d e f g", 3, 1) == ["a b c", "c d e", "e f g"]
assert chunk_words("a b c d", 2, 0) == ["a b", "c d"]
assert chunk_words("one two", 5, 1) == ["one two"]`,
    solution: `def chunk_words(text, size, overlap):
    words = text.split()
    step = size - overlap
    return [" ".join(words[i:i + size]) for i in range(0, max(1, len(words) - overlap), step)]


print(chunk_words("a b c d e f g", 3, 1))`,
    hint: 'Step = size − overlap; range(0, max(1, len(words) − overlap), step).',
  },
};

// ===================================================================== P7.07
const l07 = {
  id: 'p7-07', title: 'Embedding generation', time: '35 minutes',
  sub: 'Every chunk is embedded once at indexing time and every question at query time, with the same model (Phase 6). In production that means batching for speed, caching by content so unchanged chunks are never re-embedded, recording the model version with every vector, and re-embedding everything into a new index when the model changes.',
  plain: 'Giving every saree an address in the meaning space is quick for one saree and slow for a warehouse. So you do it in batches, you never redo a saree that has not changed, you write down which map you used, and if you switch to a new map, you re-address every saree before anyone searches with it.',
  terms: [
    ['Batching', 'Embedding many chunks in one call: far faster than one call per chunk.'],
    ['Embedding cache', 'Stored vectors keyed by (model version, chunk text hash), reused when nothing changed.'],
    ['Model version', 'The exact embedding model a vector came from; vectors from different models are not comparable.'],
    ['Contextual chunk header', 'Adding the document title and section before a chunk’s text before embedding it.'],
    ['Embedding wrapper', 'A small class that lets LangChain or LlamaIndex call your embedding model.'],
    ['Recap', 'Embeddings, normalising and choosing a model (P6.01–P6.04).'],
  ],
  learn: ['Estimate the time and cost of embedding a document set', 'Batch and cache embeddings and record the model version', 'Wrap one embedding model for LangChain and LlamaIndex, and re-embed safely when the model changes'],
  legend: [[DATA, 'chunks'], [MODEL, 'embedding model'], [GOOD, 'vectors'], [BAD, 'mismatch']],
  steps: [
    {
      lv: 'f', t: 'Same model for chunks and questions', b: ['At indexing, each chunk becomes a vector. At question time, the question is embedded with <b>the same model</b> and compared with them (Phase 6).', 'Vectors are normalised, so the dot product is the cosine similarity.'],
      n: 'One model, two moments.',
      s: {
        c: Tl('chunks\n(indexing)', 0, 0, { top: 1, c: 'blue', w: 2.4, d: 1.6, fs: 10 }), q: Tl('question\n(live)', 0, 3.0, { top: 1, c: 'amber', w: 2.4, d: 1.6, fs: 10 }),
        m: B('same\nembedding model', 4.6, 1.5, { c: 'violet', w: 2.6, d: 2.0, h: 1.0, fs: 10 }),
        v: Cy('comparable\nvectors', 9.2, 1.5, { c: 'green', r: 0.9, h: 1.1, fs: 10 }),
      },
      l: { a: L('c', 'm', { flow: 1 }), b: L('q', 'm', { flow: 1 }), c: L('m', 'v', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'f', t: 'How long and how much', b: ['120 pages ≈ 540 chunks ≈ 84,000 tokens. An embedding API at about $0.02 per million tokens embeds all of it for a fraction of a rupee; a small open model on a CPU takes seconds to minutes.', 'Indexing is cheap; it is re-indexing millions of chunks, or embedding every query at peak, that needs planning.'],
      n: 'Bars: calls needed, one at a time vs batches of 64.',
      clear: true,
      s: mg(bars('b', [540, 9].map((v) => v / 150 + 0.1), { x: 0, y: 0, dx: 3.0, c: 'coral', w: 1.4, d: 1.4, labels: ['one by one: 540', 'batches of 64: 9'] }), { b1: { c: 'green' } }),
    },
    {
      lv: 'i', t: 'Cache by content', b: ['Key each vector by a hash of (model version + chunk text). When a document changes, only its new or edited chunks miss the cache: after one edit, 1 chunk is embedded and 39 come from the cache.', 'The cache also makes re-running a pipeline safe and cheap.'],
      n: 'Green: from the cache. Amber: newly embedded.',
      clear: true,
      s: mg(row('k', ['39 chunks\nunchanged:\nfrom cache', '1 chunk\nedited:\nembed again'], { x: 0, y: 0, dx: 3.6, c: 'green', w: 3.0, d: 2.0, top: 1, fs: 10 }), { k1: { c: 'amber' },
        key: Tl('key = sha256(\nmodel version + text)', 1.8, 3.2, { top: 1, c: 'blue', w: 4.0, d: 1.8, fs: 10 }) }),
    },
    {
      lv: 'i', t: 'Help the embedding with context', b: ['A chunk like "Store them folded in a cotton cloth" never says "silk". Adding the document title and section before embedding ("Fabric Care Guide > Silk: Store them folded…") gives the vector the missing context.', 'Many teams also store a short summary or the questions a chunk answers. Measure each on your golden set (P7.12).'],
      n: 'Same chunk, with and without its header.',
      clear: true,
      s: {
        a: Tl('"Store them folded\nin a cotton cloth"', 0, 0, { top: 1, c: 'coral', w: 3.2, d: 1.6, fs: 10 }),
        b: Tl('"Fabric Care Guide\n> Silk: Store them\nfolded in a\ncotton cloth"', 0, 3.0, { top: 1, c: 'green', w: 3.6, d: 2.6, fs: 10 }),
        ta: T('"them" = ?', 5.0, 0.6, { z: 0.1, fs: 12, b: 1, c: 'coral' }), tb: T('"them" = silk sarees', 5.6, 3.6, { z: 0.1, fs: 12, b: 1, c: 'green' }),
      },
    },
    {
      lv: 'a', t: 'Never mix model versions', b: ['Switching to a new embedding model changes the space. Querying an old index with the new model is like reading a map with another city’s grid: in the code below, correct answers in the top 3 drop from 5/5 to 0/5, then return to 5/5 after re-embedding.', 'Store the model name and version with every vector, re-embed into a new collection, test, then switch (P6.08).'],
      n: 'Bars: answers in the top 3, out of 5.',
      warn: true,
      clear: true,
      s: mg(bars('v', [5, 0.1, 5].map((v) => v * 0.55), { x: 0, y: 0, dx: 2.6, c: 'green', w: 1.2, d: 1.2, labels: ['old + old: 5', 'old index + new: 0', 're-embedded: 5'] }), { v1: { c: 'coral' } }),
    },
    {
      lv: 'a', t: 'One model, every framework', b: ['Write a small wrapper once: LangChain’s <code>Embeddings</code> interface (embed_documents, embed_query) and LlamaIndex’s <code>BaseEmbedding</code> (text and query embeddings). Every vector store and retriever in those frameworks can then use your model.', 'Partner packages exist for common providers (langchain-openai, langchain-huggingface), but a wrapper keeps you in control of batching, caching and versions.'],
      n: 'Your model behind two framework interfaces.',
      clear: true,
      s: {
        m: B('your embedding\nmodel + cache', 0, 1.4, { c: 'violet', w: 2.8, d: 2.0, h: 1.0, fs: 10 }),
        a: Tl('LangChain\nEmbeddings', 5.4, 0, { top: 1, c: 'teal', w: 2.6, d: 1.6, fs: 10 }),
        b: Tl('LlamaIndex\nBaseEmbedding', 5.4, 2.8, { top: 1, c: 'teal', w: 2.6, d: 1.6, fs: 10 }),
      },
      l: { a: L('m', 'a', { flow: 1 }), b: L('m', 'b', { flow: 1 }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Tokens to embed', f: 'chunks × tokens per chunk' },
      { h: 'API cost', f: 'tokens × price per million / 10⁶' },
      { h: 'Calls', f: '⌈chunks / batch size⌉' },
    ],
    example: {
      intro: '540 chunks of 120 words (≈ 156 tokens each), $0.02 per million tokens, batch size 64.',
      steps: ['Tokens: 540 × 156 = <b>84,240</b>', 'Cost: 84,240 × 0.02 / 10⁶ = <b>$0.0017</b>', 'Calls: ⌈540 / 64⌉ = <b>9</b> instead of 540.'],
    },
  },
  code: {
    scratch: { why: 'Estimate chunks, tokens, batches, API cost and CPU time for embedding 120 pages.', src: `pages, words_per_page, chunk_words, overlap = 120, 450, 120, 20
chunks = pages * words_per_page // (chunk_words - overlap)
tokens = chunks * chunk_words * 1.3
batch = 64
print(f"{pages} pages -> about {chunks} chunks -> {tokens:,.0f} tokens to embed")
print(f"batches of {batch}: {-(-chunks // batch)} calls instead of {chunks}")
price = 0.02                                   # USD per million tokens, a small embedding API (check current prices)
print(f"API cost to embed everything once: \${tokens * price / 1e6:.4f}; queries cost the same per token")
print("open model on a CPU at ~50 chunks/s:", f"{chunks / 50:.0f} s")` },
    library: { why: 'Embed sentence chunks in batches with a cache keyed by model version and text: after one edit only one chunk is re-embedded. Then simulate a new model and see an old index fail until it is re-embedded.', src: `${EMB7}
import hashlib, time

MODEL_VERSION = "stand-in-v1"
cache = {}


def embed_chunks(texts, batch=8):
    keys = [hashlib.sha256((MODEL_VERSION + t).encode()).hexdigest() for t in texts]
    todo = [i for i, k in enumerate(keys) if k not in cache]
    for s in range(0, len(todo), batch):                           # batches: fewer calls to the model
        idx = todo[s:s + batch]
        for i, v in zip(idx, embed([texts[i] for i in idx])):
            cache[keys[i]] = v
    return np.stack([cache[k] for k in keys]), len(todo)


def chunks_of(docs, prefix=False):
    out = []
    for d in docs:
        if d["status"] != "current" or d["lang"] != "en":
            continue
        for p, page in enumerate(d["pages"], 1):
            head = page.split("\\n")[0].lstrip("# ")
            for j, s in enumerate(split_sentences(page)):
                out.append({"id": f"{d['id']}#p{p}s{j}", "text": (f"{d['title']} > {head}: " if prefix else "") + s, "raw": s})
    return out


ch = chunks_of(DOCS, prefix=False)
V, n = embed_chunks([c["text"] for c in ch]); print(f"first run: embedded {n} chunks")
DOCS[2]["pages"][1] += "\\nCash on delivery has a Rs 40 fee."
ch = chunks_of(DOCS, prefix=False)
V, n = embed_chunks([c["text"] for c in ch]); print(f"after one edit: embedded {n} new chunk(s), {len(ch) - n} from the cache")

TESTS = [("How long do refunds take?", "5 to 7"), ("Is cash on delivery available?", "10,000"), ("Do you ship outside India?", "outside India"),
         ("Is EMI available?", "EMI"), ("What does a second exchange cost?", "Rs 79")]
ch = chunks_of(DOCS, prefix=False)
V_old, _ = embed_chunks([c["text"] for c in ch])

R = np.linalg.qr(np.random.default_rng(1).normal(size=(DIM, DIM)))[0]     # a "new model": same quality, different space
new_model = lambda texts: embed(texts) @ R.T


def top_ok(V, embed_q):
    return sum(any(e in ch[i]["text"] for i in np.argsort(-(V @ embed_q(q)))[:3]) for q, e in TESTS)   # answer in top 3


print("old index, old model for queries :", top_ok(V_old, lambda q: embed_one(q)), "/", len(TESTS))
print("old index, NEW model for queries :", top_ok(V_old, lambda q: new_model([q])[0]), "/", len(TESTS), " <- spaces do not match")
V_new = new_model([c["text"] for c in ch])
print("re-embedded index, new model     :", top_ok(V_new, lambda q: new_model([q])[0]), "/", len(TESTS))` },
    prod: { colab: true, why: 'Embed ~800 chunks with a real sentence-transformers model and time it, then wrap the same model for LangChain (Embeddings) and LlamaIndex (BaseEmbedding) and record its version (outputs shown here come from the offline stand-in).', src: `${EMB7}
${ST}
import time
import numpy as np
from langchain_core.embeddings import Embeddings
from llama_index.core.embeddings import BaseEmbedding

current = [d for d in DOCS if d["status"] == "current" and d["lang"] == "en"]
chunks = [s for d in current for p in d["pages"] for s in split_sentences(p)] * 20        # ~800 chunks
t = time.perf_counter(); V = np.asarray(encode(chunks)); dt = time.perf_counter() - t
print(f"embedded {len(chunks)} chunks in {dt:.1f} s ({len(chunks) / dt:.0f} per second) | shape {V.shape} | model: {MODEL}")
print("unit length:", np.allclose(np.linalg.norm(V, axis=1), 1, atol=1e-3))


class ShopSenseEmbeddings(Embeddings):                     # one wrapper, usable by any LangChain vector store
    def embed_documents(self, texts):
        return np.asarray(encode(texts)).tolist()

    def embed_query(self, text):
        return np.asarray(encode([text]))[0].tolist()


class ShopSenseLIEmbedding(BaseEmbedding):                 # the same model for LlamaIndex
    def _get_text_embedding(self, text):
        return np.asarray(encode([text]))[0].tolist()

    def _get_query_embedding(self, query):
        return self._get_text_embedding(query)

    async def _aget_query_embedding(self, query):
        return self._get_query_embedding(query)


lc, li = ShopSenseEmbeddings(), ShopSenseLIEmbedding(model_name=MODEL)
print("LangChain wrapper:", len(lc.embed_query("silk exchange")), "dims | LlamaIndex wrapper:", len(li.get_query_embedding("silk exchange")), "dims")
print("store with every vector:", {"embedding_model": MODEL, "dims": V.shape[1], "normalised": True})` },
  },
  industry: {
    when: ['Building the indexing pipeline; changing embedding models.', 'Large or frequently updated document sets.'],
    baseline: 'Batch embedding calls, cache by (model version, text hash), store the model version with each vector, add title/section headers to chunks, and re-embed into a new collection on model changes.',
    tools: ['sentence-transformers, embedding APIs', 'LangChain Embeddings and LlamaIndex BaseEmbedding interfaces', 'Partner packages (langchain-openai, langchain-huggingface)'],
    tradeoffs: ['API embeddings: no servers, per-token cost and data leaving your network. Open models: control and no per-token cost, but compute to run.', 'Contextual headers improve retrieval for short chunks at a small token cost.'],
    failures: ['Querying with a different model or version than the index was built with.', 'Re-embedding the whole set on every small change.', 'Not normalising, then mixing dot product and cosine.'],
    shopsense: 'ShopSense keys its embedding cache by model version and chunk hash; a nightly job embeds only new chunks, and model upgrades build a new collection that is switched in after the golden-set check.',
    interview: [
      ['What happens if you change the embedding model?', 'Old vectors become incomparable with new query vectors; you must re-embed the corpus into a new index and switch over atomically.'],
      ['How do you keep embedding costs down?', 'Batch calls, cache by content hash, embed only changed chunks, choose an appropriately sized model.'],
    ],
  },
  quiz: [
    { q: 'Questions must be embedded with…', opts: ['Any model', 'The same model as the chunks', 'An LLM', 'BM25'], a: 1, why: 'Same space.' },
    { q: 'Why key the cache by model version too?', opts: ['Speed', 'A new model must not reuse old vectors', 'Smaller keys', 'Security'], a: 1, why: 'Different spaces.' },
    { q: '540 chunks, batches of 64: how many calls?', opts: ['540', '64', '9', '1'], a: 2, why: '⌈540/64⌉.' },
    { q: 'Adding "Fabric Care Guide > Silk:" before a chunk…', opts: ['Breaks embeddings', 'Adds missing context', 'Removes metadata', 'Is required by LangChain'], a: 1, why: 'Contextual header.' },
    { q: 'An old index is queried with a new model. Expect…', opts: ['Slightly better results', 'Nonsense rankings', 'Errors only', 'No change'], a: 1, why: 'Spaces do not match.' },
  ],
  exercise: {
    task: ['Write <code>batches(items, size)</code>: split a list into consecutive lists of at most <code>size</code> items.'],
    starter: `def batches(items, size):
    pass


print(batches(list(range(7)), 3))`,
    check: `assert batches(list(range(7)), 3) == [[0, 1, 2], [3, 4, 5], [6]]
assert batches([], 4) == []
assert batches([1, 2], 5) == [[1, 2]]`,
    solution: `def batches(items, size):
    return [items[i:i + size] for i in range(0, len(items), size)]


print(batches(list(range(7)), 3))`,
    hint: 'A list comprehension over range(0, len(items), size).',
  },
};

// ===================================================================== P7.08
const l08 = {
  id: 'p7-08', title: 'Vector database integration', time: '40 minutes',
  sub: 'The vector store holds every chunk with its vector, text and metadata under a stable id. For RAG that means replacing all chunks of a document when it changes, retiring superseded versions completely, and storing the fields that filters need, such as status, audience and language, so a customer never retrieves an old policy or a seller-only page.',
  plain: 'The policy binder now lives in a filing cabinet where every card has a number, a date, a status and a "who may read this" stamp. When a policy changes, you pull out every card of the old version and file the new ones; customers are only shown cards stamped "customer, current".',
  terms: [
    ['Chunk id', 'A stable, unique id per chunk, for example returns-v2#p1s0 (document, page, sentence).'],
    ['Replace by document', 'Delete all chunks of a document, then upsert its new chunks.'],
    ['Metadata filter', 'A condition on stored fields applied at query time (status = current, audience = customer).'],
    ['Namespace / tenant', 'A separate partition, for example per seller, so data never mixes.'],
    ['VectorStoreIndex', 'LlamaIndex’s index over chunks (nodes) in a vector store, with retrievers and filters.'],
    ['Recap', 'Vector databases and filtering (P6.08–P6.09).'],
  ],
  learn: ['Store chunks with ids and the metadata RAG needs', 'Replace and retire documents so no stale chunk can be retrieved', 'Filter by status and audience in Chroma and LlamaIndex'],
  legend: [[DATA, 'chunk'], [GOOD, 'current, allowed'], [BAD, 'stale or not allowed'], [MODEL, 'vector store']],
  steps: [
    {
      lv: 'f', t: 'What goes into the store', b: ['For every chunk: an id, its vector, its text (to show the LLM and quote), and metadata: doc_id, page, version, status, audience, language.', 'The ShopSense set becomes 47 sentence chunks in one collection.'],
      n: 'One record per chunk.',
      s: mg(row('r', ['id\nreturns-v2#p1s0', 'vector\n384 numbers', 'text\n"Silk sarees can be\nexchanged…"', 'metadata\npage, version, status,\naudience, lang'], { x: 0, y: 0, dx: 3.0, c: 'blue', w: 2.6, d: 2.0, top: 1, fs: 10 }), { r3: { c: 'amber' } }),
    },
    {
      lv: 'f', t: 'Updating a document', b: ['When the returns policy changes, its sentences change, split differently and get new ids. Updating chunk by chunk leaves old pieces behind.', 'Instead: delete every chunk whose doc_id matches, then add the new chunks. No stale sentence can survive.'],
      n: 'Delete by document, then add.',
      clear: true,
      s: {
        o: Tl('old chunks of\n"returns"', 0, 1.2, { top: 1, c: 'coral', w: 2.6, d: 1.6, fs: 10 }),
        d: B('delete where\ndoc_id = returns', 4.4, 1.2, { c: 'violet', w: 2.8, d: 1.6, h: 0.6, fs: 10 }),
        n: Tl('new chunks of\n"returns" v2', 9.0, 1.2, { top: 1, c: 'green', w: 2.6, d: 1.6, fs: 10 }),
      },
      l: { a: L('o', 'd', { flow: 1, c: 'coral' }), b: L('d', 'n', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'i', t: 'Stale versions win if they stay', b: ['With both versions stored, "Can I exchange a silk saree?" ranks the old 30-day sentence first (0.85, just above the 7-day rule at 0.84): the old rule says "all sarees, including silk sarees", which matches the question very well.', 'Filter status = current at query time, and better still, delete superseded chunks from the store entirely.'],
      n: 'Coral: the superseded rule ranked first.',
      warn: true,
      clear: true,
      s: mg(row('h', ['1. returns-v1\n30 days · 0.85\nsuperseded', '2. returns-v2\n7 days · 0.84\ncurrent', '3. care guide\n0.77'], { x: 0, y: 0, dx: 3.2, c: 'slate', w: 2.8, d: 2.0, top: 1, fs: 10 }), { h0: { c: 'coral' }, h1: { c: 'green' } }),
    },
    {
      lv: 'i', t: 'Who may see which chunks', b: ['Seller terms (commission, payouts) are for sellers, not customers. Store an audience field and filter on it for every query: a customer asking "What commission is charged?" gets nothing from the seller terms; a seller gets the 12% rule.', 'For per-seller private documents, use a namespace or tenant per seller so data can never mix.'],
      n: 'Same question, different allowed chunks.',
      clear: true,
      s: {
        c: Tl('customer asks', 0, 0, { top: 1, c: 'amber', w: 2.4, d: 1.4, fs: 10 }), s: Tl('seller asks', 0, 3.0, { top: 1, c: 'amber', w: 2.4, d: 1.4, fs: 10 }),
        st: Cy('store:\naudience\nfilter', 4.6, 1.5, { c: 'violet', r: 0.9, h: 1.1, fs: 10 }),
        rc: Tl('customer pages only', 9.0, 0, { top: 1, c: 'green', w: 3.0, d: 1.4, fs: 10 }), rs: Tl('seller terms: 12%', 9.0, 3.0, { top: 1, c: 'green', w: 3.0, d: 1.4, fs: 10 }),
      },
      l: { a: L('c', 'st', { flow: 1 }), b: L('s', 'st', { flow: 1 }), d: L('st', 'rc', { flow: 1, c: 'green' }), e: L('st', 'rs', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'a', t: 'Chroma and LlamaIndex', b: ['Chroma: <code>upsert(ids, embeddings, documents, metadatas)</code>, <code>delete(where={"doc_id": …})</code>, <code>query(…, where={"$and": [{"status": "current"}, {"audience": "customer"}]})</code>.', 'LlamaIndex: build a <code>VectorStoreIndex</code> from documents with metadata and retrieve with <code>MetadataFilters</code>; with a persistent backend (Chroma, Qdrant, pgvector) via its vector-store integration packages.'],
      n: 'The same operations in two tools.',
      clear: true,
      s: mg(row('t', ['Chroma\nupsert · delete(where)\nquery(where)', 'LlamaIndex\nVectorStoreIndex +\nMetadataFilters'], { x: 0, y: 0, dx: 4.0, c: 'teal', w: 3.6, d: 2.0, top: 1, fs: 10 }), {}),
    },
    {
      lv: 'a', t: 'Keep the index healthy', b: ['Log every upsert and delete with the document version; check that the number of chunks per document matches the latest ingestion; alert if a "current" document has no chunks or a superseded one still has some.', 'Rebuild or compact periodically, and when the embedding model changes, build a new collection and switch (P7.07).'],
      n: 'Checks that catch the story’s failure.',
      clear: true,
      s: mg(row('c', ['every current doc\nhas chunks', 'no superseded\nchunks left', 'chunk counts\nmatch ingestion', 'model version\nmatches queries'], { x: 0, y: 0, dx: 3.0, c: 'green', w: 2.6, d: 1.8, top: 1, fs: 10 }), {}),
    },
  ],
  math: {
    blocks: [
      { h: 'Replace a document', f: 'store ← (store − {c : c.doc_id = d}) ∪ chunks(d_new)' },
      { h: 'Allowed chunks', f: 'C(q, user) = { c : c.status = current ∧ c.audience ∈ user.audiences }' },
      { h: 'Health check', f: 'alert if |chunks(d)| = 0 for a current d, or > 0 for a superseded d' },
    ],
    example: {
      intro: 'The store holds 47 chunks: 6 from returns-v1 (superseded) and 41 current; 8 of the current ones are seller terms.',
      steps: ['Retire returns-v1: 47 − 6 = <b>41</b> chunks', 'A customer query can see 41 − 8 = <b>33</b> chunks', 'A seller query with audience ∈ {customer, seller} can see all 41.'],
    },
  },
  code: {
    scratch: { why: 'A dictionary vector store: replacing a document deletes every chunk of its old version before adding the new ones.', src: `store = {}                                   # chunk id -> (document id, text)


def add_document(doc_id, version, sentences):
    for old in [k for k, v in store.items() if v[0] == doc_id]:     # remove every chunk of the old version first
        del store[old]
    for i, s in enumerate(sentences):
        store[f"{doc_id}@v{version}#{i}"] = (doc_id, s)


add_document("returns", 1, ["All sarees: exchange within 30 days.", "Refunds within 10 business days."])
print(sorted(store))
add_document("returns", 2, ["Silk sarees: exchange within 7 days.", "Cotton: 30 days.", "Refunds within 5 to 7 business days."])
print(sorted(store))
print("no chunk of version 1 is left to be retrieved")` },
    library: { why: 'A chunk store with metadata: the superseded 30-day rule outranks the current one until status is filtered; audience filters hide seller terms from customers; deleting a document removes all its chunks.', src: `${EMB7}
class ChunkStore:
    def __init__(self):
        self.rows = {}                                        # id -> (vector, metadata, text)

    def upsert_document(self, doc):
        self.delete_document(doc["id"])
        for p, page in enumerate(doc["pages"], 1):
            for j, s in enumerate(split_sentences(page)):
                meta = {"doc_id": doc["id"], "page": p, "status": doc["status"], "audience": doc["audience"], "lang": doc["lang"]}
                self.rows[f"{doc['id']}#p{p}s{j}"] = (embed_one(s), meta, s)

    def delete_document(self, doc_id):
        for k in [k for k, (_, m, _) in self.rows.items() if m["doc_id"] == doc_id]:
            del self.rows[k]

    def query(self, q, k=3, **where):
        qv = embed_one(q)
        hits = [(float(v @ qv), cid, t) for cid, (v, m, t) in self.rows.items() if all(m.get(a) == b for a, b in where.items())]
        return sorted(hits, reverse=True)[:k]


db = ChunkStore()
for d in DOCS:
    db.upsert_document(d)
print("chunks stored:", len(db.rows))
q = "Can I exchange a silk saree?"
print("no filter     :", [(cid, round(s, 2)) for s, cid, t in db.query(q)])
print("current only  :", [(cid, round(s, 2)) for s, cid, t in db.query(q, status="current")])
q = "What commission is charged?"
print("customer asks :", [cid for s, cid, t in db.query(q, status="current", audience="customer")], "<- seller terms are not visible")
print("seller asks   :", [cid for s, cid, t in db.query(q, status="current", audience="seller")][:1])
db.delete_document("returns-v1")
print("after deleting returns-v1:", sum(m["doc_id"] == "returns-v1" for _, m, _ in db.rows.values()), "chunks left")` },
    prod: { colab: true, why: 'Chroma with chunk ids and metadata (upsert, delete by doc_id, filtered query) and a LlamaIndex VectorStoreIndex retrieving with a MetadataFilter (outputs shown here come from the offline stand-in embeddings).', src: `${EMB7}
${ST}
import numpy as np, chromadb
from llama_index.core import Document as LIDocument, VectorStoreIndex, Settings
from llama_index.core.vector_stores import MetadataFilters, ExactMatchFilter
from llama_index.core.embeddings import BaseEmbedding


def records(doc):
    for p, page in enumerate(doc["pages"], 1):
        for j, s in enumerate(split_sentences(page)):
            yield f"{doc['id']}#p{p}s{j}", s, {"doc_id": doc["id"], "page": p, "version": doc["version"],
                                                "status": doc["status"], "audience": doc["audience"], "lang": doc["lang"]}


# --- Chroma: upsert chunks with metadata; replace a document's chunks when it changes ---
col = chromadb.EphemeralClient().create_collection("shopsense_chunks", metadata={"hnsw:space": "cosine"}, embedding_function=None)
for d in DOCS:
    ids, texts, metas = zip(*records(d))
    col.upsert(ids=list(ids), documents=list(texts), metadatas=list(metas), embeddings=np.asarray(encode(texts)).tolist())
print("chunks in Chroma:", col.count())
col.delete(where={"doc_id": "returns-v1"})                          # retire the superseded version entirely
print("after retiring returns-v1:", col.count())
q = np.asarray(encode(["Can I exchange a silk saree?"])).tolist()
res = col.query(query_embeddings=q, n_results=3, where={"$and": [{"status": "current"}, {"audience": "customer"}]})
print("top chunks:", res["ids"][0])


# --- LlamaIndex: the same chunks in a VectorStoreIndex, retrieved with a metadata filter ---
class LIEmb(BaseEmbedding):
    def _get_text_embedding(self, text): return np.asarray(encode([text]))[0].tolist()
    def _get_query_embedding(self, query): return self._get_text_embedding(query)
    async def _aget_query_embedding(self, query): return self._get_query_embedding(query)


Settings.embed_model = LIEmb(model_name=MODEL)
nodes = [LIDocument(text=t, metadata=m, id_=i) for d in DOCS for i, t, m in records(d)]
index = VectorStoreIndex.from_documents(nodes)
ret = index.as_retriever(similarity_top_k=2, filters=MetadataFilters(filters=[ExactMatchFilter(key="audience", value="seller")]))
print("LlamaIndex, seller documents only:", [n.node.metadata["doc_id"] + ": " + n.node.get_content()[:40] for n in ret.retrieve("What commission is charged?")])` },
  },
  industry: {
    when: ['Any RAG system whose documents change or have different audiences.', 'Multi-tenant products where users must only see their own data.'],
    baseline: 'Stable chunk ids, replace-by-document updates, superseded versions deleted from the store, status/audience/language metadata filtered on every query, namespaces for private data, and index health checks.',
    tools: ['Chroma, Qdrant, Pinecone, pgvector (Phase 6)', 'LlamaIndex vector-store integrations', 'LangChain vector stores (langchain-chroma and other partner packages)'],
    tradeoffs: ['Filtering at query time is flexible; deleting superseded chunks is safer. Do both.', 'One collection with filters is simple; namespaces per tenant isolate data at some operational cost.'],
    failures: ['Updating chunk by chunk and leaving old sentences behind.', 'Relying only on the prompt to "ignore old policies".', 'Access control only in the user interface, not in the retrieval query.'],
    shopsense: 'ShopSense replaces a policy’s chunks in one transaction when Meena publishes a new version, deletes superseded chunks, filters every customer query by status and audience, and runs a nightly index health check.',
    interview: [
      ['How do you update a document in a RAG index?', 'Delete all its chunks by document id and insert the newly chunked and embedded version, ideally atomically, and retire old versions.'],
      ['How do you enforce document permissions in RAG?', 'Store permission metadata on chunks and filter in the retrieval query (or use per-tenant namespaces), so unauthorised text never reaches the prompt.'],
    ],
  },
  quiz: [
    { q: 'Best way to update a changed policy?', opts: ['Upsert matching ids only', 'Delete all its chunks, then add the new ones', 'Add the new ones alongside', 'Rebuild everything nightly only'], a: 1, why: 'No leftovers.' },
    { q: 'Both versions are stored, no filter. What can happen?', opts: ['Nothing', 'The old rule ranks first', 'An error', 'Both are merged'], a: 1, why: '0.85 vs 0.84.' },
    { q: 'Seller terms should be hidden from customers by…', opts: ['The prompt', 'An audience metadata filter in retrieval', 'Shorter chunks', 'A bigger model'], a: 1, why: 'Never reaches the prompt.' },
    { q: 'Per-seller private documents are best kept in…', opts: ['One shared collection without metadata', 'A namespace or tenant per seller', 'The LLM', 'Logs'], a: 1, why: 'Isolation.' },
    { q: 'A health check should alert when…', opts: ['A superseded document still has chunks', 'Chunks are short', 'A query is slow once', 'Metadata exists'], a: 0, why: 'Stale text is retrievable.' },
  ],
  exercise: {
    task: ['Write <code>replace_document(store, doc_id, new_chunks)</code>: <code>store</code> maps chunk id → {"doc_id", "text"}. Remove all chunks of <code>doc_id</code>, add the new ones with ids <code>f"{doc_id}#{i}"</code>, and return the store.'],
    starter: `def replace_document(store, doc_id, new_chunks):
    pass


s = {"a#0": {"doc_id": "a", "text": "old"}, "b#0": {"doc_id": "b", "text": "keep"}}
print(sorted(replace_document(s, "a", ["new 1", "new 2"])))`,
    check: `s = {"a#0": {"doc_id": "a", "text": "old"}, "a#1": {"doc_id": "a", "text": "old2"}, "a#2": {"doc_id": "a", "text": "old3"}, "b#0": {"doc_id": "b", "text": "keep"}}
r = replace_document(s, "a", ["new"])
assert sorted(r) == ["a#0", "b#0"] and r["a#0"]["text"] == "new" and r["b#0"]["text"] == "keep"`,
    solution: `def replace_document(store, doc_id, new_chunks):
    for k in [k for k, v in store.items() if v["doc_id"] == doc_id]:
        del store[k]
    for i, text in enumerate(new_chunks):
        store[f"{doc_id}#{i}"] = {"doc_id": doc_id, "text": text}
    return store


s = {"a#0": {"doc_id": "a", "text": "old"}, "b#0": {"doc_id": "b", "text": "keep"}}
print(sorted(replace_document(s, "a", ["new 1", "new 2"])))`,
    hint: 'Collect the ids to delete first, then delete them, then add.',
  },
};

export default [l05, l06, l07, l08];
