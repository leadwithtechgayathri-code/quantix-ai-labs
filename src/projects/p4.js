// Phase 4 project: Brand-Voice Product Descriptions
import { B, Tl, T, Z, Cy, L } from '../kit.js';

const L1 = `import re
import numpy as np

COLOURS = ["green", "maroon", "blue", "yellow", "pink", "white", "black", "orange"]
FABRICS = ["cotton", "silk", "linen", "georgette"]
BORDERS = ["woven", "zari", "kasavu", "printed"]
CARE = {"cotton": "machine wash", "linen": "machine wash", "silk": "dry clean", "georgette": "dry clean"}
OCCASION = {"cotton": "daily wear", "linen": "summer days", "silk": "festivals", "georgette": "parties"}
FEEL = {"cotton": "soft and breathable", "linen": "light and cool", "silk": "rich and lustrous", "georgette": "flowing and light"}


def make_listings(n, seed=0):
    rng = np.random.default_rng(seed)
    out = []
    for i in range(n):
        f = str(rng.choice(FABRICS))
        out.append({"id": i, "colour": str(rng.choice(COLOURS)), "fabric": f, "length": str(rng.choice(["5.5", "6.2"])),
                    "border": str(rng.choice(BORDERS)), "care": CARE[f], "occasion": OCCASION[f], "blouse": bool(rng.random() < 0.6), "feel": FEEL[f]})
    return out


def rohit_description(x, rng):
    """How Rohit writes: warm, specific, always the facts, often a nod to the Coimbatore looms."""
    opener = rng.choice(["From our Coimbatore looms:", "Fresh from our Coimbatore looms:", "A Rohit Textiles favourite:",
                         "Made in Coimbatore:", "New this week:"])
    body = rng.choice([
        f"a {x['feel']} {x['colour']} {x['fabric']} saree with a {x['border']} border, made for {x['occasion']}.",
        f"{x['colour']} {x['fabric']}, {x['feel']}, finished with a {x['border']} border for {x['occasion']}.",
        f"this {x['colour']} {x['fabric']} saree feels {x['feel']}, and its {x['border']} border suits {x['occasion']}.",
        f"{x['feel']} {x['fabric']} in {x['colour']}, edged with a {x['border']} border. Ideal for {x['occasion']}.",
    ])
    close = rng.choice([f"{x['length']} m, {x['care']}, easy to drape.", f"Length {x['length']} m. Care: {x['care']}.",
                        f"{x['length']} m long; {x['care']} keeps it fresh."])
    blouse = " Blouse piece included." if x["blouse"] else ""
    return f"{opener} {body} {close}{blouse}"


GENERIC = ["an elegant and timeless saree for every occasion .", "this stunning saree is perfect for weddings and parties .",
           "pure silk saree with a beautiful design .", "the best saree in india for the modern woman .",
           "an elegant saree with a stunning border , perfect for every occasion .", "timeless beauty in pure silk , a must have .",
           "this beautiful saree is soft and elegant .", "a stunning saree with zari work for weddings .",
           "perfect for festivals , this elegant saree is a must have .", "handloom saree with a timeless design ."]

BANNED = ["best", "100%", "guaranteed", "no.1", "number one"]


def claims(text):
    """Factual claims a description makes, so they can be checked against the listing."""
    t = text.lower()
    found = {}
    for f in FABRICS:
        if re.search(rf"\\b{f}\\b", t): found.setdefault("fabric", set()).add(f)
    for b in BORDERS:
        if re.search(rf"\\b{b}\\b", t): found.setdefault("border", set()).add(b)
    for c in COLOURS:
        if re.search(rf"\\b{c}\\b", t): found.setdefault("colour", set()).add(c)
    for m in re.findall(r"(\\d+(?:\\.\\d+)?)\\s?m\\b", t): found.setdefault("length", set()).add(m)
    if "pure" in t or "handloom" in t: found.setdefault("extra", set()).add("pure/handloom")
    return found


def check(text, facts):
    c = claims(text)
    unsupported = [(k, v) for k, vals in c.items() for v in vals if k == "extra" or v != facts.get(k)]
    covered = sum(facts[k] in c.get(k, set()) for k in ("colour", "fabric", "length", "border")) / 4
    banned = [w for w in BANNED if w in text.lower()]
    n_claims = sum(len(v) for v in c.values())
    precision = 1.0 if n_claims == 0 else 1 - len(unsupported) / n_claims
    return {"precision": precision, "coverage": covered, "unsupported": unsupported, "banned": banned}


FACT_WORDS = set(COLOURS) | set(FABRICS) | set(BORDERS) | set(CARE.values()) | set(OCCASION.values()) | set(FEEL.values())


def shape(t):
    """The draft with its facts blanked out: what is left is style."""
    t = re.sub(r"\\d+(\\.\\d+)?", "#", t.lower())
    for w in sorted(FACT_WORDS, key=len, reverse=True):
        t = t.replace(w, "_")
    return t.replace(" blouse piece included.", "")


def distinct_shapes(texts):
    """Share of drafts that still differ once the facts are blanked out. 1.0 = all different; near 0 = one template."""
    return len({shape(t) for t in texts}) / len(texts)


# ---------- 1. Data: listings, Rohit's own descriptions, and generic web-style text ----------
rng = np.random.default_rng(0)
listings = make_listings(400, seed=1)
rohit = [rohit_description(x, rng) for x in listings[:200]]          # 200 he wrote by hand
test = listings[300:]                                                # never used for building anything
print("a listing:", {k: test[0][k] for k in ("colour", "fabric", "length", "border")})
print("Rohit writes:", rohit[0])


# ---------- 2. A generic writer: a trigram model of web-style saree text, sampled with temperature and top-p ----------
def train_trigrams(texts):
    counts = {}
    for t in texts:
        w = ["<s>", "<s>"] + t.lower().split() + ["</s>"]
        for a, b, c in zip(w, w[1:], w[2:]):
            counts.setdefault((a, b), {}).setdefault(c, 0)
            counts[(a, b)][c] += 1
    return counts


def sample(counts, rng, start=("<s>", "<s>"), temperature=0.8, top_p=0.9, max_words=30):
    a, b = start; out = []
    for _ in range(max_words):
        nxt = counts.get((a, b))
        if not nxt:
            break
        words = list(nxt); logits = np.log(np.array([nxt[w] for w in words], float)) / temperature
        p = np.exp(logits - logits.max()); p /= p.sum()
        order = np.argsort(-p); keep = order[: int(np.searchsorted(np.cumsum(p[order]), top_p) + 1)]
        q = np.zeros_like(p); q[keep] = p[keep]; q /= q.sum()
        w = words[rng.choice(len(words), p=q)]
        if w == "</s>":
            break
        out.append(w); a, b = b, w
    return " ".join(out)


generic_lm = train_trigrams(GENERIC * 5)
generic = [f"{x['colour']} saree: " + sample(generic_lm, rng) for x in test]


# ---------- 3. A fill-in-the-blanks template: always correct, always the same ----------
template = [f"{x['colour'].title()} {x['fabric']} saree, {x['border']} border, {x['length']} m, {x['care']}." for x in test]


# ---------- 4. A voice score: a tiny classifier that tells Rohit's style from generic text (facts blanked out) ----------
def words(t):
    return re.findall(r"[a-z_#]+", shape(t))


vocab = sorted({w for t in rohit + GENERIC for w in words(t)})
idx = {w: i for i, w in enumerate(vocab)}
def bow(t):
    v = np.zeros(len(vocab))
    for w in words(t):
        if w in idx: v[idx[w]] = 1
    return v
others = [f"{x['colour'].title()} {x['fabric']} saree, {x['border']} border, {x['length']} m." for x in listings[200:300]]   # other shops: bare lines
negatives = GENERIC * 5 + others
X = np.array([bow(t) for t in rohit[:150] + negatives]); y = np.r_[np.ones(150), np.zeros(len(negatives))]
w = np.zeros(len(vocab)); b0 = 0.0
for _ in range(300):                                                  # logistic regression by gradient descent
    p = 1 / (1 + np.exp(-(X @ w + b0))); w -= 0.5 * X.T @ (p - y) / len(y); b0 -= 0.5 * np.mean(p - y)
voice = lambda t: float(1 / (1 + np.exp(-(bow(t) @ w + b0))))


# ---------- 5. Evaluate every writer on the same held-out listings ----------
def evaluate(name, drafts, cost=None):
    r = [check(d, x) for d, x in zip(drafts, test)]
    prec = np.mean([z["precision"] for z in r]); cov = np.mean([z["coverage"] for z in r])
    bad = np.mean([bool(z["unsupported"]) for z in r]); ban = np.mean([bool(z["banned"]) for z in r])
    if cost is None:                                                  # hosted model: 600-token prompt, illustrative prices in rupees
        out_tokens = np.mean([len(d.split()) / 0.75 for d in drafts])
        cost = f"~₹{600 * 0.25 / 1000 + out_tokens * 1.0 / 1000:.2f} each"
    print(f"{name:9s} precision {prec:.2f} | facts covered {cov:.0%} | invented facts {bad:.0%} | banned {ban:.0%} | "
          f"voice {np.mean([voice(d) for d in drafts]):.2f} | distinct shapes {distinct_shapes(drafts):.2f} | {cost}")


print()
evaluate("generic", generic)
evaluate("template", template, "no model, free")
evaluate("Rohit", [rohit_description(x, rng) for x in test], "by hand, ~4 min each")
print("\\ngeneric draft :", generic[0])
print("template draft:", template[0])
bad = next(d for d, x in zip(generic, test) if check(d, x)["unsupported"])
print("an invented fact:", bad, "->", check(bad, test[generic.index(bad)])["unsupported"])
`;

const L2 = `import re
import numpy as np

COLOURS = ["green", "maroon", "blue", "yellow", "pink", "white", "black", "orange"]
FABRICS = ["cotton", "silk", "linen", "georgette"]
BORDERS = ["woven", "zari", "kasavu", "printed"]
CARE = {"cotton": "machine wash", "linen": "machine wash", "silk": "dry clean", "georgette": "dry clean"}
OCCASION = {"cotton": "daily wear", "linen": "summer days", "silk": "festivals", "georgette": "parties"}
FEEL = {"cotton": "soft and breathable", "linen": "light and cool", "silk": "rich and lustrous", "georgette": "flowing and light"}


def make_listings(n, seed=0):
    rng = np.random.default_rng(seed)
    out = []
    for i in range(n):
        f = str(rng.choice(FABRICS))
        out.append({"id": i, "colour": str(rng.choice(COLOURS)), "fabric": f, "length": str(rng.choice(["5.5", "6.2"])),
                    "border": str(rng.choice(BORDERS)), "care": CARE[f], "occasion": OCCASION[f], "blouse": bool(rng.random() < 0.6), "feel": FEEL[f]})
    return out


def rohit_description(x, rng):
    """How Rohit writes: warm, specific, always the facts, often a nod to the Coimbatore looms."""
    opener = rng.choice(["From our Coimbatore looms:", "Fresh from our Coimbatore looms:", "A Rohit Textiles favourite:",
                         "Made in Coimbatore:", "New this week:"])
    body = rng.choice([
        f"a {x['feel']} {x['colour']} {x['fabric']} saree with a {x['border']} border, made for {x['occasion']}.",
        f"{x['colour']} {x['fabric']}, {x['feel']}, finished with a {x['border']} border for {x['occasion']}.",
        f"this {x['colour']} {x['fabric']} saree feels {x['feel']}, and its {x['border']} border suits {x['occasion']}.",
        f"{x['feel']} {x['fabric']} in {x['colour']}, edged with a {x['border']} border. Ideal for {x['occasion']}.",
    ])
    close = rng.choice([f"{x['length']} m, {x['care']}, easy to drape.", f"Length {x['length']} m. Care: {x['care']}.",
                        f"{x['length']} m long; {x['care']} keeps it fresh."])
    blouse = " Blouse piece included." if x["blouse"] else ""
    return f"{opener} {body} {close}{blouse}"


GENERIC = ["an elegant and timeless saree for every occasion .", "this stunning saree is perfect for weddings and parties .",
           "pure silk saree with a beautiful design .", "the best saree in india for the modern woman .",
           "an elegant saree with a stunning border , perfect for every occasion .", "timeless beauty in pure silk , a must have .",
           "this beautiful saree is soft and elegant .", "a stunning saree with zari work for weddings .",
           "perfect for festivals , this elegant saree is a must have .", "handloom saree with a timeless design ."]

BANNED = ["best", "100%", "guaranteed", "no.1", "number one"]


def claims(text):
    """Factual claims a description makes, so they can be checked against the listing."""
    t = text.lower()
    found = {}
    for f in FABRICS:
        if re.search(rf"\\b{f}\\b", t): found.setdefault("fabric", set()).add(f)
    for b in BORDERS:
        if re.search(rf"\\b{b}\\b", t): found.setdefault("border", set()).add(b)
    for c in COLOURS:
        if re.search(rf"\\b{c}\\b", t): found.setdefault("colour", set()).add(c)
    for m in re.findall(r"(\\d+(?:\\.\\d+)?)\\s?m\\b", t): found.setdefault("length", set()).add(m)
    if "pure" in t or "handloom" in t: found.setdefault("extra", set()).add("pure/handloom")
    return found


def check(text, facts):
    c = claims(text)
    unsupported = [(k, v) for k, vals in c.items() for v in vals if k == "extra" or v != facts.get(k)]
    covered = sum(facts[k] in c.get(k, set()) for k in ("colour", "fabric", "length", "border")) / 4
    banned = [w for w in BANNED if w in text.lower()]
    n_claims = sum(len(v) for v in c.values())
    precision = 1.0 if n_claims == 0 else 1 - len(unsupported) / n_claims
    return {"precision": precision, "coverage": covered, "unsupported": unsupported, "banned": banned}


FACT_WORDS = set(COLOURS) | set(FABRICS) | set(BORDERS) | set(CARE.values()) | set(OCCASION.values()) | set(FEEL.values())


def shape(t):
    """The draft with its facts blanked out: what is left is style."""
    t = re.sub(r"\\d+(\\.\\d+)?", "#", t.lower())
    for w in sorted(FACT_WORDS, key=len, reverse=True):
        t = t.replace(w, "_")
    return t.replace(" blouse piece included.", "")


def distinct_shapes(texts):
    """Share of drafts that still differ once the facts are blanked out. 1.0 = all different; near 0 = one template."""
    return len({shape(t) for t in texts}) / len(texts)


import os, warnings
os.environ["HF_HUB_DISABLE_PROGRESS_BARS"] = "1"; warnings.filterwarnings("ignore")
import torch
from peft import LoraConfig, get_peft_model
from transformers import GPT2Config, GPT2LMHeadModel
from transformers.utils import logging
logging.set_verbosity_error()

torch.manual_seed(0)
rng = np.random.default_rng(0)
listings = make_listings(800, seed=1)
rohit = [rohit_description(x, rng) for x in listings[:600]]          # 600 past descriptions by Rohit
test = listings[700:760]


# ---------- 1. Clean the seller's input: Tamil words, banned claims, missing details ----------
TAMIL = {"pattu": "silk", "paruthi": "cotton", "pudavai": "saree", "pachai": "green", "sivappu": "maroon", "neelam": "blue", "manjal": "yellow"}


def parse_seller(text):
    """Seller types free text; we keep only checkable facts and note what to ask or drop."""
    t = text.lower()
    for ta, en in TAMIL.items():
        t = re.sub(rf"\\b{ta}\\b", en, t)
    flags = [f"dropped claim: '{w}'" for w in BANNED + ["pure", "handloom"] if w in t]
    facts = {}
    for key, options in [("colour", COLOURS), ("fabric", FABRICS), ("border", BORDERS)]:
        hit = [o for o in options if re.search(rf"\\b{o}\\b", t)]
        if hit: facts[key] = hit[0]
    m = re.search(r"(\\d+(?:\\.\\d+)?)\\s?m\\b", t)
    if m: facts["length"] = m.group(1)
    missing = [k for k in ("colour", "fabric", "length", "border") if k not in facts]
    if missing: flags.append("ask seller: " + ", ".join(missing))
    if "fabric" in facts:
        f = facts["fabric"]; facts.update(care=CARE[f], occasion=OCCASION[f], feel=FEEL[f])
    facts["blouse"] = "blouse" in t
    return facts, flags


for raw in ["pachai paruthi pudavai, 5.5 m, woven border, blouse piece", "Best saree in India! 100% pure silk, zari border, 6.2 m", "maroon saree, zari border"]:
    print(f"seller: {raw!r}\\n   -> {parse_seller(raw)}")


# ---------- 2. Tokens: words, numbers like 5.5, punctuation ----------
tok = lambda s: re.findall(r"\\d+\\.\\d+|[a-z]+|[^\\sa-z]", s.lower())
def prompt_of(x):
    return (f"facts : {x['colour']} | {x['fabric']} | {x['feel']} | {x['border']} | {x['occasion']} | {x['length']} m | {x['care']} | "
            f"{'blouse' if x['blouse'] else 'no blouse'} ###")
others = [f"{x['colour']} {x['fabric']} saree, {x['border']} border, {x['length']} m." for x in listings[600:700]]
shop_pairs = [(x, f"{x['colour']} {x['fabric']} saree with {x['border']} border. {x['length']} m. {x['care']}." + (" blouse piece included." if x["blouse"] else ""))
              for x in make_listings(1500, seed=7)]                    # other shops' plain listings, facts -> line
corpus = GENERIC * 20 + others
words = sorted({w for s in corpus + rohit + [d for _, d in shop_pairs] + [prompt_of(x) for x in listings] for w in tok(s)} | {"<eos>"})
idx = {w: i for i, w in enumerate(words)}; EOS = idx["<eos>"]
enc = lambda s: [idx[w] for w in tok(s)]
def detok(ids):
    s = " ".join(words[i] for i in ids)
    return re.sub(r" ([.,:;!])", r"\\1", s).replace(" ;", ";")


# ---------- 3. A small base model that knows generic saree text and plain facts -> line (stands in for an instruction-tuned open model) ----------
def batch_of(pairs, n):
    batch = [pairs[i] for i in rng.choice(len(pairs), n)]
    L = max(len(p) + len(r) for p, r in batch)
    ids = torch.tensor([p + r + [EOS] * (L - len(p) - len(r)) for p, r in batch])
    labels = torch.tensor([[-100] * len(p) + r + [-100] * (L - len(p) - len(r)) for p, r in batch])
    return ids, labels


base = GPT2LMHeadModel(GPT2Config(vocab_size=len(words), n_positions=128, n_embd=128, n_layer=3, n_head=4, bos_token_id=EOS, eos_token_id=EOS))
opt = torch.optim.AdamW(base.parameters(), lr=2e-3)
base_pairs = [([], enc(s) + [EOS]) for s in corpus] + [(enc(prompt_of(x)), enc(d) + [EOS]) for x, d in shop_pairs]
for step in range(800):
    ids, labels = batch_of(base_pairs, 32)
    loss = base(ids, labels=labels).loss; opt.zero_grad(); loss.backward(); opt.step()
print(f"\\nbase model trained: loss {loss.item():.2f}")


# ---------- 4. LoRA add-on trained on Rohit's 200 descriptions (prompt masked from the loss) ----------
model = get_peft_model(base, LoraConfig(r=32, lora_alpha=64, lora_dropout=0.0, target_modules=["c_attn", "c_fc", "c_proj"], fan_in_fan_out=True, task_type="CAUSAL_LM"))
model.print_trainable_parameters()
pairs = [(enc(prompt_of(x)), enc(d) + [EOS]) for x, d in zip(listings[:600], rohit)]
opt = torch.optim.AdamW([p for p in model.parameters() if p.requires_grad], lr=3e-3)
for step in range(1001):
    ids, labels = batch_of(pairs, 16)
    loss = model(ids, labels=labels).loss; opt.zero_grad(); loss.backward(); opt.step()
    if step % 500 == 0:
        print(f"LoRA step {step}: loss {loss.item():.3f}")
model.eval()


# ---------- 5. Write, check, retry, flag ----------
@torch.no_grad()
def write(x, seed, temperature):
    torch.manual_seed(seed)
    p = torch.tensor([enc(prompt_of(x))])
    out = model.generate(input_ids=p, attention_mask=torch.ones_like(p), max_new_tokens=60, do_sample=True,
                         temperature=temperature, top_p=0.9, eos_token_id=EOS, pad_token_id=EOS)
    return detok([i for i in out[0, p.shape[1]:].tolist() if i != EOS])


pair_set = lambda s: set(zip(tok(shape(s)), tok(shape(s))[1:]))
ROHIT_PAIRS = set().union(*map(pair_set, rohit))


def facts_ok(d, x):
    c = check(d, x)
    return not c["unsupported"] and c["coverage"] == 1 and not c["banned"]


def fluent(d):                                                         # stand-in for an LLM judge: only word pairs Rohit uses
    return pair_set(d) <= ROHIT_PAIRS


def run(temperature):
    first, final, flagged, tries = [], [], [], []
    for x in test:
        for s in range(5):
            d = write(x, s, temperature)
            if s == 0: first.append(d)
            if facts_ok(d, x) and fluent(d):
                final.append((x, d)); tries.append(s + 1); break
        else:
            flagged.append(x)                                          # goes to Meena with the reason
    print(f"\\ntemperature {temperature}: first try facts wrong {np.mean([not facts_ok(d, x) for d, x in zip(first, test)]):.0%}, "
          f"clumsy {np.mean([not fluent(d) for d in first]):.0%} | ready {len(final)}/{len(test)} (avg {np.mean(tries) if tries else 0:.1f} tries), flagged {len(flagged)}")
    return final


results = {T: run(T) for T in (0.4, 0.9)}


# ---------- 6. Voice: the same kind of style classifier as L1 (facts blanked out) ----------
wv = lambda t: re.findall(r"[a-z_#]+", shape(t))
vv = sorted({w for t in rohit + GENERIC + others for w in wv(t)}); vi = {w: i for i, w in enumerate(vv)}
def bow(t):
    v = np.zeros(len(vv))
    for w in wv(t):
        if w in vi: v[vi[w]] = 1
    return v
neg = GENERIC * 5 + others
X = np.array([bow(t) for t in rohit[:150] + neg]); y = np.r_[np.ones(150), np.zeros(len(neg))]
w = np.zeros(len(vv)); b0 = 0.0
for _ in range(300):
    p = 1 / (1 + np.exp(-(X @ w + b0))); w -= 0.5 * X.T @ (p - y) / len(y); b0 -= 0.5 * np.mean(p - y)
voice = lambda t: float(1 / (1 + np.exp(-(bow(t) @ w + b0))))

for T, final in results.items():
    pub = [d for _, d in final]
    if not pub:
        print(f"T {T}: nothing passed the checks: too random for this small model"); continue
    print(f"T {T}: fact precision {np.mean([check(d, x)['precision'] for x, d in final]):.2f} | voice {np.mean([voice(d) for d in pub]):.2f} | distinct shapes {distinct_shapes(pub):.2f}")
for d in [d for _, d in results[0.4]][:3]:
    print("  ", d)
`;

const L3 = `import numpy as np

# ---------- 1. Will it fit? Weights + KV cache on one 16 GB GPU (a T4, as in free Colab) (P4.05, P4.14) ----------
PARAMS, LAYERS, HIDDEN, KV_GROUPS = 7e9, 32, 4096, 4        # a 7B model with grouped-query attention (KV shared by 4 heads)
PROMPT, OUTPUT = 600, 120                                   # tokens per description request
kv_per_token = 2 * LAYERS * HIDDEN / KV_GROUPS * 2          # K and V, 2 bytes each


def memory_gb(bits, batch):
    weights = PARAMS * bits / 8
    kv = batch * (PROMPT + OUTPUT) * kv_per_token
    return (weights + kv) * 1.1 / 1e9                       # +10% runtime overhead


print("GPU memory needed (16 GB card):")
for bits, name in [(16, "16-bit"), (8, "8-bit"), (4, "4-bit")]:
    row = "  ".join(f"batch {b:2d}: {memory_gb(bits, b):5.1f} GB{' X' if memory_gb(bits, b) > 16 else '  '}" for b in (1, 8, 32, 64))
    print(f"  {name:6s} {row}")

# ---------- 2. Throughput and cost for 50,000 listings in an 8-hour night (illustrative speeds) ----------
TOK_PER_S = {("16-bit", 1): 30, ("16-bit", 8): 180, ("16-bit", 32): 420, ("8-bit", 1): 35, ("8-bit", 8): 200, ("8-bit", 32): 520,
             ("4-bit", 1): 45, ("4-bit", 8): 230, ("4-bit", 32): 600}
GPU_PER_HOUR, N, DEADLINE, RETRY = 35, 50_000, 8, 1.05      # rupees per GPU-hour; 5% of drafts are rewritten after checks
bits_of = {"16-bit": 16, "8-bit": 8, "4-bit": 4}
plans = []
for (prec, batch), speed in TOK_PER_S.items():
    if memory_gb(bits_of[prec], batch) > 16:
        continue
    for gpus in (1, 2, 4):
        hours = N * OUTPUT * RETRY / (speed * gpus) / 3600
        cost = max(1, np.ceil(hours)) * gpus * GPU_PER_HOUR
        plans.append((cost / N, hours, prec, batch, gpus))
ok = sorted(p for p in plans if p[1] <= DEADLINE)
print(f"\\n{len(plans)} plans fit in memory, {len(ok)} finish 50,000 drafts in {DEADLINE} hours. Cheapest five:")
for per, hours, prec, batch, gpus in ok[:5]:
    print(f"  {prec:6s} batch {batch:2d} x {gpus} GPU: {hours:4.1f} h, ₹{per * N:,.0f} a night, {per * 100:.2f} paise per description")
hosted = N * (PROMPT * 0.25 + OUTPUT * 1.0) / 1000 * RETRY
print(f"  large hosted model (illustrative ₹0.25 / ₹1.00 per 1k tokens): ₹{hosted:,.0f} a night, {hosted / N * 100:.1f} paise each")

# ---------- 3. Prompt caching: the 500-token rules prefix is the same for every listing ----------
shared, unique = 500, PROMPT - 500
print(f"\\nprefill per request: {PROMPT} tokens without caching, {unique} with a cached prefix ({shared / PROMPT:.0%} less prompt work)")

# ---------- 4. Release gate on a frozen 500-listing test set, with bootstrap confidence intervals ----------
rng = np.random.default_rng(0)
current = rng.random(500) < 0.985                           # 1 = draft passed the fact check (current model)
candidate = rng.random(500) < 0.992                         # candidate: 8-bit quantized, retrained adapter
voice_cur, voice_new = rng.normal(0.80, 0.1, 500), rng.normal(0.79, 0.1, 500)


def ci(x, reps=2000):
    means = [rng.choice(x, len(x)).mean() for _ in range(reps)]
    return np.percentile(means, [2.5, 97.5])


lo, hi = ci(candidate.astype(float))
diff = [rng.choice(candidate, 500).mean() - rng.choice(current, 500).mean() for _ in range(2000)]
gate = {"fact pass rate >= 0.98 (lower 95% bound)": lo >= 0.98,
        "not worse than current on facts": np.percentile(diff, 2.5) > -0.01,
        "voice within 0.03 of current": voice_new.mean() >= voice_cur.mean() - 0.03,
        "cost per description <= 1 paisa": ok[0][0] * 100 <= 1}
print(f"\\ncandidate fact pass rate {candidate.mean():.3f} (95% CI {lo:.3f}-{hi:.3f}); current {current.mean():.3f}")
for name, passed in gate.items():
    print(f"  {'PASS' if passed else 'FAIL'}  {name}")
print("release:", "yes, after Meena's weekly sample review" if all(gate.values()) else "no")

# ---------- 5. Nightly monitoring: flag rate and seller approvals ----------
nights = {"Mon": (0.03, 0.81), "Tue": (0.03, 0.80), "Wed": (0.04, 0.79), "Thu": (0.11, 0.70), "Fri": (0.04, 0.80)}
for night, (flag, approve) in nights.items():
    alert = flag > 0.08 or approve < 0.75
    print(f"{night}: flagged {flag:.0%}, sellers approved {approve:.0%}" + ("   <- alert: check new listing formats or a model change" if alert else ""))
`;

// ---------- stress-lab model (illustrative figures) ----------
const pct = (x) => `${Math.round(x * 100)}%`;
const rupees = (x) => `₹${Math.round(x).toLocaleString('en-IN')}`;
function outcome(on, guarded) {
  let ready, invented, claims, flagged, cost, approve, notes = [];
  if (!guarded) {                                          // generic hosted model, one request at a time, no checks
    ready = on.festival ? 0.35 : 1;
    invented = 0.05 + (on.missing ? 0.22 : 0) + (on.tamil ? 0.12 : 0);
    claims = on.claims ? 0.85 : 0;
    flagged = 0;
    cost = on.festival ? 14175 : 1418;
    approve = 0.61 - (on.tamil ? 0.1 : 0) - (on.missing ? 0.05 : 0);
    notes.push('generic model, no checks');
    if (on.festival) notes.push('one request at a time: only a third of 50,000 drafts by morning');
    if (on.missing) notes.push('blanks filled with guesses such as "pure silk"');
    if (on.tamil) notes.push('"pattu", "paruthi" misread or dropped');
    if (on.claims) notes.push('"best saree in India" copied into listings');
  } else {                                                 // 7B + Rohit's LoRA, 8-bit, batched; input cleaning; fact and claim checks
    ready = 1;
    invented = 0.002;
    claims = 0;
    flagged = 0.01 + (on.missing ? 0.12 : 0) + (on.tamil ? 0.01 : 0) + (on.claims ? 0.02 : 0);
    cost = on.festival ? 140 : 35;
    approve = 0.79 - (on.tamil ? 0.02 : 0);
    notes.push('small fine-tuned model, batched, every draft checked');
    if (on.festival) notes.push('8-bit, batch 32 on one GPU: 50,000 drafts in about 3.4 hours');
    if (on.missing) notes.push('missing details sent back to the seller instead of guessed');
    if (on.tamil) notes.push('Tamil words mapped to listing facts before writing');
    if (on.claims) notes.push('superlatives dropped and the seller told why');
  }
  return { ready, invented, claims, flagged, cost, approve, status: notes.join('; ') + '.' };
}

function stressScene(on, guarded) {
  const r = outcome(on, guarded);
  const late = r.ready < 1, wrong = r.invented > 0.02 || r.claims > 0;
  const s = {
    zone: Z(guarded ? 'description pipeline with L2/L3 guards' : 'naive description pipeline', 6.4, 1.8, 16.0, 8.4, { c: guarded ? 'teal' : 'slate' }),
    src: Cy('listings', 0, 1.6, { c: 'amber', r: 0.6, h: 0.9, fs: 10, sub: on.festival ? 'Pongal: 50,000' : '5,000 a night' }),
    fe: on.festival ? Tl('festival\n× 10', 0, -2.4, { top: 1, c: 'coral', w: 1.8, d: 1.4, fs: 10 }) : null,
    mi: on.missing ? Tl('missing\ndetails', 2.6, -2.4, { top: 1, c: 'coral', w: 1.8, d: 1.4, fs: 10 }) : null,
    ta: on.tamil ? Tl('Tamil\nwords', 5.2, -2.4, { top: 1, c: 'coral', w: 1.8, d: 1.4, fs: 10 }) : null,
    cl: on.claims ? Tl('"best in\nIndia"', 7.8, -2.4, { top: 1, c: 'coral', w: 1.8, d: 1.4, fs: 10 }) : null,
    inp: B(guarded ? 'clean\ninput' : 'raw\ninput', 3.2, 1.6, { c: guarded ? 'teal' : 'slate', w: 1.8, d: 1.4, h: 0.6, fs: 10 }),
    mdl: B(guarded ? '7B + LoRA\nbatched' : 'large hosted\none by one', 6.4, 1.6, { c: late ? 'coral' : 'brand', w: 2.0, d: 1.6, h: 1.0, fs: 10 }),
    chk: B(guarded ? 'fact +\nclaim check' : 'no check', 9.6, 1.6, { c: guarded ? 'teal' : 'slate', w: 1.8, d: 1.4, h: 0.6, fs: 10 }),
    out: Tl(`ready by 7 am\n${pct(r.ready)}`, 12.8, 0.4, { top: 1, c: late ? 'coral' : 'green', w: 2.4, d: 1.6, fs: 10 }),
    bad: Tl(`invented facts\n${pct(r.invented)}`, 12.8, 3.0, { top: 1, c: wrong ? 'coral' : 'green', w: 2.4, d: 1.6, fs: 10 }),
    cost: Tl(`${rupees(r.cost)}\na night`, 6.4, 4.8, { top: 1, c: r.cost > 2000 ? 'coral' : 'green', w: 2.0, d: 1.6, fs: 10 }),
    fl: guarded ? Tl(`to seller or\nMeena ${pct(r.flagged)}`, 9.6, 4.8, { top: 1, c: 'amber', w: 2.4, d: 1.6, fs: 10 }) : null,
  };
  const l = {
    a: L('src', 'inp', { flow: 1 }), b: L('inp', 'mdl', { flow: 1 }), c: L('mdl', 'chk', { flow: 1 }),
    d: L('chk', 'out', { flow: 1, c: late ? 'coral' : 'green' }), e: L('chk', 'bad', { flow: 1, c: wrong ? 'coral' : 'green' }),
    f: L('mdl', 'cost', { dash: 1, c: 'muted' }), g: guarded ? L('chk', 'fl', { dash: 1, c: 'muted' }) : null,
  };
  return { s, l };
}

// ---------- system design sandbox: 50,000 descriptions overnight ----------
const MODELS = {
  hosted: { name: 'Large hosted model', voice: 0.61, pass: 0.95 },
  b16: { name: '7B + LoRA, 16-bit', bits: 16, voice: 0.80, pass: 0.985 },
  b8: { name: '7B + LoRA, 8-bit', bits: 8, voice: 0.79, pass: 0.985 },
  b4: { name: '7B + LoRA, 4-bit', bits: 4, voice: 0.77, pass: 0.975 },
};
const SPEED = { 16: { 1: 30, 8: 180, 32: 420 }, 8: { 1: 35, 8: 200, 32: 520 }, 4: { 1: 45, 8: 230, 32: 600 } };   // output tokens per second per GPU
const memGB = (bits, batch) => (7e9 * bits / 8 + batch * 720 * 2 * 32 * 1024 * 2) * 1.1 / 1e9;   // weights + KV cache + 10%
function sandboxCompute(v) {
  const m = MODELS[v.model];
  const N = v.night === 'festival' ? 50000 : 5000;
  let hours, per, mem = null, fits = true;
  if (v.model === 'hosted') {
    hours = N * 1.05 / 12000; per = 0.283;                      // rate limit about 12,000 requests an hour; ₹0.283 each
  } else {
    mem = memGB(m.bits, v.batch); fits = mem <= 16;
    hours = N * 120 * 1.05 / (SPEED[m.bits][v.batch] * v.gpus) / 3600;
    per = Math.max(1, Math.ceil(hours)) * v.gpus * 35 / N;       // ₹35 per GPU-hour, billed by the hour
  }
  const late = hours > 8, dear = per > 0.01, flat = m.voice < 0.75, sloppy = m.pass < 0.97;
  const ok = fits && !late && !dear && !flat && !sloppy;
  const paise = (x) => `${(x * 100).toFixed(x < 0.01 ? 2 : 1)} paise`;
  let verdict;
  if (!fits) verdict = `Out of memory: ${m.name} at batch ${v.batch} needs about ${mem.toFixed(1)} GB, but the GPU has 16 GB. Use a smaller batch or quantize to 8-bit or 4-bit (P4.14).`;
  else if (late) verdict = `Too slow: ${N.toLocaleString('en-IN')} drafts take ${hours.toFixed(1)} hours, past the 8-hour night. Batch more requests together, add GPUs, or quantize to fit bigger batches.`;
  else if (v.model === 'hosted') verdict = `Finishes in ${hours.toFixed(1)} hours, but costs ${paise(per)} each (${rupees(per * N)} a night) and sounds generic (voice ${m.voice.toFixed(2)}). GPU and batch settings do not apply to a hosted model.`;
  else if (dear) verdict = `Finishes in ${hours.toFixed(1)} hours but costs ${paise(per)} per description, over the 1-paisa budget. Fewer GPUs with bigger batches cost less; GPUs are billed by the hour even when idle.`;
  else if (sloppy) verdict = `Cheap and fast, but only ${pct(m.pass)} of first drafts pass the fact check: too many retries and flags for Meena.`;
  else verdict = `${N.toLocaleString('en-IN')} drafts in ${hours.toFixed(1)} hours at ${paise(per)} each (${rupees(per * N)} a night), voice ${m.voice.toFixed(2)}, ${pct(m.pass)} pass the fact check first time.`;
  const rows = [
    ['Memory per GPU', mem === null ? 'hosted' : `${mem.toFixed(1)} GB`, 'at most 16 GB', !fits],
    [`Time for ${N.toLocaleString('en-IN')} drafts`, fits ? `${hours.toFixed(1)} h` : 'out of memory', 'at most 8 hours', !fits || late],
    ['Cost per description', fits ? paise(per) : '—', 'at most 1 paisa', fits && dear],
    ['Voice ("sounds like Rohit")', m.voice.toFixed(2), 'at least 0.75', flat],
    ['First drafts passing the fact check', pct(m.pass), 'at least 97%', sloppy],
  ];
  const bad = !ok;
  const s = {
    zone: Z(`overnight run · ${v.night === 'festival' ? 'Pongal 50,000' : 'normal 5,000'}`, 5.0, 2.6, 13.4, 8.2, { c: ok ? 'teal' : 'slate' }),
    src: Cy('listings', -0.4, 2.6, { c: 'amber', r: 0.6, h: 0.9, fs: 10 }),
    mdl: B(v.model === 'hosted' ? 'hosted\nAPI' : `batch\n${v.batch}`, 2.4, 2.6, { c: v.model === 'hosted' ? 'violet' : 'teal', w: 1.6, d: 1.4, h: 0.6, fs: 10 }),
    wl: T(v.model === 'hosted' ? m.name : `${v.gpus} × ${m.name}`, 4.6, 7.6, { z: 0.2, fs: 12, b: 1, c: bad ? 'coral' : 'violet' }),
    out: Tl(fits ? `${hours.toFixed(1)} h` : 'out of\nmemory', 10.2, 1.4, { top: 1, c: !fits || late ? 'coral' : 'green', w: 2.0, d: 1.6, fs: 10.5 }),
    cs: Tl(fits ? `${paise(per)}\neach` : '—', 10.2, 4.0, { top: 1, c: fits && !dear ? 'green' : 'coral', w: 2.2, d: 1.6, fs: 10 }),
  };
  const busy = v.model === 'hosted' ? 0 : v.gpus;
  for (let i = 0; i < 4; i++) s['g' + i] = i < busy ? B('', 5.4 + (i % 2) * 1.4, 0.6 + Math.floor(i / 2) * 1.8, { c: !fits ? 'coral' : 'brand', w: 0.9, d: 1.0, h: 0.5 + (fits ? Math.min(1, (mem || 0) / 16) : 1) * 0.7, deco: 'server' }) : null;
  const first = busy ? 'g0' : 'mdl';
  const l = { a: L('src', 'mdl', { flow: 1 }), b: busy ? L('mdl', 'g0', { flow: 1, c: !fits ? 'coral' : 'muted' }) : null, c: L(first, 'out', { flow: 1, c: !fits || late ? 'coral' : 'green' }), d: L(first, 'cs', { flow: 1, c: fits && !dear ? 'green' : 'coral' }) };
  return { ok, verdict, rows, scene: { s, l } };
}

export default {
  id: 'p4-project', phase: 4, phaseName: 'Generative AI',
  title: 'Project: Brand-Voice Product Descriptions',
  sub: 'Write a true, useful description for every saree in Rohit’s own voice, overnight and for a few paise each, with every draft checked before it goes live.',
  time: '16–22 hours across three levels',
  outcomes: ['A generation baseline and an evaluation that measures facts, voice, variety, banned claims and cost', 'Drafts in Rohit’s voice from a small model with a LoRA add-on, with input cleaning and a fact and claim check (fact precision at least 0.98, voice at least 0.75)', '50,000 drafts in one night for at most 1 paisa each, with a release gate and nightly monitoring'],
  brief: {
    goal: 'Give every listing a description that helps shoppers like Priya decide, sounds like the seller, states only true facts, and costs little enough to write for every saree.',
    users: [['Rohit, seller', 'Wants descriptions that sound like his shop, ready to approve with a tap, without retyping facts.'], ['Meena, catalogue reviewer', 'Must stop false claims before they go live. Wants to see only drafts that genuinely need a person.'], ['Jones, category manager', 'Needs descriptions for 50,000 Pongal listings within a fixed budget.']],
    data: 'A provided generator creates listings (colour, fabric, length, border, care, occasion, blouse piece), Rohit’s past descriptions written in his style, generic web-style saree text, other shops’ plain listing lines, and messy seller input with Tamil words, missing details and superlatives. In Colab, replace the small models with an open 7B instruction model and a LoRA add-on.',
    metric: 'On a frozen set of held-out listings: fact precision and fact coverage, share of drafts with invented facts or banned claims, voice score (a style classifier with facts blanked out), variety (distinct shapes), drafts flagged for a person, and cost per description.',
    nfr: ['No unsupported claim in any published draft: fact precision of approved drafts at least 0.98, and a person reviews anything flagged.', 'Voice score at least 0.75 and variety tracked, so drafts do not all sound the same.', '50,000 drafts within an 8-hour night, at no more than 1 paisa each.', 'Every model, adapter, prompt and decoding setting is versioned and passes the same release gate before going live.'],
    deliverables: ['Repository with a README', 'Listing and seller-input generators and a frozen test set', 'Evaluation script: facts, voice, variety, banned claims, cost', 'LoRA adapter trained on Rohit’s descriptions, with its training data card', 'Input cleaner (Tamil words, missing details, superlatives) and output checks with retries and flags', 'Throughput and cost plan for the overnight run, and the release-gate report', 'Decision log: model choice, quantization, decoding settings and why'],
    uses: ['P4.01–P4.06 decoding, temperature, top-p, KV cache and context budgets', 'P4.09 instruction tuning and loss masking', 'P4.11–P4.12 Hugging Face and dataset preparation', 'P4.13–P4.14 LoRA, quantization and QLoRA', 'P4.20 evaluating generated output'],
  },
  studio: [
    { h: 'Empathise and define', p: 'Read the three interview snippets. What problem do they describe?', quotes: [['Rohit, seller', 'The AI made my cotton saree "pure silk". If a customer believes that, I lose her for life.'], ['Meena, catalogue reviewer', 'I cannot read 50,000 drafts. Show me the ones that are risky, and tell me why.'], ['Priya, shopper', 'Every saree is "elegant and timeless". I want to know the fabric, the length and whether it fades.']], out: '<b>Output:</b> a problem statement: "Write true, useful descriptions in each seller’s voice for every listing overnight, at no more than 1 paisa each, sending only risky drafts to a person."' },
    { h: 'Ideate and frame', p: 'Compare three approaches before choosing one.', choice: { q: 'Which approach should you start with?', opts: [['Use a large hosted model with a clever prompt', 'Easy to start and often fluent, but generic in voice, about 28 paise per draft and still able to invent facts unless every draft is checked.'], ['Build the evaluation first, measure a generic writer and a template, then fine-tune a small model with LoRA and add checks', 'Correct. The evaluation shows what "good" means in numbers; the baselines show what each simple approach misses; the small fine-tuned model and the checks close the gaps at low cost.'], ['Write every description from a fixed template', 'Always correct and free, but every listing reads the same and nothing sounds like Rohit; shoppers learn nothing new.']], a: 1 } },
    { h: 'Construction', p: 'Write tests first: a draft that names a fabric not in the listing must fail the check; superlatives in seller input must be dropped and reported; a listing with a missing fabric must never be sent to the model as if complete; the test listings must never appear in the training data.', out: '<b>Output:</b> tests such as <code>test_unsupported_fabric_fails</code>, <code>test_superlatives_dropped</code> and <code>test_test_set_not_in_training</code> passing.' },
    { h: 'Validate', p: 'Run the four stress scenarios and the two failure drills, in the stress lab and in your pipeline. Choose model, precision, batch and GPUs in the system design sandbox for a normal night and for Pongal.', out: '<b>Output:</b> a report with drafts ready, invented facts, banned claims, flags and cost for each scenario, and an overnight plan that meets all targets.' },
    { h: 'Retrospective', p: 'Record which model and adapter you chose, the decoding settings, the quantization level, the checks and thresholds, and what you will monitor every night.', out: '<b>Output:</b> decision-log entries for each choice, with evidence.' },
  ],
  decision: {
    when: 'After the first Pongal night',
    q: 'A large hosted model writes lovely drafts in a demo. For 50,000 Pongal listings it would cost about ₹14,000 a night and still sound generic. What do you do?',
    opts: [
      ['Use the hosted model for everything', 'It finishes on time, but costs about ₹14,000 every festival night, sellers rate only 61% of drafts as "sounds like us", and some drafts still contain invented details.', 'bad'],
      ['Use the small fine-tuned model and skip the checks: it is cheap', 'Costs a few paise, but drafts with missing details get guessed facts. A "pure silk" claim on cotton goes live and the order is refunded.', 'bad'],
      ['Measure: 7B + Rohit’s LoRA in 8-bit, batched, with input cleaning, fact and claim checks; keep the hosted model only for flagged drafts', 'About ₹140 a night for 50,000 drafts, voice around 0.79, and invented facts close to zero because every draft is checked. The few flagged drafts go to Meena, and the decision log records the trade-off.', 'good'],
    ],
  },
  levels: [
    {
      n: 'L1', h: 'Make it write', time: '5–7 hours',
      goal: 'Generate listings and seller-style descriptions, build an evaluation for facts, voice, variety, banned claims and cost, and measure a generic writer and a template.',
      checks: ['Generate listings and Rohit’s descriptions; read twenty of each', 'Write the claim checker and test it on drafts with known mistakes', 'Train the voice classifier with facts blanked out, so it judges style, not content', 'Measure a generic writer (sampled with temperature and top-p) and a fill-in template on the same held-out listings', 'In Colab, try an open instruction model with a careful prompt and measure it the same way'],
      code: { why: 'Starter: listing and description generators, a claim checker, a voice classifier, a generic trigram writer and a template, all scored on the same held-out listings. Runs in the browser.', src: L1 },
      hint: 'The generic writer invents facts and has no voice; the template is correct but robotic. Both numbers matter: your goal in L2 is correct and in voice and varied (P4.20).',
    },
    {
      n: 'L2', h: 'Right and in his voice', time: '6–8 hours',
      goal: 'Clean seller input, fine-tune a LoRA add-on on Rohit’s descriptions, and check every draft for facts, banned claims and fluency, retrying or flagging when it fails.',
      checks: ['Map Tamil words to listing facts, drop superlatives and send missing details back to the seller', 'Train a LoRA add-on on Rohit’s descriptions with the prompt masked from the loss', 'Generate, check facts and fluency, retry up to five times, and flag what still fails', 'Compare temperatures: count invented facts, flags, voice and variety for each', 'In Colab with a GPU, train the same adapter on an open 7B model with QLoRA and compare'],
      code: { colab: true, why: 'Starter: input cleaning, a small base model, a LoRA add-on trained on Rohit’s descriptions, and generation with fact and fluency checks, retries and flags at two temperatures. Uses PyTorch and PEFT.', src: L2 },
      hint: 'LoRA teaches style, not facts: put every fact in the prompt and check every draft. The small model here stays safe only at low temperature, and its variety (about 0.13) is well below Rohit’s own (about 0.47); a real 7B model with more examples narrows that gap (P4.03, P4.13).',
    },
    {
      n: 'L3', h: 'Fast and affordable', time: '5–7 hours',
      goal: 'Plan GPU memory, batching and quantization so 50,000 drafts finish overnight at no more than 1 paisa each, then gate every release and monitor every night.',
      checks: ['Compute weights plus KV-cache memory for 16-, 8- and 4-bit at several batch sizes on a 16 GB GPU', 'Find the cheapest plan that finishes 50,000 drafts in 8 hours, and compare it with a hosted model', 'Measure the saving from caching the shared prompt prefix', 'Build a release gate with confidence intervals on a frozen test set', 'Alert when the nightly flag rate rises or seller approvals fall'],
      code: { why: 'Starter: a memory and throughput planner, overnight cost for every plan, prompt-cache savings, a bootstrap release gate and a nightly monitor. Runs in the browser.', src: L3 },
      hint: 'Batching is the biggest lever: one GPU writing 32 drafts at once is far cheaper than many GPUs writing one each. Quantization is what makes the big batch fit (P4.05, P4.14).',
    },
  ],
  stressSub: 'Turn on the hard nights and compare a naive pipeline with a guarded one',
  stressCols: ['Naive pipeline', 'With L2/L3 guards'],
  stressDefault: { missing: true },
  stressRows(on) {
    const a = outcome(on, false), b = outcome(on, true);
    return [
      ['Drafts ready by 7 am', [pct(a.ready), a.ready < 1], [pct(b.ready), false, true]],
      ['Published drafts with invented facts', [pct(a.invented), a.invented > 0.02], [pct(b.invented), false, true]],
      ['Banned claims published', [pct(a.claims), a.claims > 0], [pct(b.claims), false, true]],
      ['Sent to the seller or Meena', ['none: nothing is checked', true], [pct(b.flagged), false, true]],
      ['Cost per night', [rupees(a.cost), a.cost > 2000], [rupees(b.cost), false, true]],
      ['Sellers say "sounds like us"', [pct(a.approve), a.approve < 0.75], [pct(b.approve), false, true]],
      ['What happened', [a.status, true], [b.status, false, true]],
    ];
  },
  stressScene,
  stress: [
    { id: 'festival', h: 'Pongal: 10× listings', p: 'Fifty thousand new listings arrive in one week, all wanted live by morning.' },
    { id: 'missing', h: 'Missing details', p: 'Many listings say only "maroon saree, zari border", with no fabric or length.' },
    { id: 'tamil', h: 'A seller writes in Tamil words', p: 'Seller notes arrive as "pachai paruthi pudavai, 5.5 m".' },
    { id: 'claims', h: '"Best saree in India"', p: 'Sellers type superlatives and "100% pure" into their notes.' },
  ],
  sandbox: {
    sub: 'Write every description overnight: done in 8 hours, at most 1 paisa each, voice at least 0.75 and 97% passing the fact check first time',
    aria: 'Overnight description pipeline',
    howto: 'Pick one option in each box. The picture, verdict and table update. Meet every target at the lowest cost, then switch to the Pongal night. Figures are illustrative.',
    controls: [
      { id: 'model', label: 'Model', def: 'hosted', opts: [['hosted', 'Large hosted'], ['b16', '7B + LoRA, 16-bit'], ['b8', '7B + LoRA, 8-bit'], ['b4', '7B + LoRA, 4-bit']], help: 'The small model carries Rohit’s LoRA add-on; lower precision uses less memory (P4.14).' },
      { id: 'batch', label: 'Batch size', def: 1, opts: [[1, '1'], [8, '8'], [32, '32']], help: 'How many drafts one GPU writes at once. Bigger batches are far faster but need memory for each request’s KV cache.' },
      { id: 'gpus', label: 'GPUs', def: 1, opts: [[1, '1'], [2, '2'], [4, '4']], help: 'Each 16 GB GPU costs ₹35 an hour, billed by the hour.' },
      { id: 'night', label: 'Night', def: 'normal', opts: [['normal', 'Normal (5,000)'], ['festival', 'Pongal (50,000)']], help: 'How many new listings need a description by morning.' },
    ],
    compute: sandboxCompute,
    frames: [{ model: 'b16', batch: 8, gpus: 1, night: 'festival' }, { model: 'b8', batch: 32, gpus: 1, night: 'festival' }],
    note: 'Model: 600 prompt and 120 output tokens per draft, 5% rewritten after checks; memory = weights + KV cache (grouped-query attention) + 10%; GPU speed 30–600 output tokens per second depending on precision and batch; hosted model about 12,000 drafts an hour at 28 paise each.',
  },
  drills: [
    { h: 'A "pure silk" claim reaches a live listing', p: 'A customer complains that a cotton saree was described as pure silk. The draft had passed the checks. What now?', a: 'Take the listing down and tell the seller. Find why the check missed it: the claim checker had no rule for the phrase used. Add that phrase and a regression test, re-run the checker over every live description, and record the incident. Never rely on the model alone; the checker and the test set are where the fix lives.' },
    { h: 'Overnight run still going at 9 am', p: 'After an adapter update, the Pongal run is only 60% done in the morning. What happened, and what do you do?', a: 'Compare the new run with the last good one: the new adapter writes longer drafts and more fail the checks, so retries doubled the tokens. Roll back to the previous adapter version, finish the run, and add output length and retry rate to the release gate so this is caught before the next night.' },
  ],
  review: [
    ['Why not just use a large hosted model?', 'At 50,000 drafts a night it costs about ₹14,000, sounds generic, and can still invent details. A small model with the seller’s LoRA add-on, batched on one GPU, costs about ₹140 a night and sounds like the seller; the checks protect the facts either way.'],
    ['How do you stop invented facts?', 'Put every fact in the prompt, clean the seller’s input, check every draft’s claims against the listing, retry or flag what fails, send missing details back to the seller, and gate every release on fact precision measured on a frozen test set.'],
    ['How do you know the new version is better?', 'The same frozen test set and the same metrics (facts, voice, variety, banned claims, cost) for both versions, with confidence intervals, plus a weekly human sample. A version ships only if it passes every gate.'],
  ],
  side: { h: 'Side lab: lifestyle photo backgrounds (2–3 hours)', p: 'With an open text-to-image model in Colab, replace the background of a few product photos (inpainting) while keeping the product pixels unchanged. Measure how many product pixels changed, record prompt, seed, steps and guidance for every image, and reject any image where the product itself was altered.' },
  next: 'Phase 5 builds applications on top of LLMs: APIs and prompts, retrieval-augmented generation over documents, tools and agents, and how to keep them safe and measured.',
};
