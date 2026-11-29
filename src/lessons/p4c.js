import { B, Tl, T, L, row, bars, mg } from '../kit.js';

const DATA = '#c4cdfb', GOOD = '#c1e4b1', BAD = '#ffc4b1', SIGNAL = '#fddf98', MODEL = '#d9cafb', NEUTRAL = '#dde1ea';

const QUIET = `import os, warnings
os.environ["HF_HUB_DISABLE_PROGRESS_BARS"] = "1"
warnings.filterwarnings("ignore")
from transformers.utils import logging
logging.set_verbosity_error()`;

// ===================================================================== P4.11
const l11 = {
  id: 'p4-11', title: 'The Hugging Face ecosystem', time: '35 minutes',
  sub: 'Hugging Face is where most open models, datasets and demos live, and its libraries are how teams load, fine-tune and share them. Knowing the Hub, model cards and the main libraries saves days on every project.',
  plain: 'Think of Hugging Face as a huge public library plus a toolkit. The library (the Hub) holds hundreds of thousands of ready-made models and datasets, each with a card saying what it is for and how you may use it. The toolkit (transformers, datasets, PEFT and friends) lets you borrow any of them with a few lines of code.',
  terms: [
    ['Hugging Face Hub', 'A website hosting models, datasets and demo apps (Spaces), each in its own git repository.'],
    ['Model card', 'The README of a model: what it was trained on, intended uses, limits, languages and licence.'],
    ['Licence', 'The legal terms for using a model or dataset; some forbid commercial use or need you to accept terms.'],
    ['transformers', 'The library that loads models and tokenizers with Auto classes and from_pretrained.'],
    ['pipeline', 'A one-line wrapper that does tokenization, the model call and decoding for a task.'],
  ],
  learn: ['Find and judge a model on the Hub using its card and licence', 'Name what each core library does: transformers, tokenizers, datasets, PEFT, TRL, accelerate', 'Save and load a model and tokenizer, and run it with pipeline'],
  legend: [[DATA, 'Hub'], [MODEL, 'library'], [GOOD, 'suitable'], [BAD, 'not suitable']],
  steps: [
    {
      t: 'The Hub: models, datasets, Spaces', b: ['The Hub hosts open models (Llama, Gemma, Mistral, Qwen, IndicBERT…), datasets and Spaces (small demo apps).', 'Each is a repository with files and a version history, identified like "organisation/name".'],
      n: 'Three kinds of repository on one Hub.',
      s: { hub: B('Hugging Face\nHub', 3.6, 2.4, { c: 'blue', w: 2.6, d: 2.0, h: 1.0, fs: 10 }), m: Tl('models', 0, 0, { top: 1, c: 'violet', w: 2.2, d: 1.4, fs: 11 }), d: Tl('datasets', 0, 4.8, { top: 1, c: 'amber', w: 2.2, d: 1.4, fs: 11 }), sp: Tl('Spaces\n(demos)', 7.4, 2.4, { top: 1, c: 'green', w: 2.2, d: 1.6, fs: 11 }) },
      l: { a: L('hub', 'm'), b: L('hub', 'd'), c: L('hub', 'sp') },
    },
    {
      t: 'Read the card before you download', b: ['Check: size (does it fit your GPU?), languages (Tamil, Hindi?), intended use, known limits, evaluation results and, above all, the <b>licence</b>.', 'A model that forbids commercial use cannot power ShopSense, however good it is.'],
      n: 'Green: suits the shop. Coral: rule it out.',
      clear: true,
      s: mg(row('c', ['7B: fits one GPU', 'Tamil and Hindi', 'commercial use OK'], { x: 0, y: 0, dx: 0, dy: 2.0, c: 'green', w: 3.8, d: 1.5, top: 1, fs: 11 }), { x: Tl('non-commercial\nlicence', 5.2, 2.0, { top: 1, c: 'coral', w: 2.8, d: 1.6, fs: 11 }) }),
    },
    {
      t: 'One library per job', b: ['<b>transformers</b>: models and generation. <b>tokenizers</b>: fast tokenizers. <b>datasets</b>: loading and processing data. <b>PEFT</b>: LoRA add-ons. <b>TRL</b>: SFT and DPO trainers. <b>accelerate</b>: multi-GPU and mixed precision.'],
      n: 'Each tile is one library you will use in this phase.',
      clear: true,
      s: mg(row('l', ['transformers', 'tokenizers', 'datasets'], { x: 0, y: 0, dx: 2.9, c: 'violet', w: 2.5, d: 1.4, top: 1, fs: 11 }), row('k', ['PEFT', 'TRL', 'accelerate'], { x: 0, y: 2.4, dx: 2.9, c: 'violet', w: 2.5, d: 1.4, top: 1, fs: 11 })),
    },
    {
      t: 'Load, save, share', b: ['from_pretrained("org/name") downloads and loads; save_pretrained writes the config, weights (safetensors) and tokenizer to a folder; push_to_hub shares it.', 'pipeline("text-generation", model=…) wraps it all for a quick test.'],
      n: 'The same three calls work for almost every model.',
      clear: true,
      s: mg(row('f', ['from_pretrained', 'save_pretrained', 'pipeline'], { x: 0, y: 0, dx: 3.6, c: 'blue', w: 3.0, d: 1.5, top: 1, fs: 11 }), { f2: { c: 'green' } }),
      l: { a: L('f0', 'f1', { flow: 1 }), b: L('f1', 'f2', { flow: 1 }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Will it fit? (weights only)', f: 'memory ≈ parameters × bytes per parameter\nfp16 / bf16: 2 bytes    int8: 1 byte    4-bit: 0.5 byte' },
      { h: 'Rule of thumb for running', f: 'GPU memory needed ≈ weights + KV cache (P4.05) + about 20% overhead' },
    ],
    example: {
      intro: 'A 7-billion-parameter model on a 24 GB GPU.',
      steps: ['bf16 weights: 7×10⁹ × 2 = <b>14 GB</b>.', 'Add a 4,000-token KV cache (about 2 GB, P4.05) and 20% overhead: about 19 GB, fits.', 'A 13B model in bf16 needs 26 GB for weights alone: does not fit without quantization (P4.14).'],
    },
  },
  code: {
    scratch: { why: 'Choosing a model from card information: filter by licence, languages and memory.', src: `cards = [
    {"name": "org-a/writer-7b", "params_b": 7, "licence": "apache-2.0", "languages": ["en", "hi", "ta"]},
    {"name": "org-b/writer-13b", "params_b": 13, "licence": "apache-2.0", "languages": ["en", "hi", "ta"]},
    {"name": "org-c/research-7b", "params_b": 7, "licence": "cc-by-nc-4.0", "languages": ["en", "ta"]},
    {"name": "org-d/small-2b", "params_b": 2, "licence": "mit", "languages": ["en"]},
]
COMMERCIAL_OK = {"apache-2.0", "mit"}


def fits(card, gpu_gb, bytes_per=2):
    return card["params_b"] * bytes_per * 1.2 <= gpu_gb      # weights plus 20% overhead


for c in cards:
    reasons = []
    if c["licence"] not in COMMERCIAL_OK: reasons.append("licence")
    if "ta" not in c["languages"]: reasons.append("no Tamil")
    if not fits(c, 24): reasons.append("too big for 24 GB")
    print(f"{c['name']:18s}", "OK" if not reasons else "ruled out: " + ", ".join(reasons))` },
    library: { why: 'The kind of processing the datasets library does (map, filter, split), written in plain Python so it runs in the browser.', src: `import random

rows = [{"facts": "green cotton saree, woven border", "text": "Soft breathable green cotton for long days."},
        {"facts": "maroon silk saree, zari", "text": "Rich maroon silk with zari for festivals."},
        {"facts": "blue linen saree", "text": ""},
        {"facts": "pink cotton saree", "text": "Light pink cotton, easy to drape."},
        {"facts": "yellow silk saree", "text": "Bright yellow silk with a gold border."}]

rows = [r for r in rows if r["text"].strip()]                         # filter: drop empty targets
rows = [{**r, "n_words": len(r["text"].split())} for r in rows]       # map: add a column
random.Random(0).shuffle(rows)
cut = int(0.75 * len(rows))
train, test = rows[:cut], rows[cut:]                                   # train_test_split
print(f"{len(train)} train, {len(test)} test")
for r in train:
    print(r["n_words"], "words:", r["text"])` },
    prod: { colab: true, why: 'The whole Hugging Face loop offline: build a tokenizer and a model, save_pretrained to a folder, load it back with Auto classes, run a pipeline, and use the datasets library. In Colab, replace the folder with a Hub id such as "gpt2".', src: `${QUIET}
import os

import torch
from datasets import Dataset
from tokenizers import Tokenizer, decoders, models, pre_tokenizers
from transformers import AutoModelForCausalLM, AutoTokenizer, GPT2Config, GPT2LMHeadModel, PreTrainedTokenizerFast, pipeline

words = "<pad> <unk> soft cotton silk saree with zari woven border for festivals daily wear .".split()
tk = Tokenizer(models.WordLevel({w: i for i, w in enumerate(words)}, unk_token="<unk>"))
tk.pre_tokenizer = pre_tokenizers.Whitespace(); tk.decoder = decoders.WordPiece(prefix="##")
tok = PreTrainedTokenizerFast(tokenizer_object=tk, pad_token="<pad>", unk_token="<unk>")
model = GPT2LMHeadModel(GPT2Config(vocab_size=len(words), n_positions=32, n_embd=32, n_layer=1, n_head=2,
                                   bos_token_id=0, eos_token_id=0, pad_token_id=0))

folder = "/tmp/rohit-writer"
model.save_pretrained(folder); tok.save_pretrained(folder)
print("saved files:", sorted(os.listdir(folder)))

tok2 = AutoTokenizer.from_pretrained(folder)          # Auto classes read config.json to pick the class
model2 = AutoModelForCausalLM.from_pretrained(folder)
print("loaded:", type(model2).__name__, f"{model2.num_parameters():,} parameters")
print("tokens:", tok2("soft cotton saree")["input_ids"])

gen = pipeline("text-generation", model=folder)
print("pipeline (untrained, so random words):", gen("soft cotton", max_new_tokens=3, do_sample=False, return_full_text=False))

ds = Dataset.from_dict({"text": ["soft cotton saree", "", "silk saree with zari"]})
ds = ds.filter(lambda r: len(r["text"]) > 0).map(lambda r: tok2(r["text"]))
print(ds)` },
  },
  industry: {
    when: ['Every open-model project: choosing, loading, fine-tuning and sharing models and data.'],
    baseline: 'Shortlist 2–3 models from the Hub by licence, size and language; evaluate them on 50–100 of your own examples before choosing.',
    tools: ['transformers, tokenizers, datasets, PEFT, TRL, accelerate', 'Hub model and dataset cards', 'Inference endpoints and Spaces'],
    tradeoffs: ['Open models give control, privacy and lower cost at scale, but you run and update them yourself.', 'Hosted APIs are easier to start with but cost more per token and send data outside.'],
    failures: ['Ignoring the licence.', 'Running code from a model repository without reading it (trust_remote_code=True).', 'Choosing by leaderboard rank instead of your own task.'],
    shopsense: 'ShopSense keeps an internal model registry: each entry records the Hub id, the exact revision (commit hash), the licence and its evaluation scores, so a model update never changes production silently.',
    interview: [
      ['What should you check in a model card?', 'Intended use and limits, training data, languages, evaluation results, size and the licence.'],
      ['Why pin a model revision?', 'Repositories can change; pinning the commit makes results reproducible and protects production from unannounced updates.'],
    ],
  },
  quiz: [
    { q: 'A great model with a non-commercial licence for ShopSense?', opts: ['Use it', 'Cannot use it in the product', 'Use it for one month', 'Rename it'], a: 1, why: 'Licence forbids.' },
    { q: 'Which library adds LoRA adapters?', opts: ['datasets', 'PEFT', 'tokenizers', 'accelerate'], a: 1, why: 'Parameter-efficient fine-tuning.' },
    { q: 'save_pretrained writes…', opts: ['Only a pickle', 'Config, weights and tokenizer files', 'A Docker image', 'Nothing'], a: 1, why: 'A loadable folder.' },
    { q: '7B model in bf16 needs about…', opts: ['3.5 GB', '14 GB', '28 GB', '7 GB'], a: 1, why: '2 bytes per parameter.' },
    { q: 'Why be careful with trust_remote_code=True?', opts: ['It is slow', 'It runs code from the repository', 'It changes the licence', 'It needs a GPU'], a: 1, why: 'Arbitrary code.' },
  ],
  exercise: {
    task: ['Write <code>usable(cards, language, gpu_gb)</code>: return names of cards with a licence in {"apache-2.0", "mit"}, the language in their list, and params_b × 2 × 1.2 ≤ gpu_gb.'],
    starter: `def usable(cards, language, gpu_gb):
    pass


cards = [{"name": "a", "params_b": 7, "licence": "apache-2.0", "languages": ["ta"]},
         {"name": "b", "params_b": 7, "licence": "cc-by-nc-4.0", "languages": ["ta"]},
         {"name": "c", "params_b": 13, "licence": "mit", "languages": ["ta"]}]
print(usable(cards, "ta", 24))`,
    check: `cards = [{"name": "a", "params_b": 7, "licence": "apache-2.0", "languages": ["ta"]},
         {"name": "b", "params_b": 7, "licence": "cc-by-nc-4.0", "languages": ["ta"]},
         {"name": "c", "params_b": 13, "licence": "mit", "languages": ["ta"]},
         {"name": "d", "params_b": 2, "licence": "mit", "languages": ["en"]}]
assert usable(cards, "ta", 24) == ["a"]
assert usable(cards, "ta", 40) == ["a", "c"]`,
    solution: `def usable(cards, language, gpu_gb):
    ok = {"apache-2.0", "mit"}
    return [c["name"] for c in cards
            if c["licence"] in ok and language in c["languages"] and c["params_b"] * 2 * 1.2 <= gpu_gb]


cards = [{"name": "a", "params_b": 7, "licence": "apache-2.0", "languages": ["ta"]},
         {"name": "b", "params_b": 7, "licence": "cc-by-nc-4.0", "languages": ["ta"]},
         {"name": "c", "params_b": 13, "licence": "mit", "languages": ["ta"]}]
print(usable(cards, "ta", 24))`,
    hint: 'Three conditions joined with and, inside a list comprehension.',
  },
};

// ===================================================================== P4.12
const l12 = {
  id: 'p4-12', title: 'Preparing a fine-tuning dataset', time: '40 minutes',
  sub: 'A fine-tuned model copies its training data, good and bad. Most of the work in fine-tuning is collecting, cleaning, checking and formatting examples. This lesson builds Rohit’s dataset step by step.',
  plain: 'If you train a new assistant using old messages full of spelling mistakes, false promises and customers’ phone numbers, they learn all of that. Before teaching the model, you sort the examples: throw out duplicates and bad ones, remove private details, make sure every claim is backed by the facts, and write them all in the same format.',
  terms: [
    ['Training example', 'One (input, output) pair, for example listing facts and a description.'],
    ['Deduplication', 'Removing exact and near-identical examples so the model does not over-learn them.'],
    ['Grounding check', 'Making sure every claim in the output is supported by the input facts.'],
    ['PII', 'Personally identifiable information such as phone numbers, emails and addresses; must be removed.'],
    ['JSONL', 'A file with one JSON object per line: the usual format for fine-tuning data.'],
    ['Data leakage', 'The same or near-same example in both training and test sets, which inflates scores.'],
  ],
  learn: ['Clean a raw set of examples: empty, duplicate, PII and unsupported claims', 'Format examples as prompt–response JSONL', 'Split into train, validation and test without leakage'],
  legend: [[DATA, 'raw source'], [GOOD, 'kept'], [BAD, 'removed'], [SIGNAL, 'count']],
  steps: [
    {
      t: 'Gather from real sources', b: ['Rohit has 640 candidate examples: descriptions he wrote by hand, old catalogue text and replies he sent on WhatsApp. Each is paired with the listing facts it describes.', 'Real data from the shop beats invented data, but it is messy.'],
      n: 'Blue: raw sources, before any cleaning.',
      s: { a: Tl('hand-written\ndescriptions', 0, 0, { top: 1, c: 'blue', w: 2.8, d: 1.6, fs: 11 }), b2: Tl('old catalogue\ntext', 0, 2.4, { top: 1, c: 'blue', w: 2.8, d: 1.6, fs: 11 }), c: Tl('WhatsApp\nreplies', 0, 4.8, { top: 1, c: 'blue', w: 2.8, d: 1.6, fs: 11 }), raw: B('640 raw\nexamples', 4.6, 2.4, { c: 'amber', w: 2.4, d: 1.8, h: 0.8, fs: 10 }) },
      l: { a: L('a', 'raw', { flow: 1 }), b: L('b2', 'raw', { flow: 1 }), c: L('c', 'raw', { flow: 1 }) },
    },
    {
      t: 'Clean in passes', b: ['Remove empty or very short texts (−40). Remove exact and near duplicates (−110). Remove phone numbers and addresses, or drop the example (−20). Remove examples whose text claims something not in the facts, such as "pure silk" for cotton (−90).', '380 examples remain. Each pass is a simple, testable rule.'],
      n: 'Bars: examples left after each pass (illustrative).',
      clear: true,
      s: mg(bars('c', [640, 600, 490, 470, 380].map((v) => v / 160), { x: 0, y: 0, dx: 0, dy: -1.5, w: 0.85, d: 0.85, c: 'amber', labels: ['raw 640', 'non-empty 600', 'deduplicated 490', 'no PII 470', 'grounded 380'] }), { c4: { c: 'green' } }),
    },
    {
      t: 'One format for every example', b: ['Each example becomes one JSON line: the instruction and facts as the prompt, the description as the response.', 'Keep the format identical to what the model will see in production, including the system rules.'],
      n: 'One JSON line per example: a prompt and its response.',
      clear: true,
      s: { jp: Tl('"prompt":\nrules + facts', 0, 0, { top: 1, c: 'blue', w: 3.0, d: 1.8, fs: 12 }), jr: Tl('"response":\ndescription', 4.4, 0, { top: 1, c: 'green', w: 3.0, d: 1.8, fs: 12 }) },
      l: { a: L('jp', 'jr', { flow: 1 }) },
    },
    {
      t: 'Split without leaking', b: ['Split 80 / 10 / 10 into train, validation and test. Put near-duplicates and all variants of the same product in the same split, or the test score is too optimistic.', 'Freeze the test set: never train on it, never tune prompts on it.'],
      n: 'Coral: a near-duplicate crossing the split is a leak.',
      clear: true,
      s: mg(row('s', ['train 304', 'validation 38', 'test 38'], { x: 0, y: 0, dx: 3.2, c: 'green', w: 2.8, d: 1.6, top: 1, fs: 11 }), { s0: { w: 3.0 }, s2: { c: 'violet' }, lk: Tl('same saree in\ntrain and test', 3.2, 2.8, { top: 1, c: 'coral', w: 2.8, d: 1.6, fs: 11 }) }),
    },
  ],
  math: {
    blocks: [
      { h: 'Near-duplicate test (Jaccard on word shingles)', f: 'J(a, b) = |S(a) ∩ S(b)| / |S(a) ∪ S(b)|        S = set of 3-word sequences\nduplicate if J ≥ 0.6' },
      { h: 'Grounding check (simple version)', f: 'unsupported = claim words in the response − words in the facts\nkeep the example only if unsupported = ∅' },
      { h: 'Split sizes', f: 'train = 0.8 n,  validation = 0.1 n,  test = 0.1 n        grouped by product id' },
    ],
    example: {
      intro: 'Two descriptions: "soft cotton saree with woven border" and "soft cotton saree with zari border".',
      steps: ['3-word shingles: {soft cotton saree, cotton saree with, saree with woven, with woven border} and {soft cotton saree, cotton saree with, saree with zari, with zari border}.', 'Shared: 2. Union: 6. J = 2/6 = <b>0.33</b>, not a duplicate.', 'Response claims "silk"; facts say "cotton": unsupported = {silk}, so <b>drop</b> the example.'],
    },
  },
  code: {
    scratch: { why: 'Cleaning passes by hand: empty texts, exact duplicates after normalising, phone numbers and unsupported fabric claims.', src: `import re

raw = [
    {"facts": "green cotton saree, woven border", "text": "Soft breathable green cotton with a woven border."},
    {"facts": "green cotton saree, woven border", "text": "soft breathable green cotton with a woven border!"},
    {"facts": "maroon cotton saree", "text": "Pure silk maroon saree for weddings."},
    {"facts": "blue silk saree, zari", "text": "Call 98765 43210 to order this blue silk saree."},
    {"facts": "pink linen saree", "text": "ok"},
    {"facts": "yellow silk saree, zari", "text": "Bright yellow silk with zari for festivals."},
]
FABRICS = {"cotton", "silk", "linen", "georgette"}
norm = lambda s: re.sub(r"[^a-z ]", "", s.lower()).strip()
kept, seen = [], set()
for r in raw:
    t = r["text"]
    if len(t.split()) < 4: print("drop (too short):", t); continue
    if norm(t) in seen: print("drop (duplicate):", t); continue
    if re.search(r"\\d{5}\\s?\\d{5}", t): print("drop (phone number):", t); continue
    claimed = FABRICS & set(norm(t).split())
    if claimed - set(norm(r["facts"]).split()): print("drop (unsupported claim", claimed, "):", t); continue
    seen.add(norm(t)); kept.append(r)
print(len(kept), "of", len(raw), "kept")` },
    library: { why: 'Near-duplicate detection with word-shingle Jaccard similarity, and a grouped train/validation/test split so variants of one product never cross splits.', src: `import random


def shingles(text, k=3):
    w = text.lower().split()
    return {tuple(w[i:i + k]) for i in range(len(w) - k + 1)}


def jaccard(a, b):
    A, B = shingles(a), shingles(b)
    return len(A & B) / len(A | B)


texts = ["soft cotton saree with woven border for long days",
         "soft cotton saree with woven border for long summer days",
         "soft cotton saree with zari border",
         "rich kanchi silk saree with gold zari for weddings"]
for i in range(len(texts)):
    for j in range(i + 1, len(texts)):
        print(f"J(text {i}, text {j}) = {jaccard(texts[i], texts[j]):.2f}", "<- near duplicate" if jaccard(texts[i], texts[j]) >= 0.6 else "")

examples = [{"product": f"P{i // 3}", "variant": i % 3} for i in range(30)]   # 10 products x 3 variants
products = sorted({e["product"] for e in examples}); random.Random(0).shuffle(products)
split_of = {p: "train" if k < 8 else "validation" if k < 9 else "test" for k, p in enumerate(products)}
counts = {}
for e in examples:
    counts[split_of[e["product"]]] = counts.get(split_of[e["product"]], 0) + 1
print("grouped split:", counts, "| any product in two splits?", len({(e["product"], split_of[e["product"]]) for e in examples}) != len(products))` },
    prod: { colab: true, why: 'The full pipeline with the datasets library: filter, map, deduplicate, a grounding check, grouped split, and JSONL files ready for SFT.', src: `${QUIET}
import json
import re

from datasets import Dataset

FABRICS = {"cotton", "silk", "linen", "georgette"}
raw = {
    "product": ["P1", "P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8", "P9"],
    "facts": ["green cotton saree, woven border"] * 2 + ["maroon cotton saree", "blue silk saree, zari", "pink linen saree",
              "yellow silk saree, zari", "red cotton saree, printed", "white linen saree, kasavu border", "black georgette saree", "orange cotton saree"],
    "text": ["Soft breathable green cotton with a woven border.", "soft breathable green cotton with a woven border!",
             "Pure silk maroon saree for weddings.", "Call 98765 43210 to order this blue silk saree.", "ok",
             "Bright yellow silk with zari for festivals.", "A cheerful printed red cotton saree for daily wear.",
             "Classic white linen with a kasavu border for Onam.", "Flowing black georgette that drapes easily.", "Easy-care orange cotton for office days."],
}
norm = lambda s: re.sub(r"[^a-z ]", "", s.lower()).strip()
ds = Dataset.from_dict(raw)
print("raw:", len(ds))
ds = ds.filter(lambda r: len(r["text"].split()) >= 4); print("non-empty:", len(ds))
ds = ds.filter(lambda r: not re.search(r"\\d{5}\\s?\\d{5}", r["text"])); print("no phone numbers:", len(ds))
ds = ds.filter(lambda r: not ((FABRICS & set(norm(r["text"]).split())) - set(norm(r["facts"]).split()))); print("grounded:", len(ds))
seen = set()


def first_time(r):
    key = norm(r["text"])
    if key in seen:
        return False
    seen.add(key); return True


ds = ds.filter(first_time); print("deduplicated:", len(ds))
ds = ds.map(lambda r: {"prompt": f"Write a description in Rohit Textiles' voice using only these facts: {r['facts']}", "response": r["text"]})
products = sorted(set(ds["product"]))
test_products = set(products[-1:]); val_products = set(products[-2:-1])
splits = {"train": ds.filter(lambda r: r["product"] not in test_products | val_products),
          "validation": ds.filter(lambda r: r["product"] in val_products), "test": ds.filter(lambda r: r["product"] in test_products)}
for name, part in splits.items():
    with open(f"/tmp/{name}.jsonl", "w") as f:
        for r in part:
            f.write(json.dumps({"prompt": r["prompt"], "response": r["response"]}) + "\\n")
    print(f"{name}: {len(part)} examples -> /tmp/{name}.jsonl")
print(open("/tmp/train.jsonl").readline().strip())` },
  },
  industry: {
    when: ['Before any fine-tune: SFT, DPO or LoRA.'],
    baseline: 'A few hundred clean, consistent, grounded examples beat thousands of noisy ones. Write the cleaning rules as code so they can be rerun and tested.',
    tools: ['datasets', 'Regex and libraries for PII detection', 'MinHash / Jaccard for near-duplicates', 'Label Studio or Argilla for review'],
    tradeoffs: ['Stricter filters give cleaner data but fewer examples.', 'Synthetic examples from a larger model fill gaps but can copy its habits and errors.'],
    failures: ['Training on customer messages with phone numbers or addresses.', 'Test examples that duplicate training ones.', 'Mixed formats: some examples with system rules, some without.'],
    shopsense: 'ShopSense’s dataset script is a tested Python module run on every refresh. It removes about 40% of raw examples; the biggest single cause is unsupported claims, mostly fabric and "handloom" claims not in the listing.',
    interview: [
      ['How do you avoid leakage between train and test?', 'Deduplicate, then split by group (for example product or seller) so near-identical items are in the same split.'],
      ['Why does data quality matter more for fine-tuning than pretraining?', 'The dataset is small, so each bad example has a large effect and the model directly copies its style and errors.'],
    ],
  },
  quiz: [
    { q: 'Response says "pure silk", facts say "cotton". Action?', opts: ['Keep', 'Drop or fix the example', 'Duplicate it', 'Move to test'], a: 1, why: 'Unsupported claim.' },
    { q: 'Jaccard with 2 shared shingles out of 6 total is…', opts: ['0.33', '0.5', '2', '0.67'], a: 0, why: '2/6.' },
    { q: 'Why split by product?', opts: ['Faster', 'Avoid near-duplicate leakage', 'Required by JSONL', 'To balance colours'], a: 1, why: 'Variants stay together.' },
    { q: 'Usual file format for fine-tuning data?', opts: ['PDF', 'JSONL', 'PNG', 'DOCX'], a: 1, why: 'One example per line.' },
    { q: 'Phone numbers in training text…', opts: ['Help the model', 'Must be removed', 'Improve style', 'Are fine in test only'], a: 1, why: 'PII.' },
  ],
  exercise: {
    task: ['Write <code>jaccard(a, b, k=3)</code> on word k-shingles and <code>dedupe(texts, threshold=0.6)</code> that keeps a text only if its Jaccard with every kept text is below the threshold.'],
    starter: `def jaccard(a, b, k=3):
    pass


def dedupe(texts, threshold=0.6):
    pass


print(dedupe(["soft cotton saree with woven border for long days",
              "soft cotton saree with woven border for long summer days",
              "rich silk saree with gold zari"]))`,
    check: `assert abs(jaccard("soft cotton saree with woven border", "soft cotton saree with zari border") - 2 / 6) < 1e-12
assert dedupe(["soft cotton saree with woven border for long days", "soft cotton saree with woven border for long summer days", "rich silk saree with gold zari"]) == ["soft cotton saree with woven border for long days", "rich silk saree with gold zari"]`,
    solution: `def shingles(text, k=3):
    w = text.lower().split()
    return {tuple(w[i:i + k]) for i in range(len(w) - k + 1)}


def jaccard(a, b, k=3):
    A, B = shingles(a, k), shingles(b, k)
    return len(A & B) / len(A | B)


def dedupe(texts, threshold=0.6):
    kept = []
    for t in texts:
        if all(jaccard(t, k) < threshold for k in kept):
            kept.append(t)
    return kept


print(dedupe(["soft cotton saree with woven border for long days",
              "soft cotton saree with woven border for long summer days",
              "rich silk saree with gold zari"]))`,
    hint: 'Shingles are tuples of k consecutive words; compare sets.',
  },
};

// ===================================================================== P4.13
const l13 = {
  id: 'p4-13', title: 'A small add-on for style: PEFT and LoRA', time: '40 minutes',
  sub: 'Fine-tuning every weight of a 7B model needs several big GPUs and saves a 14 GB copy per task. LoRA freezes the model and trains two thin matrices beside each chosen layer, often under 1% of the weights. The add-on is a few megabytes, trains on one GPU and can be swapped per seller.',
  plain: 'Instead of rewriting a whole textbook to add a shop’s style, you stick a few pages of notes inside it. The book (the base model) stays the same; the notes (the LoRA add-on) change how it reads. Each seller can have their own small set of notes, and you can swap them in seconds.',
  terms: [
    ['PEFT', 'Parameter-efficient fine-tuning: adapting a model by training only a small number of new or chosen weights.'],
    ['LoRA', 'Low-rank adaptation: for a frozen weight W, learn a small update B·A with rank r, so the layer uses W + B·A.'],
    ['Rank (r)', 'The inner size of the update, often 4–64. Higher rank: more capacity, more parameters.'],
    ['Alpha (α)', 'A scaling factor; the update is multiplied by α / r.'],
    ['Adapter', 'The saved LoRA weights for one task or seller, loaded on top of the base model.'],
    ['Merge', 'Adding B·A into W once, so serving needs no extra computation.'],
  ],
  learn: ['Count the trainable parameters of full fine-tuning vs LoRA', 'Explain why a low-rank update is often enough', 'Add LoRA to a model with PEFT, train it, save the adapter and merge it'],
  legend: [[NEUTRAL, 'frozen'], [GOOD, 'trained'], [BAD, 'costly'], [MODEL, 'base model']],
  steps: [
    {
      t: 'Full fine-tuning is heavy', b: ['One attention weight in a 7B model is 4,096 × 4,096 = 16.8 million numbers. The model has hundreds of such matrices: 7 billion weights.', 'Training all of them needs the weights, their gradients and optimiser state: well over 100 GB of GPU memory, and a 14 GB copy saved for every task.'],
      n: 'Coral: every weight trained.',
      s: { w: B('W\n4,096 × 4,096', 0, 0, { c: 'coral', w: 4.0, d: 4.0, h: 0.5, fs: 11 }) },
    },
    {
      t: 'Freeze W, add a thin B·A', b: ['LoRA keeps W frozen and adds two thin matrices: A (r × 4,096) and B (4,096 × r). With r = 8 the layer computes W·x + (α/r)·B·A·x.', 'B starts at zero, so at the start the model behaves exactly like the original.'],
      n: 'Grey: frozen. Green: the only weights trained.',
      s: { w: { c: 'slate' }, a: B('A', 5.2, 0, { c: 'green', w: 1.0, d: 4.0, h: 0.5, fs: 11 }), b2: B('B', 9.2, 0, { c: 'green', w: 4.0, d: 1.0, h: 0.5, fs: 11 }) },
    },
    {
      t: 'Count the difference', b: ['Full update of one matrix: 16.8 million. LoRA with r = 8: 2 × 4,096 × 8 = 65,536, which is 0.4%. With r = 16: 131,072.', 'Across a 7B model, a typical LoRA trains about 0.1–1% of the weights, and the adapter file is a few to tens of megabytes.'],
      n: 'Bars: trainable numbers per matrix (log-like scale for display).',
      clear: true,
      s: mg(bars('n', [4.2, 1.7, 2.0], { x: 0, y: 0, dx: 0, dy: -1.6, w: 0.9, d: 0.9, c: 'green', labels: ['full 16.8M', 'r = 8: 65k', 'r = 16: 131k'] }), { n0: { c: 'coral' } }),
    },
    {
      t: 'One base, many add-ons', b: ['Keep one base model on the GPU and load a small adapter per seller or task: Rohit’s style, another shop’s style, Tamil descriptions.', 'For a single task, merge the adapter into W to serve with no extra cost.'],
      n: 'Swapping adapters takes seconds; the base stays loaded.',
      clear: true,
      s: { base: B('base model\n(frozen)', 3.6, 2.4, { c: 'violet', w: 2.6, d: 2.0, h: 1.1, fs: 10 }), a1: Tl('Rohit’s\nstyle', 0, 0, { top: 1, c: 'green', w: 2.2, d: 1.4, fs: 11 }), a2: Tl('another\nshop', 0, 4.6, { top: 1, c: 'green', w: 2.2, d: 1.4, fs: 11 }), a3: Tl('Tamil\ndescriptions', 7.6, 2.4, { top: 1, c: 'green', w: 2.4, d: 1.4, fs: 11 }) },
      l: { a: L('a1', 'base', { flow: 1, c: 'green' }), b: L('a2', 'base', { flow: 1, c: 'green' }), c: L('a3', 'base', { flow: 1, c: 'green' }) },
    },
  ],
  math: {
    blocks: [
      { h: 'LoRA layer', f: 'h = W·x + (α / r) · B · A · x\nW: d_out × d_in (frozen),  A: r × d_in,  B: d_out × r (trained)' },
      { h: 'Trainable parameters per matrix', f: 'full: d_out · d_in        LoRA: r · (d_in + d_out)' },
      { h: 'Initialisation', f: 'A ~ small random,  B = 0   →   B·A = 0 at the start' },
    ],
    example: {
      intro: 'd_in = d_out = 4,096, r = 8, α = 16.',
      steps: ['Full: 4,096 × 4,096 = <b>16,777,216</b>.', 'LoRA: 8 × (4,096 + 4,096) = <b>65,536</b>, which is 0.39% of full.', 'Scale α / r = 2: the update added to the layer output is 2 · B·A·x.', 'Applied to the query and value matrices of 32 layers: 64 × 65,536 = 4.2 million trainable numbers, about 8 MB in 16-bit.'],
    },
  },
  code: {
    scratch: { why: 'Parameter counts for full fine-tuning and LoRA at different ranks.', src: `def full_params(d_in, d_out):
    return d_in * d_out


def lora_params(d_in, d_out, r):
    return r * (d_in + d_out)


d = 4096
for r in [4, 8, 16, 64]:
    lp = lora_params(d, d, r)
    print(f"r = {r:2d}: {lp:7,} trainable ({lp / full_params(d, d):.2%} of one full matrix)")
total = 32 * 2 * lora_params(d, d, 8)                 # query and value in 32 layers
print(f"r = 8 on q and v in 32 layers: {total / 1e6:.1f}M parameters, {total * 2 / 1e6:.0f} MB in 16-bit")` },
    library: { why: 'Why low rank is enough: in NumPy, a frozen layer must learn a style change that is truly low-rank. A rank-4 LoRA trained by gradient descent recovers it exactly while training only 12.5% as many numbers; at 4,096 wide the share would be 0.2%.', src: `import numpy as np

rng = np.random.default_rng(0)
d, r_true, r = 64, 4, 4
W = rng.normal(size=(d, d)) / np.sqrt(d)              # frozen pretrained weight
delta = rng.normal(size=(d, r_true)) @ rng.normal(size=(r_true, d)) / d   # the change we need
X = rng.normal(size=(500, d))
Y = X @ (W + delta).T                                   # outputs of the "adapted" layer

A = rng.normal(size=(r, d)) * 0.1; B = np.zeros((d, r))   # B starts at zero
for step in range(1501):
    pred = X @ W.T + X @ A.T @ B.T
    err = pred - Y
    gB = err.T @ (X @ A.T) / len(X); gA = B.T @ err.T @ X / len(X)
    B -= 0.5 * gB; A -= 0.5 * gA
    if step % 500 == 0:
        print(f"step {step:4d}: error {np.mean(err ** 2):.5f}")
print(f"trainable: {A.size + B.size} of {W.size} ({(A.size + B.size) / W.size:.1%}); W never changed")` },
    prod: { colab: true, why: 'LoRA with PEFT on a small GPT-2: count trainable parameters, train on Rohit-style text, save the adapter, then merge it and check outputs are unchanged. In Colab, use a real base model with from_pretrained.', src: `${QUIET}
import os

import torch
from peft import LoraConfig, PeftModel, get_peft_model
from transformers import GPT2Config, GPT2LMHeadModel

text = ("soft breathable cotton for long days , with a neat woven border . " * 20 +
        "rich silk with real zari , made for festival evenings . " * 20).split()
vocab = sorted(set(text)); idx = {w: i for i, w in enumerate(vocab)}
data = torch.tensor([idx[w] for w in text])

torch.manual_seed(0)
base = GPT2LMHeadModel(GPT2Config(vocab_size=len(vocab), n_positions=32, n_embd=256, n_layer=4, n_head=4))
config = LoraConfig(r=8, lora_alpha=16, lora_dropout=0.0, target_modules=["c_attn"], fan_in_fan_out=True, task_type="CAUSAL_LM")
model = get_peft_model(base, config)
model.print_trainable_parameters()

opt = torch.optim.AdamW([p for p in model.parameters() if p.requires_grad], lr=3e-3)
for step in range(101):
    s = torch.randint(0, len(data) - 17, (16,))
    batch = torch.stack([data[i:i + 17] for i in s])
    loss = model(batch, labels=batch).loss
    opt.zero_grad(); loss.backward(); opt.step()
    if step % 50 == 0:
        print(f"step {step}: loss {loss.item():.3f}")

model.save_pretrained("/tmp/rohit-lora")
files = os.listdir("/tmp/rohit-lora")
size = sum(os.path.getsize(os.path.join("/tmp/rohit-lora", f)) for f in files) / 1e6
print("adapter files:", sorted(files), f"{size:.2f} MB")

model.eval()
ids = data[:10][None]
with torch.no_grad():
    before = model(ids).logits
    merged = model.merge_and_unload()               # W <- W + (alpha / r) B A
    after = merged(ids).logits
print("merged model gives the same outputs:", torch.allclose(before, after, atol=1e-4))` },
  },
  industry: {
    when: ['Adapting an open model to a style, format or task with limited GPUs.', 'Serving many customers or tasks from one base model.'],
    baseline: 'LoRA with r = 8–16 on the attention projections (and often the MLP), α = 2r, learning rate around 1e-4 to 2e-4, 1–3 epochs.',
    tools: ['Hugging Face PEFT', 'TRL SFTTrainer with peft_config', 'vLLM and other servers with multi-adapter (multi-LoRA) serving'],
    tradeoffs: ['LoRA is slightly weaker than full fine-tuning on big domain shifts, but far cheaper.', 'Higher rank and more target modules add capacity and cost.'],
    failures: ['Rank too low for a hard task, or too high for tiny data (overfitting).', 'Forgetting to set the base model to eval or to merge before latency tests.', 'Loading an adapter on a different base model version.'],
    shopsense: 'Each large seller gets an optional style adapter (about 20 MB). One GPU serves the shared base model with dozens of adapters loaded; requests are routed by seller id.',
    interview: [
      ['Why is B initialised to zero in LoRA?', 'So B·A = 0 at the start and the adapted model begins exactly equal to the base model.'],
      ['How many trainable parameters does LoRA add to a d × d matrix?', 'r × 2d, versus d² for full fine-tuning.'],
    ],
  },
  quiz: [
    { q: 'LoRA parameters for 4,096 × 4,096 with r = 8?', opts: ['16.8M', '65,536', '32,768', '4,096'], a: 1, why: '8 × 8,192.' },
    { q: 'During LoRA training, W is…', opts: ['Updated', 'Frozen', 'Deleted', 'Quantized only'], a: 1, why: 'Only A and B train.' },
    { q: 'At the start, a LoRA model behaves…', opts: ['Randomly', 'Exactly like the base', 'Like a smaller model', 'Like a quantized model'], a: 1, why: 'B = 0.' },
    { q: 'Merging an adapter means…', opts: ['Training again', 'Adding B·A into W for free serving', 'Deleting the base', 'Averaging two models'], a: 1, why: 'W ← W + scaled BA.' },
    { q: 'Main advantage of one base + many adapters?', opts: ['Better grammar', 'Many tasks on one GPU with small files', 'No training needed', 'No GPU needed'], a: 1, why: 'Cheap swapping.' },
  ],
  exercise: {
    task: ['Write <code>lora_params(d_in, d_out, r)</code> and <code>lora_fraction(d_in, d_out, r)</code> = LoRA params / full params.'],
    starter: `def lora_params(d_in, d_out, r):
    pass


def lora_fraction(d_in, d_out, r):
    pass


print(lora_params(4096, 4096, 8), round(lora_fraction(4096, 4096, 8), 4))`,
    check: `assert lora_params(4096, 4096, 8) == 65536
assert lora_params(768, 2304, 4) == 4 * (768 + 2304)
assert abs(lora_fraction(4096, 4096, 8) - 65536 / 4096 ** 2) < 1e-12`,
    solution: `def lora_params(d_in, d_out, r):
    return r * (d_in + d_out)


def lora_fraction(d_in, d_out, r):
    return lora_params(d_in, d_out, r) / (d_in * d_out)


print(lora_params(4096, 4096, 8), round(lora_fraction(4096, 4096, 8), 4))`,
    hint: 'A has r × d_in numbers and B has d_out × r.',
  },
};

// ===================================================================== P4.14
const l14 = {
  id: 'p4-14', title: 'Shrinking the model: quantization and QLoRA', time: '40 minutes',
  sub: 'Model weights are usually stored as 16-bit numbers. Quantization stores them in 8 or 4 bits, cutting memory by 2–4× with little loss in quality. QLoRA combines a 4-bit frozen base with a 16-bit LoRA add-on, so a 7B model can be fine-tuned on a single modest GPU.',
  plain: 'Prices like ₹1,299.47 can usually be written as ₹1,299 without anyone minding. Quantization does the same for the model’s numbers: it keeps them a little less precise so they take far less space. Do it carefully (in small groups, with a good scale) and the model writes almost exactly as before, using a quarter of the memory.',
  terms: [
    ['Quantization', 'Storing numbers with fewer bits, for example 16-bit floats as 8-bit or 4-bit integers plus a scale.'],
    ['Scale', 'The multiplier that maps small integers back to real values: w ≈ scale × q.'],
    ['Absmax quantization', 'Choosing the scale from the largest absolute value so it maps to the largest integer.'],
    ['Block-wise quantization', 'Using a separate scale for each small block (for example 64 weights), so one large value does not ruin the rest.'],
    ['NF4', 'A 4-bit format whose 16 levels are spaced for bell-shaped weights (G.02); used by QLoRA.'],
    ['QLoRA', 'Fine-tuning a LoRA add-on on top of a 4-bit quantized, frozen base model.'],
  ],
  learn: ['Compute memory for a model at 32, 16, 8 and 4 bits', 'Quantize and dequantize weights with absmax, per tensor and per block', 'Explain QLoRA and when to quantize for serving'],
  legend: [[SIGNAL, 'memory'], [GOOD, 'fits'], [BAD, 'too big or lossy'], [MODEL, 'model']],
  steps: [
    {
      t: 'Fewer bits, less memory', b: ['A 7B model: 32-bit 28 GB, 16-bit 14 GB, 8-bit 7 GB, 4-bit 3.5 GB (weights only).', 'On a 16 GB GPU, the 16-bit model barely fits for inference and not at all for training; the 4-bit one leaves room for the KV cache and a LoRA add-on.'],
      n: 'Bars: memory for 7 billion weights.',
      s: mg(bars('m', [28, 14, 7, 3.5].map((v) => v / 6), { x: 0, y: 0, dx: 0, dy: -1.6, w: 0.9, d: 0.9, c: 'amber', labels: ['32-bit 28 GB', '16-bit 14 GB', '8-bit 7 GB', '4-bit 3.5 GB'] }), { m0: { c: 'coral' }, m3: { c: 'green' } }),
    },
    {
      t: 'Absmax: scale to the biggest value', b: ['Weights [0.12, −0.50, 0.31, 0.04]. The largest absolute value is 0.50. For 8 bits, scale = 0.50 / 127 = 0.00394.', 'Divide and round: [30, −127, 79, 10]. To use them, multiply back: [0.118, −0.500, 0.311, 0.039]. Tiny errors.'],
      n: 'Amber: real weights. Green: stored integers.',
      clear: true,
      s: mg(row('w', ['0.12', '−0.50', '0.31', '0.04'], { x: 0, y: 0, dx: 1.9, c: 'amber', w: 1.5, d: 1.3, top: 1, fs: 11 }), row('q', ['30', '−127', '79', '10'], { x: 0, y: 2.6, dx: 1.9, c: 'green', w: 1.5, d: 1.3, top: 1, fs: 11 })),
      l: { a: L('w0', 'q0', { flow: 1 }), b: L('w1', 'q1', { flow: 1 }), c: L('w2', 'q2', { flow: 1 }), d: L('w3', 'q3', { flow: 1 }) },
    },
    {
      t: 'Small blocks keep precision', b: ['One outlier weight of 8.0 in a tensor forces a huge scale, and all the small weights round to 0. With 4 bits there are only 16 levels, so this matters a lot.', 'Block-wise quantization gives every 64 weights their own scale: the outlier only hurts its own block.'],
      n: 'Coral: one scale for everything. Green: a scale per block.',
      clear: true,
      s: { one: Tl('one scale:\nsmall weights → 0', 0, 0, { top: 1, c: 'coral', w: 3.6, d: 1.8, fs: 11 }), blk: Tl('scale per 64 weights:\nsmall weights kept', 0, 2.8, { top: 1, c: 'green', w: 3.6, d: 1.8, fs: 11 }) },
    },
    {
      t: 'QLoRA: 4-bit base, 16-bit add-on', b: ['Load the base model in 4-bit NF4 (frozen). Add LoRA in 16-bit and train only that. Gradients flow through the dequantized base into the adapter.', 'A 7B model then fine-tunes on one 16–24 GB GPU. For serving, 8-bit or 4-bit weights cut cost; always check quality on your evaluation set.'],
      n: 'The adapter is small and precise; the base is big and compressed.',
      clear: true,
      s: { base: B('base model\n4-bit, frozen', 0, 0, { c: 'violet', w: 3.0, d: 2.2, h: 1.0, fs: 10 }), lora: B('LoRA\n16-bit, trained', 4.4, 0, { c: 'green', w: 2.4, d: 1.4, h: 0.5, fs: 10 }), gpu: Tl('fits one\n16–24 GB GPU', 2.2, 3.6, { top: 1, c: 'amber', w: 3.0, d: 1.6, fs: 11 }) },
      l: { a: L('lora', 'base', { flow: 1, c: 'green' }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Absmax quantization (b bits)', f: 'qmax = 2^{b−1} − 1        (127 for 8-bit, 7 for 4-bit)\nscale = max |w| / qmax\nq = round(w / scale),   ŵ = q × scale' },
      { h: 'Memory', f: 'bytes = parameters × bits / 8   (+ one scale per block)' },
      { h: 'Error', f: 'per weight |w − ŵ| ≤ scale / 2' },
    ],
    example: {
      intro: 'Weights [0.12, −0.50, 0.31, 0.04], 8-bit.',
      steps: ['scale = 0.50 / 127 = <b>0.003937</b>.', 'w / scale = [30.48, −127, 78.74, 10.16], rounded: q = [30, −127, 79, 10].', 'ŵ = [0.1181, −0.5000, 0.3110, 0.0394]: largest error 0.0019 ≤ scale / 2.', 'In 4-bit, scale = 0.50 / 7 = 0.0714: q = [2, −7, 4, 1], ŵ = [0.143, −0.500, 0.286, 0.071], errors up to 0.031.'],
    },
  },
  code: {
    scratch: { why: 'Model memory at different precisions, and absmax quantization of four weights in 8 and 4 bits.', src: `for bits in [32, 16, 8, 4]:
    print(f"7B model at {bits:2d}-bit: {7e9 * bits / 8 / 1e9:4.1f} GB")

w = [0.12, -0.50, 0.31, 0.04]
for bits in [8, 4]:
    qmax = 2 ** (bits - 1) - 1
    scale = max(abs(x) for x in w) / qmax
    q = [round(x / scale) for x in w]
    back = [round(v * scale, 4) for v in q]
    err = max(abs(a - b) for a, b in zip(w, back))
    print(f"{bits}-bit: scale {scale:.5f}, q {q}, back {back}, max error {err:.4f}")` },
    library: { why: 'Per-tensor vs block-wise 4-bit quantization of 4,096 bell-shaped weights with one outlier, in NumPy.', src: `import numpy as np

rng = np.random.default_rng(0)
w = rng.normal(0, 0.02, 4096)
w[100] = 0.8                                     # one outlier, common in real models


def quantize(x, bits):
    qmax = 2 ** (bits - 1) - 1
    scale = np.abs(x).max() / qmax
    return np.round(x / scale) * scale


def quantize_blocks(x, bits, block=64):
    return np.concatenate([quantize(x[i:i + block], bits) for i in range(0, len(x), block)])


for name, wq in [("8-bit, one scale", quantize(w, 8)), ("4-bit, one scale", quantize(w, 4)), ("4-bit, blocks of 64", quantize_blocks(w, 4))]:
    rel = np.linalg.norm(w - wq) / np.linalg.norm(w)
    zeros = np.mean(wq == 0)
    print(f"{name:20s} relative error {rel:.3f}, weights rounded to zero {zeros:.0%}")
print("block scales add only 1 extra number per 64 weights")` },
    prod: { colab: true, why: 'Real 8-bit quantization with PyTorch on a stack of linear layers (size and output error), and the 4-bit QLoRA loading config you would use in Colab with a GPU and bitsandbytes.', src: `${QUIET}
import io

import torch
from transformers import BitsAndBytesConfig

torch.manual_seed(0)
net = torch.nn.Sequential(*[torch.nn.Linear(1024, 1024) for _ in range(4)]).eval()
qnet = torch.ao.quantization.quantize_dynamic(net, {torch.nn.Linear}, dtype=torch.qint8)


def megabytes(m):
    buf = io.BytesIO(); torch.save(m.state_dict(), buf); return buf.tell() / 1e6


x = torch.randn(8, 1024)
with torch.no_grad():
    rel = ((net(x) - qnet(x)).norm() / net(x).norm()).item()
print(f"float32: {megabytes(net):.1f} MB | int8: {megabytes(qnet):.1f} MB | relative output error {rel:.3f}")

qlora = BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_quant_type="nf4",
                           bnb_4bit_compute_dtype=torch.bfloat16, bnb_4bit_use_double_quant=True)
print("QLoRA config:", {k: v for k, v in qlora.to_dict().items() if k.startswith("bnb_4bit") or k == "load_in_4bit"})
print("In Colab (GPU): AutoModelForCausalLM.from_pretrained(name, quantization_config=qlora, device_map='auto'),")
print("then peft.prepare_model_for_kbit_training(model) and get_peft_model(model, LoraConfig(...)) as in P4.13.")` },
  },
  industry: {
    when: ['Fine-tuning on limited GPUs (QLoRA).', 'Serving cheaper and faster, or on smaller hardware and phones.'],
    baseline: 'Serve in 8-bit or a well-known 4-bit format (AWQ, GPTQ, GGUF) and compare against 16-bit on your evaluation set before switching.',
    tools: ['bitsandbytes (QLoRA, 8-bit/4-bit loading)', 'AWQ, GPTQ for serving', 'llama.cpp / GGUF for CPUs and laptops', 'vLLM and TensorRT-LLM support for quantized models'],
    tradeoffs: ['4-bit saves the most memory but can hurt reasoning, rare languages and long outputs more than average scores show.', 'Some quantized formats are slower on some hardware; measure speed as well as memory.'],
    failures: ['Quantizing and shipping without re-running the evaluation set.', 'Expecting identical outputs: small changes in wording are normal.', 'Quantizing the LoRA adapter itself during QLoRA training.'],
    shopsense: 'ShopSense trains Rohit’s adapter with QLoRA on one 24 GB GPU and serves the merged model in 8-bit. On 500 held-out listings, 8-bit kept fact accuracy within 0.5 points of 16-bit while fitting twice as many requests per GPU.',
    interview: [
      ['What is QLoRA?', 'Fine-tuning LoRA adapters on top of a frozen base model loaded in 4-bit (NF4), so large models can be tuned on one GPU.'],
      ['Why quantize in blocks?', 'A per-block scale limits the damage of outlier weights to their own block, keeping small weights precise.'],
    ],
  },
  quiz: [
    { q: '7B weights at 4-bit take about…', opts: ['14 GB', '7 GB', '3.5 GB', '28 GB'], a: 2, why: '0.5 byte each.' },
    { q: 'Absmax scale for max |w| = 0.5 at 8 bits?', opts: ['0.5', '0.5 / 127', '127', '0.5 / 255'], a: 1, why: 'qmax = 127.' },
    { q: 'One outlier with a single scale causes…', opts: ['Nothing', 'Small weights to round to zero', 'Faster inference', 'More memory'], a: 1, why: 'Scale too large.' },
    { q: 'In QLoRA, which part is trained?', opts: ['The 4-bit base', 'The 16-bit LoRA add-on', 'Both fully', 'Neither'], a: 1, why: 'Base frozen.' },
    { q: 'Before serving a quantized model you must…', opts: ['Retrain it', 'Re-run your evaluation set', 'Change the tokenizer', 'Raise temperature'], a: 1, why: 'Check quality.' },
  ],
  exercise: {
    task: ['Write <code>quantize(ws, bits)</code> returning (integers, scale) with absmax, and <code>dequantize(q, scale)</code>.'],
    starter: `def quantize(ws, bits):
    pass


def dequantize(q, scale):
    pass


q, s = quantize([0.12, -0.50, 0.31, 0.04], 8)
print(q, round(s, 6), [round(x, 4) for x in dequantize(q, s)])`,
    check: `q, s = quantize([0.12, -0.50, 0.31, 0.04], 8)
assert q == [30, -127, 79, 10] and abs(s - 0.5 / 127) < 1e-12
q4, s4 = quantize([0.12, -0.50, 0.31, 0.04], 4)
assert q4 == [2, -7, 4, 1]
assert all(abs(a - b) <= s4 / 2 + 1e-12 for a, b in zip([0.12, -0.50, 0.31, 0.04], dequantize(q4, s4)))`,
    solution: `def quantize(ws, bits):
    qmax = 2 ** (bits - 1) - 1
    scale = max(abs(w) for w in ws) / qmax
    return [round(w / scale) for w in ws], scale


def dequantize(q, scale):
    return [v * scale for v in q]


q, s = quantize([0.12, -0.50, 0.31, 0.04], 8)
print(q, round(s, 6), [round(x, 4) for x in dequantize(q, s)])`,
    hint: 'qmax is 2^(bits−1) − 1; divide by the scale and round.',
  },
};

export default [l11, l12, l13, l14];
