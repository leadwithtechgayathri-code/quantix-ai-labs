// Shared Python for Phase 6: a NumPy stand-in embedding model + catalogue (browser), and a real-model loader (Colab).
export const EMB = `# ---- A small stand-in embedding model (NumPy only), so this runs in the browser. Colab uses a real model. ----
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
}
WORD2C = {w: c for c, ws in CONCEPTS.items() for w in ws.split()}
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
            v += CVEC[WORD2C[w2]]                     # meaning: words with the same meaning share a direction
        v += 0.35 * _hvec(w2, "w")                    # the exact word still counts a little
        for i in range(len(w2) - 2):
            v += 0.08 * _hvec(w2[i:i + 3], "c")       # letter triples: small spelling changes stay close
    n = np.linalg.norm(v)
    return v / n if n else v


def embed(texts):
    return np.stack([embed_one(t) for t in texts])


CATALOG = [
    "Kanchipuram pattu saree, arakku colour, zari border",
    "Kanjivaram silk saree for wedding, maroon with gold",
    "Banarasi silk saree, red, bridal",
    "Mysore silk saree, peacock blue",
    "Soft silk saree, bottle green, light",
    "Chettinad cotton saree, daily wear, blue checks",
    "Handloom cotton saree, office wear, green",
    "Khadi cotton saree, budget, red border",
    "Cotton kurti for women, casual, navy",
    "Silk kurta for men, festival, gold",
    "Cotton veshti for men, white with gold border",
    "Pattu pavadai for girls, Pongal, green",
    "Cotton shirt for men, office, light blue",
    "Kids cotton kurta, Diwali, red",
]
PRICE = [12500, 9800, 7400, 6200, 2900, 1450, 1200, 950, 799, 2400, 650, 1800, 899, 599]
CATEGORY = ["saree"] * 8 + ["kurti", "kurta", "veshti", "kids", "shirt", "kids"]
IN_STOCK = [True, False, True, True, True, True, False, True, True, True, True, True, True, True]
SKU = [f"SS-{4460 + i}" for i in range(len(CATALOG))]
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

export const RERANK = `# ---- A stand-in cross-encoder: reads query and listing together (rules), so this runs without a model download. ----
NEG = ("not", "no", "without")


def cross_score(query, doc):
    q, d = tokens(query), tokens(doc)
    qc = [WORD2C.get(w) for w in q]
    dc = {WORD2C.get(w) for w in d}
    s = float(embed_one(query) @ embed_one(doc))
    for i, c in enumerate(qc):
        if c is None:
            continue
        negated = any(w in NEG for w in q[max(0, i - 2):i])
        if negated and c in dc:
            s -= 0.6                                   # the listing has what the shopper said "not" to
        elif not negated and c in dc:
            s += 0.15                                  # each requested attribute actually present
    kinds = {"saree", "kurta", "shirt", "dhoti"}
    want = kinds & {c for c in qc if c}
    if want and not (want & dc):
        s -= 0.5                                       # wrong kind of item (asked for a saree, got a kurta)
    return round(s, 3)
`;
