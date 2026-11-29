import { B, Tl, O, T, Z, L, row, bars, mg } from '../kit.js';

const DATA = '#c4cdfb', GOOD = '#c1e4b1', BAD = '#ffc4b1', SIGNAL = '#fddf98', MODEL = '#d9cafb';

// Small labelled set of ShopSense reviews used across the browser examples.
const REVIEWS = `REVIEWS = [
    ("lovely silk saree, rich colour and soft fabric", 1),
    ("colour faded after one wash, very disappointed", 0),
    ("fast delivery and the blouse fits perfectly", 1),
    ("arrived late and the box was torn", 0),
    ("soft cotton bedsheet, great value for money", 1),
    ("fabric is rough and the stitching came loose", 0),
    ("beautiful zari border, my mother loved it", 1),
    ("wrong colour sent, return process was slow", 0),
    ("good quality kurta, will order again", 1),
    ("phone case cracked within a week, poor quality", 0),
    ("excellent packing and quick delivery", 1),
    ("size too small and the colour is dull", 0),
]`;

// ===================================================================== P3.01
const l01 = {
  id: 'p3-01', title: 'Classic NLP: bag of words and TF-IDF', time: '35 minutes',
  sub: 'Before neural networks, text was turned into counts of words. It still makes a strong, fast baseline for search and review classification, and every modern method is measured against it.',
  plain: 'Pour the words of a review into a bag and count them, ignoring their order. "Soft fabric, lovely colour" becomes soft: 1, fabric: 1, lovely: 1, colour: 1. TF-IDF then gives more weight to words that are rare across all reviews, like "zari", and less to words that are everywhere, like "the".',
  terms: [
    ['Corpus', 'The collection of texts you work with, such as all ShopSense reviews.'],
    ['Bag of words', 'A text represented by how often each word appears, ignoring order.'],
    ['Term frequency (TF)', 'How often a word appears in one document.'],
    ['Inverse document frequency (IDF)', 'A weight that is high for words found in few documents and low for common ones.'],
    ['n-gram', 'A run of n words, such as the bigram "not good".'],
  ],
  learn: ['Turn reviews into bag-of-words and TF-IDF vectors by hand', 'Train a review classifier on TF-IDF features', 'Explain where counting words fails, such as negation and word order'],
  legend: [[DATA, 'review'], [SIGNAL, 'word count'], [GOOD, 'rare, informative word'], [BAD, 'common word']],
  steps: [
    {
      t: 'Reviews are just text', b: ['ShopSense has thousands of reviews. A model needs numbers, so each review must become a vector.', 'The simplest idea: list every word in the vocabulary and count how often each appears in the review.'],
      n: 'Three short reviews from Priya’s saree listing.',
      s: mg(row('r', ['soft silk,\nlovely colour', 'colour faded,\npoor silk', 'lovely zari\nborder'], { x: 0, y: 0, dx: 0, dy: 2.7, c: 'blue', w: 3.2, d: 1.8, top: 1, fs: 11 }), {}),
    },
    {
      t: 'Count the words', b: ['Vocabulary: soft, silk, lovely, colour, faded, poor, zari, border. Review 1 becomes [1, 1, 1, 1, 0, 0, 0, 0].', 'Order is thrown away: "colour faded" and "faded colour" give the same vector.'],
      n: 'Each column is one vocabulary word; the height is its count in review 1.',
      clear: true,
      s: mg(bars('c', [1, 1, 1, 1, 0.05, 0.05, 0.05, 0.05], { x: 0, y: 0, dx: 0, dy: -1.1, w: 0.7, d: 0.7, c: 'amber', labels: ['soft', '', 'lovely', '', 'faded', '', 'zari', ''] }), {}),
    },
    {
      t: 'TF-IDF: rare words matter more', b: ['"colour" appears in 2 of 3 reviews, so it says little. "zari" appears in 1 of 3, so it is distinctive.', 'IDF = ln(N / df): colour gets ln(3/2) = 0.41, zari gets ln(3/1) = 1.10. TF × IDF weights each word.'],
      n: 'Green: rare, informative words. Coral: words found almost everywhere.',
      clear: true,
      s: { cw: Tl('colour\nIDF 0.41', 0, 0, { top: 1, c: 'coral', w: 2.4, d: 1.6, fs: 11 }), zw: Tl('zari\nIDF 1.10', 3.6, 0, { top: 1, c: 'green', w: 2.4, d: 1.6, fs: 11 }) },
    },
    {
      t: 'Where counting fails', b: ['"not good" and "good" share the word "good". Bigrams (pairs of words) help a little.', 'Counts cannot tell that "saree" and "sari" mean the same thing, or understand sarcasm. Embeddings (P3.05) and transformers fix much of this.'],
      n: 'A strong baseline, not the end of the road.',
      warn: true,
      clear: true,
      s: { a: Tl('"good"', 0, 0, { top: 1, c: 'green', w: 2.2, d: 1.4, fs: 11 }), b2: Tl('"not good"', 3.4, 0, { top: 1, c: 'coral', w: 2.6, d: 1.4, fs: 11 }), q: T('same word, opposite meaning', 1.0, 3.4, { z: 0, fs: 13, b: 1, c: 'coral' }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Term frequency', f: 'tf(t, d) = count of term t in document d' },
      { h: 'Inverse document frequency', f: 'idf(t) = ln(N / df(t))        N documents, df(t) documents containing t' },
      { h: 'TF-IDF weight', f: 'w(t, d) = tf(t, d) × idf(t)', p: 'Libraries usually add 1 inside the log and normalise each vector to length 1.' },
    ],
    example: {
      intro: 'Three reviews; "colour" is in 2 of them, "zari" in 1. Review 3 contains "zari" once.',
      steps: ['idf(colour) = ln(3 / 2) = <b>0.41</b>.', 'idf(zari) = ln(3 / 1) = <b>1.10</b>.', 'In review 3, w(zari) = 1 × 1.10 = 1.10.', 'The rare word gets almost 3× the weight of the common one.'],
    },
  },
  code: {
    scratch: { why: 'Bag of words and TF-IDF by hand on three reviews.', src: `from collections import Counter
from math import log

docs = ["soft silk lovely colour", "colour faded poor silk", "lovely zari border"]
vocab = sorted({w for d in docs for w in d.split()})
df = Counter(w for d in docs for w in set(d.split()))

print("vocabulary:", vocab)
for d in docs:
    tf = Counter(d.split())
    bow = [tf[w] for w in vocab]
    tfidf = [round(tf[w] * log(len(docs) / df[w]), 2) for w in vocab]
    print(f"{d:24s} counts {bow}")
    print(f"{'':24s} tf-idf {tfidf}")` },
    library: { why: 'TF-IDF features and logistic regression on labelled ShopSense reviews.', src: `${REVIEWS}
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression

texts, labels = zip(*REVIEWS)
vec = TfidfVectorizer(ngram_range=(1, 2))
X = vec.fit_transform(texts)
clf = LogisticRegression(C=10, max_iter=1000).fit(X, labels)
print("vocabulary size (words and word pairs):", X.shape[1])

for review in ["soft fabric and lovely colour", "colour faded and delivery was late", "not good quality"]:
    p = clf.predict_proba(vec.transform([review]))[0, 1]
    print(f"{review:36s} positive {p:.0%}")
print("'not good quality' looks positive: the model only sees the words 'good' and 'quality'")
weights = sorted(zip(clf.coef_[0], vec.get_feature_names_out()))
print("most negative words:", [w for _, w in weights[:3]])
print("most positive words:", [w for _, w in weights[-3:]])` },
    prod: { why: 'A reusable pipeline, cross-validated, with a majority-class baseline for comparison.', src: `${REVIEWS}
import numpy as np
from sklearn.dummy import DummyClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline

texts, labels = zip(*REVIEWS)
texts, labels = list(texts), np.array(labels)   # 12 reviews: far too few, so expect noisy scores
for name, model in [("always the majority", DummyClassifier()),
                    ("TF-IDF + logistic", make_pipeline(TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True, min_df=1),
                                                        LogisticRegression(C=10, max_iter=1000)))]:
    scores = cross_val_score(model, texts, labels, cv=3, scoring="f1_macro")
    print(f"{name:20s} macro-F1 {scores.mean():.2f}")
print("never copy rows before cross-validation: duplicates in train and test folds inflate the score")
print("on real data, use thousands of reviews and a held-out test set")` },
  },
  industry: {
    when: ['A first baseline for any text classification or search task.', 'Keyword search, spam filters, routing support tickets.', 'When you need something fast, cheap and explainable.'],
    baseline: 'TF-IDF with word unigrams and bigrams plus logistic regression; BM25 for keyword search.',
    tools: ['scikit-learn TfidfVectorizer', 'Elasticsearch and OpenSearch (BM25)', 'rank_bm25'],
    tradeoffs: ['Very fast and explainable, but blind to meaning: synonyms and paraphrases do not match.', 'Vocabulary grows with the data; rare misspellings become separate words.'],
    failures: ['Fitting the vectoriser on test data (leakage).', 'Ignoring negation such as "not good".', 'Comparing to a fancy model without trying this baseline first.'],
    shopsense: 'ShopSense’s first review-sentiment model and its original keyword search both used TF-IDF; Phase 3’s project shows where meaning-aware search beats it.',
    interview: [
      ['What does IDF do?', 'It down-weights words that appear in many documents and up-weights rare, distinctive words.'],
      ['Why is TF-IDF still used?', 'It is fast, cheap, explainable and a strong baseline; for keyword-heavy queries BM25 is hard to beat.'],
    ],
  },
  quiz: [
    { q: 'Bag of words keeps…', opts: ['Word order', 'Word counts', 'Grammar', 'Meaning'], a: 1, why: 'Order is thrown away.' },
    { q: 'idf for a word in 1 of 3 documents (ln)?', opts: ['0.41', '1.10', '3', '0'], a: 1, why: 'ln(3).' },
    { q: 'A word in every document gets IDF…', opts: ['High', 'Zero (or near zero)', 'Negative', '1'], a: 1, why: 'ln(N/N) = 0.' },
    { q: 'Which helps with "not good"?', opts: ['Removing stop words', 'Bigrams', 'Lower-casing', 'Stemming'], a: 1, why: 'The pair "not good" becomes a feature.' },
    { q: 'Why fit the vectoriser on training data only?', opts: ['It is faster', 'To avoid leaking test information', 'It is required by sklearn', 'To remove stop words'], a: 1, why: 'Vocabulary and IDF must come from training data.' },
  ],
  exercise: {
    task: ['Write <code>idf(docs)</code> returning a dict word → ln(N / df) for a list of space-separated documents.'],
    starter: `from math import log


def idf(docs):
    pass


print(idf(["soft silk", "silk border", "lovely border"]))`,
    check: `r = idf(["soft silk", "silk border", "lovely border"])
assert abs(r["silk"] - log(3 / 2)) < 1e-12 and abs(r["soft"] - log(3)) < 1e-12
assert set(r) == {"soft", "silk", "border", "lovely"}`,
    solution: `from math import log


def idf(docs):
    n = len(docs)
    df = {}
    for d in docs:
        for w in set(d.split()):
            df[w] = df.get(w, 0) + 1
    return {w: log(n / c) for w, c in df.items()}


print(idf(["soft silk", "silk border", "lovely border"]))`,
    hint: 'Count each word once per document with set(), then apply ln(N / df).',
  },
};

// ===================================================================== P3.02
const l02 = {
  id: 'p3-02', title: 'What generative AI is', time: '30 minutes',
  sub: 'A classifier picks a label. A generative model produces new content, one piece at a time, by learning which piece is likely to come next. Large language models are generative models of text.',
  plain: 'Your phone keyboard suggests the next word as you type. It learned from lots of text which words usually follow which. A large language model does the same thing at an enormous scale: it keeps choosing a likely next word, and the words add up to sentences, answers and code.',
  terms: [
    ['Discriminative model', 'Learns to choose a label for an input, such as positive or negative.'],
    ['Generative model', 'Learns how data is distributed, so it can produce new examples.'],
    ['Language model', 'A model that gives the probability of the next token given the previous ones.'],
    ['Sampling', 'Picking the next token at random according to the model’s probabilities.'],
    ['Large language model (LLM)', 'A transformer language model with billions of weights, trained on huge amounts of text.'],
  ],
  learn: ['Tell discriminative and generative models apart', 'Build a tiny bigram language model and generate text with it', 'Explain why an LLM can produce fluent but wrong text'],
  legend: [[DATA, 'input text'], [MODEL, 'model'], [GOOD, 'generated'], [SIGNAL, 'probability']],
  steps: [
    {
      t: 'Two kinds of question', b: ['<b>Discriminative:</b> "Is this review positive?" The answer is a label.', '<b>Generative:</b> "Write a product description for this saree." The answer is new text.'],
      n: 'Both are learned from data; they answer different questions.',
      s: { r: Tl('review', 0, 0, { top: 1, c: 'blue', w: 2.0, d: 1.4, fs: 11 }), cl: B('classifier', 3.0, 0, { c: 'violet', w: 1.8, d: 1.4, h: 0.8, fs: 10 }), lab: Tl('positive', 6.0, 0, { top: 1, c: 'green', w: 2.0, d: 1.4, fs: 11 }), p: Tl('prompt', 0, 4.2, { top: 1, c: 'blue', w: 2.0, d: 1.4, fs: 11 }), g: B('generator', 3.0, 4.2, { c: 'violet', w: 1.8, d: 1.4, h: 0.8, fs: 10 }), txt: Tl('new\ndescription', 6.0, 4.2, { top: 1, c: 'green', w: 2.2, d: 1.6, fs: 11 }) },
      l: { a: L('r', 'cl', { flow: 1 }), b: L('cl', 'lab', { flow: 1 }), c: L('p', 'g', { flow: 1 }), d: L('g', 'txt', { flow: 1 }) },
    },
    {
      t: 'Predict the next word', b: ['After "soft silk", which word comes next in ShopSense reviews? Counting gives: saree 60%, fabric 25%, border 15%.', 'A language model is exactly this table of probabilities, learned for every possible context.'],
      n: 'Bars: probability of each next word after "soft silk".',
      clear: true,
      s: mg(bars('p', [1.8, 0.75, 0.45], { x: 0, y: 0, dx: 0, dy: -1.4, w: 0.8, d: 0.8, c: 'amber', labels: ['saree', 'fabric', 'border'] }), { ctx: T('after "soft silk"', 1.6, -4.6, { z: 2.4, fs: 13, b: 1, c: 'violet' }) }),
    },
    {
      t: 'Generate by repeating', b: ['Pick a word, add it to the text, and predict again: "soft" → "silk" → "saree" → "with" → "zari"…', 'Picking randomly by the probabilities (sampling) gives variety; always picking the top word gives the most likely text.'],
      n: 'Each step uses everything generated so far.',
      clear: true,
      s: mg(row('w', ['soft', 'silk', 'saree', 'with', 'zari'], { x: 0, y: 0, dx: 2.2, c: 'green', w: 1.8, d: 1.3, top: 1, fs: 11 }), {}),
      l: { a: L('w0', 'w1', { flow: 1 }), b: L('w1', 'w2', { flow: 1 }), c: L('w2', 'w3', { flow: 1 }), d: L('w3', 'w4', { flow: 1 }) },
    },
    {
      t: 'Fluent is not the same as true', b: ['The model produces likely text, not checked facts. Asked about a saree it has no data on, it can confidently invent a fabric or a price.', 'This is called hallucination. Phase 5 grounds answers in real data (RAG) to reduce it.'],
      n: 'Likely words, not verified facts.',
      warn: true,
      clear: true,
      s: { g: Tl('"100% pure silk,\nhandwoven\nin Kanchi"', 0, 0, { top: 1, c: 'coral', w: 3.6, d: 2.6, fs: 11 }), t: T('sounds right, may be invented', 0.2, 3.4, { z: 0, fs: 13, b: 1, c: 'coral' }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Discriminative vs generative', f: 'discriminative: P(label | text)\ngenerative:     P(text)' },
      { h: 'Chain rule for text', f: 'P(w₁, w₂, …, wₙ) = P(w₁) · P(w₂ | w₁) · … · P(wₙ | w₁ … wₙ₋₁)', p: 'A language model learns each P(next | previous). Generating text means sampling from it step by step.' },
      { h: 'Bigram estimate', f: 'P(w | prev) ≈ count(prev, w) / count(prev)' },
    ],
    example: {
      intro: 'In a corpus, "silk" appears 20 times; it is followed by "saree" 12 times, "fabric" 5 times and "border" 3 times.',
      steps: ['P(saree | silk) = 12 / 20 = <b>0.60</b>.', 'P(fabric | silk) = 5 / 20 = 0.25; P(border | silk) = 3 / 20 = 0.15.', 'They add to 1: a probability distribution over the next word.', 'Sampling picks "saree" 60% of the time, giving varied but sensible text.'],
    },
  },
  code: {
    scratch: { why: 'A bigram language model from counts, generating new review-like text.', src: `import random
from collections import Counter, defaultdict

corpus = """soft silk saree with zari border . soft silk fabric feels rich .
lovely silk saree for the festival . the colour is rich and the border is lovely .
soft cotton saree for daily wear . the zari border is lovely and rich .""".split()

follow = defaultdict(Counter)
for a, b in zip(corpus, corpus[1:]):
    follow[a][b] += 1

total = sum(follow["silk"].values())
print("after 'silk':", {w: round(c / total, 2) for w, c in follow["silk"].most_common()})

random.seed(1)
for _ in range(3):
    word, out = "soft", ["soft"]
    while word != "." and len(out) < 12:
        nxt = follow[word]
        word = random.choices(list(nxt), weights=nxt.values())[0]
        out.append(word)
    print(" ".join(out))` },
    library: { why: 'The same model as a probability matrix in NumPy, with greedy and sampled generation.', src: `import numpy as np

text = "soft silk saree with zari border . lovely silk saree for the festival . soft silk fabric with lovely border .".split()
vocab = sorted(set(text)); idx = {w: i for i, w in enumerate(vocab)}
C = np.zeros((len(vocab), len(vocab)))
for a, b in zip(text, text[1:]):
    C[idx[a], idx[b]] += 1
P = (C + 0.01) / (C + 0.01).sum(1, keepdims=True)      # tiny smoothing so no probability is exactly 0
print("rows sum to 1:", np.allclose(P.sum(1), 1))

def generate(start, greedy, rng, n=8):
    out = [start]
    for _ in range(n):
        p = P[idx[out[-1]]]
        nxt = int(p.argmax()) if greedy else int(rng.choice(len(vocab), p=p))
        out.append(vocab[nxt])
        if vocab[nxt] == ".":
            break
    return " ".join(out)

rng = np.random.default_rng(3)
print("greedy: ", generate("lovely", True, rng))
print("sampled:", generate("lovely", False, rng))
print("sampled:", generate("lovely", False, rng))` },
    prod: { colab: true, why: 'The interface of a real LLM in Hugging Face transformers: tokens in, next-token probabilities out. A tiny untrained model, so the text is gibberish until it learns.', src: `import torch
from transformers import GPT2Config, GPT2LMHeadModel

torch.manual_seed(0)
config = GPT2Config(vocab_size=500, n_positions=64, n_embd=64, n_layer=2, n_head=2)
model = GPT2LMHeadModel(config).eval()        # in Colab: GPT2LMHeadModel.from_pretrained("gpt2")
print(f"parameters: {sum(p.numel() for p in model.parameters()):,} (GPT-2 small has 124M)")

ids = torch.tensor([[11, 42, 7]])             # three token IDs (P3.04 shows where they come from)
with torch.no_grad():
    logits = model(ids).logits
probs = logits[0, -1].softmax(-1)
print("output shape:", tuple(logits.shape), "-> one score per vocabulary token, at every position")
print("next-token probabilities sum to", round(probs.sum().item(), 4), "; top 3 token IDs:", probs.topk(3).indices.tolist())
out = model.generate(ids, max_new_tokens=5, do_sample=True, top_k=50, pad_token_id=0)
print("generated IDs:", out[0].tolist())` },
  },
  industry: {
    when: ['Drafting text: product descriptions, replies, summaries.', 'Turning unstructured text into structured data.', 'Assistants and agents (Phase 5).'],
    baseline: 'For a labelling task, a classifier (P3.01, P3.16) is usually cheaper and more reliable than asking an LLM.',
    tools: ['Hugging Face transformers', 'Hosted LLM APIs (Phase 5)'],
    tradeoffs: ['Generative models are flexible but slower, costlier and can invent facts.', 'Classifiers are narrow but fast, cheap and easy to evaluate.'],
    failures: ['Trusting generated facts without checking them.', 'Using an LLM where a small classifier would do.'],
    shopsense: 'ShopSense uses classifiers for review sentiment and generative models for draft product descriptions that sellers review before publishing (Phase 4 project).',
    interview: [
      ['What is a language model?', 'A model of the probability of the next token given the previous tokens; generation samples from it repeatedly.'],
      ['Why do LLMs hallucinate?', 'They are trained to produce likely text, not verified facts, so they can generate fluent but false statements.'],
    ],
  },
  quiz: [
    { q: 'Sentiment of a review is a…', opts: ['Generative task', 'Discriminative task', 'Clustering task', 'Regression on images'], a: 1, why: 'Choose a label.' },
    { q: '"silk" is followed by "saree" 12 of 20 times. P(saree | silk)?', opts: ['0.12', '0.6', '0.2', '12'], a: 1, why: '12 / 20.' },
    { q: 'An LLM generates text by…', opts: ['Copying a stored answer', 'Repeatedly predicting and picking the next token', 'Searching the web', 'Sorting words'], a: 1, why: 'One token at a time.' },
    { q: 'Greedy decoding always picks…', opts: ['A random token', 'The most likely token', 'The rarest token', 'The first token'], a: 1, why: 'Argmax.' },
    { q: 'Hallucination means…', opts: ['Slow generation', 'Fluent text that is factually wrong', 'Short answers', 'Repeated words'], a: 1, why: 'Likely, not true.' },
  ],
  exercise: {
    task: ['Write <code>next_word_probs(words, prev)</code>: from a list of words, return a dict of the words that follow <code>prev</code> and their probabilities.'],
    starter: `def next_word_probs(words, prev):
    pass


print(next_word_probs("silk saree silk fabric silk saree".split(), "silk"))`,
    check: `r = next_word_probs("silk saree silk fabric silk saree".split(), "silk")
assert abs(r["saree"] - 2 / 3) < 1e-12 and abs(r["fabric"] - 1 / 3) < 1e-12
assert next_word_probs(["a", "b"], "b") == {}`,
    solution: `def next_word_probs(words, prev):
    counts = {}
    for a, b in zip(words, words[1:]):
        if a == prev:
            counts[b] = counts.get(b, 0) + 1
    total = sum(counts.values())
    return {w: c / total for w, c in counts.items()}


print(next_word_probs("silk saree silk fabric silk saree".split(), "silk"))`,
    hint: 'Walk through consecutive pairs with zip(words, words[1:]).',
  },
};

// ===================================================================== P3.03
const l03 = {
  id: 'p3-03', title: 'Tokens and tokenization', time: '35 minutes',
  sub: 'Models do not read words or letters; they read tokens. Subword tokenizers such as BPE split text into pieces that balance vocabulary size against sequence length, and the choice affects cost and quality.',
  plain: 'Splitting by whole words gives a huge vocabulary and fails on new words like "kanjivaram". Splitting into single letters makes every review very long. Subword tokenization finds the middle: common words stay whole, rare words are built from familiar pieces like "kanji" + "va" + "ram".',
  terms: [
    ['Token', 'One unit of text the model reads: a word, part of a word, a character or a symbol.'],
    ['Tokenizer', 'The component that turns text into tokens and back.'],
    ['Subword', 'A piece of a word, such as "ing" or "kanji".'],
    ['BPE (byte-pair encoding)', 'Builds a vocabulary by repeatedly merging the most frequent pair of adjacent pieces.'],
    ['Out-of-vocabulary (OOV)', 'A word the tokenizer has never seen. Subword tokenizers avoid it by splitting into known pieces.'],
  ],
  learn: ['Compare word, character and subword tokenization', 'Run the BPE merge algorithm by hand', 'Explain why token counts drive cost and differ between languages'],
  legend: [[DATA, 'text'], [SIGNAL, 'token'], [GOOD, 'merged piece'], [BAD, 'unknown word']],
  steps: [
    {
      t: 'Three ways to split', b: ['<b>Words:</b> "silk sarees" → silk, sarees. A new word like "kanjivaram" becomes unknown.', '<b>Characters:</b> s, i, l, k, … Nothing is unknown, but sequences get very long.', '<b>Subwords:</b> silk, saree, s. Known pieces, short sequences.'],
      n: 'Subword tokenization is what modern LLMs use.',
      s: mg(row('m', ['words: 2 tokens\n1 unknown', 'characters:\n11 tokens', 'subwords:\n3 tokens'], { x: 0, y: 0, dx: 0, dy: 2.7, c: 'blue', w: 3.4, d: 1.9, top: 1, fs: 11 }), { m0: { c: 'coral' }, m2: { c: 'green' } }),
    },
    {
      t: 'BPE: start from characters', b: ['Begin with every word split into characters, with counts: "s a r e e" ×5, "s a r i" ×2, "s i l k" ×4.', 'Count every adjacent pair across the corpus.'],
      n: 'Each tile is one character token.',
      clear: true,
      s: mg(row('c', ['s', 'a', 'r', 'e', 'e'], { x: 0, y: 0, dx: 1.5, c: 'amber', w: 1.2, d: 1.2, top: 1, fs: 12 }), {}),
    },
    {
      t: 'Merge the most frequent pair', b: ['"s a" appears 7 times (5 in saree, 2 in sari): merge it into a new token "sa". Then "sa r" (7) becomes "sar", then "sar e" (5) becomes "sare", and "sare e" becomes "saree".', 'Each merge adds one token to the vocabulary. Stop at the vocabulary size you want, such as 50,000.'],
      n: 'Merged tiles are new tokens.',
      s: { c0: { t: 'sar', c: 'green', x: 1.4, w: 3.8 }, c1: null, c2: null },
    },
    {
      t: 'Tokens cost money', b: ['APIs charge per token, and context windows are measured in tokens. English averages about 4 characters per token.', 'Tamil or Hindi text often needs 2–4× more tokens for the same meaning, because the tokenizer saw less of it. That means higher cost and less room in the context.'],
      n: 'Measure token counts for your real users’ languages.',
      clear: true,
      s: mg(bars('t', [1.0, 2.6, 3.2].map((v) => v * 0.8), { x: 0, y: 0, dx: 0, dy: -1.6, w: 0.9, d: 0.9, c: 'amber', labels: ['English', 'Hindi', 'Tamil'] }), { tt: T('tokens for the same sentence', 2.0, -5.4, { z: 2.4, fs: 13, b: 1, c: 'violet' }) }),
    },
  ],
  math: {
    blocks: [
      { h: 'BPE training loop', f: 'start: every word as characters\nrepeat until the vocabulary is big enough:\n    count all adjacent pairs (weighted by word frequency)\n    merge the most frequent pair into one new token' },
      { h: 'The trade-off', f: 'bigger vocabulary → shorter sequences, larger embedding table\nsmaller vocabulary → longer sequences, more steps per text' },
    ],
    example: {
      intro: 'Corpus: saree ×5, sari ×2, silk ×4, as characters.',
      steps: ['Pair counts: (s, a) 7, (a, r) 7, (r, e) 5, (e, e) 5, (s, i) 4, (i, l) 4, (l, k) 4, (r, i) 2.', 'Merge (s, a) → "sa": now "sa r e e", "sa r i", "s i l k".', 'Next: (sa, r) 7 → "sar". Then (sar, e) 5 → "sare" (it ties with (e, e); the first one found wins).', 'After four merges: saree is one token, sari = "sar i", silk still "s i l k".'],
    },
  },
  code: {
    scratch: { why: 'The BPE merge algorithm in plain Python.', src: `from collections import Counter

words = {("s", "a", "r", "e", "e"): 5, ("s", "a", "r", "i"): 2, ("s", "i", "l", "k"): 4}


def best_pair(words):
    pairs = Counter()
    for w, n in words.items():
        for a, b in zip(w, w[1:]):
            pairs[a, b] += n
    return pairs.most_common(1)[0]


def merge(words, pair):
    out = {}
    for w, n in words.items():
        new, i = [], 0
        while i < len(w):
            if i < len(w) - 1 and (w[i], w[i + 1]) == pair:
                new.append(w[i] + w[i + 1]); i += 2
            else:
                new.append(w[i]); i += 1
        out[tuple(new)] = n
    return out


for step in range(1, 5):
    pair, count = best_pair(words)
    words = merge(words, pair)
    print(f"merge {step}: {pair} (seen {count}x) ->", [" ".join(w) for w in words])` },
    library: { why: 'Word, character and simple subword token counts compared on reviews.', src: `reviews = ["lovely kanjivaram silk saree", "soft cotton sarees for summer", "the kanjivaram border is lovely"]
known = {"lovely", "silk", "saree", "soft", "cotton", "for", "summer", "the", "border", "is", "kanji", "va", "ram", "s"}


def subwords(word):                      # greedy longest-match against a known vocabulary
    out, i = [], 0
    while i < len(word):
        for j in range(len(word), i, -1):
            if word[i:j] in known or j == i + 1:
                out.append(word[i:j]); i = j; break
    return out


for r in reviews:
    words = r.split()
    unknown = [w for w in words if w not in known]
    pieces = [p for w in words for p in subwords(w)]
    print(f"{r}\\n   words {len(words)} (unknown: {unknown}), characters {len(r)}, subwords {len(pieces)}: {pieces}")` },
    prod: { colab: true, why: 'Train a real BPE tokenizer with the Hugging Face tokenizers library and inspect how it splits new words.', src: `from tokenizers import Tokenizer, models, pre_tokenizers, trainers

corpus = ["lovely silk saree with zari border", "soft cotton saree for daily wear", "kanjivaram silk sarees are rich",
          "the border is lovely", "silk saree for the festival", "cotton bedsheet with lovely print"] * 50
tok = Tokenizer(models.BPE(unk_token="[UNK]"))
tok.pre_tokenizer = pre_tokenizers.Whitespace()
tok.train_from_iterator(corpus, trainers.BpeTrainer(vocab_size=120, special_tokens=["[UNK]", "[PAD]"]))
print("vocabulary size:", tok.get_vocab_size())
for text in ["silk saree", "kanjivaram sarees", "banarasi silk"]:
    enc = tok.encode(text)
    print(f"{text:20s} -> {enc.tokens}")` },
  },
  industry: {
    when: ['Every time text goes into a model or an LLM API.', 'Estimating cost and context-window use.', 'Supporting new languages or domains.'],
    baseline: 'Use the tokenizer that came with your model; never mix tokenizers and models.',
    tools: ['Hugging Face tokenizers', 'tiktoken (OpenAI models)', 'SentencePiece'],
    tradeoffs: ['Larger vocabularies shorten sequences but enlarge the embedding table.', 'Tokenizers trained mostly on English are inefficient for Indian languages.'],
    failures: ['Using a different tokenizer from the one the model was trained with.', 'Estimating cost in words instead of tokens.', 'Cutting text by characters and splitting tokens in half.'],
    shopsense: 'ShopSense measures token counts on real Tamil, Hindi and code-mixed queries before choosing a model, because cost per query differs by up to 3×.',
    interview: [
      ['Why subword tokenization?', 'It keeps the vocabulary manageable, avoids unknown words by composing pieces, and keeps sequences reasonably short.'],
      ['How does BPE build its vocabulary?', 'Starting from characters, it repeatedly merges the most frequent adjacent pair into a new token until the target size is reached.'],
    ],
  },
  quiz: [
    { q: 'Which split never produces unknown tokens but makes long sequences?', opts: ['Words', 'Characters', 'Sentences', 'Paragraphs'], a: 1, why: 'Every character is known.' },
    { q: 'BPE merges…', opts: ['The rarest pair', 'The most frequent adjacent pair', 'Random letters', 'Whole sentences'], a: 1, why: 'Frequency drives merges.' },
    { q: '(s, a) appears in saree ×5 and sari ×2. Count?', opts: ['5', '2', '7', '10'], a: 2, why: 'Weighted by word counts.' },
    { q: 'Why can Tamil text cost more with an English-heavy tokenizer?', opts: ['Tamil is longer', 'It splits into more tokens', 'APIs charge extra for Tamil', 'It cannot be tokenized'], a: 1, why: 'Fewer merges learned for it.' },
    { q: 'You switch to a new model. The tokenizer should…', opts: ['Stay the old one', 'Be the one trained with the new model', 'Be character-level', 'Not matter'], a: 1, why: 'Token IDs must match the model.' },
  ],
  exercise: {
    task: ['Write <code>pair_counts(words)</code>: given a dict mapping tuples of symbols to counts, return a dict mapping each adjacent pair to its total count.'],
    starter: `def pair_counts(words):
    pass


print(pair_counts({("s", "a", "r", "e", "e"): 5, ("s", "a", "r", "i"): 2}))`,
    check: `r = pair_counts({("s", "a", "r", "e", "e"): 5, ("s", "a", "r", "i"): 2})
assert r[("s", "a")] == 7 and r[("e", "e")] == 5 and r[("r", "i")] == 2 and len(r) == 5`,
    solution: `def pair_counts(words):
    counts = {}
    for w, n in words.items():
        for pair in zip(w, w[1:]):
            counts[pair] = counts.get(pair, 0) + n
    return counts


print(pair_counts({("s", "a", "r", "e", "e"): 5, ("s", "a", "r", "i"): 2}))`,
    hint: 'zip(w, w[1:]) gives adjacent pairs; add the word’s count for each.',
  },
};

// ===================================================================== P3.04
const l04 = {
  id: 'p3-04', title: 'Vocabulary and token IDs', time: '30 minutes',
  sub: 'After tokenizing, each token is replaced by its number in the vocabulary. Batches of different-length texts are padded to the same length, and an attention mask tells the model which positions are real.',
  plain: 'The vocabulary is a numbered list of every token the model knows: "silk" might be number 812. A review becomes a list of numbers. To process many reviews together they must be the same length, so short ones are filled with a padding token, and a mask of 1s and 0s marks which positions are real text.',
  terms: [
    ['Vocabulary', 'The fixed list of tokens a model knows, each with a number (its ID).'],
    ['Token ID', 'The integer that stands for a token.'],
    ['Special tokens', 'Reserved tokens such as [PAD] for padding, [UNK] for unknown, [CLS] and [SEP] for structure.'],
    ['Padding', 'Filling shorter sequences with [PAD] so a batch has one length.'],
    ['Attention mask', '1 for real tokens, 0 for padding, so the model ignores the padding.'],
  ],
  learn: ['Encode and decode text with a vocabulary', 'Pad a batch and build its attention mask', 'Explain special tokens and truncation'],
  legend: [[DATA, 'token'], [SIGNAL, 'token ID'], [BAD, 'padding'], [GOOD, 'mask = 1']],
  steps: [
    {
      t: 'A numbered list of tokens', b: ['The vocabulary maps each token to an ID: [PAD] 0, [UNK] 1, [CLS] 2, [SEP] 3, silk 4, saree 5, lovely 6, colour 7…', 'Real models have 30,000 to 200,000 entries.'],
      n: 'Special tokens come first; the rest are learned by the tokenizer (P3.03).',
      s: mg(row('v', ['[PAD] 0', '[UNK] 1', 'silk 4', 'saree 5', 'lovely 6'], { x: 0, y: 0, dx: 0, dy: 2.3, c: 'blue', w: 2.6, d: 1.4, top: 1, fs: 11 }), { v0: { c: 'slate' }, v1: { c: 'slate' } }),
    },
    {
      t: 'Text becomes IDs', b: ['"lovely silk saree" → [CLS] lovely silk saree [SEP] → [2, 6, 4, 5, 3].', 'A word not in the vocabulary becomes [UNK] = 1 with word-level vocabularies; subword vocabularies split it into known pieces instead.'],
      n: 'Decoding reverses the lookup: IDs back to tokens.',
      clear: true,
      s: mg(row('t', ['2', '6', '4', '5', '3'], { x: 0, y: 0, dx: 1.6, c: 'amber', w: 1.3, d: 1.3, top: 1, fs: 12 }), { cap: T('[CLS] lovely silk saree [SEP]', 1.6, 2.6, { z: 0, fs: 13, b: 1, c: 'violet' }) }),
    },
    {
      t: 'Pad the batch', b: ['Two reviews of lengths 5 and 3 go in one batch. Pad the shorter one with 0s: [2, 6, 4, 5, 3] and [2, 7, 3, 0, 0].', 'The attention mask is [1, 1, 1, 1, 1] and [1, 1, 1, 0, 0].'],
      n: 'Coral: padding positions the model must ignore.',
      s: mg(row('u', ['2', '7', '3', '0', '0'], { x: 0, y: 2.8, dx: 1.6, c: 'amber', w: 1.3, d: 1.3, top: 1, fs: 12 }), { u3: { c: 'coral' }, u4: { c: 'coral' }, cap: null }),
    },
    {
      t: 'Truncate long texts', b: ['Models have a maximum length, such as 512 tokens. Longer reviews are truncated (cut), usually keeping the start.', 'For long documents, split into chunks instead of losing the end (Phase 5).'],
      n: 'Always check how many inputs are being cut.',
      warn: true,
      clear: true,
      s: { lg: Tl('900-token review', 0, 0, { top: 1, c: 'blue', w: 4.6, d: 1.4, fs: 11 }), kp: Tl('first 512 kept', 0, 2.4, { top: 1, c: 'green', w: 2.6, d: 1.4, fs: 11 }), ct: Tl('388 cut', 3.2, 2.4, { top: 1, c: 'coral', w: 2.0, d: 1.4, fs: 11 }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Encoding', f: 'ids = [vocab.get(token, UNK) for token in tokens]' },
      { h: 'Batch shapes', f: 'input_ids:      (batch, max_len)  integers\nattention_mask: (batch, max_len)  1 = real, 0 = padding' },
      { h: 'Padding waste', f: 'wasted share = 1 − Σ lengths / (batch × max_len)', p: 'Sorting by length before batching reduces padding.' },
    ],
    example: {
      intro: 'A batch of three reviews with 5, 3 and 2 tokens.',
      steps: ['max_len = 5, so the batch shape is (3, 5).', 'Real tokens: 5 + 3 + 2 = 10 of 15 positions.', 'Padding waste: 1 − 10 / 15 = <b>33%</b> of computation.', 'Masks: [1,1,1,1,1], [1,1,1,0,0], [1,1,0,0,0].'],
    },
  },
  code: {
    scratch: { why: 'Build a vocabulary, encode, decode and handle unknown words.', src: `SPECIAL = ["[PAD]", "[UNK]", "[CLS]", "[SEP]"]
corpus = ["lovely silk saree", "silk colour faded", "lovely cotton saree"]
vocab = SPECIAL + sorted({w for line in corpus for w in line.split()})
to_id = {t: i for i, t in enumerate(vocab)}


def encode(text):
    return [to_id["[CLS]"]] + [to_id.get(w, to_id["[UNK]"]) for w in text.split()] + [to_id["[SEP]"]]


def decode(ids):
    return " ".join(vocab[i] for i in ids)


print("vocabulary:", to_id)
for text in ["lovely silk saree", "lovely banarasi saree"]:
    ids = encode(text)
    print(f"{text:22s} -> {ids} -> {decode(ids)}")` },
    library: { why: 'Pad a batch and build attention masks with NumPy, and measure the padding waste.', src: `import numpy as np

batch = [[2, 6, 4, 5, 3], [2, 7, 3], [2, 3]]
max_len = max(len(s) for s in batch)
input_ids = np.zeros((len(batch), max_len), dtype=int)          # 0 is [PAD]
mask = np.zeros_like(input_ids)
for i, seq in enumerate(batch):
    input_ids[i, :len(seq)] = seq
    mask[i, :len(seq)] = 1
print("input_ids:\\n", input_ids)
print("attention_mask:\\n", mask)
print(f"padding waste: {1 - mask.sum() / mask.size:.0%}")` },
    prod: { colab: true, why: 'A tokenizer with special tokens, padding and truncation, feeding token IDs into an embedding layer.', src: `import torch
from tokenizers import Tokenizer, models, pre_tokenizers, processors, trainers

corpus = ["lovely silk saree with zari border", "colour faded after one wash", "soft cotton bedsheet"] * 40
tok = Tokenizer(models.WordPiece(unk_token="[UNK]"))
tok.pre_tokenizer = pre_tokenizers.Whitespace()
tok.train_from_iterator(corpus, trainers.WordPieceTrainer(vocab_size=100, special_tokens=["[PAD]", "[UNK]", "[CLS]", "[SEP]"]))
tok.post_processor = processors.TemplateProcessing(single="[CLS] $A [SEP]", special_tokens=[("[CLS]", 2), ("[SEP]", 3)])
tok.enable_padding(pad_id=0, pad_token="[PAD]")
tok.enable_truncation(max_length=8)

batch = tok.encode_batch(["lovely silk saree", "colour faded after one wash in cold water today"])
ids = torch.tensor([e.ids for e in batch]); mask = torch.tensor([e.attention_mask for e in batch])
for e in batch:
    print(e.tokens)
emb = torch.nn.Embedding(tok.get_vocab_size(), 16, padding_idx=0)
print("ids", tuple(ids.shape), "-> embeddings", tuple(emb(ids).shape), "| mask:", mask.tolist())` },
  },
  industry: {
    when: ['Preparing any text batch for a model.', 'Debugging strange model outputs (often a tokenizer or padding problem).'],
    baseline: 'Use the model’s own tokenizer with padding, truncation and attention masks switched on.',
    tools: ['Hugging Face tokenizers and AutoTokenizer', 'DataCollatorWithPadding'],
    tradeoffs: ['Padding every batch to the global maximum wastes compute; dynamic padding per batch is cheaper.', 'Truncation loses information; chunking keeps it at the cost of more calls.'],
    failures: ['Forgetting the attention mask, so the model reads padding.', 'Silently truncating long reviews and losing the complaint at the end.', 'Using different special tokens in training and serving.'],
    shopsense: 'ShopSense found 6% of long reviews were truncated before the sentence that mattered ("…but the colour faded"); it now keeps the start and the end.',
    interview: [
      ['What is an attention mask for?', 'It marks real tokens with 1 and padding with 0 so attention ignores padding positions.'],
      ['How do you reduce padding waste?', 'Pad per batch rather than to a global maximum, and group sequences of similar length.'],
    ],
  },
  quiz: [
    { q: 'A token ID is…', opts: ['A vector', 'An integer index into the vocabulary', 'A probability', 'A character'], a: 1, why: 'The token’s number.' },
    { q: 'Attention mask value for padding?', opts: ['1', '0', '−1', '0.5'], a: 1, why: '0 means ignore.' },
    { q: 'Batch with lengths 5, 3, 2 padded to 5: waste?', opts: ['10%', '33%', '50%', '67%'], a: 1, why: '1 − 10/15.' },
    { q: '[UNK] is used for…', opts: ['Padding', 'Unknown tokens', 'Sentence start', 'Separators'], a: 1, why: 'Out-of-vocabulary.' },
    { q: 'A 900-token review, model limit 512. Default behaviour?', opts: ['Error always', 'Truncate to 512', 'Compress', 'Translate'], a: 1, why: 'Usually truncated; check it.' },
  ],
  exercise: {
    task: ['Write <code>pad_batch(seqs, pad_id=0)</code> returning <code>(ids, mask)</code> as lists of lists, padded to the longest sequence.'],
    starter: `def pad_batch(seqs, pad_id=0):
    pass


print(pad_batch([[2, 6, 4, 3], [2, 7, 3]]))`,
    check: `ids, mask = pad_batch([[2, 6, 4, 3], [2, 7, 3]])
assert ids == [[2, 6, 4, 3], [2, 7, 3, 0]] and mask == [[1, 1, 1, 1], [1, 1, 1, 0]]
assert pad_batch([[5]], pad_id=9) == ([[5]], [[1]])`,
    solution: `def pad_batch(seqs, pad_id=0):
    n = max(len(s) for s in seqs)
    ids = [s + [pad_id] * (n - len(s)) for s in seqs]
    mask = [[1] * len(s) + [0] * (n - len(s)) for s in seqs]
    return ids, mask


print(pad_batch([[2, 6, 4, 3], [2, 7, 3]]))`,
    hint: 'Find the longest length, then append pad_id and zeros as needed.',
  },
};

// ===================================================================== P3.05
const l05 = {
  id: 'p3-05', title: 'Word2vec and static embeddings', time: '40 minutes',
  sub: 'Words that appear in similar contexts have similar meanings. Word2vec learns a short vector for each word from its neighbours, so "saree" and "sari" end up close together even though they share few letters.',
  plain: 'You can guess what "kurti" means from the words around it: "cotton kurti for office wear", "printed kurti with leggings". Word2vec learns from millions of such sentences, giving each word a list of numbers. Words used in similar places get similar numbers.',
  terms: [
    ['Embedding', 'A short, dense vector of numbers that represents a word or item.'],
    ['Distributional hypothesis', 'Words that occur in similar contexts tend to have similar meanings.'],
    ['Context window', 'The neighbouring words used as context, for example 2 on each side.'],
    ['Skip-gram', 'Word2vec’s task: from a word, predict its neighbours.'],
    ['Static embedding', 'One fixed vector per word, whatever the sentence. "Bank" gets one vector for river and money.'],
  ],
  learn: ['Explain the distributional idea behind word embeddings', 'Build embeddings from co-occurrence counts and with skip-gram', 'Explain the limits of one vector per word'],
  legend: [[DATA, 'word'], [SIGNAL, 'context'], [GOOD, 'similar words'], [MODEL, 'vector']],
  steps: [
    {
      t: 'Judge a word by its neighbours', b: ['"cotton saree with zari border", "cotton sari with zari border", "silk saree with gold border". "saree" and "sari" share their neighbours: cotton, silk, with, zari.', 'Count which words appear within 2 positions of each other.'],
      n: 'The amber tiles are the context window around "saree".',
      s: mg(row('w', ['cotton', 'saree', 'with', 'zari'], { x: 0, y: 0, dx: 2.3, c: 'blue', w: 1.9, d: 1.3, top: 1, fs: 11 }), { w0: { c: 'amber' }, w2: { c: 'amber' }, w3: { c: 'amber' }, w1: { hl: 1 } }),
    },
    {
      t: 'Skip-gram: predict the neighbours', b: ['Word2vec trains a tiny network: give it "saree", ask it to predict "cotton", "with", "zari".', 'Its hidden layer, a vector of 100–300 numbers per word, becomes the embedding.'],
      n: 'Training pushes words with shared neighbours toward similar vectors.',
      clear: true,
      s: { in: Tl('saree', 0, 1.6, { top: 1, c: 'blue', w: 1.9, d: 1.3, fs: 11 }), h: B('vector\n300 numbers', 3.4, 1.6, { c: 'violet', w: 2.0, d: 1.4, h: 0.8, fs: 10 }), o0: Tl('cotton', 7.0, -0.4, { top: 1, c: 'amber', w: 1.9, d: 1.2, fs: 11 }), o1: Tl('with', 7.0, 1.6, { top: 1, c: 'amber', w: 1.9, d: 1.2, fs: 11 }), o2: Tl('zari', 7.0, 3.6, { top: 1, c: 'amber', w: 1.9, d: 1.2, fs: 11 }) },
      l: { a: L('in', 'h', { flow: 1 }), b: L('h', 'o0', { flow: 1 }), c: L('h', 'o1', { flow: 1 }), d: L('h', 'o2', { flow: 1 }) },
    },
    {
      t: 'Similar words land close together', b: ['Plotted in 2-D, saree and sari sit together, near kurta and dupatta; phone and charger form another group.', 'Famous arithmetic: king − man + woman ≈ queen. It works roughly, not reliably.'],
      n: 'A simplified 2-D picture of 300-D vectors.',
      clear: true,
      s: { a: O(0, 0, { r: 0.3, c: 'coral', sub: 'saree' }), b2: O(1.5, 0.9, { r: 0.3, c: 'coral', sub: 'sari' }), c: O(-0.6, 1.8, { r: 0.3, c: 'coral', sub: 'kurta' }), p: O(5.0, 0.4, { r: 0.3, c: 'blue', sub: 'phone' }), q: O(6.6, 1.6, { r: 0.3, c: 'blue', sub: 'charger' }) },
    },
    {
      t: 'One vector per word is a limit', b: ['"Light" in "light cotton" (not heavy) and "light pink" (pale) gets the same vector. So does "case" in "phone case" and "court case".', 'Contextual embeddings from transformers (P3.06) give each occurrence its own vector.'],
      n: 'Static embeddings still work well for search features and simple models.',
      warn: true,
      clear: true,
      s: { a: Tl('light cotton', 0, 0, { top: 1, c: 'blue', w: 2.6, d: 1.4, fs: 11 }), b2: Tl('light pink', 0, 2.4, { top: 1, c: 'blue', w: 2.6, d: 1.4, fs: 11 }), v: Tl('one vector\nfor "light"', 4.4, 1.2, { top: 1, c: 'coral', w: 2.6, d: 1.8, fs: 11 }) },
      l: { a: L('a', 'v', { c: 'coral' }), b: L('b2', 'v', { c: 'coral' }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Skip-gram objective', f: 'maximise Σ over (word w, context c) of log P(c | w)\nP(c | w) = softmax(u_c · v_w)', p: 'v_w is the word’s vector, u_c the context vector.' },
      { h: 'Negative sampling', f: 'log σ(u_c · v_w) + Σ over k random words n of log σ(−u_n · v_w)', p: 'Instead of a softmax over the whole vocabulary, push real pairs together and random pairs apart.' },
      { h: 'PPMI (count-based alternative)', f: 'PPMI(w, c) = max(0, log [P(w, c) / (P(w) P(c))])' },
    ],
    example: {
      intro: 'v(saree) = [0.8, 0.3], v(sari) = [0.7, 0.4], v(phone) = [−0.2, 0.9].',
      steps: ['cos(saree, sari) = (0.56 + 0.12) / (0.854 × 0.806) = <b>0.99</b>.', 'cos(saree, phone) = (−0.16 + 0.27) / (0.854 × 0.922) = <b>0.14</b>.', 'Search for "sari" also finds listings that say "saree".'],
    },
  },
  code: {
    scratch: { why: 'Count-based embeddings: a co-occurrence matrix, PPMI and SVD, in NumPy.', src: `import numpy as np

sentences = ["cotton saree with zari border", "cotton sari with zari border", "silk saree with gold border",
             "silk sari with gold border", "cotton kurta for office wear", "linen kurta for office wear",
             "phone charger fast delivery", "phone cover fast delivery", "mobile cover fast delivery", "mobile charger fast delivery"]
words = sorted({w for s in sentences for w in s.split()}); ix = {w: i for i, w in enumerate(words)}
C = np.zeros((len(words), len(words)))
for s in sentences:
    t = s.split()
    for i, w in enumerate(t):
        for j in range(max(0, i - 2), min(len(t), i + 3)):
            if j != i:
                C[ix[w], ix[t[j]]] += 1
P = C / C.sum(); pw = P.sum(1, keepdims=True)
with np.errstate(divide="ignore"):
    ppmi = np.maximum(0, np.log(P / (pw @ pw.T)))
ppmi = np.nan_to_num(ppmi)
U, S, _ = np.linalg.svd(ppmi)
emb = U[:, :3] * S[:3]                               # 3-dimensional embeddings
emb /= np.linalg.norm(emb, axis=1, keepdims=True)


cos = lambda a, b: float(emb[ix[a]] @ emb[ix[b]])
for a, b in [("saree", "sari"), ("phone", "mobile"), ("saree", "kurta"), ("saree", "phone")]:
    print(f"{a} vs {b}: {cos(a, b):.2f}")` },
    library: { why: 'Skip-gram with negative sampling, trained with NumPy gradient steps.', src: `import numpy as np

rng = np.random.default_rng(0)
sentences = ["cotton saree with zari border", "cotton sari with zari border", "silk saree with gold border",
             "silk sari with gold border", "cotton kurta for office wear", "linen kurta for office wear",
             "phone charger fast delivery", "phone cover fast delivery", "mobile cover fast delivery", "mobile charger fast delivery"] * 30
tokens = [s.split() for s in sentences]
words = sorted({w for t in tokens for w in t}); ix = {w: i for i, w in enumerate(words)}
pairs = [(ix[t[i]], ix[t[j]]) for t in tokens for i in range(len(t)) for j in range(max(0, i - 2), min(len(t), i + 3)) if i != j]
V, D = len(words), 8
W_in, W_out = rng.normal(0, 0.1, (V, D)), rng.normal(0, 0.1, (V, D))
sig = lambda x: 1 / (1 + np.exp(-x))
for epoch in range(15):
    for w, c in rng.permutation(pairs):
        negs = rng.integers(0, V, 3)
        for ctx, label in [(c, 1)] + [(n, 0) for n in negs]:
            g = sig(W_in[w] @ W_out[ctx]) - label         # gradient of the logistic loss
            W_in[w], W_out[ctx] = W_in[w] - 0.05 * g * W_out[ctx], W_out[ctx] - 0.05 * g * W_in[w]
E = W_in / np.linalg.norm(W_in, axis=1, keepdims=True)
cos = lambda a, b: float(E[ix[a]] @ E[ix[b]])
print(f"saree vs sari  {cos('saree', 'sari'):.2f}")
print(f"saree vs kurta {cos('saree', 'kurta'):.2f}")
print(f"saree vs phone {cos('saree', 'phone'):.2f}")` },
    prod: { colab: true, why: 'Skip-gram with negative sampling in PyTorch, the way word2vec-style models are trained at scale.', src: `import torch
from torch import nn

torch.manual_seed(0)
sentences = ["cotton saree with zari border", "cotton sari with zari border", "silk saree with gold border",
             "silk sari with gold border", "cotton kurta for office wear", "linen kurta for office wear",
             "phone charger fast delivery", "phone cover fast delivery", "mobile cover fast delivery", "mobile charger fast delivery"] * 50
tokens = [s.split() for s in sentences]
words = sorted({w for t in tokens for w in t}); ix = {w: i for i, w in enumerate(words)}
pairs = torch.tensor([(ix[t[i]], ix[t[j]]) for t in tokens for i in range(len(t))
                      for j in range(max(0, i - 2), min(len(t), i + 3)) if i != j])
emb_in, emb_out = nn.Embedding(len(words), 16), nn.Embedding(len(words), 16)
opt = torch.optim.Adam(list(emb_in.parameters()) + list(emb_out.parameters()), lr=0.02)
for epoch in range(30):
    for batch in pairs[torch.randperm(len(pairs))].split(256):
        w, c = batch[:, 0], batch[:, 1]
        neg = torch.randint(0, len(words), (len(w), 5))
        pos = (emb_in(w) * emb_out(c)).sum(-1)
        negs = (emb_in(w)[:, None] * emb_out(neg)).sum(-1)
        loss = -(nn.functional.logsigmoid(pos).mean() + nn.functional.logsigmoid(-negs).mean())
        opt.zero_grad(); loss.backward(); opt.step()
E = nn.functional.normalize(emb_in.weight.detach(), dim=1)
for a, b in [("saree", "sari"), ("saree", "kurta"), ("saree", "phone")]:
    print(f"{a} vs {b}: {(E[ix[a]] @ E[ix[b]]).item():.2f}")` },
  },
  industry: {
    when: ['Features for small models and search when transformers are too expensive.', 'Product or item embeddings from co-occurrence (items bought together).', 'Understanding where modern embeddings came from.'],
    baseline: 'For text meaning today, start with a pretrained sentence-embedding model (P3.07); use word2vec-style training for items such as products in shopping sessions.',
    tools: ['gensim Word2Vec and FastText', 'PyTorch for custom item embeddings'],
    tradeoffs: ['Static embeddings are tiny and fast but blind to context.', 'FastText adds subword pieces, handling misspellings and new words better.'],
    failures: ['Expecting one vector to capture several meanings of a word.', 'Training on too little text: vectors are noisy.', 'Embeddings learning social biases from the training text.'],
    shopsense: 'ShopSense trains item2vec on shopping sessions (products viewed together) for "similar products"; it is the same skip-gram idea applied to product IDs.',
    interview: [
      ['What does word2vec learn from?', 'Word co-occurrence: it predicts neighbouring words, so words with similar contexts get similar vectors.'],
      ['Limitation of static embeddings?', 'One vector per word regardless of context, so different senses of a word are mixed together.'],
    ],
  },
  quiz: [
    { q: 'Word2vec learns from…', opts: ['Dictionary definitions', 'Neighbouring words', 'Spelling', 'Labels'], a: 1, why: 'Distributional hypothesis.' },
    { q: 'Skip-gram predicts…', opts: ['The word from its spelling', 'Context words from a word', 'The next sentence', 'Sentiment'], a: 1, why: 'Word → neighbours.' },
    { q: 'cos([0.8, 0.3], [0.7, 0.4]) is about…', opts: ['0.14', '0.5', '0.99', '−1'], a: 2, why: 'Nearly the same direction.' },
    { q: 'Negative sampling…', opts: ['Removes negative reviews', 'Pushes random word pairs apart instead of a full softmax', 'Adds noise to labels', 'Deletes rare words'], a: 1, why: 'Cheap training.' },
    { q: 'A limit of static embeddings?', opts: ['Too large', 'One vector for all senses of a word', 'Cannot be compared', 'Need labels'], a: 1, why: 'No context.' },
  ],
  exercise: {
    task: ['Write <code>context_pairs(tokens, window)</code> returning a list of (word, context) pairs within the window on each side.'],
    starter: `def context_pairs(tokens, window=1):
    pass


print(context_pairs(["cotton", "saree", "for"], 1))`,
    check: `assert context_pairs(["cotton", "saree", "for"], 1) == [("cotton", "saree"), ("saree", "cotton"), ("saree", "for"), ("for", "saree")]
assert len(context_pairs(["a", "b", "c", "d"], 2)) == 10`,
    solution: `def context_pairs(tokens, window=1):
    pairs = []
    for i, w in enumerate(tokens):
        for j in range(max(0, i - window), min(len(tokens), i + window + 1)):
            if j != i:
                pairs.append((w, tokens[j]))
    return pairs


print(context_pairs(["cotton", "saree", "for"], 1))`,
    hint: 'For each position, loop over the positions within the window, skipping the word itself.',
  },
};

// ===================================================================== P3.06
const l06 = {
  id: 'p3-06', title: 'Embeddings in LLMs', time: '35 minutes',
  sub: 'Every transformer starts by looking up a vector for each token in an embedding table. As the vectors pass through attention layers, they absorb context, so the same word ends up with different vectors in different sentences.',
  plain: 'An LLM has a giant table: one row of numbers per token. Reading "light pink saree", it fetches the rows for "light", "pink" and "saree". Then each layer lets the words look at each other, so "light" picks up the meaning "pale" from "pink". The vectors coming out are contextual embeddings.',
  terms: [
    ['Embedding table', 'A matrix with one learned row per vocabulary token: vocab size × embedding size.'],
    ['Lookup', 'Fetching the row for a token ID; the same as multiplying a one-hot vector by the table.'],
    ['Contextual embedding', 'A token’s vector after the transformer layers, which depends on the surrounding words.'],
    ['Hidden size', 'The length of each token vector inside the model, such as 768.'],
    ['Weight tying', 'Reusing the embedding table as the output layer that scores the next token.'],
  ],
  learn: ['Explain the embedding lookup as a matrix operation', 'Count the parameters in an embedding table', 'Show that contextual embeddings differ for the same word in different sentences'],
  legend: [[SIGNAL, 'token ID'], [MODEL, 'embedding table'], [DATA, 'token vector'], [GOOD, 'contextual vector']],
  steps: [
    {
      t: 'One row per token', b: ['The embedding table has one row per token: 50,000 rows × 768 numbers in a GPT-2-sized model, about 38 million parameters.', 'These numbers start random and are learned during training.'],
      n: 'The table is a big learned matrix.',
      s: { tab: B('embedding table\n50,000 × 768', 2.0, 0, { c: 'violet', w: 3.4, d: 2.6, h: 0.5, fs: 10.5 }) },
    },
    {
      t: 'Look up the rows', b: ['Token IDs [6, 4, 5] for "lovely silk saree" select rows 6, 4 and 5. The result is a 3 × 768 matrix: one vector per token.', 'Mathematically this is one-hot × table, but libraries just index the row.'],
      n: 'Amber tiles: token IDs. Blue: the vectors fetched.',
      s: { ...row('id', ['6', '4', '5'], { x: -2.4, y: -1.6, dx: 0, dy: 1.9, c: 'amber', w: 1.0, d: 1.0, top: 1, fs: 12 }), ...row('v', ['lovely', 'silk', 'saree'], { x: 6.4, y: -1.6, dx: 0, dy: 1.9, c: 'blue', w: 2.2, d: 1.0, top: 1, fs: 11 }) },
      l: { a: L('id0', 'tab', { flow: 1 }), b: L('tab', 'v1', { flow: 1 }) },
    },
    {
      t: 'Layers add context', b: ['Each transformer layer mixes information between the tokens (attention, P3.09). After 12 layers, "light" in "light pink" carries "pale"; in "light cotton" it carries "not heavy".', 'These outputs are contextual embeddings.'],
      n: 'Same input word, different output vectors.',
      clear: true,
      s: { a: Tl('"light" in\nlight pink', 0, 0, { top: 1, c: 'blue', w: 2.6, d: 1.6, fs: 11 }), b2: Tl('"light" in\nlight cotton', 0, 3.4, { top: 1, c: 'blue', w: 2.6, d: 1.6, fs: 11 }), m: B('12 layers', 3.8, 1.7, { c: 'violet', w: 1.8, d: 1.6, h: 1.2, fs: 10 }), oa: Tl('pale', 7.2, 0, { top: 1, c: 'green', w: 1.8, d: 1.4, fs: 11 }), ob: Tl('not heavy', 7.2, 3.4, { top: 1, c: 'green', w: 2.2, d: 1.4, fs: 11 }) },
      l: { a: L('a', 'm', { flow: 1 }), b: L('b2', 'm', { flow: 1 }), c: L('m', 'oa', { flow: 1 }), d: L('m', 'ob', { flow: 1 }) },
    },
    {
      t: 'Using embeddings', b: ['Average or pool the contextual vectors to get one vector per review or query. Sentence-embedding models are trained so that similar meanings give close vectors.', 'This powers semantic search, clustering and duplicate detection (P3.07, Phase 5).'],
      n: 'One vector per text, comparable with cosine similarity.',
      clear: true,
      s: { q: Tl('"light pink\nsaree"', 0, 0, { top: 1, c: 'blue', w: 2.4, d: 1.6, fs: 11 }), e: B('embedding\nmodel', 3.4, 0, { c: 'violet', w: 1.8, d: 1.4, h: 0.8, fs: 10 }), v: Tl('one vector\n384 numbers', 6.8, 0, { top: 1, c: 'green', w: 2.6, d: 1.6, fs: 11 }) },
      l: { a: L('q', 'e', { flow: 1 }), b: L('e', 'v', { flow: 1 }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Lookup as a matrix product', f: 'x = onehot(id) · E        E has shape (vocab, d)\n= E[id]                 just row id of E' },
      { h: 'Parameters', f: 'embedding parameters = vocab × d        50,257 × 768 ≈ 38.6M' },
      { h: 'Mean pooling with a mask', f: 'sentence = Σᵢ maskᵢ · hᵢ / Σᵢ maskᵢ', p: 'hᵢ are the contextual vectors; the mask removes padding (P3.04).' },
    ],
    example: {
      intro: 'Vocabulary 5, d = 3, and E row 2 = [0.4, −0.1, 0.7].',
      steps: ['One-hot for ID 2: [0, 0, 1, 0, 0].', 'one-hot · E picks row 2: <b>[0.4, −0.1, 0.7]</b>.', 'A real table: 50,257 × 768 = <b>38.6 million</b> numbers.', 'With weight tying, the same matrix scores the next token, saving another 38.6M.'],
    },
  },
  code: {
    scratch: { why: 'The embedding lookup as one-hot times a matrix, and as plain indexing.', src: `import numpy as np

rng = np.random.default_rng(0)
vocab = ["[PAD]", "lovely", "silk", "saree", "phone"]
E = np.round(rng.normal(size=(len(vocab), 3)), 2)        # 5 tokens x 3 numbers
ids = [1, 2, 3]                                           # "lovely silk saree"
onehot = np.eye(len(vocab))[ids]
print("one-hot @ E:\\n", onehot @ E)
print("E[ids] gives the same:", np.allclose(onehot @ E, E[ids]))
print("parameters in a GPT-2 sized table:", f"{50_257 * 768:,}")` },
    library: { why: 'Contextual vectors from a toy one-layer attention mixer: the same word, different neighbours, different output.', src: `import numpy as np

rng = np.random.default_rng(1)
vocab = {"light": 0, "pink": 1, "cotton": 2, "saree": 3}
E = rng.normal(size=(4, 8))


def contextual(words):
    X = E[[vocab[w] for w in words]]
    scores = X @ X.T / np.sqrt(X.shape[1])                 # every word looks at every word (P3.09)
    A = np.exp(scores - scores.max(1, keepdims=True)); A /= A.sum(1, keepdims=True)
    return A @ X


a = contextual(["light", "pink", "saree"])[0]
b = contextual(["light", "cotton", "saree"])[0]
cos = a @ b / (np.linalg.norm(a) * np.linalg.norm(b))
print("static vector of 'light' is identical in both sentences:", True)
print(f"contextual vectors of 'light' differ: cosine {cos:.2f}")` },
    prod: { colab: true, why: 'A BERT-style encoder from Hugging Face: the embedding table, contextual outputs and mean pooling. Built from a config, so it runs offline; use from_pretrained in Colab for meaningful vectors.', src: `import torch
from transformers import BertConfig, BertModel

torch.manual_seed(0)
config = BertConfig(vocab_size=1000, hidden_size=64, num_hidden_layers=2, num_attention_heads=4, intermediate_size=128)
model = BertModel(config).eval()                 # in Colab: BertModel.from_pretrained("bert-base-uncased")
print("embedding table:", tuple(model.embeddings.word_embeddings.weight.shape))

LIGHT, PINK, COTTON, SAREE = 10, 20, 30, 40      # pretend token IDs
batch = torch.tensor([[LIGHT, PINK, SAREE, 0], [LIGHT, COTTON, SAREE, 0]])
mask = torch.tensor([[1, 1, 1, 0], [1, 1, 1, 0]])
with torch.no_grad():
    h = model(input_ids=batch, attention_mask=mask).last_hidden_state
print("contextual output:", tuple(h.shape), "(batch, tokens, hidden)")
print("'light' vectors identical?", torch.allclose(h[0, 0], h[1, 0]), "- context changed them")
sentence = (h * mask[..., None]).sum(1) / mask.sum(1, keepdim=True)
print("one vector per text after mean pooling:", tuple(sentence.shape))` },
  },
  industry: {
    when: ['Semantic search, recommendations, clustering and deduplication of text.', 'Features for downstream classifiers.'],
    baseline: 'A pretrained sentence-embedding model (for example from the sentence-transformers family) with mean pooling and cosine similarity.',
    tools: ['Hugging Face transformers and sentence-transformers', 'Hosted embedding APIs', 'Vector databases (Phase 5)'],
    tradeoffs: ['Bigger embedding models are more accurate but slower and need more storage per vector.', 'Multilingual models handle Tamil and Hindi but can be weaker on English-only benchmarks.'],
    failures: ['Averaging padding tokens into the sentence vector.', 'Mixing vectors from two different embedding models.', 'Using the [CLS] vector of a model not trained to make it meaningful.'],
    shopsense: 'ShopSense embeds every listing title and description once, and every query at search time, comparing them with cosine similarity (Phase 3 project).',
    interview: [
      ['What is the difference between static and contextual embeddings?', 'Static embeddings give each word one vector; contextual embeddings come from transformer layers and depend on the surrounding words.'],
      ['How do you get one vector for a sentence?', 'Pool token vectors, usually a masked mean, using a model trained for sentence similarity.'],
    ],
  },
  quiz: [
    { q: 'An embedding lookup is equivalent to…', opts: ['Softmax', 'One-hot vector times the embedding matrix', 'Attention', 'Tokenization'], a: 1, why: 'Selects one row.' },
    { q: 'Parameters in a 50,000 × 768 table?', opts: ['50,768', '38.4M', '768', '50M'], a: 1, why: '50,000 × 768.' },
    { q: 'Contextual embeddings depend on…', opts: ['Only the token ID', 'The surrounding words', 'The font', 'The batch size'], a: 1, why: 'Attention mixes context.' },
    { q: 'Mean pooling should ignore…', opts: ['The first token', 'Padding tokens', 'Nouns', 'The last layer'], a: 1, why: 'Use the attention mask.' },
    { q: 'Weight tying reuses the embedding table as…', opts: ['The tokenizer', 'The output layer that scores next tokens', 'The optimizer', 'The attention mask'], a: 1, why: 'Saves parameters.' },
  ],
  exercise: {
    task: ['Write <code>mean_pool(vectors, mask)</code>: vectors is a list of equal-length lists, mask a list of 0/1; return the average of the vectors where mask is 1.'],
    starter: `def mean_pool(vectors, mask):
    pass


print(mean_pool([[1, 2], [3, 4], [9, 9]], [1, 1, 0]))`,
    check: `assert mean_pool([[1, 2], [3, 4], [9, 9]], [1, 1, 0]) == [2.0, 3.0]
assert mean_pool([[2, 4]], [1]) == [2.0, 4.0]`,
    solution: `def mean_pool(vectors, mask):
    kept = [v for v, m in zip(vectors, mask) if m]
    return [sum(col) / len(kept) for col in zip(*kept)]


print(mean_pool([[1, 2], [3, 4], [9, 9]], [1, 1, 0]))`,
    hint: 'Keep the vectors whose mask is 1, then average each column with zip(*kept).',
  },
};

// ===================================================================== P3.07
const l07 = {
  id: 'p3-07', title: 'Measuring similarity', time: '35 minutes',
  sub: 'Search, recommendations and duplicate detection all ask the same question: how close are two vectors? Cosine similarity, dot product and Euclidean distance answer it in slightly different ways, and you measure search quality with recall at k.',
  plain: 'Once every listing and every query is a vector, finding good matches means finding the closest vectors. Cosine similarity checks whether two vectors point the same way. To know if search works, take queries where you know the right listings and check how often they appear in the top results.',
  terms: [
    ['Cosine similarity', 'The cosine of the angle between two vectors: 1 same direction, 0 unrelated.'],
    ['Dot product', 'Sum of element-wise products; equals cosine when vectors have length 1.'],
    ['Euclidean distance', 'Straight-line distance between two points.'],
    ['Top-k retrieval', 'Return the k items most similar to the query.'],
    ['Recall at k', 'The share of the relevant items that appear in the top k results.'],
  ],
  learn: ['Compute cosine, dot product and Euclidean distance and know when they agree', 'Retrieve the top-k listings for a query', 'Evaluate search with recall at k and MRR'],
  legend: [[DATA, 'listing'], [SIGNAL, 'query'], [GOOD, 'relevant result'], [BAD, 'irrelevant result']],
  steps: [
    {
      t: 'Three ways to measure closeness', b: ['<b>Cosine:</b> the angle only, ignoring length. <b>Dot product:</b> angle and length together. <b>Euclidean:</b> straight-line distance.', 'If all vectors are normalised to length 1, all three give the same ranking.'],
      n: 'Normalise once, then use the cheap dot product.',
      s: mg(row('m', ['cosine:\nangle', 'dot product:\nangle × length', 'Euclidean:\ndistance'], { x: 0, y: 0, dx: 0, dy: 2.7, c: 'violet', w: 3.2, d: 1.8, top: 1, fs: 11 }), {}),
    },
    {
      t: 'Find the nearest listings', b: ['Priya searches "pink silk saree for wedding". Compare the query vector with every listing vector and keep the 3 most similar.', 'With millions of listings, an approximate index finds them in milliseconds (Phase 5).'],
      n: 'Amber: the query. Green: the top 3.',
      clear: true,
      s: { q: O(2.0, 1.0, { r: 0.35, c: 'amber', sub: 'query' }), a: O(1.4, 0.2, { r: 0.28, c: 'green' }), b2: O(2.8, 0.6, { r: 0.28, c: 'green' }), c: O(3.4, 1.8, { r: 0.28, c: 'green' }), d: O(5.4, 0.0, { r: 0.28, c: 'blue' }), e: O(5.8, 2.2, { r: 0.28, c: 'blue' }), f: O(-1.2, 3.0, { r: 0.28, c: 'blue' }) },
    },
    {
      t: 'Recall at k', b: ['For a test query, 4 listings are known to be relevant. The top 5 results contain 3 of them: recall@5 = 3 / 4 = <b>0.75</b>.', 'Average over hundreds of real queries with known good results.'],
      n: 'Green: relevant results in the top 5. Coral: irrelevant.',
      clear: true,
      s: mg(row('r', ['1 ✓', '2 ✗', '3 ✓', '4 ✓', '5 ✗'], { x: 0, y: 0, dx: 1.8, c: 'green', w: 1.4, d: 1.4, top: 1, fs: 12 }), { r1: { c: 'coral' }, r4: { c: 'coral' } }),
    },
    {
      t: 'MRR: how high is the first good result?', b: ['Mean reciprocal rank: if the first relevant result is at position 1, score 1; at position 3, score 1/3. Average over queries.', 'Shoppers rarely scroll, so the top positions matter most.'],
      n: 'Keyword search and embedding search can be compared on the same test queries (Phase 3 project).',
      s: { r0: { t: '1 ✓\n1/1' } },
    },
  ],
  math: {
    blocks: [
      { h: 'Cosine similarity', f: 'cos(a, b) = a · b / (‖a‖ ‖b‖)' },
      { h: 'Equivalence for unit vectors', f: '‖a − b‖² = ‖a‖² + ‖b‖² − 2 a·b = 2 − 2 cos(a, b)', p: 'So ranking by smallest distance equals ranking by largest cosine.' },
      { h: 'Search metrics', f: 'recall@k = |relevant ∩ top k| / |relevant|\nMRR = mean over queries of 1 / rank of the first relevant result' },
    ],
    example: {
      intro: 'Three queries; their first relevant results are at ranks 1, 3 and 2.',
      steps: ['Reciprocal ranks: 1, 1/3, 1/2.', 'MRR = (1 + 0.333 + 0.5) / 3 = <b>0.61</b>.', 'For unit vectors with cos = 0.9: distance² = 2 − 1.8 = 0.2, distance = 0.45.'],
    },
  },
  code: {
    scratch: { why: 'Cosine, dot product and distance by hand, and the unit-vector equivalence.', src: `from math import sqrt

a, b = [3, 4], [6, 8]          # same direction, different length
c = [4, -3]                     # at right angles to a

dot = lambda u, v: sum(x * y for x, y in zip(u, v))
norm = lambda u: sqrt(dot(u, u))
cos = lambda u, v: dot(u, v) / (norm(u) * norm(v))
dist = lambda u, v: sqrt(sum((x - y) ** 2 for x, y in zip(u, v)))

print(f"a, b: cosine {cos(a, b):.2f}, dot {dot(a, b)}, distance {dist(a, b):.1f}")
print(f"a, c: cosine {cos(a, c):.2f}, dot {dot(a, c)}, distance {dist(a, c):.1f}")
unit = lambda u: [x / norm(u) for x in u]
ua, uc = unit(a), unit(c)
print(f"unit vectors: distance^2 {dist(ua, uc) ** 2:.2f} = 2 - 2*cos = {2 - 2 * cos(a, c):.2f}")` },
    library: { why: 'Top-k search over listings with TF-IDF vectors and cosine similarity.', src: `from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

listings = ["pink silk saree with gold zari border", "cotton bedsheet with floral print", "pink cotton kurta for office",
            "red bridal silk saree for wedding", "silk saree in soft pink for festivals", "phone cover with pink flowers"]
vec = TfidfVectorizer().fit(listings)
L = vec.transform(listings)
for query in ["pink silk saree for wedding", "bridal saree"]:
    sims = cosine_similarity(vec.transform([query]), L)[0]
    top = sims.argsort()[::-1][:3]
    print(f"{query!r}")
    for i in top:
        print(f"   {sims[i]:.2f}  {listings[i]}")` },
    prod: { why: 'Evaluate a search system with recall@k and MRR over a set of test queries.', src: `import numpy as np

# For each test query: the ranked list of listing IDs returned, and the set of IDs known to be relevant.
results = {
    "pink silk saree":      ([12, 40, 7, 3, 99], {12, 7, 3, 55}),
    "cotton bedsheet king": ([8, 21, 64, 2, 5], {64, 5}),
    "bridal red saree":     ([33, 18, 41, 90, 6], {41}),
    "kurta for office":     ([71, 72, 9, 14, 30], {13}),
}


def recall_at_k(ranked, relevant, k):
    return len(set(ranked[:k]) & relevant) / len(relevant)


def reciprocal_rank(ranked, relevant):
    return next((1 / (i + 1) for i, x in enumerate(ranked) if x in relevant), 0.0)


for k in (1, 3, 5):
    print(f"recall@{k}: {np.mean([recall_at_k(r, rel, k) for r, rel in results.values()]):.2f}")
print(f"MRR: {np.mean([reciprocal_rank(r, rel) for r, rel in results.values()]):.2f}")
print("queries with no relevant result in the top 5:", [q for q, (r, rel) in results.items() if not set(r) & rel])` },
  },
  industry: {
    when: ['Semantic search and "similar products".', 'Deduplication and clustering.', 'Evaluating retrieval for RAG (Phase 5).'],
    baseline: 'Normalised embeddings with dot product, evaluated by recall@k and MRR on a few hundred labelled queries.',
    tools: ['NumPy and scikit-learn for small sets', 'FAISS, vector databases for millions of vectors'],
    tradeoffs: ['Exact search is accurate but slow at scale; approximate indexes trade a little recall for speed.', 'Recall@k says if good items are found; MRR says how high they appear.'],
    failures: ['Comparing unnormalised vectors with dot products and favouring long documents.', 'Evaluating on a handful of hand-picked queries.', 'No "no result" handling: some queries have no good match.'],
    shopsense: 'ShopSense keeps 400 real queries with known relevant listings and reports recall@10 and MRR for every search change (Phase 3 project).',
    interview: [
      ['When do cosine and Euclidean distance give the same ranking?', 'When vectors are normalised to unit length, since distance² = 2 − 2·cosine.'],
      ['How do you evaluate a search system offline?', 'With labelled queries and relevant items, using recall@k, MRR or nDCG on the ranked results.'],
    ],
  },
  quiz: [
    { q: 'Cosine of [3, 4] and [6, 8]?', opts: ['0', '0.5', '1', '2'], a: 2, why: 'Same direction.' },
    { q: 'For unit vectors, Euclidean distance² equals…', opts: ['cos', '2 − 2 cos', '1 − cos', 'cos²'], a: 1, why: 'Expand the square.' },
    { q: '4 relevant items, 3 in the top 5. recall@5?', opts: ['0.6', '0.75', '0.8', '1'], a: 1, why: '3 / 4.' },
    { q: 'First relevant results at ranks 1, 3, 2. MRR?', opts: ['0.5', '0.61', '2', '0.33'], a: 1, why: '(1 + 1/3 + 1/2) / 3.' },
    { q: 'Dot product on unnormalised vectors tends to favour…', opts: ['Short texts', 'Vectors with large length', 'Random items', 'Exact matches only'], a: 1, why: 'Length inflates the score.' },
  ],
  exercise: {
    task: ['Write <code>recall_at_k(ranked, relevant, k)</code> and <code>mrr(runs)</code>, where runs is a list of (ranked, relevant) pairs.'],
    starter: `def recall_at_k(ranked, relevant, k):
    pass


def mrr(runs):
    pass


print(recall_at_k([1, 2, 3], {1, 3, 9}, 2), mrr([([5, 1], {1}), ([2], {2})]))`,
    check: `assert recall_at_k([1, 2, 3], {1, 3, 9}, 2) == 1 / 3
assert recall_at_k([1, 2, 3], {1, 3}, 3) == 1
assert mrr([([5, 1], {1}), ([2], {2})]) == 0.75 and mrr([([4], {1})]) == 0`,
    solution: `def recall_at_k(ranked, relevant, k):
    return len(set(ranked[:k]) & set(relevant)) / len(relevant)


def mrr(runs):
    total = 0.0
    for ranked, relevant in runs:
        total += next((1 / (i + 1) for i, x in enumerate(ranked) if x in relevant), 0.0)
    return total / len(runs)


print(recall_at_k([1, 2, 3], {1, 3, 9}, 2), mrr([([5, 1], {1}), ([2], {2})]))`,
    hint: 'Recall uses a set intersection; MRR finds the first relevant position with enumerate.',
  },
};

// ===================================================================== P3.08
const l08 = {
  id: 'p3-08', title: 'Why transformers won', time: '30 minutes',
  sub: 'RNNs read text one word at a time, so they are slow to train and forget distant words. Attention lets every word look at every other word directly and in parallel. That is why transformers replaced RNNs for language.',
  plain: 'An RNN reads a review like a person with a short memory reading one word at a time: by the end, the start has faded, and nobody else can help read in parallel. A transformer gives every word a direct line to every other word, and all the lines are computed at once on a GPU.',
  terms: [
    ['Sequential computation', 'Each step must wait for the previous one, as in an RNN.'],
    ['Parallel computation', 'Many steps computed at once, as in attention over all positions.'],
    ['Path length', 'How many steps information must travel between two words.'],
    ['Attention', 'A mechanism that lets each position take a weighted mix of all positions.'],
    ['Quadratic cost', 'Attention compares every pair of tokens, so cost grows with length².'],
  ],
  learn: ['Compare RNNs and attention on speed, memory and path length', 'Explain why attention parallelises on GPUs', 'Explain the cost of attention for long texts'],
  legend: [[DATA, 'token'], [BAD, 'sequential step'], [GOOD, 'direct link'], [MODEL, 'layer']],
  steps: [
    {
      t: 'RNNs: one word at a time', b: ['To read word 100, an RNN must first process words 1 to 99, in order. Training cannot use a GPU’s thousands of cores in parallel along the sequence.', 'Information from word 1 must survive 99 updates to reach word 100 (P2.20).'],
      n: 'Coral arrows: steps that must happen one after another.',
      s: mg(row('h', ['w1', 'w2', 'w3', 'w4', 'w5'], { x: 0, y: 0, dx: 2.6, c: 'blue', w: 1.4, d: 1.2, top: 1, fs: 11 }), {}),
      l: { a: L('h0', 'h1', { flow: 1, c: 'coral' }), b: L('h1', 'h2', { flow: 1, c: 'coral' }), c: L('h2', 'h3', { flow: 1, c: 'coral' }), d: L('h3', 'h4', { flow: 1, c: 'coral' }) },
    },
    {
      t: 'Attention: everyone sees everyone', b: ['In a transformer layer, every word computes a weighted mix of all words at once. Word 100 reaches word 1 in a single step.', 'All positions are computed together as matrix multiplications, exactly what GPUs are built for.'],
      n: 'Green links: direct connections from word 5 to every earlier word, all computed at the same time.',
      s: { h4: { x: 5.2, y: 3.6 } },
      l: { a: null, b: null, c: null, d: null, e: L('h4', 'h0', { c: 'green' }), f: L('h4', 'h1', { c: 'green' }), g: L('h4', 'h2', { c: 'green' }), h: L('h4', 'h3', { c: 'green' }) },
    },
    {
      t: 'Scale followed', b: ['Parallel training on GPUs made it practical to train on huge text collections. Bigger transformers kept getting better (scaling laws, Phase 4).', 'BERT (2018) and GPT models are transformers; so are today’s LLMs.'],
      n: 'Bars: words processed per second in training, illustrative.',
      clear: true,
      s: mg(bars('sp', [0.8, 3.0], { x: 0, y: 0, dx: 0, dy: -1.8, w: 1.0, d: 1.0, c: 'green', labels: ['RNN', 'transformer'] }), { sp0: { c: 'coral' } }),
    },
    {
      t: 'The price: length squared', b: ['Comparing every pair of tokens costs n² work. Doubling a review from 512 to 1,024 tokens makes attention 4× more expensive.', 'Long-context models use tricks (efficient attention kernels, caching, Phase 4) to manage this.'],
      n: 'Cost grows much faster than length.',
      warn: true,
      clear: true,
      s: mg(bars('c', [0.25, 1.0, 4.0].map((v) => v * 0.7), { x: 0, y: 0, dx: 0, dy: -1.6, w: 0.9, d: 0.9, c: 'amber', labels: ['256', '512', '1,024'] }), { c2: { c: 'coral' } }),
    },
  ],
  math: {
    blocks: [
      { h: 'Comparison per layer (n tokens, d hidden size)', f: '            work         sequential steps   path length\nRNN         n · d²       n                  n\nattention   n² · d       1                  1' },
      { h: 'Attention matrix', f: 'scores = Q Kᵀ        shape (n, n)', p: 'n² entries: one for every pair of tokens.' },
    ],
    example: {
      intro: 'A review of 512 tokens with hidden size 768.',
      steps: ['RNN: 512 steps that must run one after another.', 'Attention: one parallel step, with a 512 × 512 = 262,144-entry score matrix per head.', 'At 1,024 tokens: 1,048,576 entries, <b>4×</b> as many.', 'Path between token 1 and token 512: 511 steps for an RNN, 1 for attention.'],
    },
  },
  code: {
    scratch: { why: 'Counting sequential steps, path lengths and attention entries as text gets longer.', src: `for n in [64, 512, 1024, 4096]:
    print(f"{n:5d} tokens | RNN: {n} steps in a row, path {n - 1} | attention: 1 parallel step, path 1, {n * n:,} scores per head")` },
    library: { why: 'The same outputs computed two ways: an RNN needs a loop of dependent steps; attention is one matrix product.', src: `import numpy as np

rng = np.random.default_rng(0)
n, d = 6, 4
X = rng.normal(size=(n, d)); W = rng.normal(size=(d, d)) * 0.5

h, rnn_out, steps = np.zeros(d), [], 0
for t in range(n):                        # step t cannot start until step t-1 has finished
    h = np.tanh(X[t] @ W + h @ W); rnn_out.append(h); steps += 1

scores = X @ X.T / np.sqrt(d)             # every pair at once: no step waits for another
A = np.exp(scores - scores.max(1, keepdims=True)); A /= A.sum(1, keepdims=True)
attn_out = A @ X
print(f"RNN: {steps} dependent steps -> outputs {np.array(rnn_out).shape}")
print(f"attention: 1 matrix product -> outputs {attn_out.shape}")
print("work: RNN about n*d*d =", n * d * d, "multiplications; attention about n*n*d =", n * n * d)
print("attention does more arithmetic, but all of it can run at the same time on a GPU")` },
    prod: { colab: true, why: 'Path length in practice: how much the last output depends on the first word, for an LSTM and a transformer layer (gradient size).', src: `import torch
from torch import nn

torch.manual_seed(0)
n, d = 256, 64
lstm = nn.LSTM(d, d, batch_first=True)
enc = nn.TransformerEncoderLayer(d, nhead=4, dim_feedforward=128, batch_first=True, dropout=0.0)
probe = torch.linspace(-1, 1, d)
for name, layer in [("LSTM", lambda t: lstm(t)[0]), ("transformer layer", enc)]:
    x = torch.randn(1, n, d, requires_grad=True)
    (layer(x)[0, -1] * probe).sum().backward()          # how does the last output change with each input word?
    g = x.grad[0].norm(dim=1)
    print(f"{name:18s} influence of word 1: {g[0].item():.1e}   word 128: {g[n // 2].item():.1e}   word 256: {g[-1].item():.1e}")
print("the LSTM's link to distant words has vanished; attention keeps a direct path to every word")` },
  },
  industry: {
    when: ['Almost every modern language task uses transformers.', 'RNNs survive in small streaming or on-device models.'],
    baseline: 'A pretrained transformer for text; consider the sequence length and n² cost when choosing a context size.',
    tools: ['Hugging Face transformers', 'PyTorch scaled_dot_product_attention (fast kernels)'],
    tradeoffs: ['Transformers train fast in parallel but cost n² in memory for long inputs.', 'RNNs use constant memory per step but train slowly and forget.'],
    failures: ['Padding everything to a huge length and paying the n² cost for nothing.', 'Assuming a longer context window is always used well by the model.'],
    shopsense: 'ShopSense’s review classifier moved from an LSTM to a small transformer: training went from hours to minutes and accuracy on long reviews improved.',
    interview: [
      ['Why did transformers replace RNNs?', 'Attention connects all positions directly and computes them in parallel, so training scales on GPUs and long-range dependencies are easier to learn.'],
      ['What is the main cost of attention?', 'Quadratic time and memory in sequence length, because every pair of tokens is compared.'],
    ],
  },
  quiz: [
    { q: 'Sequential steps for an RNN over 512 tokens?', opts: ['1', '512', '262,144', '9'], a: 1, why: 'One per token.' },
    { q: 'Path length between distant tokens in attention?', opts: ['n', '1', 'log n', 'n²'], a: 1, why: 'Direct link.' },
    { q: 'Doubling length makes attention scores…', opts: ['2× more', '4× more', 'The same', 'Half'], a: 1, why: 'n².' },
    { q: 'Why do transformers suit GPUs?', opts: ['They use less memory', 'Their work is large parallel matrix multiplications', 'They have no parameters', 'They skip tokens'], a: 1, why: 'Parallel.' },
    { q: 'Where do RNNs still make sense?', opts: ['Large-scale pretraining', 'Small streaming or on-device models', 'Image generation', 'Never'], a: 1, why: 'Constant memory per step.' },
  ],
  exercise: {
    task: ['Write <code>attention_cost_ratio(n1, n2)</code> returning how many times more attention scores a length n2 needs than n1.'],
    starter: `def attention_cost_ratio(n1, n2):
    pass


print(attention_cost_ratio(512, 1024))`,
    check: `assert attention_cost_ratio(512, 1024) == 4
assert attention_cost_ratio(100, 300) == 9`,
    solution: `def attention_cost_ratio(n1, n2):
    return (n2 * n2) / (n1 * n1)


print(attention_cost_ratio(512, 1024))`,
    hint: 'Scores grow with length squared.',
  },
};

// ===================================================================== P3.09
const l09 = {
  id: 'p3-09', title: 'Self-attention', time: '40 minutes',
  sub: 'Self-attention lets each word build a new vector as a weighted mix of all the words in the sentence. The weights come from how well words match, so "it" can draw its meaning from "saree" several words earlier.',
  plain: 'In "The saree arrived late but it was beautiful", what is "it"? You look back and decide it is the saree. Self-attention does this for every word: it scores how relevant every other word is, turns the scores into percentages, and blends the words’ vectors using those percentages.',
  terms: [
    ['Attention score', 'How well one word matches another, from a dot product of their vectors.'],
    ['Attention weights', 'Scores turned into percentages with softmax; each row adds up to 1.'],
    ['Weighted sum', 'Each output vector is the attention-weighted average of the word vectors.'],
    ['Scaling', 'Dividing scores by √d keeps softmax from becoming too sharp.'],
    ['Self-attention', 'Attention where a sentence attends to itself.'],
  ],
  learn: ['Compute attention scores, weights and outputs for a short sentence by hand', 'Explain why scores are scaled by √d', 'Read an attention map'],
  legend: [[DATA, 'word vector'], [SIGNAL, 'attention weight'], [GOOD, 'strong attention'], [MODEL, 'output vector']],
  steps: [
    {
      t: 'Which words matter to "it"?', b: ['"saree arrived … it": to understand "it", compare its vector with every word’s vector using dot products.', 'High score: a good match. Here "saree" scores highest.'],
      n: 'Amber: scores of "it" against each word.',
      s: mg(row('w', ['saree', 'arrived', 'late', 'it'], { x: 0, y: 0, dx: 2.3, c: 'blue', w: 1.9, d: 1.3, top: 1, fs: 11 }), { w3: { hl: 1 } }),
    },
    {
      t: 'Softmax turns scores into weights', b: ['Scores [3.0, 0.5, 0.2, 1.0] become weights [0.79, 0.06, 0.05, 0.11] after softmax. They add to 1.', '"it" will be 79% "saree".'],
      n: 'Bar height: attention weight from "it" to each word.',
      clear: true,
      s: mg(bars('a', [0.79, 0.06, 0.05, 0.11].map((v) => v * 3), { x: 0, y: 0, dx: 0, dy: -1.5, w: 0.8, d: 0.8, c: 'amber', labels: ['saree', 'arrived', 'late', 'it'] }), { a0: { c: 'green' } }),
    },
    {
      t: 'Blend the vectors', b: ['The new vector for "it" = 0.79 × saree + 0.06 × arrived + 0.05 × late + 0.11 × it.', 'Every word does this at the same time, giving a new, context-aware vector for each.'],
      n: 'The output for "it" now carries the meaning of "saree".',
      clear: true,
      s: { s: Tl('0.79 × saree', 0, 0, { top: 1, c: 'green', w: 2.8, d: 1.3, fs: 11 }), r: Tl('0.21 × others', 0, 2.2, { top: 1, c: 'blue', w: 2.8, d: 1.3, fs: 11 }), o: Tl('new "it"', 4.6, 1.1, { top: 1, c: 'violet', w: 2.2, d: 1.5, fs: 11 }) },
      l: { a: L('s', 'o', { flow: 1, c: 'green' }), b: L('r', 'o', { flow: 1 }) },
    },
    {
      t: 'The attention map', b: ['Doing this for every word gives an n × n table of weights: row = the word looking, column = the word looked at.', 'Scores are divided by √d (the vector size) before softmax, so large vectors do not make the weights all-or-nothing.'],
      n: 'Darker cells: stronger attention. Each row adds to 1.',
      clear: true,
      s: Object.fromEntries([[0.7, 0.1, 0.1, 0.1], [0.3, 0.5, 0.1, 0.1], [0.2, 0.3, 0.4, 0.1], [0.79, 0.06, 0.05, 0.1]].flatMap((r, i) => r.map((v, j) => [`m${i}${j}`, Tl(v.toFixed(2), j * 1.3, i * 1.3, { top: 1, c: v > 0.5 ? 'green' : v > 0.25 ? 'amber' : 'slate', w: 1.15, d: 1.15, fs: 10 })]))),
    },
  ],
  math: {
    blocks: [
      { h: 'Self-attention (before Q, K, V projections)', f: 'scores = X Xᵀ / √d        (n × n)\nA = softmax(scores) row by row\noutput = A X               (n × d)' },
      { h: 'Why √d', f: 'for random vectors, the variance of x · y grows with d;\ndividing by √d keeps scores around the same size whatever d is' },
    ],
    example: {
      intro: 'Scores of "it" against [saree, arrived, late, it] = [3.0, 0.5, 0.2, 1.0].',
      steps: ['exp: [20.09, 1.65, 1.22, 2.72]; sum = 25.68.', 'Weights: [<b>0.78</b>, 0.06, 0.05, 0.11].', 'Output = 0.78 · v(saree) + 0.06 · v(arrived) + 0.05 · v(late) + 0.11 · v(it).', 'If v(saree) = [1, 0] and the others are [0, 1]: output ≈ [0.78, 0.22].'],
    },
  },
  code: {
    scratch: { why: 'Attention weights and the output for one word, by hand.', src: `from math import exp

words = ["saree", "arrived", "late", "it"]
vectors = {"saree": [1.0, 0.0], "arrived": [0.0, 1.0], "late": [0.0, 1.0], "it": [0.0, 1.0]}
scores = [3.0, 0.5, 0.2, 1.0]                     # "it" compared with each word
e = [exp(s) for s in scores]
weights = [x / sum(e) for x in e]
out = [sum(w * vectors[word][k] for w, word in zip(weights, words)) for k in range(2)]
for word, w in zip(words, weights):
    print(f"it -> {word:8s} {w:.2f}")
print("new vector for 'it':", [round(v, 2) for v in out])` },
    library: { why: 'Full self-attention for a sentence in NumPy, with the √d scaling.', src: `import numpy as np

rng = np.random.default_rng(0)
words = ["the", "saree", "arrived", "late", "but", "it", "was", "beautiful"]
d = 16
X = rng.normal(size=(len(words), d))
X[5] = X[1] + rng.normal(0, 0.3, d)              # make "it" resemble "saree"


def self_attention(X):
    scores = X @ X.T / np.sqrt(X.shape[1])
    A = np.exp(scores - scores.max(1, keepdims=True))
    A /= A.sum(1, keepdims=True)
    return A, A @ X


A, out = self_attention(X)
print("rows add to 1:", np.allclose(A.sum(1), 1), "| output shape:", out.shape)
top = np.argsort(-A[5])[:3]
print("'it' attends most to:", [(words[j], round(float(A[5, j]), 2)) for j in top])
print("each word matches itself best when it compares raw vectors; queries and keys (P3.10) fix this")
unscaled = np.exp(X @ X.T); unscaled /= unscaled.sum(1, keepdims=True)
print(f"largest weight without scaling {unscaled.max(1).mean():.2f} vs with scaling {A.max(1).mean():.2f}")` },
    prod: { colab: true, why: 'PyTorch’s fused scaled_dot_product_attention gives the same result as the formula.', src: `import math

import torch
import torch.nn.functional as F

torch.manual_seed(0)
X = torch.randn(1, 8, 16)                         # (batch, tokens, d)
manual = torch.softmax(X @ X.transpose(1, 2) / math.sqrt(16), dim=-1) @ X
fused = F.scaled_dot_product_attention(X, X, X)
print("same result:", torch.allclose(manual, fused, atol=1e-5), "| shape", tuple(fused.shape))
long = torch.randn(1, 2048, 64)
print("a 2,048-token sequence needs", f"{2048 * 2048:,}", "scores per head; fused kernels avoid storing them all")
print("output:", tuple(F.scaled_dot_product_attention(long, long, long).shape))` },
  },
  industry: {
    when: ['Inside every transformer layer.', 'Reading attention maps to debug, with care.'],
    baseline: 'Use the framework’s fused attention (scaled_dot_product_attention or FlashAttention) rather than writing your own.',
    tools: ['torch.nn.functional.scaled_dot_product_attention', 'FlashAttention'],
    tradeoffs: ['Fused kernels are faster and use less memory but hide intermediate weights.', 'Attention maps hint at what a model uses but are not full explanations.'],
    failures: ['Forgetting the √d scaling: softmax saturates and gradients vanish.', 'Forgetting the padding mask, so words attend to padding.', 'Treating one attention map as proof of why the model decided.'],
    shopsense: 'In ShopSense’s review model, attention from "it" and "this" lands on the product word, which is how a review like "it faded" is linked to colour quality.',
    interview: [
      ['Walk through self-attention.', 'Compute scores between all pairs of tokens, scale by √d, apply softmax row by row, and use the weights to average the token vectors.'],
      ['Why divide by √d?', 'Dot products grow with dimension; scaling keeps softmax inputs moderate so weights are not all-or-nothing and gradients flow.'],
    ],
  },
  quiz: [
    { q: 'Each row of the attention weight matrix sums to…', opts: ['0', '1', 'n', 'd'], a: 1, why: 'Softmax.' },
    { q: 'Scores [3.0, 0.5, 0.2, 1.0]: largest weight ≈', opts: ['0.25', '0.5', '0.78', '1'], a: 2, why: 'e³ / 25.68.' },
    { q: 'Self-attention output for a word is…', opts: ['Its own vector', 'A weighted average of all word vectors', 'The sum of scores', 'A label'], a: 1, why: 'Weighted blend.' },
    { q: 'Without √d scaling, large d makes softmax…', opts: ['Uniform', 'Very peaked', 'Negative', 'Undefined'], a: 1, why: 'Scores grow.' },
    { q: 'Attention matrix shape for n tokens?', opts: ['n × d', 'n × n', 'd × d', 'n'], a: 1, why: 'Every pair.' },
  ],
  exercise: {
    task: ['Write <code>attention_weights(scores)</code> returning softmax of a list of scores, and <code>attend(weights, vectors)</code> returning the weighted sum vector.'],
    starter: `from math import exp


def attention_weights(scores):
    pass


def attend(weights, vectors):
    pass


w = attention_weights([3.0, 0.5, 0.2, 1.0])
print([round(x, 2) for x in w], attend(w, [[1, 0], [0, 1], [0, 1], [0, 1]]))`,
    check: `w = attention_weights([3.0, 0.5, 0.2, 1.0])
assert abs(sum(w) - 1) < 1e-12 and abs(w[0] - 0.7823) < 1e-3
o = attend([0.5, 0.5], [[1, 0], [0, 1]])
assert o == [0.5, 0.5]`,
    solution: `from math import exp


def attention_weights(scores):
    m = max(scores)
    e = [exp(s - m) for s in scores]
    return [x / sum(e) for x in e]


def attend(weights, vectors):
    return [sum(w * v[k] for w, v in zip(weights, vectors)) for k in range(len(vectors[0]))]


w = attention_weights([3.0, 0.5, 0.2, 1.0])
print([round(x, 2) for x in w], attend(w, [[1, 0], [0, 1], [0, 1], [0, 1]]))`,
    hint: 'Subtract the maximum before exp for stability; then each output component is Σ weight × vector component.',
  },
};

export default [l01, l02, l03, l04, l05, l06, l07, l08, l09];
