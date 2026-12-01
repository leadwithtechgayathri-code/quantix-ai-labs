// Shared Python for Phase 7: stand-in embeddings, the ShopSense document set, RAG stand-ins (browser);
// a real-or-stand-in embedding model and LLM, and a PDF/DOCX file writer (Colab).

export const EMB7 = `# ---- A small stand-in embedding model (NumPy only, from Phase 6, with policy words added). Colab uses a real model. ----
import re, zlib
from functools import lru_cache
import numpy as np

DIM = 384
CONCEPTS = {
    "silk": "silk pattu kanchipuram kanjivaram banarasi mysore",
    "cotton": "cotton paruthi handloom khadi chettinad",
    "saree": "saree sari sarees pudavai pudavai",
    "wedding": "wedding marriage kalyanam bridal muhurtham reception",
    "red": "red maroon arakku sivappu wine crimson",
    "blue": "blue neelam navy peacock",
    "green": "green pachai bottle parrot",
    "gold": "gold zari golden",
    "kurta": "kurta kurti tunic",
    "dhoti": "dhoti veshti vesti mundu",
    "daily": "daily office casual everyday regular",
    "festival": "festival diwali deepavali pongal puja",
    "cheap": "cheap budget affordable low-price offer",
    "kids": "kids children girls boys pavadai",
    "shirt": "shirt shirts",
    "men": "men mens gents",
    "border": "border",
    "light": "light lightweight soft",
    "return": "return returns returned returnable exchange exchanges exchanged exchangeable replace replacement",
    "refund": "refund refunds money money-back reimburse",
    "days": "days day week weeks long within hours",
    "ship": "ship ships shipped shipping delivery deliver delivered courier dispatch dispatched",
    "pay": "pay payment cash cod upi card",
    "wash": "wash washing dry-clean clean iron",
    "unworn": "unworn unused",
    "seller": "seller sellers vendor commission payout",
}
WORD2C = {w: c for c, ws in CONCEPTS.items() for w in ws.split()}
WEIGHT = {"days": 0.4, "unworn": 0.5, "border": 0.5, "light": 0.5}      # generic words count less
_rng = np.random.default_rng(7)
CVEC = {c: _rng.normal(size=DIM) for c in CONCEPTS}


@lru_cache(maxsize=None)
def _hvec(token, salt):
    r = np.random.default_rng(zlib.crc32((salt + token).encode()))
    return r.normal(size=DIM)


def tokens(text):
    return re.findall(r"[a-z0-9\\-]+", text.lower())


def embed_one(text):
    v = np.zeros(DIM)
    for w in tokens(text):
        w2 = w[:-1] if w.endswith("s") and w[:-1] in WORD2C else w
        if w2 in WORD2C:
            v += WEIGHT.get(WORD2C[w2], 1.0) * CVEC[WORD2C[w2]]   # meaning: words with the same meaning share a direction
        v += 0.2 * _hvec(w2, "w")                     # the exact word still counts a little
        for i in range(len(w2) - 2):
            v += 0.04 * _hvec(w2[i:i + 3], "c")       # letter triples: small spelling changes stay close
    n = np.linalg.norm(v)
    return v / n if n else v


def embed(texts):
    return np.stack([embed_one(t) for t in texts])

# ---- The ShopSense document set: policies, guides and an FAQ (English and Tamil) ----
DOCS = [
    {"id": "returns-v1", "title": "Returns and Exchanges Policy", "version": 1, "effective": "2025-04-01", "status": "superseded",
     "audience": "customer", "lang": "en", "pages": [
        "# Returns and Exchanges\\nAll sarees, including silk sarees, can be exchanged within 30 days of delivery.\\nRefunds are paid to the original payment method within 10 business days.\\nExchanges are free.",
        "# Conditions\\nItems must be unworn with tags attached. Custom-stitched blouses cannot be returned.\\nThe courier collects the item within 5 days."]},
    {"id": "returns-v2", "title": "Returns and Exchanges Policy", "version": 2, "effective": "2026-11-24", "status": "current",
     "audience": "customer", "lang": "en", "pages": [
        "# Returns and Exchanges\\nSilk sarees can be exchanged within 7 days of receiving them, if unworn with tags attached.\\n"
        "Cotton sarees, kurtas and veshtis can be returned or exchanged within 30 days of delivery.\\n"
        "The first exchange of an order is free; a second exchange of the same order costs Rs 79.\\n"
        "Items marked Final sale cannot be returned or exchanged.\\n"
        "Gift recipients can exchange an item using the gift receipt code.\\n"
        "Damaged or wrong items must be reported within 48 hours of delivery, with photos.\\n"
        "Refunds are paid to the original payment method within 5 to 7 business days.\\n"
        "Refunds for cash on delivery orders are paid to a bank account or UPI ID that you provide.",
        "# Conditions\\nCustom-stitched blouses and items bought in clearance sales cannot be returned.\\n"
        "A blouse piece attached to a saree must be returned with the saree.\\n"
        "Items with a missing tag are inspected and may be refused.\\n"
        "To start a return, open the order in the app and choose Return or Exchange; a courier collects the item within 3 days.\\n"
        "If the pickup fails twice, you can drop the parcel at any India Post office and upload the receipt."]},
    {"id": "shipping", "title": "Shipping and Payments", "version": 3, "effective": "2026-06-01", "status": "current",
     "audience": "customer", "lang": "en", "pages": [
        "# Delivery times\\nOrders are dispatched within 2 days.\\n"
        "Delivery takes 2 to 4 days in Tamil Nadu and 4 to 7 days elsewhere in India.\\n"
        "Express delivery the next day is available in Coimbatore and Chennai for Rs 99.\\n"
        "Orders above Rs 1,500 ship free; smaller orders pay Rs 49 for delivery.\\n"
        "Tracking links are sent by SMS and WhatsApp.\\n"
        "Remote pin codes in the Nilgiris may take two extra days.\\n"
        "ShopSense does not ship outside India.",
        "# Payments\\nWe accept UPI, debit and credit cards, and net banking.\\n"
        "Cash on delivery is available for orders up to Rs 10,000.\\n"
        "EMI is available on credit cards for orders above Rs 3,000.\\n"
        "Failed payments are refunded automatically within 3 business days.\\n"
        "All prices include GST."]},
    {"id": "care-guide", "title": "Fabric Care Guide", "version": 1, "effective": "2025-09-15", "status": "current",
     "audience": "customer", "lang": "en", "pages": [
        "# Silk\\nDry clean silk sarees only.\\n"
        "Store them folded in a cotton cloth and refold every three months so the zari does not crack.\\n"
        "Air a silk saree for an hour after wearing it, before folding.\\n"
        "Do not spray perfume directly on silk.\\n"
        "Wrap zari borders in muslin to keep them from tarnishing.",
        "# Care table\\n| Fabric | Washing | Ironing |\\n| Silk | Dry clean only | Low heat, inside out |\\n"
        "| Cotton | Cold hand wash | Medium heat |\\n| Linen | Gentle machine wash | High heat while damp |\\n"
        "Iron cotton sarees while slightly damp for crisp pleats."]},
    {"id": "seller-terms", "title": "Seller Terms", "version": 4, "effective": "2026-08-01", "status": "current",
     "audience": "seller", "lang": "en", "pages": [
        "# Commission and payouts\\nShopSense charges sellers a 12% commission on each sale.\\n"
        "Handloom-certified sellers pay a reduced commission of 8%.\\n"
        "Payouts are made every Friday for orders delivered in the previous week.\\n"
        "Payouts below Rs 500 roll over to the next week.",
        "# Listings\\nDuplicate listings of the same item are removed.\\n"
        "Sellers must describe the fabric, colour and size accurately.\\n"
        "Every listing needs at least three photos.\\n"
        "Counterfeit brands and copied designs are prohibited."]},
    {"id": "faq-ta", "title": "அடிக்கடி கேட்கப்படும் கேள்விகள்", "version": 1, "effective": "2026-11-24", "status": "current",
     "audience": "customer", "lang": "ta", "pages": [
        "# மாற்றுதல்\\nபட்டு புடவைகளை டெலிவரி ஆன 7 நாட்களுக்குள் மாற்றலாம்.\\nபருத்தி புடவைகளை 30 நாட்களுக்குள் திருப்பி அனுப்பலாம்."]},
]

ORDERS = {  # the order database: structured data, answered with a tool, never from documents
    "SS-2210": {"item": "green silk saree", "fabric": "silk", "status": "delivered", "delivered": "2026-11-26"},
    "SS-3105": {"item": "cotton kurta", "fabric": "cotton", "status": "delivered", "delivered": "2026-11-10"},
    "SS-4400": {"item": "maroon silk saree", "fabric": "silk", "status": "shipped", "eta": "2026-12-02"},
}

# ---- RAG stand-ins: chunking, retrieval and a simulated LLM, so this runs in the browser ----
import re


def split_sentences(text):
    return [s.strip() for s in re.split(r"(?<=[.!?])\\s+|\\n", text) if s.strip() and not s.startswith("#") and not s.startswith("|")]


def make_chunks(docs, current_only=False):
    chunks = []
    for d in docs:
        if current_only and d["status"] != "current":
            continue
        for p, page in enumerate(d["pages"], 1):
            chunks.append({"id": f"{d['id']}#p{p}", "text": page, "doc": d["id"], "page": p,
                           "status": d["status"], "lang": d["lang"], "audience": d["audience"]})
    return chunks


def rag_prompt(question, chunks):
    ctx = "\\n".join(f"<<{c['id']}>>\\n{c['text']}" for c in chunks)
    return f"Context:\\n{ctx}\\nQuestion: {question}"


def retrieve(question, chunks, vectors, k=3):
    scores = vectors @ embed_one(question)
    order = np.argsort(-scores)[:k]
    return [(chunks[i], float(scores[i])) for i in order]


MEMORY = {                      # what a model "remembers" from old training data: plausible, often outdated
    "return": "Yes. ShopSense accepts returns and exchanges of all sarees within 30 days of delivery.",
    "ship": "ShopSense ships across India and to most countries worldwide within a week.",
    "pay": "You can pay by card, UPI or cash on delivery for any order value.",
    "wash": "Silk sarees can be hand washed in cold water with a mild detergent.",
    "refund": "Refunds are usually credited to your original payment method within a week.",
}


def llm(question, context=None):
    """A stand-in LLM. Without context it answers from 'memory'; with context it answers only from it, with a citation."""
    if context is None:
        for key, ans in MEMORY.items():
            if WORD2C.get(key) in {WORD2C.get(w) for w in tokens(question)}:
                return ans
        return "Yes, that should be fine."
    q = embed_one(question)
    qc = {WORD2C.get(w) for w in tokens(question)} - {None}
    best, cite, score = None, None, 0.0
    for c in context:
        for s in split_sentences(c["text"]):
            sc_c = {WORD2C.get(w) for w in tokens(s)} - {None}
            sc = len(qc & sc_c) / max(1, len(qc)) + 0.3 * float(embed_one(s) @ q)   # covers the asked-about topics, then meaning
            if sc > score:
                best, cite, score = s, c["id"], sc
    if best is None or score < 0.6:
        return "I can't find this in ShopSense's documents, so I'm passing your question to the support team."
    return f"{best} [{cite}]"


GROUPS = [{"silk", "cotton"}, {"saree", "kurta", "dhoti", "shirt"}]


def rewrite(previous_question, follow_up):
    """Stand-in query rewriter: turn a follow-up like 'and for cotton?' into a full question using the previous one."""
    sing = lambda w: w[:-1] if w.endswith("s") and w[:-1] in WORD2C else w
    new_words = [sing(w) for w in tokens(follow_up) if WORD2C.get(sing(w))]
    out = tokens(previous_question)
    changed = False
    for nw in new_words:
        g = next((g for g in GROUPS if WORD2C[nw] in g), None)
        for i, w in enumerate(out):
            if g and WORD2C.get(w) in g and WORD2C.get(w) != WORD2C[nw]:
                out[i] = nw; changed = True
    return (" ".join(out).capitalize().replace(" i ", " I ") + "?") if changed else f"{previous_question} {follow_up}"


def section_chunks(docs, n=2):
    """Heading-aware chunks of up to n sentences (P7.06), with metadata (P7.08)."""
    out = []
    for d in docs:
        for p, page in enumerate(d["pages"], 1):
            head = page.split("\\n")[0].lstrip("# ")
            sents = split_sentences(page)
            for j in range(0, len(sents), n):
                out.append({"id": f"{d['id']}#p{p}s{j}", "text": f"# {head}\\n" + " ".join(sents[j:j + n]), "doc": d["id"], "page": p,
                            "status": d["status"], "audience": d["audience"], "lang": d["lang"], "version": d["version"]})
    return out
`;

export const ST = `# ---- Embedding model: a real multilingual sentence-transformers model in Colab; the offline stand-in if it cannot be downloaded. ----
import os, warnings, logging
os.environ["HF_HUB_DISABLE_PROGRESS_BARS"] = "1"
warnings.filterwarnings("ignore")
logging.disable(logging.WARNING)
MODEL, encode = "offline stand-in (no model download)", embed
try:
    from sentence_transformers import SentenceTransformer
    _st = SentenceTransformer("sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2")
    encode = lambda texts: _st.encode(list(texts), normalize_embeddings=True, batch_size=64)
    MODEL = "paraphrase-multilingual-MiniLM-L12-v2"
except Exception:
    pass
logging.disable(logging.NOTSET)
print("embedding model:", MODEL)
`;

export const LLM7 = `# ---- LLM: OpenAI when OPENAI_API_KEY is set (environment or Colab Secrets); otherwise the offline stand-in ----
import os, re as _re


def _key():
    k = os.environ.get("OPENAI_API_KEY")
    if not k:
        try:
            from google.colab import userdata
            k = userdata.get("OPENAI_API_KEY")
        except Exception:
            k = None
    return k


SYSTEM = ("You are ShopSense's support assistant. Answer only from the context. Quote the rule and cite its id in "
          "square brackets. If the context does not contain the answer, say you will pass the question to the support team.")
if _key():
    from openai import OpenAI
    _client = OpenAI(api_key=_key())

    def chat(user, system=SYSTEM, model="gpt-4o-mini"):
        r = _client.chat.completions.create(model=model, temperature=0,
                                            messages=[{"role": "system", "content": system}, {"role": "user", "content": user}])
        return r.choices[0].message.content
    LLM = "OpenAI gpt-4o-mini"
else:
    def chat(user, system=SYSTEM, model=None):
        if "Follow-up:" in user:                                 # query rewriting request
            prev = _re.search(r"Previous question: (.*)", user).group(1)
            return rewrite(prev, user.split("Follow-up:")[-1].strip())
        question = user.split("Question:")[-1].strip()
        if "Context:" not in user:
            return llm(question)
        found = _re.findall(r"<<(.+?)>>\\n(.*?)(?=\\n<<|\\nQuestion:)", user, flags=_re.S)
        return llm(question, [{"id": i, "text": t} for i, t in found])
    LLM = "offline stand-in (set OPENAI_API_KEY to use a real model)"
print("LLM:", LLM)
`;

export const FILES = `# ---- Write the document set as real PDF and DOCX files, so loaders have something to read ----
import os
from fpdf import FPDF
from docx import Document as DocxDocument


def make_files(folder="shopsense_docs"):
    os.makedirs(folder, exist_ok=True)
    for d in DOCS:
        if d["lang"] != "en" or d["id"] == "care-guide":
            continue
        pdf = FPDF()
        pdf.set_auto_page_break(True, 20)
        for page in d["pages"]:
            pdf.add_page()
            pdf.set_font("helvetica", "I", 8)
            pdf.cell(0, 6, f"ShopSense - {d['title']} (v{d['version']})", new_x="LMARGIN", new_y="NEXT")     # header on every page
            for line in page.split("\\n"):
                if line.startswith("# "):
                    pdf.set_font("helvetica", "B", 15); pdf.multi_cell(0, 9, line[2:], new_x="LMARGIN", new_y="NEXT")
                else:
                    pdf.set_font("helvetica", "", 11); pdf.multi_cell(0, 6, line, new_x="LMARGIN", new_y="NEXT")
            pdf.set_auto_page_break(False); pdf.set_y(-15); pdf.set_font("helvetica", "I", 8)
            pdf.cell(0, 6, f"Page {pdf.page_no()} - Effective {d['effective']}")                          # footer
            pdf.set_auto_page_break(True, 20)
        pdf.output(f"{folder}/{d['id']}.pdf")
    for d in DOCS:
        if d["id"] not in ("care-guide", "faq-ta"):
            continue
        doc = DocxDocument()
        for page in d["pages"]:
            rows = [r for r in page.split("\\n") if r.startswith("|")]
            for line in page.split("\\n"):
                if line.startswith("# "):
                    doc.add_heading(line[2:], level=1)
                elif not line.startswith("|"):
                    doc.add_paragraph(line)
            if rows:
                cells = [[c.strip() for c in r.strip("|").split("|")] for r in rows]
                t = doc.add_table(rows=len(cells), cols=len(cells[0]))
                for i, r in enumerate(cells):
                    for j, v in enumerate(r):
                        t.cell(i, j).text = v
        doc.save(f"{folder}/{d['id']}.docx")
    return sorted(os.listdir(folder))
`;
