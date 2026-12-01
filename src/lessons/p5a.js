import { B, Tl, T, L, Cy, row, bars, mg } from '../kit.js';
import { OFFLINE } from './p5shared.js';

const DATA = '#c4cdfb', GOOD = '#c1e4b1', BAD = '#ffc4b1', SIGNAL = '#fddf98', MODEL = '#d9cafb';

const QUIET = `import os, warnings
os.environ["HF_HUB_DISABLE_PROGRESS_BARS"] = "1"
warnings.filterwarnings("ignore")
from transformers.utils import logging
logging.set_verbosity_error()`;

// Shop text used to build tiny language models in this part.
const CORPUS = `CORPUS = """silk sarees can be exchanged within 7 days . cotton sarees can be exchanged within 15 days .
orders shipped on monday arrive by thursday . refunds take 5 to 7 working days .
the maroon silk saree has a zari border . the green cotton saree is soft and breathable .
most shops offer returns within 30 days . many shops offer returns within 30 days . returns within 30 days are common online ."""`;

// ===================================================================== P5.01
const l01 = {
  id: 'p5-01', title: 'What is an LLM?', time: '35 minutes',
  sub: 'A large language model is a program that has read a huge amount of text and learned one skill extremely well: predicting the next piece of text. Chat assistants, code helpers and writing tools are that one skill, repeated very fast and shaped by extra training. Knowing this explains both what LLMs are brilliant at and where they fail.',
  plain: 'Your phone keyboard suggests the next word as you type: after "see you" it offers "tomorrow". An LLM is the same idea grown enormous: trained on billions of pages, so it can continue not just a word but a whole answer, an email or a program. It is not looking anything up. It writes what is likely to come next, based on everything it read.',
  terms: [
    ['LLM', 'Large language model: a neural network (a transformer, P5.04) trained on vast amounts of text to predict the next token.'],
    ['Token', 'A small piece of text, often a word or part of a word; models read and write tokens (P5.03).'],
    ['Parameters', 'The learned numbers inside the model, from about 1 billion to over a trillion; more parameters can store more patterns.'],
    ['Base model', 'A model straight after reading the internet: it continues text but does not follow instructions well.'],
    ['Assistant (chat) model', 'A base model trained further to follow instructions and be helpful and safe (P5.05).'],
    ['Knowledge cutoff', 'The date the training text ends; the model knows nothing after it unless you give it the information.'],
  ],
  learn: ['Explain an LLM as a next-token predictor trained on huge amounts of text', 'Distinguish a base model from an assistant model', 'Use that idea to explain fluency, hallucinations, the knowledge cutoff and lack of memory'],
  legend: [[DATA, 'text in'], [MODEL, 'model'], [SIGNAL, 'prediction'], [BAD, 'limit']],
  steps: [
    {
      lv: 'f', t: 'A very large autocomplete', b: ['Type "Can I exchange my" on a phone and it suggests "saree" or "order". It learned that from text people typed before.', 'An LLM does the same thing, but it has read a huge share of the public internet, books and code, so its suggestions can be whole, sensible paragraphs.'],
      n: 'Blue: what was typed. Amber: the suggested next word.',
      s: mg(row('w', ['Can', 'I', 'exchange', 'my'], { x: 0, y: 0, dx: 2.0, c: 'blue', w: 1.7, d: 1.3, top: 1, fs: 11 }), { nx: Tl('saree?', 8.2, 0, { top: 1, c: 'amber', w: 1.8, d: 1.3, fs: 11 }) }),
      l: { a: L('w3', 'nx', { flow: 1, c: 'amber' }) },
    },
    {
      lv: 'f', t: 'Trained by reading, and guessing', b: ['During training, the model reads text with the next word hidden and guesses it, billions of times. Every wrong guess nudges its parameters a little (P4.07).', 'After months on thousands of GPUs it has absorbed grammar, facts it saw often, writing styles, languages and code patterns.'],
      n: 'A library of text in, a model of language out.',
      clear: true,
      s: { lib: Cy('web pages,\nbooks, code', 0, 1.2, { c: 'blue', r: 1.0, h: 1.2, fs: 10 }), tr: B('training:\nguess the\nnext word', 3.8, 1.2, { c: 'amber', w: 2.4, d: 1.8, h: 0.8, fs: 10 }), m: B('LLM\n(billions of\nparameters)', 7.6, 1.2, { c: 'violet', w: 2.4, d: 2.0, h: 1.3, fs: 10 }) },
      l: { a: L('lib', 'tr', { flow: 1 }), b: L('tr', 'm', { flow: 1 }) },
    },
    {
      lv: 'i', t: 'One token at a time', b: ['Given "Silk sarees can be exchanged within", the model produces chances for every possible next token: "7" 41%, "30" 33%, "15" 12%… It picks one, adds it, and repeats until the answer is done (P5.06).', 'A 100-word answer is about 130 of these steps.'],
      n: 'Bars: the model’s chances for the next token.',
      clear: true,
      s: mg(bars('p', [0.41, 0.33, 0.12, 0.05].map((v) => v * 6), { x: 0, y: 0, dx: 0, dy: -1.6, w: 0.9, d: 0.9, c: 'amber', labels: ['"7" 41%', '"30" 33%', '"15" 12%', 'other 5%'] }), {}),
    },
    {
      lv: 'i', t: 'From base model to assistant', b: ['A <b>base model</b> asked "Can I exchange my saree?" may continue with more questions, like a forum page. It learned to continue documents.', 'Extra training on example conversations and human preferences turns it into an <b>assistant</b> that answers, follows instructions and declines unsafe requests (P5.05). Apps use assistant models.'],
      n: 'Same knowledge; different habits.',
      clear: true,
      s: { b0: B('base model', 0, 1.2, { c: 'slate', w: 2.2, d: 1.6, h: 1.0, fs: 10 }), o0: Tl('continues:\n"Can I return…"', 0, 4.2, { top: 1, c: 'coral', w: 3.0, d: 1.6, fs: 10.5 }), b1: B('assistant\nmodel', 5.2, 1.2, { c: 'violet', w: 2.2, d: 1.6, h: 1.0, fs: 10 }), o1: Tl('answers the\nquestion', 5.2, 4.2, { top: 1, c: 'green', w: 3.0, d: 1.6, fs: 10.5 }) },
      l: { a: L('b0', 'b1', { flow: 1 }), b: L('b0', 'o0', { dash: 1, c: 'coral' }), c: L('b1', 'o1', { dash: 1, c: 'green' }) },
    },
    {
      lv: 'a', t: 'What this explains about LLMs', b: ['<b>Fluent but fallible:</b> it writes what is likely, not what is checked. If "30-day returns" is common online, it may say so about ShopSense too (a hallucination). <b>Knowledge cutoff:</b> it knows nothing after its training text. <b>No memory:</b> each request starts fresh; the app must send the conversation (P5.08).', 'Every engineering technique in this phase exists to manage one of these.'],
      n: 'Coral: the limits every LLM application must design around.',
      warn: true,
      clear: true,
      s: mg(row('k', ['likely, not\nchecked', 'knowledge\ncutoff', 'no memory\nbetween calls'], { x: 0, y: 0, dx: 0, dy: 2.4, c: 'coral', w: 3.2, d: 1.8, top: 1, fs: 11 }), row('f', ['give facts in\nthe prompt', 'tools for\nlive data', 'send the\nhistory'], { x: 4.6, y: 0, dx: 0, dy: 2.4, c: 'green', w: 3.0, d: 1.8, top: 1, fs: 11 })),
      l: { a: L('k0', 'f0', { flow: 1 }), b: L('k1', 'f1', { flow: 1 }), c: L('k2', 'f2', { flow: 1 }) },
    },
    {
      lv: 'a', t: 'An LLM is a function with a price', b: ['For engineers, an LLM is a function: tokens in, a probability for every next token out. Bigger models (more parameters) are usually more capable, but slower and more expensive per token.', 'A 7-billion-parameter model fits on one GPU; frontier models are far larger and reached through APIs. Choosing the size is a cost–quality decision (P5.07).'],
      n: 'Bars: rough model sizes in billions of parameters (log scale, illustrative).',
      clear: true,
      s: mg(bars('z', [1, 8, 70, 400].map((v) => Math.log10(v * 10) * 1.3), { x: 0, y: 0, dx: 0, dy: -1.6, w: 0.9, d: 0.9, c: 'violet', labels: ['1B phone', '8B one GPU', '70B server', '400B+ API'] }), {}),
    },
  ],
  math: {
    blocks: [
      { h: 'What the model computes', f: 'P(next token | all tokens so far)        for every token in the vocabulary' },
      { h: 'Probability of a whole answer', f: 'P(t₁ … tₙ) = P(t₁) × P(t₂ | t₁) × … × P(tₙ | t₁ … tₙ₋₁)' },
      { h: 'Rough size', f: 'memory for weights ≈ parameters × 2 bytes (16-bit)' },
    ],
    example: {
      intro: 'After "Silk sarees can be exchanged within", the model gives "7" 0.41 and "30" 0.33. Then "days" 0.95 after either.',
      steps: ['"within 7 days": 0.41 × 0.95 = <b>0.39</b>. "within 30 days": 0.33 × 0.95 = <b>0.31</b>.', 'Both are likely. Nothing in the model checks which is ShopSense’s real policy: that is why the app must provide it.', 'An 8B model in 16-bit needs about 8 × 2 = <b>16 GB</b> for its weights.'],
    },
  },
  code: {
    scratch: { why: 'The smallest possible "language model": count which word follows which in some shop text, then autocomplete by picking the most common next word.', src: `${CORPUS}
from collections import Counter, defaultdict

words = CORPUS.split()
following = defaultdict(Counter)
for a, b in zip(words, words[1:]):
    following[a][b] += 1                      # "training": count what comes next

for w in ["silk", "exchanged", "within", "refunds"]:
    total = sum(following[w].values())
    top = ", ".join(f"{n} {c / total:.0%}" for n, c in following[w].most_common(3))
    print(f"after '{w}': {top}")


def autocomplete(start, n=6):
    out = [start]
    for _ in range(n):
        out.append(following[out[-1]].most_common(1)[0][0])
    return " ".join(out)


print("autocomplete:", autocomplete("returns"))` },
    library: { why: 'A slightly bigger model in NumPy that looks at the last two words. It writes fluent text, and it confidently says "30 days" for ShopSense because that phrase was common in its training text: a hallucination in miniature.', src: `${CORPUS}
import numpy as np
from collections import Counter, defaultdict

words = CORPUS.split()
model = defaultdict(Counter)
for a, b, c in zip(words, words[1:], words[2:]):
    model[(a, b)][c] += 1


def chances(a, b):
    cnt = model[(a, b)]
    total = sum(cnt.values())
    return {w: n / total for w, n in cnt.most_common()}


print("after 'exchanged within':", {w: round(p, 2) for w, p in chances("exchanged", "within").items()})
print("after 'returns within':  ", {w: round(p, 2) for w, p in chances("returns", "within").items()})

rng = np.random.default_rng(0)
def write(a, b, n=8):
    out = [a, b]
    for _ in range(n):
        c = chances(out[-2], out[-1])
        if not c:
            break
        out.append(rng.choice(list(c), p=list(c.values())))
    return " ".join(out)


print("asked about ShopSense returns, it writes:", write("offer", "returns"))
print("it never checked ShopSense's real policy (7 days for silk); it wrote what was common.")` },
    prod: { colab: true, why: 'A real transformer language model with Hugging Face: a small GPT-2 trained for a few seconds on the shop text, then asked to continue a sentence. In Colab, swap in a real pretrained model with from_pretrained (for example "gpt2" or a small Qwen model) to see full-strength text.', src: `${QUIET}
${CORPUS}
import torch
from transformers import GPT2Config, GPT2LMHeadModel

words = CORPUS.split(); vocab = sorted(set(words)); idx = {w: i for i, w in enumerate(vocab)}
data = torch.tensor([idx[w] for w in words])
torch.manual_seed(0)
model = GPT2LMHeadModel(GPT2Config(vocab_size=len(vocab), n_positions=32, n_embd=64, n_layer=2, n_head=2))
print(f"a tiny LLM: {model.num_parameters():,} parameters (GPT-2 small has 124 million)")
opt = torch.optim.AdamW(model.parameters(), lr=3e-3)
for step in range(200):
    s = torch.randint(0, len(data) - 9, (16,))
    batch = torch.stack([data[i:i + 9] for i in s])
    loss = model(batch, labels=batch).loss                # learn to predict each next word
    opt.zero_grad(); loss.backward(); opt.step()
print(f"training loss after 200 steps: {loss.item():.2f}")

model.eval()
for start in ["silk sarees", "refunds take"]:
    ids = torch.tensor([[idx[w] for w in start.split()]])
    out = model.generate(ids, max_new_tokens=6, do_sample=False, pad_token_id=0)
    print(f"'{start}' ->", " ".join(vocab[i] for i in out[0].tolist()))
print("fluent, but not checked: if it says silk is 15 days (cotton's rule), that is a hallucination in miniature")` },
  },
  industry: {
    when: ['Any product working with language: support, search, writing, summarising, extraction, code.'],
    baseline: 'Use an assistant (instruction-tuned) model through an API or an open model; never rely on its memory for facts that matter.',
    tools: ['Hosted LLM APIs (OpenAI, Gemini, Anthropic and others)', 'Open models on Hugging Face', 'transformers for running models locally'],
    tradeoffs: ['LLMs handle varied language with few examples, but cost more per item than classic models and can be confidently wrong.'],
    failures: ['Treating the model as a database of facts.', 'Expecting it to know recent events or your private data.', 'Assuming it remembers earlier conversations.'],
    shopsense: 'ShopSense treats the LLM as a writer, not a source: every answer about orders or policy is built from data the app provides, and the model is told to say so when the data does not cover the question.',
    interview: [
      ['What is an LLM, in one sentence?', 'A transformer neural network trained on very large amounts of text to predict the next token; chat models are further trained to follow instructions.'],
      ['Why do LLMs hallucinate?', 'They generate likely text rather than looking facts up, so when the right information is missing or rare they produce plausible but false content.'],
    ],
  },
  quiz: [
    { q: 'At its core, an LLM predicts…', opts: ['The answer from a database', 'The next token', 'The user’s intent only', 'Images'], a: 1, why: 'Next-token prediction.' },
    { q: 'A base model asked a question tends to…', opts: ['Answer politely', 'Continue the text like a document', 'Refuse', 'Return JSON'], a: 1, why: 'Not instruction-tuned.' },
    { q: 'An LLM saying "30-day returns" for ShopSense is because…', opts: ['It checked the policy', 'That phrase was likely in its training text', 'The API is broken', 'Temperature is 0'], a: 1, why: 'Likely, not checked.' },
    { q: 'P("7") = 0.41, P("days" | "7") = 0.95. P("7 days") =', opts: ['0.41', '0.39', '0.95', '1.36'], a: 1, why: 'Multiply.' },
    { q: 'An 8B-parameter model in 16-bit needs about…', opts: ['8 GB', '16 GB', '64 GB', '2 GB'], a: 1, why: '2 bytes each.' },
  ],
  exercise: {
    task: ['Write <code>next_word_counts(text)</code> returning a dict word → Counter of following words, and <code>suggest(counts, word)</code> returning the most common next word (or None).'],
    starter: `from collections import Counter, defaultdict


def next_word_counts(text):
    pass


def suggest(counts, word):
    pass


c = next_word_counts("silk sarees can be exchanged . silk sarees are rich . silk threads")
print(suggest(c, "silk"), suggest(c, "unknown"))`,
    check: `c = next_word_counts("a b a b a c")
assert c["a"]["b"] == 2 and c["a"]["c"] == 1
assert suggest(c, "a") == "b" and suggest(c, "zzz") is None`,
    solution: `from collections import Counter, defaultdict


def next_word_counts(text):
    words = text.split()
    counts = defaultdict(Counter)
    for a, b in zip(words, words[1:]):
        counts[a][b] += 1
    return counts


def suggest(counts, word):
    if word not in counts or not counts[word]:
        return None
    return counts[word].most_common(1)[0][0]


c = next_word_counts("silk sarees can be exchanged . silk sarees are rich . silk threads")
print(suggest(c, "silk"), suggest(c, "unknown"))`,
    hint: 'zip(words, words[1:]) gives each word with the word after it.',
  },
};

// ===================================================================== P5.02
const l02 = {
  id: 'p5-02', title: 'Why LLMs? What they are good and bad at', time: '35 minutes',
  sub: 'Before LLMs, each language task needed its own model and its own labelled data. One LLM can now draft, summarise, classify, extract and translate from instructions alone. That flexibility is powerful, but LLMs are slower, cost more per item and can be wrong, so good engineers know when not to use one.',
  plain: 'A specialist tailor stitches blouses perfectly and quickly, but only blouses. A versatile assistant can do a bit of everything: write a description, answer a customer, sort the mail. You still give the tailor the blouses. LLMs are the versatile assistant: wonderful for varied language work, wasteful for a simple fixed job a rule or small model already does well.',
  terms: [
    ['Task-specific model', 'A model trained for one job (spam filter, sentiment) from labelled examples.'],
    ['Zero-shot', 'Doing a task from instructions only, without examples or training (P5.11 adds examples).'],
    ['Generative task', 'Producing new text: drafting, summarising, rewriting, answering.'],
    ['Discriminative task', 'Choosing from options: classifying, scoring, extracting fields.'],
    ['Deterministic', 'Always giving the same output for the same input; rules and code are, LLMs usually are not.'],
  ],
  learn: ['Explain what changed with LLMs compared with task-specific models', 'Map common business tasks to LLMs, classic ML or rules', 'Compare cost, speed, accuracy and risk to decide when not to use an LLM'],
  legend: [[GOOD, 'good fit'], [BAD, 'poor fit'], [SIGNAL, 'cost'], [MODEL, 'model']],
  steps: [
    {
      lv: 'f', t: 'Before: one model per job', b: ['ShopSense once had a spam filter, a sentiment model and a translation system, each trained separately on its own labelled data, each maintained by someone.', 'A new task (say, spotting exchange requests) meant collecting thousands of labels and training another model.'],
      n: 'Each task: its own data, model and maintenance.',
      s: mg(row('m', ['spam\nmodel', 'sentiment\nmodel', 'translation\nmodel', 'new task?\nlabel data'], { x: 0, y: 0, dx: 2.6, c: 'slate', w: 2.2, d: 1.8, top: 1, fs: 11 }), { m3: { c: 'coral' } }),
    },
    {
      lv: 'f', t: 'Now: one model, many jobs', b: ['One LLM can do all of these from an instruction: "Is this message spam?", "Summarise this review", "Translate to Tamil", "Is the customer asking for an exchange?"', 'New tasks start in minutes, with a prompt instead of a labelling project.'],
      n: 'Instructions replace training for many tasks.',
      clear: true,
      s: { llm: B('one LLM', 3.6, 2.2, { c: 'violet', w: 2.4, d: 2.0, h: 1.2, fs: 10 }), t1: Tl('classify', 0, 0, { top: 1, c: 'green', w: 2.0, d: 1.2, fs: 11 }), t2: Tl('summarise', 0, 2.2, { top: 1, c: 'green', w: 2.0, d: 1.2, fs: 11 }), t3: Tl('translate', 0, 4.4, { top: 1, c: 'green', w: 2.0, d: 1.2, fs: 11 }), t4: Tl('draft reply', 7.4, 0.8, { top: 1, c: 'green', w: 2.2, d: 1.2, fs: 11 }), t5: Tl('extract fields', 7.4, 3.4, { top: 1, c: 'green', w: 2.4, d: 1.2, fs: 11 }) },
      l: { a: L('t1', 'llm'), b: L('t2', 'llm'), c: L('t3', 'llm'), d: L('llm', 't4'), e: L('llm', 't5') },
    },
    {
      lv: 'i', t: 'Where LLMs shine', b: ['Varied, messy language: customer messages in mixed Tamil and English, long reviews, vague questions. Writing: drafts, summaries, rewrites. Extraction from free text into fields (P5.12). Reasoning over a short document you provide.', 'They need few or no labelled examples, which is often the real saving.'],
      n: 'Green: strong fits for an LLM.',
      clear: true,
      s: mg(row('g', ['messy\nlanguage', 'writing and\nsummaries', 'extraction\nto fields', 'reasoning over\na document'], { x: 0, y: 0, dx: 2.8, c: 'green', w: 2.4, d: 1.8, top: 1, fs: 11 }), {}),
    },
    {
      lv: 'i', t: 'Where they struggle', b: ['<b>Exact facts</b> they were not given (prices, stock, policies). <b>Precise arithmetic</b> and dates over many steps. <b>Live data</b> (order status). <b>Guarantees</b>: the same input can produce different outputs. <b>Long exact lists</b> (all 500 SKUs).', 'The fix is rarely "a bigger model": give facts, call tools, compute in code and check the output.'],
      n: 'Coral: poor fits on their own; each has an engineering fix.',
      warn: true,
      clear: true,
      s: mg(row('b', ['facts not\ngiven', 'exact\narithmetic', 'live data', 'guaranteed\noutput'], { x: 0, y: 0, dx: 2.8, c: 'coral', w: 2.4, d: 1.8, top: 1, fs: 11 }), {}),
    },
    {
      lv: 'a', t: 'Cost, speed and accuracy compared', b: ['For sorting 1,000 support messages into four types (illustrative): keyword rules cost nothing and take milliseconds but reach about 70%. A small trained classifier is nearly free to run and reaches about 90% once you have a few thousand labels. A hosted LLM reaches about 93% with no labels, but costs a few rupees and takes minutes.', 'The right choice depends on volume, how often the task changes, and how costly mistakes are.'],
      n: 'Bars: accuracy on the same task (illustrative).',
      clear: true,
      s: mg(bars('a', [0.70, 0.90, 0.93].map((v) => v * 5), { x: 0, y: 0, dx: 0, dy: -1.6, w: 0.9, d: 0.9, c: 'green', labels: ['rules 70%', 'classifier 90%', 'LLM 93%'] }), { a0: { c: 'amber' } }),
    },
    {
      lv: 'a', t: 'A decision guide', b: ['<b>Rules</b> when the logic is simple and must be exact (order ID format, "contains a phone number"). <b>Classic ML</b> for high-volume, stable tasks with plenty of labels. <b>LLM</b> for language-heavy, changing or low-volume tasks, or as a fallback for cases the cheap method is unsure about.', 'Real systems combine them: rules first, a small model next, an LLM for the hard remainder, and checks on everything.'],
      n: 'Cheapest method that meets the bar first; the LLM for the rest.',
      clear: true,
      s: { r: B('rules', 0, 1.4, { c: 'slate', w: 1.8, d: 1.4, h: 0.6, fs: 10 }), c: B('small\nclassifier', 3.2, 1.4, { c: 'teal', w: 2.0, d: 1.4, h: 0.8, fs: 10 }), l: B('LLM for\nhard cases', 6.6, 1.4, { c: 'violet', w: 2.2, d: 1.6, h: 1.0, fs: 10 }), ch: Tl('checks on\nevery output', 10.0, 1.4, { top: 1, c: 'green', w: 2.4, d: 1.6, fs: 11 }) },
      l: { a: L('r', 'c', { flow: 1 }), b: L('c', 'l', { flow: 1 }), d: L('l', 'ch', { flow: 1, c: 'green' }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Cost per 1,000 items', f: 'LLM: 1,000 × (input tokens × price_in + output tokens × price_out) / 1,000\nclassic model: compute only, usually close to zero per item' },
      { h: 'Cascade (cheap first, LLM for the rest)', f: 'cost = cost_cheap + (share sent on) × cost_LLM' },
    ],
    example: {
      intro: 'Sorting messages: 150 input and 5 output tokens each, at ₹0.013 and ₹0.05 per 1,000 tokens (illustrative). A classifier is confident on 80% of messages.',
      steps: ['LLM per message: 150 × 0.013/1,000 + 5 × 0.05/1,000 = ₹0.00220. Per 1,000: <b>₹2.2</b>.', 'Cascade: the classifier handles 800 for about ₹0; the LLM handles 200: 200 × 0.0022 = <b>₹0.44</b> per 1,000.', 'At 1 million messages a month: ₹2,200 with the LLM alone, ₹440 with the cascade.'],
    },
  },
  code: {
    scratch: { why: 'A small decision helper: given a task’s properties, suggest rules, classic ML, an LLM or a combination.', src: `def choose(task):
    if task["exact_logic"]:
        return "rules (plus tests)"
    if task["labels"] >= 2000 and task["volume_per_day"] > 50_000 and not task["changes_often"]:
        return "classic ML model"
    if task["volume_per_day"] > 50_000:
        return "cascade: small model first, LLM for unsure cases"
    return "LLM with checks"


tasks = {
    "order ID format check": dict(exact_logic=True, labels=0, volume_per_day=100_000, changes_often=False),
    "spam filter": dict(exact_logic=False, labels=50_000, volume_per_day=200_000, changes_often=False),
    "support message triage": dict(exact_logic=False, labels=300, volume_per_day=80_000, changes_often=True),
    "weekly review summary": dict(exact_logic=False, labels=0, volume_per_day=50, changes_often=True),
}
for name, t in tasks.items():
    print(f"{name:24s} -> {choose(t)}")` },
    library: { why: 'Rules versus a small trained classifier (naive Bayes, written in NumPy) on the same support messages, and how much labelled data the classifier needs to beat the rules. An LLM needs no labels but costs per message (see the maths).', src: `import numpy as np
import random
import re
from collections import Counter

random.seed(0)
T = {"order_status": ["where is my {x}", "my {x} has not come", "track {x} please", "{x} delivery status", "when will {x} arrive"],
     "return": ["exchange the {x}", "return this {x}", "refund for {x}", "{x} colour is different, want to send back", "change {x} size"],
     "size": ["what length is the {x}", "{x} blouse fits?", "size chart for {x}", "is {x} free size", "{x} too tight"],
     "complaint": ["{x} came torn", "rude delivery for {x}", "{x} has a stain", "{x} quality is poor", "fake {x} received"]}
X = ["saree", "order", "kurta", "silk saree", "parcel", "dress"]
data = [(t.format(x=random.choice(X)), lab) for lab, ts in T.items() for t in ts for _ in range(40)]
random.shuffle(data)
test, pool = data[:200], data[200:]
words = lambda s: re.findall(r"[a-z]+", s.lower())

RULES = {"order_status": ["where", "track", "arrive"], "return": ["return", "refund", "exchange"], "size": ["size", "length", "fits"], "complaint": ["torn", "stain"]}
def rule(s):
    for lab, kws in RULES.items():
        if any(k in s.lower() for k in kws): return lab
    return "complaint"
print(f"keyword rules: {np.mean([rule(s) == y for s, y in test]):.0%} (no labels needed, free, instant)")

def train_nb(examples):
    prior, counts, vocab = Counter(), {}, set()
    for s, y in examples:
        prior[y] += 1; counts.setdefault(y, Counter()).update(words(s)); vocab |= set(words(s))
    def predict(s):
        best = None
        for y in prior:
            total = sum(counts[y].values())
            score = np.log(prior[y]) + sum(np.log((counts[y][w] + 1) / (total + len(vocab))) for w in words(s))
            best = max(best or (score, y), (score, y))
        return best[1]
    return predict

for n in [8, 40, 200, 600]:
    nb = train_nb(pool[:n])
    print(f"naive Bayes with {n:3d} labels: {np.mean([nb(s) == y for s, y in test]):.0%}")
print("an LLM can reach good accuracy with 0 labels, at about ₹2.2 per 1,000 messages (illustrative)")` },
    prod: { colab: true, why: 'The same messages sorted by an LLM zero-shot through the real API (or the offline stand-in, which here is a keyword stand-in), with time and token cost measured, next to a scikit-learn classifier trained on labels.', src: `${OFFLINE}

import random
import time

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression

random.seed(0)
T = {"order_status": ["where is my {x}", "track {x} please", "when will {x} arrive"], "return": ["exchange the {x}", "refund for {x}", "return this {x}"],
     "size": ["what length is the {x}", "size chart for {x}", "is {x} free size"], "complaint": ["{x} came torn", "{x} has a stain", "{x} quality is poor"]}
X = ["saree", "order", "kurta", "parcel"]
data = [(t.format(x=random.choice(X)), lab) for lab, ts in T.items() for t in ts for _ in range(10)]
random.shuffle(data); train, test = data[:80], data[80:]

clf = LogisticRegression(max_iter=1000).fit((vec := TfidfVectorizer()).fit_transform([s for s, _ in train]), [y for _, y in train])
t0 = time.perf_counter(); acc = (clf.predict(vec.transform([s for s, _ in test])) == [y for _, y in test]).mean()
print(f"classifier ({len(train)} labels): accuracy {acc:.0%}, {1000 * (time.perf_counter() - t0) / len(test):.2f} ms per message")

client = make_client()
system = "Classify the customer message as order_status, return, size or complaint. Reply with the label only."
right, tokens, t0 = 0, 0, time.perf_counter()
for s, y in test:
    r = client.chat.completions.create(model=MODEL, temperature=0, max_tokens=5,
                                       messages=[{"role": "system", "content": system}, {"role": "user", "content": s}])
    right += r.choices[0].message.content.strip() == y
    tokens += r.usage.prompt_tokens + r.usage.completion_tokens
print(f"LLM zero-shot (0 labels): accuracy {right / len(test):.0%}, {tokens / len(test):.0f} tokens per message, "
      f"{1000 * (time.perf_counter() - t0) / len(test):.0f} ms per message here")` },
  },
  industry: {
    when: ['Deciding the approach for any language task before building it.'],
    baseline: 'Write down volume, latency budget, cost budget, required accuracy and how often the task changes; try the cheapest method first and measure on the same test set.',
    tools: ['scikit-learn for classic baselines', 'LLM APIs for zero-shot and few-shot', 'A shared evaluation set for every option'],
    tradeoffs: ['LLMs save labelling time and handle variety; classic models are cheaper, faster and more predictable at scale.', 'Cascades combine both but add complexity.'],
    failures: ['Using an LLM for exact logic a regular expression handles perfectly.', 'Using a large LLM for millions of simple items without a cost estimate.', 'Choosing by demo impressions instead of a measured test set.'],
    shopsense: 'ShopSense routes 80% of incoming messages with a small classifier and sends the rest, plus anything in mixed Tamil and English, to an LLM; the cascade costs about a fifth of LLM-only routing with the same accuracy.',
    interview: [
      ['When would you not use an LLM?', 'When rules or a small model meet the accuracy bar more cheaply and predictably, when exact arithmetic or guarantees are needed, or when latency and volume make per-call cost prohibitive.'],
      ['What is a model cascade?', 'A cheap method handles the confident majority; uncertain cases go to a more capable, more expensive model.'],
    ],
  },
  quiz: [
    { q: 'What did LLMs change most for new language tasks?', opts: ['They need more labels', 'Instructions can replace training for many tasks', 'They are always cheaper', 'They are deterministic'], a: 1, why: 'Zero-shot ability.' },
    { q: 'Best tool for checking an order ID matches SS-1234?', opts: ['A large LLM', 'A rule (regex)', 'A diffusion model', 'Few-shot prompting'], a: 1, why: 'Exact logic.' },
    { q: 'Which is a weak spot for an LLM on its own?', opts: ['Summarising', 'Live order status', 'Rewriting text', 'Classifying messy text'], a: 1, why: 'Needs a tool.' },
    { q: 'LLM ₹2.2 per 1,000; cascade sends 20% to the LLM. Cascade cost per 1,000 ≈', opts: ['₹2.2', '₹0.44', '₹1.1', '₹0'], a: 1, why: '0.2 × 2.2.' },
    { q: 'A spam filter with 50,000 labels and 200,000 messages a day suits…', opts: ['An LLM per message', 'A classic classifier', 'Manual review', 'A rule only'], a: 1, why: 'High volume, stable, labelled.' },
  ],
  exercise: {
    task: ['Write <code>llm_cost(n, tok_in, tok_out, price_in, price_out)</code> (prices per 1,000 tokens) and <code>cascade_cost(n, share_to_llm, llm_cost_per_item)</code>.'],
    starter: `def llm_cost(n, tok_in, tok_out, price_in, price_out):
    pass


def cascade_cost(n, share_to_llm, llm_cost_per_item):
    pass


per = llm_cost(1, 150, 5, 0.013, 0.05)
print(round(llm_cost(1000, 150, 5, 0.013, 0.05), 3), round(cascade_cost(1000, 0.2, per), 3))`,
    check: `assert abs(llm_cost(1000, 150, 5, 0.013, 0.05) - 1000 * (150 * 0.013 + 5 * 0.05) / 1000) < 1e-9
assert abs(cascade_cost(1000, 0.2, 0.0022) - 0.44) < 1e-9`,
    solution: `def llm_cost(n, tok_in, tok_out, price_in, price_out):
    return n * (tok_in * price_in + tok_out * price_out) / 1000


def cascade_cost(n, share_to_llm, llm_cost_per_item):
    return n * share_to_llm * llm_cost_per_item


per = llm_cost(1, 150, 5, 0.013, 0.05)
print(round(llm_cost(1000, 150, 5, 0.013, 0.05), 3), round(cascade_cost(1000, 0.2, per), 3))`,
    hint: 'Prices are per 1,000 tokens, so divide by 1,000.',
  },
};

// ===================================================================== P5.03
const l03 = {
  id: 'p5-03', title: 'From text to numbers: tokens, embeddings, position and the context window', time: '40 minutes',
  sub: 'A model cannot read letters. Text is cut into tokens, each token becomes an ID, each ID becomes a vector of numbers (an embedding), and position information is added so word order counts. The context window is how many tokens fit in at once. These four ideas explain cost, limits and many odd behaviours.',
  plain: 'Imagine sending a message by a code book. First you split the sentence into pieces found in the book. Each piece has a number. Each number points to a card describing the piece’s meaning in hundreds of tiny scores. You also stamp each card with its place in the sentence, because "dog bites man" is not "man bites dog". And the table you lay the cards on has a fixed size: that is the context window.',
  terms: [
    ['Tokenization', 'Splitting text into tokens using a learned vocabulary; common words are one token, rare words several (P3.03).'],
    ['Token ID', 'The number of a token in the vocabulary (P3.04).'],
    ['Embedding', 'A learned vector (often 768 to 8,192 numbers) for each token; similar meanings get similar vectors (P3.05–P3.06).'],
    ['Positional encoding', 'Information about each token’s position, added so the model knows word order (P3.12).'],
    ['Context window', 'The maximum number of tokens the model can take in at once, prompt and answer together (P4.06).'],
    ['Fertility', 'Tokens per word; higher for many Indian languages in English-centred tokenizers, which raises cost (P3.18).'],
  ],
  learn: ['Trace text through tokens, IDs, embeddings and position', 'Count tokens and estimate cost and limits, including for Tamil text', 'Explain context-window limits and what happens when text does not fit'],
  legend: [[DATA, 'text'], [SIGNAL, 'tokens and IDs'], [MODEL, 'vectors'], [BAD, 'limit']],
  steps: [
    {
      lv: 'f', t: 'Cut text into tokens', b: ['"Exchange my maroon saree" becomes pieces: "Ex", "change", " my", " maroon", " saree". Common words are one token; rarer words are split into parts.', 'Roughly, 1,000 English tokens ≈ 750 words. Every price and limit is counted in tokens.'],
      n: 'Each tile is one token.',
      s: mg(row('t', ['Ex', 'change', ' my', ' maroon', ' saree'], { x: 0, y: 0, dx: 2.0, c: 'amber', w: 1.7, d: 1.3, top: 1, fs: 11 }), {}),
    },
    {
      lv: 'f', t: 'Each token gets a number', b: ['The vocabulary is a fixed list of, say, 100,000 tokens. Each token is replaced by its position in that list: "Ex" → 849, "change" → 3,857, " saree" → 61,204.', 'From here on the model only sees numbers.'],
      n: 'Amber: tokens. Below: their IDs.',
      s: mg(row('i', ['849', '3857', '856', '41,302', '61,204'], { x: 0, y: 2.4, dx: 2.0, c: 'slate', w: 1.7, d: 1.3, top: 1, fs: 11 }), {}),
      l: { a: L('t0', 'i0'), b: L('t1', 'i1'), c: L('t2', 'i2'), d: L('t3', 'i3'), e: L('t4', 'i4') },
    },
    {
      lv: 'i', t: 'Each number becomes a vector of meaning', b: ['Each ID selects a row of a big learned table: the token’s <b>embedding</b>, a list of hundreds or thousands of numbers. Tokens used in similar ways get similar vectors: " saree" sits near " sari" and " pudavai", far from " laptop".', 'Embeddings are also the basis of semantic search (Phase 6).'],
      n: 'Violet: embedding vectors (a few of the hundreds of numbers shown).',
      clear: true,
      s: mg(row('e', [' saree\n[0.21, −0.40, …]', ' sari\n[0.19, −0.38, …]', ' laptop\n[−0.52, 0.30, …]'], { x: 0, y: 0, dx: 0, dy: 2.4, c: 'violet', w: 3.8, d: 1.8, top: 1, fs: 10.5 }), { e2: { c: 'slate' }, sim: T('similar meaning, similar numbers', 5.4, 1.2, { z: 0, fs: 13, b: 1, c: 'violet' }) }),
    },
    {
      lv: 'i', t: 'Add the position', b: ['Attention (P5.04) on its own ignores order: "dog bites man" and "man bites dog" would look the same. So each token’s vector gets position information added: first, second, third…', 'Modern models mostly use rotary position embeddings (RoPE), which also help them handle longer contexts.'],
      n: 'Vector for the token + vector for its position = what the model reads.',
      clear: true,
      s: { e: Tl('token\nvector', 0, 1.2, { top: 1, c: 'violet', w: 2.2, d: 1.6, fs: 11 }), p: Tl('position\nvector', 0, 3.8, { top: 1, c: 'amber', w: 2.2, d: 1.6, fs: 11 }), s: B('+', 3.6, 2.5, { c: 'slate', w: 1.0, d: 1.0, h: 0.5, fs: 14 }), o: Tl('input to the\ntransformer', 6.0, 2.5, { top: 1, c: 'green', w: 2.8, d: 1.8, fs: 11 }) },
      l: { a: L('e', 's', { flow: 1 }), b: L('p', 's', { flow: 1 }), c: L('s', 'o', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'a', t: 'The context window is a fixed tray', b: ['System rules, the conversation so far, any documents and the answer being written must all fit in the context window, for example 128,000 tokens. What does not fit is cut off and never seen.', 'Bigger windows hold more, but cost more, slow the first token (P4.05) and models use the middle of very long inputs less reliably.'],
      n: 'Each slab is part of the prompt; coral is what does not fit.',
      clear: true,
      s: mg(row('c', ['rules', 'history', 'documents', 'answer'], { x: 0, y: 0, dx: 0, dy: 1.9, c: 'blue', w: 3.2, d: 1.4, top: 1, fs: 11 }), { c2: { c: 'amber', w: 4.6 }, c3: { c: 'green' }, ov: Tl('does not fit:\ncut off', 6.0, 3.8, { top: 1, c: 'coral', w: 2.6, d: 1.6, fs: 11 }) }),
    },
    {
      lv: 'a', t: 'Not all languages cost the same', b: ['Tokenizers trained mostly on English split Tamil or Hindi text into many more tokens per word. The same message can cost 2–4× more, fill the window sooner and be slower.', 'Always count tokens with the model’s own tokenizer, per language, before estimating cost (P3.18).'],
      n: 'Bars: tokens for the same short message (illustrative, English-centred tokenizer).',
      clear: true,
      s: mg(bars('f', [9, 14, 31].map((v) => v / 7), { x: 0, y: 0, dx: 0, dy: -1.6, w: 0.9, d: 0.9, c: 'amber', labels: ['English 9', 'Tanglish 14', 'Tamil script 31'] }), { f2: { c: 'coral' } }),
    },
  ],
  math: {
    blocks: [
      { h: 'Embedding lookup', f: 'x_i = E[token_id_i] + P[i]        E: vocabulary × d table, P: positions × d' },
      { h: 'Context budget', f: 'system + history + documents + question + max_output ≤ context window' },
      { h: 'Rough count', f: 'English: tokens ≈ words / 0.75' },
    ],
    example: {
      intro: 'A model with a 100,000-token vocabulary and 4,096-number embeddings; a 1,200-word English policy document.',
      steps: ['Embedding table: 100,000 × 4,096 = <b>409.6 million</b> numbers, about 0.8 GB in 16-bit.', 'The document: 1,200 / 0.75 ≈ <b>1,600 tokens</b>.', 'In a 8,000-token window with 800 tokens of rules and history and 500 reserved for the answer, 6,700 tokens remain: the document fits four times over.'],
    },
  },
  code: {
    scratch: { why: 'A greedy longest-match tokenizer over a tiny vocabulary, token IDs, and a rough token count for cost.', src: `VOCAB = ["ex", "change", "my", "maroon", "sar", "ee", "silk", "s", "a", "r", "e", "m", "o", "n", "y", " "]
IDS = {tok: i for i, tok in enumerate(VOCAB)}


def tokenize(text):
    text, out, i = text.lower(), [], 0
    while i < len(text):
        for j in range(len(text), i, -1):            # longest vocabulary piece starting here
            if text[i:j] in IDS:
                out.append(text[i:j]); i = j; break
        else:
            out.append("<unk>"); i += 1
    return out


toks = [t for t in tokenize("Exchange my maroon saree") if t != " "]
print("tokens:", toks)
print("ids:   ", [IDS[t] for t in toks])
policy_words = 1200
print(f"a {policy_words}-word policy is about {policy_words / 0.75:.0f} tokens")` },
    library: { why: 'Embeddings and positions in NumPy: look up token vectors, add sinusoidal position vectors, and see that similar words get similar vectors (here, vectors built from a small co-occurrence table).', src: `import numpy as np

sentences = ["silk saree for wedding", "silk sari for wedding", "cotton saree daily wear", "cotton sari daily wear",
             "laptop with charger", "laptop bag with charger", "pudavai for wedding", "silk pudavai wedding"]
vocab = sorted({w for s in sentences for w in s.split()}); idx = {w: i for i, w in enumerate(vocab)}
C = np.zeros((len(vocab), len(vocab)))
for s in sentences:
    ws = s.split()
    for a in ws:
        for b in ws:
            if a != b: C[idx[a], idx[b]] += 1
U, S, _ = np.linalg.svd(C)
E = U[:, :4] * S[:4]                                   # 4-number embeddings from co-occurrence


def cos(a, b):
    return float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-9))


for a, b in [("saree", "sari"), ("saree", "pudavai"), ("saree", "laptop")]:
    print(f"similarity({a}, {b}) = {cos(E[idx[a]], E[idx[b]]):.2f}")


def positions(n, d):
    pos = np.arange(n)[:, None]; i = np.arange(d)[None, :]
    angle = pos / 10000 ** (2 * (i // 2) / d)
    return np.where(i % 2 == 0, np.sin(angle), np.cos(angle))


ids = [idx[w] for w in "silk saree for wedding".split()]
x = E[ids] + positions(len(ids), 4)                    # what the transformer receives
print("input matrix shape (tokens, numbers per token):", x.shape)
print("same word at positions 0 and 3 differs by:", np.round(positions(4, 4)[0] - positions(4, 4)[3], 2))` },
    prod: { colab: true, why: 'Real tokenizers with Hugging Face: train a small BPE tokenizer on mixed English, Tanglish and Tamil text and compare token counts per language; then inspect a transformer’s embedding tables (token and position) built from its config.', src: `${QUIET}
import torch
from tokenizers import Tokenizer, models, pre_tokenizers, trainers
from transformers import GPT2Config, GPT2Model

english = ["can i exchange my silk saree", "where is my order", "the saree colour is different"] * 200
tanglish = ["en saree exchange pannalama", "order enga irukku", "saree colour vera mathiri irukku"] * 40
tamil = ["என் புடவையை மாற்றலாமா", "என் ஆர்டர் எங்கே", "புடவை நிறம் வேறு மாதிரி இருக்கு"] * 10
tok = Tokenizer(models.BPE(unk_token="[UNK]")); tok.pre_tokenizer = pre_tokenizers.ByteLevel()
tok.train_from_iterator(english + tanglish + tamil, trainers.BpeTrainer(vocab_size=400, special_tokens=["[UNK]"]))
for name, text in [("English", english[0]), ("Tanglish", tanglish[0]), ("Tamil", tamil[0])]:
    n = len(tok.encode(text).ids); w = len(text.split())
    print(f"{name:9s} {w} words -> {n:2d} tokens ({n / w:.1f} per word)")

model = GPT2Model(GPT2Config(vocab_size=50257, n_positions=1024, n_embd=768, n_layer=1, n_head=12))
print("token embedding table:   ", tuple(model.wte.weight.shape), "(vocabulary x numbers per token)")
print("position embedding table:", tuple(model.wpe.weight.shape), "(context window x numbers per token)")
ids = torch.tensor([[849, 3857, 616, 6620, 264]])
x = model.wte(ids) + model.wpe(torch.arange(ids.shape[1]))[None]
print("input to the first transformer block:", tuple(x.shape))` },
  },
  industry: {
    when: ['Estimating cost and latency, budgeting prompts, supporting Indian languages, debugging odd outputs.'],
    baseline: 'Count tokens with the provider’s or model’s tokenizer, keep a token budget per prompt part, and test cost per language.',
    tools: ['tiktoken (OpenAI tokenizers)', 'Hugging Face tokenizers', 'Provider token-counting endpoints'],
    tradeoffs: ['Larger vocabularies cut tokens per word, especially for many languages, but enlarge the embedding table.', 'Longer context windows hold more but cost more per call.'],
    failures: ['Estimating tokens by words for Tamil or Hindi text.', 'Silent truncation of instructions when the prompt overflows.', 'Assuming spelling-level tasks (counting letters) are easy: the model sees tokens, not letters.'],
    shopsense: 'ShopSense measured that Tamil-script messages use about 3× the tokens of English ones with its first model; switching to a model with a multilingual tokenizer cut those costs by more than half.',
    interview: [
      ['Why do LLMs struggle to count letters in a word?', 'They see tokens (word pieces) rather than individual characters, so letter-level information is indirect.'],
      ['Why is positional information needed?', 'Attention compares all tokens with each other regardless of order; position encodings let the model use word order.'],
    ],
  },
  quiz: [
    { q: 'About how many tokens is 750 English words?', opts: ['75', '1,000', '7,500', '300'], a: 1, why: '0.75 words per token.' },
    { q: 'An embedding is…', opts: ['A token’s ID', 'A learned vector of numbers for a token', 'The context window', 'A prompt'], a: 1, why: 'Vector of meaning.' },
    { q: 'Positional encoding is needed because…', opts: ['Tokens are too long', 'Attention alone ignores word order', 'It saves money', 'It removes Tamil'], a: 1, why: 'Order matters.' },
    { q: 'Text that does not fit the context window is…', opts: ['Summarised automatically', 'Cut off and never seen', 'Sent later', 'Compressed'], a: 1, why: 'Truncated.' },
    { q: 'The same message in Tamil script often costs…', opts: ['Less', 'The same', 'More tokens', 'No tokens'], a: 2, why: 'Higher fertility.' },
  ],
  exercise: {
    task: ['Write <code>tokens_estimate(words)</code> = round(words / 0.75) and <code>fits(parts, max_output, window)</code> where parts is a dict of token counts.'],
    starter: `def tokens_estimate(words):
    pass


def fits(parts, max_output, window):
    pass


print(tokens_estimate(1200), fits({"rules": 300, "history": 500, "policy": 1600}, 500, 8000))`,
    check: `assert tokens_estimate(1200) == 1600 and tokens_estimate(75) == 100
assert fits({"a": 300, "b": 500}, 200, 1000) and not fits({"a": 900}, 200, 1000)`,
    solution: `def tokens_estimate(words):
    return round(words / 0.75)


def fits(parts, max_output, window):
    return sum(parts.values()) + max_output <= window


print(tokens_estimate(1200), fits({"rules": 300, "history": 500, "policy": 1600}, 500, 8000))`,
    hint: 'Remember to reserve room for the answer.',
  },
};

// ===================================================================== P5.04
const l04 = {
  id: 'p5-04', title: 'Inside the transformer: attention, multi-head, encoder and decoder', time: '45 minutes',
  sub: 'The transformer is the architecture behind every modern LLM. Its key idea is attention: each token looks at the other tokens and pulls in the information it needs. Many attention heads work in parallel, blocks are stacked dozens deep, and three layouts (encoder, decoder, encoder–decoder) suit different jobs.',
  plain: 'Reading "Priya ordered a saree, but it arrived late", you know "it" means the saree, not Priya. Your mind connected "it" back to "saree". Attention is the model doing that for every word at once: each word asks "which other words help me understand myself?" and blends in their meaning. Several "heads" ask different questions at the same time: who did what, which words are names, what is being described.',
  terms: [
    ['Self-attention', 'Each token computes how relevant every other token is to it and takes a weighted mix of their information (P3.09).'],
    ['Query, key, value', 'Each token makes a query (what I am looking for), a key (what I offer) and a value (the information I pass on) (P3.10).'],
    ['Multi-head attention', 'Several attention computations in parallel, each free to focus on different relationships (P3.11).'],
    ['Transformer block', 'Attention plus a small feed-forward network, with residual connections and normalisation; stacked many times (P3.13).'],
    ['Causal mask', 'In decoders, each token may only attend to earlier tokens, so the model cannot peek at the future.'],
    ['Encoder / decoder', 'Encoders read the whole input at once (BERT); decoders generate left to right (GPT); encoder–decoders do both (T5) (P3.15).'],
  ],
  learn: ['Explain attention with queries, keys and values, and compute it by hand', 'Describe multi-head attention and the transformer block', 'Choose between encoder, decoder and encoder–decoder models for a task'],
  legend: [[DATA, 'token'], [SIGNAL, 'attention weight'], [MODEL, 'layer'], [GOOD, 'output']],
  steps: [
    {
      lv: 'f', t: 'Words look at other words', b: ['In "Priya ordered a saree but it arrived late", the word "it" needs to know what it refers to. Attention lets "it" look at every earlier word and pay most attention to "saree".', 'Thick line: high attention. Thin: little.'],
      n: '"it" pays most attention to "saree".',
      s: mg(row('w', ['Priya', 'ordered', 'saree', 'but', 'it'], { x: 0, y: 0, dx: 2.2, c: 'blue', w: 1.8, d: 1.3, top: 1, fs: 11 }), { w4: { c: 'amber' } }),
      l: { a: L('w4', 'w2', { flow: 1, c: 'amber', w: 3 }), b: L('w4', 'w0', { dash: 1, c: 'muted' }), c: L('w4', 'w1', { dash: 1, c: 'muted' }) },
    },
    {
      lv: 'f', t: 'Attention is a set of percentages', b: ['For "it", the model’s attention might be: saree 62%, Priya 18%, ordered 12%, but 8%. The new meaning of "it" is a blend of the other words’ information, mixed in those proportions.', 'Every word does this at the same time, which is why transformers train fast on GPUs.'],
      n: 'Bars: how much "it" attends to each word.',
      clear: true,
      s: mg(bars('a', [0.62, 0.18, 0.12, 0.08].map((v) => v * 6), { x: 0, y: 0, dx: 0, dy: -1.6, w: 0.9, d: 0.9, c: 'amber', labels: ['saree 62%', 'Priya 18%', 'ordered 12%', 'but 8%'] }), { a0: { c: 'green' } }),
    },
    {
      lv: 'i', t: 'Queries, keys and values', b: ['Each token produces three vectors: a <b>query</b> ("what am I looking for?"), a <b>key</b> ("what do I contain?") and a <b>value</b> ("what I will pass on").', 'Score = query · key for every pair, scaled and turned into percentages with softmax (P4.02). The output is the percentage-weighted sum of the values.'],
      n: 'Match queries to keys, then mix values.',
      clear: true,
      s: { q: Tl('query of "it"', 0, 0, { top: 1, c: 'blue', w: 2.8, d: 1.3, fs: 11 }), k: Tl('keys of all\nwords', 0, 2.4, { top: 1, c: 'amber', w: 2.8, d: 1.6, fs: 11 }), sm: B('scores →\nsoftmax', 4.2, 1.2, { c: 'violet', w: 2.2, d: 1.6, h: 0.8, fs: 10 }), v: Tl('values of\nall words', 4.2, 4.2, { top: 1, c: 'slate', w: 2.4, d: 1.6, fs: 11 }), o: Tl('new meaning\nof "it"', 8.2, 2.4, { top: 1, c: 'green', w: 2.6, d: 1.6, fs: 11 }) },
      l: { a: L('q', 'sm', { flow: 1 }), b: L('k', 'sm', { flow: 1 }), c: L('sm', 'o', { flow: 1 }), d: L('v', 'o', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'i', t: 'Many heads, many questions', b: ['One attention computation can only focus one way. <b>Multi-head attention</b> runs several in parallel (for example 32 heads), each with its own query, key and value weights.', 'One head may track what pronouns refer to, another nearby words, another names or numbers. Their outputs are joined together.'],
      n: 'Each head learns to notice something different.',
      clear: true,
      s: mg(row('h', ['head 1:\nwhat "it" means', 'head 2:\nnearby words', 'head 3:\nnumbers, dates'], { x: 0, y: 0, dx: 0, dy: 2.2, c: 'violet', w: 3.4, d: 1.6, top: 1, fs: 11 }), { j: B('join', 5.0, 2.2, { c: 'slate', w: 1.6, d: 1.4, h: 0.6, fs: 10 }) }),
      l: { a: L('h0', 'j', { flow: 1 }), b: L('h1', 'j', { flow: 1 }), c: L('h2', 'j', { flow: 1 }) },
    },
    {
      lv: 'a', t: 'The block, stacked deep', b: ['A transformer block = multi-head attention → add the input back (residual) and normalise → a feed-forward network on each token → add and normalise. A model stacks 12 to 100+ such blocks.', 'Early blocks capture grammar and nearby words; later blocks capture meaning, facts and task behaviour. The last layer turns each position into next-token chances.'],
      n: 'One block repeated N times; the final layer gives next-token chances.',
      clear: true,
      s: { in: Tl('token +\nposition vectors', 0, 1.6, { top: 1, c: 'blue', w: 2.8, d: 1.8, fs: 11 }), at: B('multi-head\nattention', 4.0, 1.6, { c: 'violet', w: 2.2, d: 1.6, h: 0.9, fs: 10 }), ff: B('feed-\nforward', 7.2, 1.6, { c: 'violet', w: 1.8, d: 1.6, h: 0.9, fs: 10 }), nx: T('× N blocks', 5.6, 4.4, { z: 0, fs: 13, b: 1, c: 'violet' }), out: Tl('next-token\nchances', 10.4, 1.6, { top: 1, c: 'amber', w: 2.4, d: 1.8, fs: 11 }) },
      l: { a: L('in', 'at', { flow: 1 }), b: L('at', 'ff', { flow: 1 }), c: L('ff', 'out', { flow: 1, c: 'amber' }) },
    },
    {
      lv: 'a', t: 'Encoder, decoder, or both', b: ['<b>Encoder</b> (BERT): every token sees every other token; great for understanding tasks such as classification, search embeddings and tagging. <b>Decoder</b> (GPT, Llama, Gemini): a causal mask lets each token see only earlier ones; built for generating text. <b>Encoder–decoder</b> (T5): reads input fully, then generates; used for translation and summarisation.', 'Chat LLMs are decoders; embedding models for search are usually encoders (Phase 6).'],
      n: 'Pick the layout that matches the job.',
      clear: true,
      s: mg(row('k', ['encoder\nunderstand', 'decoder\ngenerate', 'encoder–\ndecoder\ntransform'], { x: 0, y: 0, dx: 3.0, c: 'blue', w: 2.6, d: 2.0, top: 1, fs: 11 }), { k1: { c: 'violet' }, k2: { c: 'teal' }, ex: T('BERT · GPT, Llama, Gemini · T5', 3.0, 3.0, { z: 0, fs: 12, b: 1, c: 'violet' }) }),
    },
  ],
  math: {
    blocks: [
      { h: 'Attention', f: 'Attention(Q, K, V) = softmax( Q Kᵀ / √d_k  + mask ) V' },
      { h: 'Multi-head', f: 'head_i = Attention(X W_i^Q, X W_i^K, X W_i^V)\nMultiHead(X) = concat(head_1 … head_h) W^O' },
      { h: 'Causal mask', f: 'mask_ij = 0 if j ≤ i, −∞ if j > i        (decoders)' },
    ],
    example: {
      intro: 'Query of "it" = [1, 0]; keys: saree [2, 0], Priya [1, 1], but [0, 1]; d_k = 2.',
      steps: ['Scores: q·k = 2, 1, 0. Scaled by √2: 1.41, 0.71, 0.', 'Softmax: e^1.41 = 4.10, e^0.71 = 2.03, e^0 = 1; sum 7.13 → <b>0.58, 0.28, 0.14</b>.', '"it" takes 58% of its new meaning from "saree".'],
    },
  },
  code: {
    scratch: { why: 'Attention for one query and three keys, by hand: dot products, scaling, softmax, weighted sum of values.', src: `from math import exp, sqrt

q = [1.0, 0.0]                                        # query of "it"
keys = {"saree": [2.0, 0.0], "Priya": [1.0, 1.0], "but": [0.0, 1.0]}
values = {"saree": [0.9, 0.1], "Priya": [0.1, 0.8], "but": [0.0, 0.0]}

d = len(q)
scores = {w: sum(a * b for a, b in zip(q, k)) / sqrt(d) for w, k in keys.items()}
total = sum(exp(s) for s in scores.values())
weights = {w: exp(s) / total for w, s in scores.items()}
print("attention weights:", {w: round(p, 2) for w, p in weights.items()})
out = [sum(weights[w] * values[w][i] for w in values) for i in range(2)]
print("new vector for 'it':", [round(x, 2) for x in out], "(mostly saree's value)")` },
    library: { why: 'Multi-head self-attention with a causal mask in NumPy: shapes, the mask, and how each head produces different attention patterns.', src: `import numpy as np

rng = np.random.default_rng(0)
words = ["Priya", "ordered", "a", "saree", "but", "it", "arrived", "late"]
n, d, heads = len(words), 16, 4
X = rng.normal(size=(n, d))
Wq, Wk, Wv = (rng.normal(size=(heads, d, d // heads)) / np.sqrt(d) for _ in range(3))
mask = np.triu(np.full((n, n), -np.inf), 1)            # decoder: no looking at later words


def softmax(z):
    z = z - z.max(-1, keepdims=True); e = np.exp(z); return e / e.sum(-1, keepdims=True)


outs = []
for h in range(heads):
    Q, K, V = X @ Wq[h], X @ Wk[h], X @ Wv[h]
    A = softmax(Q @ K.T / np.sqrt(d // heads) + mask)
    outs.append(A @ V)
    top = words[int(A[5].argmax())]
    print(f"head {h}: 'it' attends most to '{top}' ({A[5].max():.0%}); weights on later words: {A[5, 6:].sum():.0f}")
Y = np.concatenate(outs, axis=-1)
print("output shape (tokens, numbers per token):", Y.shape, "- same as the input, ready for the next block")` },
    prod: { colab: true, why: 'The three layouts in Hugging Face, built from configs: a decoder (GPT-2), an encoder (BERT) and an encoder–decoder (T5). Inspect parameter counts and attention shapes, and confirm the decoder’s causal mask.', src: `${QUIET}
import torch
from transformers import BertConfig, BertModel, GPT2Config, GPT2Model, T5Config, T5Model

torch.manual_seed(0)
dec = GPT2Model(GPT2Config(n_embd=128, n_layer=2, n_head=4, vocab_size=1000, attn_implementation="eager")).eval()   # eager: return attention weights
enc = BertModel(BertConfig(hidden_size=128, num_hidden_layers=2, num_attention_heads=4, intermediate_size=256, vocab_size=1000, attn_implementation="eager")).eval()
ed = T5Model(T5Config(d_model=128, num_layers=2, num_heads=4, d_ff=256, vocab_size=1000)).eval()
for name, m in [("decoder (GPT-style)", dec), ("encoder (BERT-style)", enc), ("encoder-decoder (T5-style)", ed)]:
    print(f"{name:28s} {m.num_parameters():,} parameters")

ids = torch.randint(0, 1000, (1, 6))
with torch.no_grad():
    a_dec = dec(ids, output_attentions=True).attentions[0][0]       # (heads, tokens, tokens)
    a_enc = enc(ids, output_attentions=True).attentions[0][0]
print("attention shape (heads, tokens, tokens):", tuple(a_dec.shape))
print("decoder: attention to later tokens =", round(a_dec.triu(1).sum().item(), 4), "(causal mask)")
print("encoder: attention to later tokens =", round(a_enc.triu(1).sum().item(), 2), "(sees everything)")` },
  },
  industry: {
    when: ['Choosing model types: decoders for generation and chat, encoders for embeddings, classification and search, encoder–decoders for some translation and summarisation.', 'Understanding why long contexts cost more: attention compares every token with every other.'],
    baseline: 'Use decoder LLMs for generation, encoder embedding models for search (Phase 6), and small fine-tuned encoders for high-volume classification.',
    tools: ['Hugging Face transformers', 'Sentence-transformers (encoders for embeddings)', 'FlashAttention and other efficient attention kernels'],
    tradeoffs: ['Attention cost grows with the square of the sequence length; efficient kernels and caching (P4.05) reduce the pain.', 'Encoders are cheaper and faster for understanding tasks but cannot generate fluent text.'],
    failures: ['Using a chat LLM for millions of simple classifications an encoder could do.', 'Using an encoder model to generate replies.', 'Ignoring the quadratic cost of very long prompts.'],
    shopsense: 'ShopSense uses a decoder LLM to write replies, a multilingual encoder to embed products and policies for search, and a fine-tuned small encoder to route messages: each layout where it is strongest.',
    interview: [
      ['Explain self-attention in two sentences.', 'Each token forms a query, key and value; it scores its query against all keys, turns the scores into weights with softmax, and outputs the weighted sum of values.'],
      ['Why do decoders need a causal mask?', 'So each position predicts the next token using only earlier tokens, matching how text is generated one token at a time.'],
    ],
  },
  quiz: [
    { q: 'In attention, scores come from…', opts: ['Values × values', 'Queries · keys', 'Positions only', 'Token IDs'], a: 1, why: 'Q·K.' },
    { q: 'Scores 1.41, 0.71, 0 after softmax: first weight ≈', opts: ['0.33', '0.58', '0.71', '1.41'], a: 1, why: '4.10 / 7.13.' },
    { q: 'Multi-head attention lets the model…', opts: ['Use less memory', 'Focus on different relationships at once', 'Skip softmax', 'Avoid positions'], a: 1, why: 'Parallel heads.' },
    { q: 'GPT-style chat models are…', opts: ['Encoders', 'Decoders', 'Encoder–decoders', 'CNNs'], a: 1, why: 'Generate left to right.' },
    { q: 'For product-search embeddings you would usually use…', opts: ['A decoder chat model', 'An encoder model', 'A GAN', 'A tokenizer only'], a: 1, why: 'Understanding task.' },
  ],
  exercise: {
    task: ['Write <code>attention_weights(q, keys)</code>: scaled dot products (divide by √len(q)) turned into softmax weights, returned as a list in the order of keys.'],
    starter: `from math import exp, sqrt


def attention_weights(q, keys):
    pass


print([round(w, 2) for w in attention_weights([1, 0], [[2, 0], [1, 1], [0, 1]])])`,
    check: `w = attention_weights([1, 0], [[2, 0], [1, 1], [0, 1]])
assert abs(sum(w) - 1) < 1e-12 and [round(x, 2) for x in w] == [0.58, 0.28, 0.14]
assert attention_weights([0, 0], [[1, 2], [3, 4]]) == [0.5, 0.5]`,
    solution: `from math import exp, sqrt


def attention_weights(q, keys):
    scores = [sum(a * b for a, b in zip(q, k)) / sqrt(len(q)) for k in keys]
    m = max(scores)
    e = [exp(s - m) for s in scores]
    return [x / sum(e) for x in e]


print([round(w, 2) for w in attention_weights([1, 0], [[2, 0], [1, 1], [0, 1]])])`,
    hint: 'Dot product, divide by √d, then softmax.',
  },
};

export default [l01, l02, l03, l04];
