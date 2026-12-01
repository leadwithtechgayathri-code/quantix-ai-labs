import { B, Tl, T, L, Cy, row, bars, mg } from '../kit.js';
import { OFFLINE } from './p5shared.js';

const DATA = '#c4cdfb', GOOD = '#c1e4b1', BAD = '#ffc4b1', SIGNAL = '#fddf98', MODEL = '#d9cafb';

const QUIET = `import os, warnings
os.environ["HF_HUB_DISABLE_PROGRESS_BARS"] = "1"
warnings.filterwarnings("ignore")
from transformers.utils import logging
logging.set_verbosity_error()`;

// ===================================================================== P5.05
const l05 = {
  id: 'p5-05', title: 'How LLMs are trained: pre-training, fine-tuning and preference tuning', time: '40 minutes',
  sub: 'An assistant model is made in stages. Pre-training on huge amounts of text gives broad knowledge. Instruction fine-tuning teaches it to follow requests. Preference tuning (RLHF or DPO) makes its answers more helpful and safe. Teams adapt models further with LoRA, but most applications change behaviour with prompts and data, not training.',
  plain: 'Think of training a new shop assistant. First they spend years reading everything: newspapers, books, catalogues (pre-training). Then they shadow a senior colleague and learn how to answer customers (instruction tuning). Finally customers and managers tell them which of their answers were better (preference tuning). Your shop can then give them a short course on your own style (fine-tuning with LoRA).',
  terms: [
    ['Pre-training', 'Training from scratch to predict the next token on trillions of tokens of text (P4.07).'],
    ['Base model', 'The result of pre-training: knowledgeable, but it continues text rather than following instructions.'],
    ['Supervised fine-tuning (SFT)', 'Training on example requests with good responses, so the model answers (P4.09).'],
    ['Preference tuning', 'Training on pairs of answers where people chose the better one (RLHF, DPO) (P4.10).'],
    ['LoRA', 'A small add-on trained on top of a frozen model, a cheap way to adapt style or format (P4.13).'],
    ['Knowledge cutoff', 'The date the pre-training data ends.'],
  ],
  learn: ['Describe the three stages that turn text into an assistant model', 'Explain what each stage adds and what it costs', 'Decide between prompting, retrieval and fine-tuning for a ShopSense need'],
  legend: [[DATA, 'data'], [MODEL, 'model'], [GOOD, 'better behaviour'], [SIGNAL, 'cost']],
  steps: [
    {
      lv: 'f', t: 'Stage 1: read almost everything', b: ['Pre-training feeds the model trillions of tokens of web pages, books and code. Its only task: guess the next token, over and over (P5.01).', 'This stage creates knowledge and fluency, and costs millions of dollars of GPU time. Only a few companies do it.'],
      n: 'The most expensive stage, done rarely.',
      s: { d: Cy('trillions of\ntokens', 0, 1.2, { c: 'blue', r: 1.0, h: 1.2, fs: 10 }), t: B('guess the\nnext token', 3.8, 1.2, { c: 'amber', w: 2.4, d: 1.8, h: 0.8, fs: 10 }), m: B('base model', 7.4, 1.2, { c: 'slate', w: 2.2, d: 1.8, h: 1.1, fs: 10 }) },
      l: { a: L('d', 't', { flow: 1 }), b: L('t', 'm', { flow: 1 }) },
    },
    {
      lv: 'f', t: 'Stage 2: learn to follow requests', b: ['The base model is trained further on tens of thousands of example conversations: a request and a good answer. The loss counts only the answer tokens (P4.09).', 'Now "Can I exchange my saree?" gets an answer instead of more questions.'],
      n: 'Examples teach the habit of answering.',
      clear: true,
      s: { m: B('base model', 0, 1.2, { c: 'slate', w: 2.2, d: 1.8, h: 1.1, fs: 10 }), ex: Tl('request →\ngood answer\nexamples', 3.6, -1.4, { top: 1, c: 'blue', w: 2.6, d: 2.0, fs: 10.5 }), s: B('instruction\nmodel', 6.8, 1.2, { c: 'violet', w: 2.4, d: 1.8, h: 1.1, fs: 10 }) },
      l: { a: L('m', 's', { flow: 1 }), b: L('ex', 's', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'i', t: 'Stage 3: learn which answers people prefer', b: ['People compare two answers and pick the better one: more helpful, more honest, safer. Thousands of such choices train the model toward preferred answers, with RLHF (a reward model and reinforcement learning) or DPO (a direct loss) (P4.10).', 'This stage teaches tone, refusing harmful requests and saying "I don’t know".'],
      n: 'Green: the preferred answer in each pair.',
      clear: true,
      s: { a: Tl('A: "Silk: 7 days,\nunworn."', 0, 0, { top: 1, c: 'green', w: 3.2, d: 1.8, fs: 11 }), b2: Tl('B: "Sure, any\ntime!"', 0, 2.8, { top: 1, c: 'coral', w: 3.2, d: 1.8, fs: 11 }), p: B('preference\ntuning', 4.6, 1.4, { c: 'violet', w: 2.2, d: 1.6, h: 0.9, fs: 10 }), as: B('assistant\nmodel', 8.0, 1.4, { c: 'brand', w: 2.2, d: 1.8, h: 1.1, fs: 10 }) },
      l: { a: L('a', 'p', { flow: 1, c: 'green' }), b: L('b2', 'p', { dash: 1, c: 'coral' }), c: L('p', 'as', { flow: 1 }) },
    },
    {
      lv: 'i', t: 'What each stage costs', b: ['Pre-training: months on thousands of GPUs. Instruction tuning: days to weeks. Preference tuning: similar, plus people to compare answers. A LoRA add-on for your shop’s style: hours on one GPU (P4.13).', 'Applications almost always start from a finished assistant model.'],
      n: 'Bars: relative compute cost by stage (log scale, illustrative).',
      clear: true,
      s: mg(bars('c', [6, 3.5, 3.0, 1.0].map((v) => v * 0.8), { x: 0, y: 0, dx: 0, dy: -1.6, w: 0.9, d: 0.9, c: 'amber', labels: ['pre-training', 'instruction tuning', 'preference tuning', 'LoRA for your shop'] }), { c3: { c: 'green' } }),
    },
    {
      lv: 'a', t: 'Prompt, retrieve or fine-tune?', b: ['<b>Prompting</b> changes behaviour instantly and is where every project starts. <b>Retrieval</b> (RAG, Phase 7) supplies facts that change: policies, catalogues, orders. <b>Fine-tuning</b> (LoRA) teaches stable style, format or narrow skills when prompts get long or inconsistent.', 'A common mistake is fine-tuning to add facts: they go stale, and the model can still blur them.'],
      n: 'Match the method to what needs to change.',
      clear: true,
      s: mg(row('m', ['prompt:\nrules, format', 'retrieve:\nfacts that change', 'fine-tune:\nstable style, skill'], { x: 0, y: 0, dx: 0, dy: 2.4, c: 'green', w: 3.6, d: 1.8, top: 1, fs: 11 }), { m1: { c: 'blue' }, m2: { c: 'violet' } }),
    },
    {
      lv: 'a', t: 'Consequences you design around', b: ['<b>Knowledge cutoff:</b> nothing after the training data. <b>Training-data habits:</b> common phrasing and common "facts" (30-day returns) leak into answers. <b>Safety training</b> can make models refuse borderline requests or hedge. <b>Updates:</b> providers retrain and replace models, so outputs can change: pin model versions and re-run your tests.', 'Each of these shows up in the project’s stress lab.'],
      n: 'Coral: side effects of how models are trained.',
      warn: true,
      clear: true,
      s: mg(row('k', ['knowledge\ncutoff', 'training-data\nhabits', 'over-cautious\nrefusals', 'model\nupdates'], { x: 0, y: 0, dx: 2.6, c: 'coral', w: 2.2, d: 1.8, top: 1, fs: 11 }), {}),
    },
  ],
  math: {
    blocks: [
      { h: 'Pre-training loss', f: 'L = −(1/n) Σ log P(next token)        over all positions' },
      { h: 'Instruction tuning loss', f: 'same, but only over answer tokens (prompt tokens masked)' },
      { h: 'Preference (DPO) loss', f: 'L = −log σ(β [Δ log P(chosen) − Δ log P(rejected)])        Δ: relative to a frozen copy' },
    ],
    example: {
      intro: 'A pre-training run: a 7B model on 2 trillion tokens; compute ≈ 6 × parameters × tokens (P4.08).',
      steps: ['6 × 7×10⁹ × 2×10¹² = <b>8.4×10²²</b> operations: weeks on hundreds of GPUs.', 'A LoRA on 1,200 examples of 200 tokens: 6 × 7×10⁹ × 240,000 × 3 epochs ≈ <b>3×10¹⁶</b>: under an hour on one GPU.', 'Roughly a million times less compute: why teams adapt models instead of training them.'],
    },
  },
  code: {
    scratch: { why: 'The three kinds of training data, built by hand: next-token pairs, an instruction example with masked prompt tokens, and a preference pair.', src: `text = "silk sarees can be exchanged within 7 days"
w = text.split()
print("pre-training pairs:", list(zip(w[:-1], w[1:]))[:4], "...")

prompt = "customer: can i exchange my silk saree ? assistant:".split()
answer = "yes , within 7 days if unworn , with tags .".split()
labels = ["(masked)"] * len(prompt) + answer
print(f"instruction example: {len(prompt)} prompt tokens masked, {len(answer)} answer tokens trained")
print("   labels end with:", labels[-6:])

pair = {"prompt": "can i exchange my silk saree?",
        "chosen": "Silk sarees can be exchanged within 7 days if unworn, with tags.",
        "rejected": "Sure! Any time, no questions asked."}
print("preference pair:", {k: v[:40] for k, v in pair.items()})` },
    library: { why: 'Stages in miniature with NumPy: "pre-train" a next-word table on generic text, then "fine-tune" it on a few shop examples, and see its continuation change from the generic habit to the shop’s policy.', src: `import numpy as np

generic = ("returns within 30 days are common . most shops allow returns within 30 days . "
           "many stores accept returns within 30 days . ") * 20
shop = "silk sarees can be exchanged within 7 days . silk returns within 7 days if unworn . " * 3
vocab = sorted(set((generic + shop).split())); idx = {w: i for i, w in enumerate(vocab)}
W = np.zeros((len(vocab), len(vocab)))


def train(text, steps, lr):
    ws = [idx[w] for w in text.split()]
    x, y = np.array(ws[:-1]), np.array(ws[1:])
    for _ in range(steps):
        z = W[x]; p = np.exp(z - z.max(1, keepdims=True)); p /= p.sum(1, keepdims=True)
        g = p.copy(); g[np.arange(len(y)), y] -= 1
        np.add.at(W, x, -lr * g)


def after(word):
    p = np.exp(W[idx[word]] - W[idx[word]].max()); p /= p.sum()
    return {vocab[i]: round(float(p[i]), 2) for i in np.argsort(-p)[:2]}


train(generic, 200, 0.5)
print("after pre-training,  'within' ->", after("within"))
train(shop, 60, 0.5)
print("after fine-tuning,   'within' ->", after("within"))
print("fine-tuning shifted the habit, but '30' is still there: facts that matter belong in the prompt or retrieval")` },
    prod: { colab: true, why: 'Stage 1 and 2 with Hugging Face on a tiny GPT-2: pre-train on generic text, then instruction-tune on shop examples with the prompt masked from the loss, and compare the answers before and after.', src: `${QUIET}
import torch
from transformers import GPT2Config, GPT2LMHeadModel

generic = "returns within 30 days are common . most shops allow returns within 30 days . customers like quick refunds . " * 30
pairs = [("q : can i exchange silk ? a :", "silk exchanged within 7 days if unworn ."),
         ("q : can i exchange cotton ? a :", "cotton exchanged within 15 days ."),
         ("q : how long is a refund ? a :", "refunds take 5 to 7 working days .")]
vocab = sorted(set(generic.split()) | {w for p, a in pairs for w in (p + " " + a).split()} | {"<eos>"})
idx = {w: i for i, w in enumerate(vocab)}; enc = lambda s: [idx[w] for w in s.split()]
torch.manual_seed(0)
model = GPT2LMHeadModel(GPT2Config(vocab_size=len(vocab), n_positions=48, n_embd=64, n_layer=2, n_head=2))
opt = torch.optim.AdamW(model.parameters(), lr=3e-3)
data = torch.tensor(enc(generic))
for step in range(150):                                   # stage 1: pre-training on generic text
    s = torch.randint(0, len(data) - 13, (16,))
    batch = torch.stack([data[i:i + 13] for i in s])
    loss = model(batch, labels=batch).loss; opt.zero_grad(); loss.backward(); opt.step()


def answer(prompt):
    model.eval()
    out = model.generate(torch.tensor([enc(prompt)]), max_new_tokens=8, do_sample=False, pad_token_id=idx["<eos>"], eos_token_id=idx["."])
    model.train()
    return " ".join(vocab[i] for i in out[0, len(enc(prompt)):].tolist())


print("base model:      ", answer("q : can i exchange silk ? a :"))
for step in range(400):                                   # stage 2: instruction tuning, prompt masked
    loss = 0
    for p, a in pairs:
        ids = torch.tensor(enc(p) + enc(a)); labels = torch.tensor([-100] * len(enc(p)) + enc(a))
        loss = loss + model(ids[None], labels=labels[None]).loss
    opt.zero_grad(); (loss / len(pairs)).backward(); opt.step()
print("instruction-tuned:", answer("q : can i exchange silk ? a :"))
print("instruction-tuned:", answer("q : how long is a refund ? a :"))` },
  },
  industry: {
    when: ['Deciding whether a need calls for a prompt change, retrieval or fine-tuning.', 'Understanding why a model behaves the way it does (refusals, habits, cutoff).'],
    baseline: 'Start with a strong assistant model and prompts; add retrieval for changing facts; fine-tune (LoRA) only for stable style, format or narrow skills, measured on a test set.',
    tools: ['Hosted fine-tuning APIs', 'Hugging Face TRL and PEFT (P4.09–P4.13)', 'Evaluation sets to compare before and after'],
    tradeoffs: ['Fine-tuning gives consistent behaviour with shorter prompts but costs training effort and must be redone for new base models.', 'Retrieval keeps facts current but adds a search system to run (Phases 6–7).'],
    failures: ['Fine-tuning to add facts that change weekly.', 'Not pinning model versions, so a provider update silently changes outputs.', 'Fine-tuning on examples that contain errors: the model learns them.'],
    shopsense: 'ShopSense never fine-tunes policies into a model. Policies go into prompts (and later retrieval); a LoRA add-on is used only for the brand voice of product descriptions (Phase 4 project).',
    interview: [
      ['What are the stages of building a chat LLM?', 'Pre-training on large text corpora, supervised instruction fine-tuning, and preference tuning (RLHF or DPO), often followed by safety tuning.'],
      ['When should you fine-tune instead of using RAG?', 'Fine-tune for stable behaviour, style or format; use retrieval for knowledge that changes or must be cited.'],
    ],
  },
  quiz: [
    { q: 'Which stage creates broad knowledge?', opts: ['Preference tuning', 'Pre-training', 'Prompting', 'LoRA'], a: 1, why: 'Reading trillions of tokens.' },
    { q: 'Instruction tuning mainly teaches the model to…', opts: ['Know new facts', 'Answer requests', 'Run faster', 'Use less memory'], a: 1, why: 'Habit of answering.' },
    { q: 'RLHF and DPO use…', opts: ['Raw web text', 'Pairs of answers with a preferred one', 'Images', 'Token IDs only'], a: 1, why: 'Preferences.' },
    { q: 'ShopSense’s return policy changes monthly. Best approach?', opts: ['Fine-tune it in', 'Put it in the prompt or retrieve it', 'Pre-train a new model', 'Ignore it'], a: 1, why: 'Facts that change.' },
    { q: 'Why pin a model version?', opts: ['Cheaper tokens', 'Provider updates can change outputs', 'Required for streaming', 'Faster training'], a: 1, why: 'Reproducibility.' },
  ],
  exercise: {
    task: ['Write <code>choose_method(need)</code>: return "retrieval" if need["facts_change"], else "fine-tune" if need["stable_style"] and need["examples"] >= 500, else "prompt".'],
    starter: `def choose_method(need):
    pass


print(choose_method({"facts_change": True, "stable_style": False, "examples": 0}),
      choose_method({"facts_change": False, "stable_style": True, "examples": 1200}),
      choose_method({"facts_change": False, "stable_style": True, "examples": 50}))`,
    check: `assert choose_method({"facts_change": True, "stable_style": True, "examples": 5000}) == "retrieval"
assert choose_method({"facts_change": False, "stable_style": True, "examples": 1200}) == "fine-tune"
assert choose_method({"facts_change": False, "stable_style": True, "examples": 50}) == "prompt"
assert choose_method({"facts_change": False, "stable_style": False, "examples": 9999}) == "prompt"`,
    solution: `def choose_method(need):
    if need["facts_change"]:
        return "retrieval"
    if need["stable_style"] and need["examples"] >= 500:
        return "fine-tune"
    return "prompt"


print(choose_method({"facts_change": True, "stable_style": False, "examples": 0}),
      choose_method({"facts_change": False, "stable_style": True, "examples": 1200}),
      choose_method({"facts_change": False, "stable_style": True, "examples": 50}))`,
    hint: 'Check changing facts first.',
  },
};

// ===================================================================== P5.06
const l06 = {
  id: 'p5-06', title: 'How an LLM generates: next-token prediction, sampling, temperature, top-k and top-p', time: '40 minutes',
  sub: 'At every step the model outputs a chance for every possible next token. The app’s settings decide how one is picked: always the most likely (greedy), or a random draw shaped by temperature, top-k and top-p. These few settings control how safe, varied and repeatable the answers are, and they map directly to API parameters.',
  plain: 'Picture a spinning wheel where each possible next word has a slice sized by its chance. Greedy decoding skips the wheel and takes the biggest slice. Temperature reshapes the wheel: low makes the big slice bigger, high evens the slices out. Top-k and top-p remove the tiny silly slices before you spin. Spin, write the word, build a new wheel, repeat.',
  terms: [
    ['Logits', 'The raw score the model gives each possible next token (P4.02).'],
    ['Greedy decoding', 'Always picking the most likely token: repeatable but can be dull or repetitive.'],
    ['Sampling', 'Picking the next token at random according to the chances.'],
    ['Temperature', 'A setting that sharpens (low) or flattens (high) the chances before sampling (P4.03).'],
    ['Top-k / top-p', 'Keep only the k most likely tokens, or the smallest set whose chances add up to p, before sampling (P4.04).'],
    ['Seed', 'A number that fixes the random draws, so the same request can be repeated.'],
  ],
  learn: ['Describe the generation loop from logits to the next token', 'Predict the effect of temperature, top-k and top-p on the chances', 'Choose settings for factual, creative and structured tasks, and use them through an API'],
  legend: [[SIGNAL, 'chance'], [GOOD, 'kept / picked'], [BAD, 'cut'], [MODEL, 'setting']],
  steps: [
    {
      lv: 'f', t: 'A chance for every next word', b: ['After "Your saree will arrive on", the model gives each token a chance: Thursday 46%, Friday 30%, Monday 14%, tomorrow 6%, and tiny chances for thousands of others.', 'These come from the logits through softmax (P4.02).'],
      n: 'Bars: chances for the next token.',
      s: mg(bars('p', [0.46, 0.30, 0.14, 0.06].map((v) => v * 6), { x: 0, y: 0, dx: 0, dy: -1.6, w: 0.9, d: 0.9, c: 'amber', labels: ['Thursday', 'Friday', 'Monday', 'tomorrow'] }), { t: T('T = 1', 2.4, -6.4, { z: 2.8, fs: 14, b: 1, c: 'violet' }) }),
    },
    {
      lv: 'f', t: 'Pick one, add it, repeat', b: ['The app picks a token (here "Thursday"), adds it to the text and asks the model again for the next one. The loop ends at a stop token or the maximum length.', 'Greedy decoding always picks the tallest bar: the same answer every time.'],
      n: 'Green: the picked token.',
      s: { p0: { c: 'green' } },
    },
    {
      lv: 'i', t: 'Temperature reshapes the chances', b: ['Low temperature (0.2) makes the favourite dominate: Thursday about 88%. High temperature (1.5) evens things out: Thursday about 38%, and unlikely tokens grow.', 'Low for facts, extraction and JSON; around 0.7 for natural writing; higher only for brainstorming.'],
      n: 'Taller top bar at low temperature.',
      s: { p0: { h: 0.88 * 6, c: 'green' }, p1: { h: 0.11 * 6 }, p2: { h: 0.01 * 6 + 0.04 }, p3: { h: 0.04 }, t: { t: 'T = 0.2' } },
    },
    {
      lv: 'i', t: 'Top-k and top-p cut the long tail', b: ['Even at a sensible temperature, thousands of odd tokens keep small chances that add up. <b>Top-k</b> keeps only the k most likely; <b>top-p</b> keeps the most likely tokens until their chances add up to p (say 0.9), then renormalises.', 'With top-p 0.9 here, Thursday, Friday and Monday stay; "tomorrow" and the tail are cut.'],
      n: 'Green: kept. Coral: cut before sampling.',
      s: { p0: { h: 0.46 * 6, c: 'green' }, p1: { h: 0.30 * 6, c: 'green' }, p2: { h: 0.14 * 6, c: 'green' }, p3: { h: 0.06 * 6, c: 'coral' }, t: { t: 'top-p 0.9' } },
    },
    {
      lv: 'a', t: 'Speed: prefill, decode and the KV cache', b: ['The prompt is processed in one parallel pass (prefill), which sets the time to first token. Then tokens come one by one (decode), each fast because keys and values of earlier tokens are cached (P4.05).', 'Streaming (P5.09) shows tokens as they are decoded. Long prompts slow the start; long answers slow the finish and cost more.'],
      n: 'Prompt once, then one token per step.',
      clear: true,
      s: { pf: Tl('prefill:\nwhole prompt', 0, 1.2, { top: 1, c: 'blue', w: 3.0, d: 1.8, fs: 11 }), dc: Tl('decode:\none token per step', 4.4, 1.2, { top: 1, c: 'green', w: 3.2, d: 1.8, fs: 11 }), kv: Cy('KV cache', 4.4, 4.2, { c: 'amber', r: 0.7, h: 0.8, fs: 10 }) },
      l: { a: L('pf', 'dc', { flow: 1 }), b: L('kv', 'dc', { flow: 1 }) },
    },
    {
      lv: 'a', t: 'Settings in an API call', b: ['The same ideas appear as API parameters: <code>temperature</code>, <code>top_p</code>, <code>max_tokens</code>, <code>stop</code>, <code>seed</code> (repeatable sampling where supported) and <code>logprobs</code> (the chosen tokens’ log-probabilities, useful as a confidence signal).', 'Change one setting at a time and measure on your test set; reasoning models may ignore some of these.'],
      n: 'Each tile is one API parameter.',
      clear: true,
      s: mg(row('s', ['temperature', 'top_p', 'max_tokens', 'stop', 'seed', 'logprobs'], { x: 0, y: 0, dx: 0, dy: 1.7, c: 'violet', w: 2.8, d: 1.3, top: 1, fs: 11 }), { u: Tl('facts / JSON:\nT 0–0.2', 4.4, 1.7, { top: 1, c: 'green', w: 2.8, d: 1.6, fs: 11 }), w2: Tl('writing:\nT ~0.7, top_p 0.9', 4.4, 4.4, { top: 1, c: 'amber', w: 3.2, d: 1.6, fs: 11 }) }),
    },
  ],
  math: {
    blocks: [
      { h: 'Softmax with temperature', f: 'pᵢ = e^{zᵢ / T} / Σⱼ e^{zⱼ / T}' },
      { h: 'Top-p', f: 'keep the smallest set S of most likely tokens with Σ_{i∈S} pᵢ ≥ p; renormalise within S' },
      { h: 'Log-probability as confidence', f: 'logprob = ln p(chosen token)        near 0: confident; very negative: unsure' },
    ],
    example: {
      intro: 'Chances Thursday 0.46, Friday 0.30, Monday 0.14, tomorrow 0.06, others 0.04.',
      steps: ['Top-p 0.9: 0.46 → 0.76 → <b>0.90</b>: keep three tokens.', 'Renormalise: Thursday 0.46 / 0.90 = <b>0.51</b>, Friday 0.33, Monday 0.16.', 'logprob of "Thursday" at the original chances: ln 0.46 = <b>−0.78</b>; a logprob of −3 would signal an unsure guess worth checking.'],
    },
  },
  code: {
    scratch: { why: 'Temperature and top-p applied by hand to the next-token chances.', src: `from math import exp, log

tokens = ["Thursday", "Friday", "Monday", "tomorrow", "banana"]
logits = [2.0, 1.57, 0.81, -0.03, -0.9]


def softmax_t(z, T):
    e = [exp((x - max(z)) / T) for x in z]
    return [x / sum(e) for x in e]


for T in [0.2, 1.0, 1.5]:
    print(f"T = {T}: " + "  ".join(f"{t} {p:.2f}" for t, p in zip(tokens, softmax_t(logits, T))))

p = softmax_t(logits, 1.0)
order = sorted(range(len(p)), key=lambda i: -p[i]); kept, total = [], 0
for i in order:
    kept.append(i); total += p[i]
    if total >= 0.9: break
print("top-p 0.9 keeps:", [tokens[i] for i in kept], "| logprob of Thursday:", round(log(p[0]), 2))` },
    library: { why: 'A full generation loop in NumPy over a small next-word table: greedy versus sampling at several temperatures, with and without top-p, counting how varied and how sensible the outputs are.', src: `import numpy as np

V = ["your", "saree", "arrives", "thursday", "friday", "soon", "banana", "."]
Z = {"<s>": [3, 0, 0, 0, 0, 0, -2, -3], "your": [-3, 3, 0, 0, 0, 0, -2, -3], "saree": [-3, -3, 3, 0, 0, 0, -1, -2],
     "arrives": [-3, -3, -3, 2.0, 1.6, 0.8, -0.5, -2], "thursday": [-3, -3, -3, -3, -3, -3, -3, 3], "friday": [-3, -3, -3, -3, -3, -3, -3, 3],
     "soon": [-3, -3, -3, -3, -3, -3, -3, 3], "banana": [-1, 0, 0, 0, 0, 0, 0, 1]}
rng = np.random.default_rng(0)


def generate(T=1.0, top_p=1.0, greedy=False):
    w, out = "<s>", []
    while w != "." and len(out) < 8:
        z = np.array(Z[w], float) / max(T, 1e-6); p = np.exp(z - z.max()); p /= p.sum()
        if top_p < 1:
            o = np.argsort(-p); keep = o[: np.searchsorted(np.cumsum(p[o]), top_p) + 1]
            m = np.zeros_like(p); m[keep] = p[keep]; p = m / m.sum()
        w = V[int(p.argmax())] if greedy else V[rng.choice(len(V), p=p)]
        out.append(w)
    return " ".join(out)


print("greedy:", generate(greedy=True))
for T, tp in [(0.3, 1.0), (1.0, 1.0), (1.8, 1.0), (1.8, 0.9)]:
    outs = [generate(T, tp) for _ in range(200)]
    odd = np.mean(["banana" in o for o in outs])
    print(f"T {T}, top-p {tp}: {len(set(outs)):2d} different answers, {odd:.0%} contain 'banana'")` },
    prod: { colab: true, why: 'Decoding settings in Hugging Face (on a small GPT-2) and in an LLM API call (OpenAI library, or the offline stand-in): the same parameters, two places.', src: `${QUIET}
import torch
from transformers import GPT2Config, GPT2LMHeadModel
from transformers.generation.logits_process import TemperatureLogitsWarper, TopPLogitsWarper

torch.manual_seed(0)
lm = GPT2LMHeadModel(GPT2Config(vocab_size=300, n_positions=64, n_embd=64, n_layer=2, n_head=2, tie_word_embeddings=False)).eval()
with torch.no_grad():
    lm.lm_head.weight.mul_(8)
    ids = torch.tensor([[11, 42, 7]]); scores = lm(ids).logits[:, -1]
for T in [0.2, 1.0, 1.5]:
    p = torch.softmax(TemperatureLogitsWarper(T)(ids, scores.clone()), -1)[0]
    kept = (torch.softmax(TopPLogitsWarper(0.9)(ids, TemperatureLogitsWarper(T)(ids, scores.clone())), -1)[0] > 0).sum().item()
    print(f"temperature {T}: top token {p.max().item():.2f}; top-p 0.9 keeps {kept} tokens")
out = lm.generate(ids, max_new_tokens=5, do_sample=True, temperature=0.7, top_p=0.9, pad_token_id=0)
print("hf generate(temperature=0.7, top_p=0.9):", out[0, 3:].tolist())

${OFFLINE}
client = make_client()
r = client.chat.completions.create(model=MODEL, temperature=0.2, top_p=0.9, max_tokens=60, seed=7, stop=["\\n\\n"],
                                   messages=[{"role": "user", "content": "Policy:\\n- Orders shipped by Monday reach Coimbatore by Thursday.\\n\\nQ: When will my order arrive?"}])
print("API call with the same settings:", r.choices[0].message.content)` },
  },
  industry: {
    when: ['Every generation call; settings are part of the product’s behaviour and must be versioned with the prompt.'],
    baseline: 'Temperature 0–0.2 for facts, extraction, classification and JSON; about 0.7 with top-p 0.9 for writing; always a max_tokens; seed where supported for reproducible tests.',
    tools: ['API parameters (temperature, top_p, max_tokens, stop, seed, logprobs)', 'Hugging Face generate and logits processors'],
    tradeoffs: ['Lower temperature: consistent and safer, but repetitive. Higher: varied, but more errors.', 'Logprobs are a cheap confidence signal but not proof of correctness.'],
    failures: ['High temperature for policy answers.', 'Changing temperature and top-p together, so results cannot be explained.', 'No max_tokens: runaway answers and costs.'],
    shopsense: 'Support answers run at temperature 0.2 with a 200-token limit; product blurbs at 0.7 with top-p 0.9. Any answer containing a date or amount whose tokens have logprob below −2 is sent for a check.',
    interview: [
      ['What does temperature do?', 'Divides the logits before softmax: lower values concentrate probability on the top tokens, higher values spread it out.'],
      ['Top-k vs top-p?', 'Top-k keeps a fixed number of tokens; top-p keeps a variable number whose cumulative probability reaches p, adapting to the model’s confidence.'],
    ],
  },
  quiz: [
    { q: 'Greedy decoding picks…', opts: ['A random token', 'The most likely token', 'The least likely', 'Two tokens'], a: 1, why: 'Argmax.' },
    { q: 'Lowering temperature makes the top token’s chance…', opts: ['Smaller', 'Larger', 'Unchanged', 'Zero'], a: 1, why: 'Sharper distribution.' },
    { q: 'Top-p 0.9 on 0.46, 0.30, 0.14, 0.06… keeps…', opts: ['1 token', '2 tokens', '3 tokens', 'All'], a: 2, why: 'Sum reaches 0.90.' },
    { q: 'Best temperature for JSON extraction?', opts: ['0–0.2', '1.5', '2.0', 'Any'], a: 0, why: 'Consistency.' },
    { q: 'Time to first token is mostly…', opts: ['Decode', 'Prefill of the prompt', 'Network only', 'Tokenizer download'], a: 1, why: 'Processing the prompt.' },
  ],
  exercise: {
    task: ['Write <code>softmax_t(z, T)</code> and <code>top_p_keep(probs, p)</code> returning the indices kept by top-p (most likely first).'],
    starter: `from math import exp


def softmax_t(z, T):
    pass


def top_p_keep(probs, p):
    pass


print([round(x, 2) for x in softmax_t([2.0, 1.0, 0.0], 1.0)], top_p_keep([0.46, 0.30, 0.14, 0.06, 0.04], 0.9))`,
    check: `assert [round(x, 3) for x in softmax_t([2.0, 1.0, 0.0], 1.0)] == [0.665, 0.245, 0.09]
assert top_p_keep([0.46, 0.30, 0.14, 0.06, 0.04], 0.9) == [0, 1, 2]
assert top_p_keep([0.1, 0.7, 0.2], 0.5) == [1]`,
    solution: `from math import exp


def softmax_t(z, T):
    m = max(z)
    e = [exp((x - m) / T) for x in z]
    return [x / sum(e) for x in e]


def top_p_keep(probs, p):
    order = sorted(range(len(probs)), key=lambda i: -probs[i])
    kept, total = [], 0.0
    for i in order:
        kept.append(i)
        total += probs[i]
        if total >= p - 1e-12:
            break
    return kept


print([round(x, 2) for x in softmax_t([2.0, 1.0, 0.0], 1.0)], top_p_keep([0.46, 0.30, 0.14, 0.06, 0.04], 0.9))`,
    hint: 'Sort indices by probability, accumulate until the total reaches p.',
  },
};

// ===================================================================== P5.07
const l07 = {
  id: 'p5-07', title: 'Choosing a model: closed APIs, open models and Hugging Face', time: '40 minutes',
  sub: 'There is no single best LLM. Closed models are reached only through a provider’s API; open models can be downloaded from Hugging Face and run on your own servers. Choosing means weighing quality on your task, cost, speed, context length, privacy and licence, and often routing easy and hard requests to different models.',
  plain: 'Choosing a model is like choosing transport for deliveries. You can hire a courier company (a closed API: no vehicles to maintain, pay per parcel) or buy your own vans (open models: upfront effort, cheap per parcel at volume, full control). A scooter suits small parcels, a truck suits heavy ones; a smart business uses both and sends each parcel the right way.',
  terms: [
    ['Closed (proprietary) model', 'Available only through the provider’s API (for example GPT or Gemini models).'],
    ['Open-weight model', 'Weights can be downloaded and run yourself under its licence (for example Llama, Gemma, Mistral, Qwen).'],
    ['Hugging Face Hub', 'Where most open models live, each with a model card and licence (P4.11).'],
    ['OpenAI-compatible server', 'Software such as vLLM or Ollama that serves an open model behind the same API shape as OpenAI, so the same client code works.'],
    ['Model routing', 'Sending each request to a model chosen by difficulty, cost or language.'],
    ['Benchmark', 'A public test set; useful for shortlisting, not a substitute for testing on your own task.'],
  ],
  learn: ['Compare closed APIs and open models on cost, control, privacy and effort', 'Shortlist models with a scorecard and test them on your own data', 'Use Hugging Face and OpenAI-compatible servers, and route requests between models'],
  legend: [[MODEL, 'closed API'], [GOOD, 'open model'], [SIGNAL, 'score'], [BAD, 'ruled out']],
  steps: [
    {
      lv: 'f', t: 'Rent or own', b: ['<b>Closed API:</b> sign up, send requests, pay per token. Best quality at the frontier, nothing to run, but data goes to the provider and you depend on their prices and changes.', '<b>Open model:</b> download from Hugging Face, run it yourself or with a host. More effort, full control, data stays with you, cheap per token at high volume.'],
      n: 'Two ways to get an LLM.',
      s: { app: B('ShopSense\napp', 0, 1.6, { c: 'blue', w: 2.2, d: 1.8, h: 1.0, fs: 10 }), api: B('closed API\n(pay per token)', 4.8, -0.8, { c: 'violet', w: 2.6, d: 1.8, h: 0.9, fs: 10 }), own: B('open model on\nyour GPUs', 4.8, 4.0, { c: 'green', w: 2.6, d: 1.8, h: 0.9, fs: 10 }) },
      l: { a: L('app', 'api', { flow: 1 }), b: L('app', 'own', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'f', t: 'Small, medium, large', b: ['Small models (1–8B) are fast and cheap and fine for routing, extraction and simple answers. Large models handle harder reasoning, long documents and subtle writing, at many times the cost and delay.', 'Many products need both.'],
      n: 'Bars: illustrative relative cost per 1,000 conversations by model size.',
      clear: true,
      s: mg(bars('s', [0.3, 1.2, 4.0].map((v) => v * 1.1), { x: 0, y: 0, dx: 0, dy: -1.6, w: 0.9, d: 0.9, c: 'violet', labels: ['small', 'medium', 'large'] }), { s0: { c: 'green' }, s2: { c: 'coral' } }),
    },
    {
      lv: 'i', t: 'A scorecard, not a leaderboard', b: ['Score each candidate on <b>your</b> test questions: quality, cost per 1,000 conversations, speed (time to first token, tokens per second), context length, Indian-language support, privacy (can customer data leave India?) and licence.', 'Weight the criteria by what matters for the product, then compare.'],
      n: 'Columns: criteria. The weights reflect the product’s priorities.',
      clear: true,
      s: mg(row('c', ['quality on\nyour tests', 'cost', 'speed', 'Tamil and\nHindi', 'privacy', 'licence'], { x: 0, y: 0, dx: 2.0, c: 'amber', w: 1.8, d: 1.8, top: 1, fs: 10.5 }), { c0: { c: 'green' } }),
    },
    {
      lv: 'i', t: 'Hugging Face: the home of open models', b: ['The Hub hosts open models with model cards: size, languages, intended use, evaluation and licence (P4.11). You can test a model in a few lines with <code>pipeline(...)</code>, run it with <code>transformers</code>, or call it through Hugging Face Inference Providers without managing GPUs.', 'Always read the licence: some forbid commercial use.'],
      n: 'Find, check the card, test, then decide how to run it.',
      clear: true,
      s: { hub: B('Hugging Face\nHub', 0, 1.6, { c: 'amber', w: 2.6, d: 2.0, h: 1.0, fs: 10 }), card: Tl('model card:\nsize, licence,\nlanguages', 3.8, 0, { top: 1, c: 'slate', w: 2.8, d: 2.0, fs: 10.5 }), run: Tl('pipeline /\ntransformers', 3.8, 3.2, { top: 1, c: 'green', w: 2.8, d: 1.6, fs: 11 }), inf: Tl('Inference\nProviders', 7.6, 1.6, { top: 1, c: 'violet', w: 2.4, d: 1.6, fs: 11 }) },
      l: { a: L('hub', 'card', { flow: 1 }), b: L('hub', 'run', { flow: 1 }), c: L('run', 'inf', { dash: 1, c: 'muted' }) },
    },
    {
      lv: 'a', t: 'One client, many models', b: ['Servers such as vLLM and Ollama run open models behind an OpenAI-compatible API. Your code keeps using the OpenAI library and changes only <code>base_url</code> and <code>model</code>.', 'Keep the provider choice in configuration, so moving between a closed API and your own server is a settings change, tested against the same evaluation set.'],
      n: 'Same code; switch base_url and model in configuration.',
      clear: true,
      s: { code: B('client = OpenAI(\nbase_url, model)', 0, 1.6, { c: 'blue', w: 3.0, d: 1.8, h: 0.9, fs: 10 }), a: Tl('provider API', 4.6, 0, { top: 1, c: 'violet', w: 2.6, d: 1.4, fs: 11 }), b2: Tl('vLLM on your\nGPU', 4.6, 2.0, { top: 1, c: 'green', w: 2.6, d: 1.6, fs: 11 }), c: Tl('Ollama on a\nlaptop', 4.6, 4.2, { top: 1, c: 'green', w: 2.6, d: 1.6, fs: 11 }) },
      l: { a: L('code', 'a', { flow: 1 }), b: L('code', 'b2', { flow: 1, c: 'green' }), c: L('code', 'c', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'a', t: 'Route each request to the right model', b: ['Send simple, common questions (order status, return window) to a small cheap model; send long, unusual or unhappy messages to a large one. A small classifier or rules decide the route.', 'If 80% of traffic can go to a model costing a tenth as much, the bill falls by about 70% at similar quality, measured on your test set.'],
      n: 'Green: the cheap path for easy requests.',
      clear: true,
      s: { q: Tl('incoming\nquestion', 0, 1.6, { top: 1, c: 'blue', w: 2.4, d: 1.8, fs: 11 }), r: B('router', 3.4, 1.6, { c: 'amber', w: 1.8, d: 1.4, h: 0.7, fs: 10 }), s: B('small model\n80% of traffic', 7.0, -0.8, { c: 'green', w: 2.6, d: 1.6, h: 0.8, fs: 10 }), l: B('large model\n20%', 7.0, 4.2, { c: 'violet', w: 2.6, d: 1.6, h: 1.0, fs: 10 }) },
      l: { a: L('q', 'r', { flow: 1 }), b: L('r', 's', { flow: 1, c: 'green' }), c: L('r', 'l', { flow: 1 }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Weighted score', f: 'score(model) = Σ_c weight_c × rating_c(model)' },
      { h: 'Routing cost', f: 'cost = share_small × cost_small + (1 − share_small) × cost_large' },
      { h: 'Self-hosting break-even', f: 'self-host if GPU cost per month < API cost per month at your volume (plus the team’s time)' },
    ],
    example: {
      intro: 'Large model ₹10 per 1,000 conversations, small model ₹1 (illustrative); 80% of conversations can go to the small model.',
      steps: ['All large: <b>₹10</b> per 1,000.', 'Routed: 0.8 × 1 + 0.2 × 10 = 0.8 + 2.0 = <b>₹2.8</b> per 1,000: 72% less.', 'At 3 million conversations a month: ₹30,000 vs ₹8,400.'],
    },
  },
  code: {
    scratch: { why: 'A weighted scorecard for three candidate models, using your own test results and the product’s priorities.', src: `weights = {"quality": 0.35, "cost": 0.20, "speed": 0.15, "indian_languages": 0.15, "privacy": 0.15}
models = {     # ratings 1-5 from YOUR tests and checks (illustrative)
    "large closed API": {"quality": 5, "cost": 2, "speed": 3, "indian_languages": 4, "privacy": 2},
    "small closed API": {"quality": 3, "cost": 5, "speed": 5, "indian_languages": 3, "privacy": 2},
    "8B open model, self-hosted": {"quality": 4, "cost": 4, "speed": 4, "indian_languages": 3, "privacy": 5},
}
ranked = sorted(models, key=lambda m: -sum(weights[c] * models[m][c] for c in weights))
for m in ranked:
    print(f"{m:28s} score {sum(weights[c] * models[m][c] for c in weights):.2f}")
print("re-weight for a different product, and the ranking can change")` },
    library: { why: 'Routing in simulation: a mix of easy and hard questions, a small and a large model with different accuracies and prices, and a router that sends hard-looking questions to the large model. Compare cost and accuracy.', src: `import random

random.seed(0)
questions = [("easy" if random.random() < 0.8 else "hard") for _ in range(10_000)]
MODELS = {"small": {"cost": 1.0, "acc": {"easy": 0.96, "hard": 0.70}}, "large": {"cost": 10.0, "acc": {"easy": 0.98, "hard": 0.93}}}


def run(policy):
    cost = right = 0
    for q in questions:
        m = policy(q)
        cost += MODELS[m]["cost"] / 1000                      # rupees per conversation
        right += random.random() < MODELS[m]["acc"][q]
    return cost, right / len(questions)


def router(q):                                                # a classifier that spots hard questions 90% of the time
    looks_hard = (q == "hard") if random.random() < 0.9 else (q != "hard")
    return "large" if looks_hard else "small"


for name, policy in [("all small", lambda q: "small"), ("all large", lambda q: "large"), ("routed", router)]:
    cost, acc = run(policy)
    print(f"{name:10s} cost ₹{cost:6.1f} for 10,000 conversations | accuracy {acc:.1%}")` },
    prod: { colab: true, why: 'Two ways to use a model with the same code: the OpenAI library pointed at a provider or at an OpenAI-compatible server for an open model (simulated offline), and a Hugging Face pipeline running a model locally (a tiny one here; use a real Hub id in Colab).', src: `${QUIET}
${OFFLINE}

CONFIG = {
    "provider": {"base_url": None, "model": MODEL},                              # closed API
    "self_hosted": {"base_url": "http://localhost:8000/v1", "model": "my-org/open-8b-instruct"},   # vLLM / Ollama
}


def client_for(name):
    cfg = CONFIG[name]
    kw = {"base_url": cfg["base_url"]} if cfg["base_url"] else {}
    return make_client(**kw), cfg["model"]


for name in CONFIG:
    c, model = client_for(name)                              # offline, both are answered by the stand-in
    r = c.chat.completions.create(model=model, temperature=0, messages=[{"role": "user", "content": "Policy:\\n- Refunds go back to the original payment method within 5 to 7 working days.\\n\\nQ: How long does a refund take?"}])
    print(f"{name:12s} ({model}): {r.choices[0].message.content}")

from tokenizers import Tokenizer, decoders, models, pre_tokenizers
from transformers import GPT2Config, GPT2LMHeadModel, PreTrainedTokenizerFast, pipeline

words = "<pad> <unk> refunds take 5 to 7 working days .".split()
tk = Tokenizer(models.WordLevel({w: i for i, w in enumerate(words)}, unk_token="<unk>"))
tk.pre_tokenizer = pre_tokenizers.Whitespace(); tk.decoder = decoders.WordPiece(prefix="##")
PreTrainedTokenizerFast(tokenizer_object=tk, pad_token="<pad>", unk_token="<unk>").save_pretrained("/tmp/tiny-open")
GPT2LMHeadModel(GPT2Config(vocab_size=len(words), n_positions=16, n_embd=32, n_layer=1, n_head=2, pad_token_id=0)).save_pretrained("/tmp/tiny-open")
gen = pipeline("text-generation", model="/tmp/tiny-open")      # in Colab: pipeline("text-generation", model="<a Hub model id>")
print("local pipeline (untrained, random words):", gen("refunds take", max_new_tokens=3, do_sample=False, return_full_text=False)[0]["generated_text"])` },
  },
  industry: {
    when: ['At the start of every LLM project, and again whenever prices, models or volumes change.'],
    baseline: 'Shortlist two or three models (at least one small), test them on 50–200 of your own examples with the same checks, compare cost and speed, keep provider and model in configuration.',
    tools: ['Provider APIs (OpenAI, Gemini, Anthropic…)', 'Hugging Face Hub and Inference Providers', 'vLLM, TGI, Ollama (OpenAI-compatible serving)', 'LiteLLM and other gateways for routing and fallbacks'],
    tradeoffs: ['Closed APIs: best quality and no operations, but cost per token, data leaves your systems, and models change.', 'Open models: control, privacy and low cost at volume, but you run GPUs and handle updates.'],
    failures: ['Choosing by leaderboard rank alone.', 'Ignoring licences and data-residency rules.', 'Hard-coding one provider everywhere, so switching takes weeks.'],
    shopsense: 'ShopSense routes order-status and return-window questions to a small model and everything else to a large one, with the provider in configuration; an 8B open model on its own GPUs is evaluated quarterly against the hosted models on the same 300 test questions.',
    interview: [
      ['How would you choose an LLM for a product?', 'Define the task and constraints, shortlist models including a small one, test on your own data with the same checks, compare quality, cost, latency, privacy and licence, and keep the choice configurable.'],
      ['Why serve open models behind an OpenAI-compatible API?', 'Application code stays the same; switching between hosted and self-hosted models becomes a configuration change.'],
    ],
  },
  quiz: [
    { q: 'A key advantage of open-weight models is…', opts: ['Always the best quality', 'Control and data staying with you', 'No GPUs needed', 'No licences'], a: 1, why: 'You run them.' },
    { q: 'Leaderboards are best used to…', opts: ['Make the final choice', 'Shortlist candidates', 'Set prices', 'Replace testing'], a: 1, why: 'Then test on your data.' },
    { q: '80% to a ₹1 model and 20% to a ₹10 model cost per 1,000 ≈', opts: ['₹10', '₹2.8', '₹5.5', '₹1'], a: 1, why: '0.8 + 2.0.' },
    { q: 'With vLLM serving an open model, your OpenAI client changes…', opts: ['Everything', 'base_url and model', 'Nothing at all', 'The prompt format only'], a: 1, why: 'Compatible API.' },
    { q: 'Before using an open model commercially, check…', opts: ['Its colour', 'Its licence', 'Its download count only', 'Nothing'], a: 1, why: 'Some forbid commercial use.' },
  ],
  exercise: {
    task: ['Write <code>score(ratings, weights)</code> (weighted sum) and <code>routed_cost(share_small, cost_small, cost_large)</code>.'],
    starter: `def score(ratings, weights):
    pass


def routed_cost(share_small, cost_small, cost_large):
    pass


print(score({"quality": 4, "cost": 5}, {"quality": 0.6, "cost": 0.4}), routed_cost(0.8, 1, 10))`,
    check: `assert abs(score({"quality": 4, "cost": 5}, {"quality": 0.6, "cost": 0.4}) - 4.4) < 1e-12
assert abs(routed_cost(0.8, 1, 10) - 2.8) < 1e-12 and routed_cost(1.0, 1, 10) == 1`,
    solution: `def score(ratings, weights):
    return sum(weights[c] * ratings[c] for c in weights)


def routed_cost(share_small, cost_small, cost_large):
    return share_small * cost_small + (1 - share_small) * cost_large


print(score({"quality": 4, "cost": 5}, {"quality": 0.6, "cost": 0.4}), routed_cost(0.8, 1, 10))`,
    hint: 'Multiply each rating by its weight and add.',
  },
};

export default [l05, l06, l07];
