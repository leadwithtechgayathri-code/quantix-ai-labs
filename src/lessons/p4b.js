import { B, Tl, T, L, row, bars, mg } from '../kit.js';

const DATA = '#c4cdfb', GOOD = '#c1e4b1', BAD = '#ffc4b1', SIGNAL = '#fddf98', MODEL = '#d9cafb', NEUTRAL = '#dde1ea';

const QUIET = `import os, warnings
os.environ["HF_HUB_DISABLE_PROGRESS_BARS"] = "1"
warnings.filterwarnings("ignore")
from transformers.utils import logging
logging.set_verbosity_error()`;

// Small instruction dataset shared by P4.09 and P4.10: listing facts in, a description out.
const SHOP = `COLORS = ["green", "maroon", "blue", "yellow", "pink"]
FABRICS = ["cotton", "silk", "linen"]
STYLE = {"cotton": "soft breathable {c} cotton saree for daily wear .",
         "silk": "rich {c} silk saree with zari for festivals .",
         "linen": "light {c} linen saree for summer days ."}`;

// ===================================================================== P4.07
const l07 = {
  id: 'p4-07', title: 'Learning by guessing: pretraining', time: '40 minutes',
  sub: 'A base model learns by reading huge amounts of text and guessing every next token. Each wrong guess nudges billions of weights. No one labels anything: the text itself is the answer key. This is pretraining, and it is where grammar, facts and style come from.',
  plain: 'Imagine covering every word of a book, one at a time, and guessing it before you uncover it. Do that for millions of books and you get very good at guessing: you learn grammar, common facts and how different kinds of writing sound. That guessing game, played by a computer on trillions of words, is pretraining.',
  terms: [
    ['Pretraining', 'Training a model from scratch to predict the next token on a very large amount of text.'],
    ['Self-supervised', 'The labels come from the data itself: the next token is the target, so no human labelling is needed.'],
    ['Cross-entropy loss', 'The penalty −log p given to the correct next token; small when the model was confident and right (D.04).'],
    ['Perplexity', 'e raised to the average loss: roughly how many words the model is choosing between. Lower is better.'],
    ['Base model', 'A pretrained model before instruction tuning; it continues text rather than following requests.'],
  ],
  learn: ['Turn raw text into input and target pairs by shifting one token', 'Compute cross-entropy loss and perplexity by hand', 'Explain what pretraining does and does not teach a model'],
  legend: [[DATA, 'input token'], [GOOD, 'target token'], [SIGNAL, 'loss'], [BAD, 'not learned']],
  steps: [
    {
      t: 'Text is its own answer key', b: ['Take the sentence "soft cotton saree with woven border". Every word is a question whose answer is the next word: after "soft" comes "cotton", after "soft cotton" comes "saree".', 'Shift the text by one position: the inputs are the words, the targets are the words one step later. No human labels needed.'],
      n: 'Blue: what the model sees. Green: what it must guess.',
      s: mg(row('i', ['soft', 'cotton', 'saree', 'with'], { x: 0, y: 0, dx: 2.2, c: 'blue', w: 1.8, d: 1.3, top: 1, fs: 11 }), row('o', ['cotton', 'saree', 'with', 'woven'], { x: 0, y: 2.6, dx: 2.2, c: 'green', w: 1.8, d: 1.3, top: 1, fs: 11 })),
      l: { a: L('i0', 'o0', { flow: 1 }), b: L('i1', 'o1', { flow: 1 }), c: L('i2', 'o2', { flow: 1 }), d: L('i3', 'o3', { flow: 1 }) },
    },
    {
      t: 'Score every guess', b: ['The model gives the correct word some probability: cotton 0.6, saree 0.9, with 0.3, woven 0.05.', 'The loss for each is −log p: 0.51, 0.11, 1.20, 3.00. Confident and right costs little; a missed word costs a lot. Training lowers the average.'],
      n: 'Bars: loss per position. "woven" was a poor guess.',
      clear: true,
      s: mg(bars('b', [0.51, 0.11, 1.2, 3.0].map((v) => v * 1.3), { x: 0, y: 0, dx: 0, dy: -1.6, w: 0.9, d: 0.9, c: 'amber', labels: ['cotton 0.51', 'saree 0.11', 'with 1.20', 'woven 3.00'] }), { b3: { c: 'coral' } }),
    },
    {
      t: 'Repeat on trillions of tokens', b: ['Each batch of guesses produces a gradient that nudges every weight a little (P1.06). Repeat for months on thousands of GPUs, over trillions of tokens of web pages, books and code.', 'The loss falls fast at first, then slowly. Perplexity falls from the vocabulary size (pure guessing) to single digits.'],
      n: 'Bars: average loss as training goes on (illustrative).',
      clear: true,
      s: mg(bars('c', [10.8, 4.2, 3.0, 2.4].map((v) => v * 0.42), { x: 0, y: 0, dx: 0, dy: -1.6, w: 0.9, d: 0.9, c: 'amber', labels: ['start 10.8', 'early 4.2', 'middle 3.0', 'end 2.4'] }), { c3: { c: 'green' } }),
    },
    {
      t: 'What it learns, and what it does not', b: ['From guessing alone the model learns grammar, common facts, many languages, code and how different writing sounds.', 'It does not learn Rohit’s shop, today’s prices, or how to follow a request politely. Those come later: fine-tuning (P4.09), preferences (P4.10) and retrieval (Phase 5).'],
      n: 'Green: learned from the web. Coral: needs more steps.',
      clear: true,
      s: mg(row('g', ['grammar', 'common facts', 'writing styles'], { x: 0, y: 0, dx: 0, dy: 2.2, c: 'green', w: 3.0, d: 1.6, top: 1, fs: 11 }), row('n', ['Rohit’s shop', 'today’s prices', 'following requests'], { x: 4.4, y: 0, dx: 0, dy: 2.2, c: 'coral', w: 3.0, d: 1.6, top: 1, fs: 11 })),
    },
  ],
  math: {
    blocks: [
      { h: 'Training pairs', f: 'text t₁ t₂ … tₙ\ninput  tᵢ … at position i\ntarget tᵢ₊₁' },
      { h: 'Loss', f: 'L = −(1/n) Σᵢ log P(tᵢ₊₁ | t₁ … tᵢ)' },
      { h: 'Perplexity', f: 'PPL = e^L        uniform guessing over V words: L = ln V, PPL = V' },
    ],
    example: {
      intro: 'Probabilities of the correct next word: 0.6, 0.9, 0.3, 0.05.',
      steps: ['Losses: −ln 0.6 = 0.51, −ln 0.9 = 0.11, −ln 0.3 = 1.20, −ln 0.05 = 3.00.', 'Average loss L = 4.82 / 4 = <b>1.21</b>.', 'Perplexity e^1.21 = <b>3.3</b>: as if choosing among about 3 words each time.', 'A model guessing uniformly over 50,000 tokens has L = ln 50,000 = 10.8 and perplexity 50,000.'],
    },
  },
  code: {
    scratch: { why: 'Make input/target pairs by shifting, then compute loss and perplexity from the probabilities a model gave the correct words.', src: `from math import exp, log

words = "soft cotton saree with woven border".split()
pairs = list(zip(words[:-1], words[1:]))
print("training pairs:", pairs)

p_correct = [0.6, 0.9, 0.3, 0.05, 0.7]          # chance the model gave each true next word
losses = [-log(p) for p in p_correct]
L = sum(losses) / len(losses)
print("losses:", [round(x, 2) for x in losses])
print(f"average loss {L:.2f}, perplexity {exp(L):.1f}")
print(f"pure guessing over 50,000 tokens: loss {log(50000):.1f}, perplexity 50,000")` },
    library: { why: 'Pretraining in miniature: a next-word model (a table of logits) learned by gradient descent on a small corpus. The loss and perplexity fall exactly as in a real run.', src: `import numpy as np

corpus = ("soft cotton saree with woven border . light silk saree with zari border . "
          "soft silk saree with zari border . light cotton saree with woven border . ") * 30
words = corpus.split()
vocab = sorted(set(words)); idx = {w: i for i, w in enumerate(vocab)}; V = len(vocab)
x = np.array([idx[w] for w in words[:-1]]); y = np.array([idx[w] for w in words[1:]])

W = np.zeros((V, V))                              # logits for the next word, given the current word
for step in range(301):
    z = W[x]; p = np.exp(z - z.max(1, keepdims=True)); p /= p.sum(1, keepdims=True)
    loss = -np.log(p[np.arange(len(y)), y]).mean()
    grad = p.copy(); grad[np.arange(len(y)), y] -= 1
    np.add.at(W, x, -1.0 * grad / len(y) * V)       # gradient step
    if step % 75 == 0:
        print(f"step {step:3d}: loss {loss:.3f}, perplexity {np.exp(loss):5.2f}")
print(f"perplexity started at {V} (pure guessing over {V} words)")
nxt = lambda w: vocab[int(W[idx[w]].argmax())]
print("after 'saree' ->", nxt("saree"), "| after 'with' ->", nxt("with"), "(woven and zari are split 50/50)")` },
    prod: { colab: true, why: 'Pretraining a tiny GPT-2 from scratch with Hugging Face. Passing labels=input_ids makes the model shift by one and compute cross-entropy itself.', src: `${QUIET}
import math

import torch
from transformers import GPT2Config, GPT2LMHeadModel

text = ("soft cotton saree with woven border for long days . light silk saree with zari border for festivals . "
        "easy care cotton saree in deep green for office wear . rich kanchi silk saree with gold zari for weddings . ") * 40
words = text.split(); vocab = sorted(set(words)); idx = {w: i for i, w in enumerate(vocab)}
data = torch.tensor([idx[w] for w in words])

torch.manual_seed(0)
model = GPT2LMHeadModel(GPT2Config(vocab_size=len(vocab), n_positions=32, n_embd=64, n_layer=2, n_head=2))
opt = torch.optim.AdamW(model.parameters(), lr=3e-3)
print(f"vocabulary {len(vocab)} words, model {model.num_parameters():,} parameters")
for step in range(151):
    starts = torch.randint(0, len(data) - 17, (16,))
    batch = torch.stack([data[s:s + 17] for s in starts])
    out = model(batch, labels=batch)              # shifts by one inside and returns cross-entropy
    opt.zero_grad(); out.loss.backward(); opt.step()
    if step % 30 == 0:
        print(f"step {step:3d}: loss {out.loss.item():.3f}, perplexity {math.exp(out.loss.item()):6.2f}")

model.eval()
out = model.generate(torch.tensor([[idx["rich"]]]), max_new_tokens=8, do_sample=False, pad_token_id=0)
print("continues 'rich':", " ".join(vocab[i] for i in out[0].tolist()))` },
  },
  industry: {
    when: ['Almost never in a product team: pretraining a large model costs millions of dollars.', 'Small domain models (code, a language, a specialist field) are sometimes pretrained or continued-pretrained by well-funded teams.'],
    baseline: 'Start from an existing pretrained model and fine-tune it, or prompt and retrieve (Phase 5).',
    tools: ['Hugging Face transformers', 'Megatron-LM, DeepSpeed, PyTorch FSDP for large runs', 'Datasets such as FineWeb and The Stack'],
    tradeoffs: ['Continued pretraining on domain text (for example Tamil product text) can help a language or domain, at real compute cost.', 'Data quality matters as much as quantity: filtered, deduplicated text trains better models.'],
    failures: ['Expecting a base model to follow instructions.', 'Assuming the model knows anything after its training data was collected.', 'Training on data you are not allowed to use.'],
    shopsense: 'ShopSense does not pretrain. It starts from an open base model already pretrained on web text, including Indian languages, and adds a small fine-tune (P4.13).',
    interview: [
      ['What is the pretraining objective of a GPT-style model?', 'Next-token prediction: minimise cross-entropy of each token given the previous ones, on a large unlabelled corpus.'],
      ['What is perplexity?', 'The exponential of the average cross-entropy loss; roughly the number of equally likely choices the model is torn between.'],
    ],
  },
  quiz: [
    { q: 'Where do labels come from in pretraining?', opts: ['Human annotators', 'The next token in the text itself', 'A reward model', 'Users'], a: 1, why: 'Self-supervised.' },
    { q: 'Correct-word probability 0.9 gives a loss of about…', opts: ['0.9', '0.11', '2.3', '0'], a: 1, why: '−ln 0.9.' },
    { q: 'Average loss 1.21 means perplexity of about…', opts: ['1.2', '3.3', '12', '0.3'], a: 1, why: 'e^1.21.' },
    { q: 'A base model asked "Write a description" will most likely…', opts: ['Write a perfect description', 'Continue the text in some way', 'Refuse', 'Ask a question'], a: 1, why: 'It continues text.' },
    { q: 'Which does pretraining NOT give the model?', opts: ['Grammar', 'Common facts', 'Today’s prices in Rohit’s shop', 'Writing styles'], a: 2, why: 'Not in the data.' },
  ],
  exercise: {
    task: ['Write <code>perplexity(p_correct)</code>: given the probabilities a model gave each correct next token, return e raised to the average −log p.'],
    starter: `from math import exp, log


def perplexity(p_correct):
    pass


print(round(perplexity([0.6, 0.9, 0.3, 0.05]), 2))`,
    check: `assert abs(perplexity([0.5, 0.5]) - 2.0) < 1e-9
assert abs(perplexity([0.25] * 10) - 4.0) < 1e-9
assert abs(perplexity([0.6, 0.9, 0.3, 0.05]) - exp(-(log(0.6) + log(0.9) + log(0.3) + log(0.05)) / 4)) < 1e-9`,
    solution: `from math import exp, log


def perplexity(p_correct):
    L = -sum(log(p) for p in p_correct) / len(p_correct)
    return exp(L)


print(round(perplexity([0.6, 0.9, 0.3, 0.05]), 2))`,
    hint: 'Average the losses −log p first, then exponentiate.',
  },
};

// ===================================================================== P4.08
const l08 = {
  id: 'p4-08', title: 'Why bigger helped: scaling laws', time: '35 minutes',
  sub: 'Researchers found that a language model’s loss falls in a smooth, predictable way as you add parameters, data and compute. These scaling laws explain why models grew so large, how labs plan a training run, and why bigger is not always the right answer for one shop.',
  plain: 'If you double the study time and the books, exam scores improve, but each doubling helps a little less than the last. Language models behave the same way: ten times more model and data lowers the error, by a smaller amount each time. Because the pattern is so regular, labs can predict how good a model will be before they spend crores training it.',
  terms: [
    ['Parameters (N)', 'The number of weights in the model.'],
    ['Training tokens (D)', 'How many tokens of text the model reads during pretraining.'],
    ['Compute (C)', 'Total arithmetic used in training, roughly 6 × N × D floating-point operations.'],
    ['Power law', 'A relationship like y = a / x^α: a straight line on a log–log plot, with diminishing returns.'],
    ['Compute-optimal', 'The split between model size and data that gives the lowest loss for a fixed compute budget (about 20 tokens per parameter in the Chinchilla study).'],
  ],
  learn: ['Read a scaling curve and explain diminishing returns', 'Estimate training compute with C ≈ 6ND', 'Use the 20-tokens-per-parameter rule and explain when teams deliberately break it'],
  legend: [[SIGNAL, 'loss'], [GOOD, 'balanced'], [BAD, 'unbalanced'], [MODEL, 'model size']],
  steps: [
    {
      t: 'Bigger and more data: lower loss', b: ['Using the fitted formula from the Chinchilla study (Hoffmann et al., 2022), with 20 tokens per parameter: 100 million parameters reach a loss of about 3.49, 1 billion about 2.58, 10 billion about 2.13, 100 billion about 1.91.', 'Each 10× step helps, but less than the one before.'],
      n: 'Bars: predicted loss by model size.',
      s: mg(bars('l', [3.49, 2.58, 2.13, 1.91].map((v) => (v - 1.2) * 1.4), { x: 0, y: 0, dx: 0, dy: -1.6, w: 0.9, d: 0.9, c: 'amber', labels: ['100M 3.49', '1B 2.58', '10B 2.13', '100B 1.91'] }), { l3: { c: 'green' } }),
    },
    {
      t: 'Compute = 6 × N × D', b: ['Every token passes forward and backward through every weight: about 6 operations per parameter per token.', 'A 7-billion-parameter model on 2 trillion tokens needs 6 × 7×10⁹ × 2×10¹² ≈ 8.4×10²² operations: many GPUs for weeks.'],
      n: 'Multiply size by data to get the bill.',
      clear: true,
      s: { n: Tl('N\nparameters', 0, 0, { top: 1, c: 'violet', w: 2.4, d: 1.6, fs: 11 }), d: Tl('D\ntokens', 0, 2.6, { top: 1, c: 'blue', w: 2.4, d: 1.6, fs: 11 }), c: B('C ≈ 6ND', 4.2, 1.3, { c: 'amber', w: 2.4, d: 1.6, h: 0.9, fs: 11 }) },
      l: { a: L('n', 'c', { flow: 1 }), b: L('d', 'c', { flow: 1 }) },
    },
    {
      t: 'Balance size and data', b: ['For a fixed budget, a huge model on too little data wastes compute; so does a tiny model on endless data. The Chinchilla study found the best balance near <b>20 tokens per parameter</b>.', 'Many open models (Llama, Gemma) deliberately read far more data than that: training costs more, but a smaller model is cheaper to run for millions of users.'],
      n: 'Green: compute-optimal. Amber: over-trained on purpose for cheap serving.',
      clear: true,
      s: mg(row('r', ['huge model,\nlittle data', 'about 20 tokens\nper parameter', 'small model,\nlots of data'], { x: 0, y: 0, dx: 0, dy: 2.4, c: 'coral', w: 3.4, d: 1.8, top: 1, fs: 11 }), { r1: { c: 'green' }, r2: { c: 'amber' } }),
    },
    {
      t: 'What scaling does not fix', b: ['Scaling lowers average loss on internet text. It does not make a model know Rohit’s stock, follow his style, or stop inventing facts about his sarees.', 'For one shop, a small model with the right data, a fine-tune and a fact check often beats a much larger general model, at a fraction of the cost.'],
      n: 'The right answer for a product is often smaller, not bigger.',
      clear: true,
      s: mg(row('f', ['the shop’s own data', 'small fine-tune', 'fact check'], { x: 0, y: 0, dx: 0, dy: 2.2, c: 'green', w: 3.0, d: 1.6, top: 1, fs: 11 }), { big: Tl('bigger model\nalone', 4.6, 2.2, { top: 1, c: 'slate', w: 2.8, d: 1.6, fs: 11 }) }),
    },
  ],
  math: {
    blocks: [
      { h: 'Chinchilla loss fit', f: 'L(N, D) = E + A / N^α + B / D^β\nE = 1.69, A = 406.4, B = 410.7, α = 0.34, β = 0.28' },
      { h: 'Training compute', f: 'C ≈ 6 · N · D   floating-point operations' },
      { h: 'Compute-optimal rule of thumb', f: 'D ≈ 20 · N        so C ≈ 120 · N²' },
    ],
    example: {
      intro: 'A 1-billion-parameter model.',
      steps: ['Compute-optimal data: 20 × 10⁹ = <b>20 billion tokens</b>.', 'Compute: 6 × 10⁹ × 2×10¹⁰ = <b>1.2×10²⁰</b> operations.', 'Predicted loss: 1.69 + 406.4/10⁹^0.34 + 410.7/(2×10¹⁰)^0.28 ≈ 1.69 + 0.35 + 0.54 = <b>2.58</b>.', 'Ten times bigger (10B, 200B tokens) needs 100× the compute and reaches about 2.13.'],
    },
  },
  code: {
    scratch: { why: 'Training compute and compute-optimal data for a few model sizes.', src: `def training_flops(n_params, n_tokens):
    return 6 * n_params * n_tokens


for name, n in [("1B", 1e9), ("7B", 7e9), ("70B", 70e9)]:
    d_opt = 20 * n
    print(f"{name:>3}: compute-optimal tokens {d_opt / 1e9:,.0f}B, compute {training_flops(n, d_opt):.1e} FLOPs")

c = training_flops(7e9, 2e12)
gpu = 4e14                                         # an A100 at a realistic 400 TFLOP/s in bf16
print(f"7B on 2T tokens: {c:.1e} FLOPs = about {c / gpu / 86400:,.0f} GPU-days on one GPU")` },
    library: { why: 'The published Chinchilla loss formula in NumPy: predicted loss by size, the diminishing gain per 10×, and a straight-line fit on a log–log scale.', src: `import numpy as np

E, A, B, alpha, beta = 1.69, 406.4, 410.7, 0.34, 0.28   # Hoffmann et al., 2022


def loss(N, D):
    return E + A / N ** alpha + B / D ** beta


sizes = np.array([1e8, 1e9, 1e10, 1e11])
L = loss(sizes, 20 * sizes)
for n, l, prev in zip(sizes, L, np.r_[np.nan, L[:-1]]):
    gain = "" if np.isnan(prev) else f"  gain from 10x: {prev - l:.2f}"
    print(f"N = {n:.0e}: loss {l:.2f}{gain}")

slope, _ = np.polyfit(np.log10(sizes), np.log10(L - E), 1)
print(f"log-log slope of (loss - E): {slope:.2f}  -> a power law: a straight line on log axes")
budget = 6 * 1e9 * 20e9
for n in [2e8, 1e9, 5e9]:                          # same compute, different splits
    print(f"budget fixed, N = {n:.0e}, D = {budget / (6 * n):.0e}: loss {loss(n, budget / (6 * n)):.3f}")` },
    prod: { colab: true, why: 'Exact parameter counts of the four GPT-2 sizes from their configs (built on the meta device, so no memory is used), with compute-optimal data and training compute for each.', src: `${QUIET}
import torch
from transformers import GPT2Config, GPT2LMHeadModel

sizes = {"gpt2": (768, 12, 12), "gpt2-medium": (1024, 24, 16), "gpt2-large": (1280, 36, 20), "gpt2-xl": (1600, 48, 25)}
with torch.device("meta"):                         # shapes only, no real weights
    for name, (d, layers, heads) in sizes.items():
        n = GPT2LMHeadModel(GPT2Config(n_embd=d, n_layer=layers, n_head=heads)).num_parameters()
        tokens = 20 * n
        print(f"{name:12s} {n / 1e6:7.0f}M params | compute-optimal {tokens / 1e9:5.1f}B tokens | {6 * n * tokens:.1e} FLOPs")
print("GPT-2 was trained on about 9B tokens of WebText: far below this rule for the larger sizes.")` },
  },
  industry: {
    when: ['Planning a pretraining or continued-pretraining run.', 'Choosing a model size for a product, where serving cost matters as much as quality.'],
    baseline: 'Pick the smallest model that meets your quality bar on your own evaluation set; scale up only if it fails.',
    tools: ['Published scaling studies (Kaplan et al. 2020, Hoffmann et al. 2022)', 'Leaderboards and your own evals'],
    tradeoffs: ['Bigger models are better on average but cost more per token, are slower and need bigger GPUs.', 'Over-training small models costs more once but saves on every request.'],
    failures: ['Assuming a bigger model fixes data or instruction problems.', 'Comparing models only by parameter count, ignoring training data and tuning.'],
    shopsense: 'ShopSense tested a large hosted model against a 7B open model with a LoRA add-on. The small model matched the large one on fact accuracy and seller ratings for descriptions, at about one twentieth of the cost per draft.',
    interview: [
      ['What did the Chinchilla paper show?', 'For a fixed compute budget, model size and training tokens should grow together, about 20 tokens per parameter; earlier large models were undertrained.'],
      ['Why train a small model on more data than compute-optimal?', 'Inference cost is paid on every request; a smaller, over-trained model is cheaper to serve at similar quality.'],
    ],
  },
  quiz: [
    { q: 'Training compute is roughly…', opts: ['N + D', '6 × N × D', 'N²', 'D / N'], a: 1, why: 'Forward and backward per parameter per token.' },
    { q: 'Compute-optimal tokens for a 1B model?', opts: ['1B', '20B', '200B', '2T'], a: 1, why: '20 tokens per parameter.' },
    { q: 'Each 10× increase in size gives…', opts: ['The same gain', 'A smaller gain than the last', 'No gain', 'Higher loss'], a: 1, why: 'Diminishing returns.' },
    { q: 'Why do open models read far more than 20 tokens per parameter?', opts: ['Mistake', 'Cheaper to serve a smaller, well-trained model', 'Required by law', 'To save training cost'], a: 1, why: 'Inference cost.' },
    { q: 'Scaling alone fixes…', opts: ['Invented facts about a shop', 'Following one seller’s style', 'Average loss on web text', 'Today’s stock levels'], a: 2, why: 'That is what it measures.' },
  ],
  exercise: {
    task: ['Write <code>training_flops(n, d)</code> = 6nd and <code>chinchilla_loss(n, d)</code> using E = 1.69, A = 406.4, B = 410.7, α = 0.34, β = 0.28.'],
    starter: `def training_flops(n, d):
    pass


def chinchilla_loss(n, d):
    pass


print(f"{training_flops(1e9, 2e10):.1e}", round(chinchilla_loss(1e9, 2e10), 2))`,
    check: `assert training_flops(1e9, 2e10) == 1.2e20
assert abs(chinchilla_loss(1e9, 2e10) - (1.69 + 406.4 / 1e9 ** 0.34 + 410.7 / 2e10 ** 0.28)) < 1e-12
assert chinchilla_loss(1e10, 2e11) < chinchilla_loss(1e9, 2e10)`,
    solution: `def training_flops(n, d):
    return 6 * n * d


def chinchilla_loss(n, d):
    return 1.69 + 406.4 / n ** 0.34 + 410.7 / d ** 0.28


print(f"{training_flops(1e9, 2e10):.1e}", round(chinchilla_loss(1e9, 2e10), 2))`,
    hint: 'Translate the formulas directly; ** is the power operator.',
  },
};

// ===================================================================== P4.09
const l09 = {
  id: 'p4-09', title: 'Following requests: instruction tuning (SFT)', time: '40 minutes',
  sub: 'A base model continues text; it does not answer. Supervised fine-tuning (SFT) trains it further on examples of requests paired with good responses, so it learns the habit of answering. Chat formats and loss masking make this work.',
  plain: 'A new shop assistant has read every catalogue in the market but has never served a customer. You show them a few hundred examples: "customer asked this, a good answer was this". Soon they answer new customers in the same way. SFT is that training: example requests with model answers.',
  terms: [
    ['Supervised fine-tuning (SFT)', 'Further training of a pretrained model on (instruction, response) pairs.'],
    ['Instruction dataset', 'Examples of requests and the responses you want, often a few thousand to a few hundred thousand.'],
    ['Chat template', 'The exact text format that marks system, user and assistant turns for a particular model.'],
    ['Loss masking', 'Computing the loss only on response tokens, so the model learns to answer, not to repeat the question.'],
    ['Generalisation', 'Doing the right thing for requests not in the training set.'],
  ],
  learn: ['Explain the difference between a base model and an instruction-tuned model', 'Format examples with a chat template and mask the prompt from the loss', 'Fine-tune a small model and test it on a request it never saw'],
  legend: [[DATA, 'instruction'], [GOOD, 'response'], [NEUTRAL, 'masked'], [BAD, 'unwanted']],
  steps: [
    {
      t: 'A base model just continues', b: ['Give a base model "Write a description: green cotton saree". It often continues the pattern: "Write a description: red silk saree. Write a description: …"', 'It learned to continue documents, not to answer requests.'],
      n: 'Coral: the base model continues instead of answering.',
      s: { p: Tl('Write a description:\ngreen cotton saree', 0, 0, { top: 1, c: 'blue', w: 3.6, d: 1.8, fs: 11 }), m: B('base\nmodel', 4.6, 0, { c: 'violet', w: 1.8, d: 1.6, h: 1.0, fs: 10 }), o: Tl('Write a description:\nred silk saree …', 8.0, 0, { top: 1, c: 'coral', w: 3.6, d: 1.8, fs: 11 }) },
      l: { a: L('p', 'm', { flow: 1 }), b: L('m', 'o', { flow: 1, c: 'coral' }) },
    },
    {
      t: 'Show it examples', b: ['Collect pairs: a request and the response you want. For descriptions: listing facts → a good description, written or approved by sellers.', 'A few thousand good examples are often enough to change behaviour; quality beats quantity.'],
      n: 'Each row: one training example.',
      clear: true,
      s: mg(row('q', ['facts: green cotton', 'facts: blue silk', 'facts: pink linen'], { x: 0, y: 0, dx: 0, dy: 2.2, c: 'blue', w: 3.2, d: 1.5, top: 1, fs: 11 }), row('a', ['soft breathable…', 'rich blue silk…', 'light pink linen…'], { x: 4.6, y: 0, dx: 0, dy: 2.2, c: 'green', w: 3.2, d: 1.5, top: 1, fs: 11 })),
      l: { a: L('q0', 'a0', { flow: 1 }), b: L('q1', 'a1', { flow: 1 }), c: L('q2', 'a2', { flow: 1 }) },
    },
    {
      t: 'Format and mask', b: ['Each example is written in the model’s chat template: system, user and assistant parts with special markers.', 'The loss is computed only on the assistant’s tokens; the prompt tokens get the label −100 and are ignored. The model learns to answer, not to echo the question.'],
      n: 'Grey: no loss. Green: loss.',
      clear: true,
      s: mg(row('t', ['system: rules', 'user: facts', 'assistant: description'], { x: 0, y: 0, dx: 3.4, c: 'slate', w: 3.0, d: 1.5, top: 1, fs: 11 }), { t2: { c: 'green' }, m: T('labels −100 → ignored', 1.7, 2.2, { z: 0, fs: 12, b: 1, c: 'slate' }) }),
    },
    {
      t: 'Now it answers, even for new requests', b: ['After SFT, the same request gets a description. In this lesson’s code, a tiny model trained on 14 colour–fabric pairs writes the right description for "maroon linen", a pair it never saw.', 'SFT teaches format and habit. It does not add knowledge the base model lacks, and it copies the style of its examples, good or bad.'],
      n: 'Green: a real answer to a request.',
      clear: true,
      s: { p: Tl('facts:\nmaroon linen', 0, 0, { top: 1, c: 'blue', w: 2.8, d: 1.8, fs: 11 }), m: B('after\nSFT', 4.0, 0, { c: 'violet', w: 1.8, d: 1.6, h: 1.0, fs: 10 }), o: Tl('light maroon linen\nfor summer days', 7.4, 0, { top: 1, c: 'green', w: 4.0, d: 1.8, fs: 11 }) },
      l: { a: L('p', 'm', { flow: 1 }), b: L('m', 'o', { flow: 1, c: 'green' }) },
    },
  ],
  math: {
    blocks: [
      { h: 'SFT loss (response tokens only)', f: 'L = −(1/|R|) Σ_{i ∈ R} log P(tᵢ | t₁ … tᵢ₋₁)        R = positions of response tokens' },
      { h: 'Labels with masking', f: 'labels = [−100] × len(prompt) + response_ids        −100 is skipped by cross-entropy' },
    ],
    example: {
      intro: 'A prompt of 5 tokens and a response of 9 tokens.',
      steps: ['Labels: five −100 values, then the 9 response token ids.', 'The loss averages −log p over the <b>9</b> response positions only.', 'Without masking, 14 positions count, and the model spends effort learning to predict the user’s words.'],
    },
  },
  code: {
    scratch: { why: 'Build chat-formatted examples and their masked labels by hand.', src: `examples = [("green cotton", "Soft breathable green cotton saree for daily wear."),
            ("blue silk", "Rich blue silk saree with zari for festivals.")]


def to_text(facts, reply):
    prompt = f"<|system|>Write in Rohit Textiles' voice. Use only the facts.<|user|>facts: {facts}<|assistant|>"
    return prompt, reply + "<|end|>"


for facts, reply in examples:
    prompt, response = to_text(facts, reply)
    p_tokens, r_tokens = prompt.split(), response.split()        # words stand in for tokens here
    labels = ["-100"] * len(p_tokens) + r_tokens
    print(prompt + response)
    print(f"  {len(p_tokens)} prompt tokens masked, {len(r_tokens)} response tokens trained:", labels[-3:])` },
    library: { why: 'The masked loss in NumPy: average −log p over response positions only, compared with the unmasked loss.', src: `import numpy as np

rng = np.random.default_rng(0)
prompt_len, resp_len = 5, 9
p_correct = np.r_[rng.uniform(0.05, 0.3, prompt_len), rng.uniform(0.5, 0.95, resp_len)]   # model guesses
labels_mask = np.r_[np.zeros(prompt_len), np.ones(resp_len)]          # 0 where the label is -100

token_loss = -np.log(p_correct)
masked = (token_loss * labels_mask).sum() / labels_mask.sum()
unmasked = token_loss.mean()
print("loss per position:", np.round(token_loss, 2))
print(f"masked loss (response only): {masked:.3f}")
print(f"unmasked loss (everything):  {unmasked:.3f}  <- dominated by hard-to-guess user words")` },
    prod: { colab: true, why: 'SFT of a tiny GPT-2 on listing facts → descriptions, with prompt tokens masked by −100. One colour–fabric pair is held out to test generalisation. With a real model, use the tokenizer’s apply_chat_template and TRL’s SFTTrainer.', src: `${QUIET}
import torch
from transformers import GPT2Config, GPT2LMHeadModel

${SHOP}
pairs = [(c, f) for c in COLORS for f in FABRICS]
held_out = ("maroon", "linen")
train = [p for p in pairs if p != held_out]
vocab = sorted({w for c, f in pairs for w in f"facts : {c} {f} ### {STYLE[f].format(c=c)}".split()} | {"<pad>"})
idx = {w: i for i, w in enumerate(vocab)}


def example(c, f):
    prompt = [idx[w] for w in f"facts : {c} {f} ###".split()]
    resp = [idx[w] for w in STYLE[f].format(c=c).split()]
    return torch.tensor(prompt + resp), torch.tensor([-100] * len(prompt) + resp)   # mask the prompt


ids, labels = example("green", "cotton")
print(f"one example: {len(ids)} tokens, {int((labels == -100).sum())} masked")
torch.manual_seed(0)
model = GPT2LMHeadModel(GPT2Config(vocab_size=len(vocab), n_positions=32, n_embd=64, n_layer=2, n_head=4))
opt = torch.optim.AdamW(model.parameters(), lr=2e-3)
for step in range(301):
    loss = sum(model(i[None], labels=l[None]).loss for i, l in map(lambda p: example(*p), train)) / len(train)
    opt.zero_grad(); loss.backward(); opt.step()
    if step % 100 == 0:
        print(f"step {step}: response loss {loss.item():.3f}")

model.eval()
for c, f in [("green", "cotton"), held_out]:
    p = torch.tensor([[idx[w] for w in f"facts : {c} {f} ###".split()]])
    out = model.generate(p, max_new_tokens=10, do_sample=False, pad_token_id=idx["<pad>"], eos_token_id=idx["."])
    tag = "NEVER SEEN" if (c, f) == held_out else "seen"
    print(f"{c} {f} ({tag}) -> {' '.join(vocab[i] for i in out[0, p.shape[1]:].tolist())}")` },
  },
  industry: {
    when: ['You need a consistent format, tone or task behaviour that prompting alone does not give reliably.', 'You have a few hundred to many thousand good examples.'],
    baseline: 'Try prompting with a few examples first (P5.04). Fine-tune when prompts get long, expensive or inconsistent.',
    tools: ['TRL SFTTrainer', 'tokenizer.apply_chat_template', 'PEFT / LoRA (P4.13)', 'Hosted fine-tuning APIs'],
    tradeoffs: ['SFT copies the style and mistakes of its examples: one bad example teaches a bad habit.', 'Too much tuning on a narrow task can make the model worse at others ("forgetting").'],
    failures: ['Using the wrong chat template for the model: subtle, large quality drops.', 'Forgetting to mask the prompt.', 'Training on responses that contain facts not present in the input: teaches the model to invent.'],
    shopsense: 'ShopSense’s training set has 1,200 seller-approved descriptions. Any example containing a claim not in its listing facts was removed, because SFT would teach the model to add unsupported claims.',
    interview: [
      ['Why mask prompt tokens in SFT?', 'So the loss reflects only how well the model produces the desired response, not how well it predicts the user’s text.'],
      ['Does SFT add new knowledge?', 'Mostly no: it teaches format and behaviour. New facts are better supplied through retrieval or the prompt.'],
    ],
  },
  quiz: [
    { q: 'A base model given a request usually…', opts: ['Answers it', 'Continues the text', 'Refuses', 'Returns JSON'], a: 1, why: 'Pretrained to continue.' },
    { q: 'Label value used to skip a token in the loss?', opts: ['0', '−100', '1', 'None'], a: 1, why: 'PyTorch ignore_index.' },
    { q: 'SFT mainly teaches…', opts: ['New facts', 'Format and behaviour', 'Tokenization', 'Faster inference'], a: 1, why: 'Habits from examples.' },
    { q: 'Wrong chat template at inference leads to…', opts: ['Nothing', 'Worse, odd outputs', 'Faster outputs', 'Lower cost'], a: 1, why: 'Model expects its format.' },
    { q: 'An example whose response adds "pure silk" not in the facts…', opts: ['Should stay', 'Should be removed', 'Improves style', 'Is harmless'], a: 1, why: 'Teaches invention.' },
  ],
  exercise: {
    task: ['Write <code>build_labels(prompt_ids, response_ids)</code>: return the full input ids and labels where prompt positions are −100.'],
    starter: `def build_labels(prompt_ids, response_ids):
    pass


print(build_labels([5, 6, 7], [8, 9]))`,
    check: `ids, labels = build_labels([5, 6, 7], [8, 9])
assert ids == [5, 6, 7, 8, 9] and labels == [-100, -100, -100, 8, 9]
assert build_labels([], [1]) == ([1], [1])`,
    solution: `def build_labels(prompt_ids, response_ids):
    ids = prompt_ids + response_ids
    labels = [-100] * len(prompt_ids) + response_ids
    return ids, labels


print(build_labels([5, 6, 7], [8, 9]))`,
    hint: 'Concatenate for the ids; for labels, replace each prompt id with −100.',
  },
};

// ===================================================================== P4.10
const l10 = {
  id: 'p4-10', title: 'Answers people prefer: RLHF and DPO', time: '40 minutes',
  sub: 'Some qualities are hard to write as examples but easy to judge: which of two drafts is more helpful, more honest, more on-brand. Preference tuning learns from those judgements. RLHF trains a reward model and optimises against it; DPO learns directly from the pairs.',
  plain: 'It is hard to write the perfect description, but easy to say "this one is better than that one". Rohit can look at two drafts and tap the better one in a second. Collect thousands of those taps, and the model can learn what "better" means for his shop, without anyone writing perfect examples.',
  terms: [
    ['Preference pair', 'One prompt with two responses, where a person marked which is better (chosen) and which is worse (rejected).'],
    ['Reward model', 'A model that scores a response; trained so chosen responses score higher than rejected ones.'],
    ['RLHF', 'Reinforcement learning from human feedback: improve the model to get higher reward, while staying close to the original.'],
    ['KL penalty', 'A cost for drifting far from the reference model, so the model does not game the reward.'],
    ['DPO', 'Direct preference optimisation: a simple loss on preference pairs that skips the separate reward model.'],
  ],
  learn: ['Compute the Bradley–Terry probability that one response is preferred', 'Describe the RLHF loop and why it needs a KL penalty', 'Compute and minimise the DPO loss on preference pairs'],
  legend: [[GOOD, 'chosen'], [BAD, 'rejected'], [MODEL, 'model'], [SIGNAL, 'reward']],
  steps: [
    {
      t: 'Judge, don’t write', b: ['For the same listing the model writes two drafts. A: "Soft breathable cotton for long days, with a woven border." B: "An elegant, timeless saree for every occasion."', 'Rohit taps A. One tap gives one preference pair: (prompt, chosen A, rejected B).'],
      n: 'Green: chosen. Coral: rejected.',
      s: { a: Tl('A: soft, breathable,\nfor long days', 0, 0, { top: 1, c: 'green', w: 4.2, d: 1.8, fs: 11 }), b2: Tl('B: elegant,\ntimeless', 0, 2.8, { top: 1, c: 'coral', w: 4.2, d: 1.8, fs: 11 }), r: Tl('Rohit picks A', 5.6, 1.4, { top: 1, c: 'amber', w: 2.6, d: 1.4, fs: 11 }) },
      l: { a: L('r', 'a', { flow: 1, c: 'green' }) },
    },
    {
      t: 'A reward model learns the taste', b: ['Train a scorer so chosen drafts score higher than rejected ones. If A scores 2.1 and B scores −0.4, the predicted chance that people prefer A is σ(2.1 − (−0.4)) = σ(2.5) = 0.92.', 'This is the Bradley–Terry model: only the difference in scores matters.'],
      n: 'Amber: reward scores.',
      clear: true,
      s: mg(bars('r', [2.1, 0.4].map((v) => v * 1.2), { x: 0, y: 0, dx: 0, dy: -1.6, w: 0.9, d: 0.9, c: 'green', labels: ['A 2.1', 'B −0.4'] }), { r1: { c: 'coral' }, p: T('P(A preferred) = σ(2.5) = 0.92', 2.4, -4.6, { z: 2.0, fs: 13, b: 1, c: 'violet' }) }),
    },
    {
      t: 'RLHF: chase reward, on a leash', b: ['The model writes drafts, the reward model scores them, and reinforcement learning (often PPO) pushes the model toward higher scores.', 'A KL penalty keeps it close to the original SFT model. Without it, the model finds tricks that fool the reward model, such as stuffing every draft with praised words.'],
      n: 'The leash stops reward hacking.',
      clear: true,
      s: { pol: B('model', 0, 0, { c: 'violet', w: 2.0, d: 1.6, h: 1.0, fs: 10 }), dr: Tl('draft', 3.6, 0, { top: 1, c: 'blue', w: 1.8, d: 1.4, fs: 11 }), rm: B('reward\nmodel', 6.6, 0, { c: 'amber', w: 2.0, d: 1.6, h: 0.9, fs: 10 }), ref: Tl('stay close to\nthe SFT model', 0, 3.2, { top: 1, c: 'slate', w: 3.0, d: 1.6, fs: 11 }) },
      l: { a: L('pol', 'dr', { flow: 1 }), b: L('dr', 'rm', { flow: 1 }), c: L('rm', 'pol', { flow: 1, c: 'amber' }), d: L('ref', 'pol', { c: 'slate' }) },
    },
    {
      t: 'DPO: skip the reward model', b: ['DPO turns the same pairs into one loss: raise the chosen draft’s probability and lower the rejected one’s, both measured relative to a frozen reference copy.', 'No reward model, no RL loop, and stable to train. Most open models and many product teams now use DPO or a close relative.'],
      n: 'Pairs in, a better model out, in one simple training loop.',
      clear: true,
      s: { pr: Tl('preference\npairs', 0, 0, { top: 1, c: 'green', w: 2.6, d: 1.8, fs: 11 }), dpo: B('DPO loss', 3.8, 0, { c: 'violet', w: 2.2, d: 1.6, h: 0.9, fs: 10 }), ref: Tl('frozen\nreference', 3.8, 3.0, { top: 1, c: 'slate', w: 2.2, d: 1.6, fs: 11 }), out: Tl('model that\nprefers A-style', 7.4, 0, { top: 1, c: 'green', w: 3.0, d: 1.8, fs: 11 }) },
      l: { a: L('pr', 'dpo', { flow: 1 }), b: L('ref', 'dpo', { c: 'slate' }), c: L('dpo', 'out', { flow: 1, c: 'green' }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Bradley–Terry preference', f: 'P(a ≻ b) = σ(r(a) − r(b)),   σ(x) = 1 / (1 + e^{−x})\nreward-model loss = −log σ(r(chosen) − r(rejected))' },
      { h: 'RLHF objective', f: 'maximise  E[r(y)] − β · KL(π ‖ π_ref)' },
      { h: 'DPO loss', f: 'm = β [ (log π(y_w) − log π_ref(y_w)) − (log π(y_l) − log π_ref(y_l)) ]\nL_DPO = −log σ(m)' },
    ],
    example: {
      intro: 'β = 0.1. The model and reference log-probabilities of the chosen and rejected drafts.',
      steps: ['Chosen: model −12.0, reference −14.0 → +2.0. Rejected: model −15.0, reference −13.0 → −2.0.', 'm = 0.1 × (2.0 − (−2.0)) = <b>0.4</b>.', 'Loss = −log σ(0.4) = −log 0.599 = <b>0.51</b>. At the start, when model = reference, m = 0 and the loss is log 2 = 0.69.', 'Reward-model view: scores 2.1 and −0.4 give P(A preferred) = σ(2.5) = <b>0.92</b>.'],
    },
  },
  code: {
    scratch: { why: 'Bradley–Terry probabilities and the DPO loss by hand.', src: `from math import exp, log


def sigmoid(x):
    return 1 / (1 + exp(-x))


print(f"scores 2.1 vs -0.4: P(A preferred) = {sigmoid(2.1 - (-0.4)):.2f}")
print(f"reward-model loss on that pair: {-log(sigmoid(2.5)):.3f}")


def dpo_loss(pol_w, ref_w, pol_l, ref_l, beta=0.1):
    m = beta * ((pol_w - ref_w) - (pol_l - ref_l))
    return -log(sigmoid(m))


print(f"model = reference:   DPO loss {dpo_loss(-14, -14, -13, -13):.3f}  (log 2)")
print(f"after some training: DPO loss {dpo_loss(-12, -14, -15, -13):.3f}")
print(f"strongly separated:  DPO loss {dpo_loss(-8, -14, -25, -13):.3f}")` },
    library: { why: 'Training a small reward model from preference pairs with NumPy. Each draft is described by three simple features; the model learns which ones Rohit prefers.', src: `import numpy as np

rng = np.random.default_rng(0)
# features of a draft: [mentions a listed fact, uses generic praise words, length in tens of words]
taste = np.array([2.0, -1.5, 0.2])              # hidden "true" preference used to simulate taps


def draft():
    return np.array([rng.integers(0, 4), rng.integers(0, 4), rng.uniform(3, 9)])


pairs = []
for _ in range(400):
    a, b = draft(), draft()
    p_a = 1 / (1 + np.exp(-(taste @ a - taste @ b)))
    pairs.append((a, b) if rng.random() < p_a else (b, a))      # (chosen, rejected)

w = np.zeros(3)
for epoch in range(200):
    grad = np.zeros(3)
    for c, r in pairs:
        p = 1 / (1 + np.exp(-(w @ c - w @ r)))
        grad += (p - 1) * (c - r)               # gradient of -log sigmoid(r(c) - r(r))
    w -= 0.05 * grad / len(pairs)
acc = np.mean([w @ c > w @ r for c, r in pairs])
print("learned weights [facts, generic praise, length]:", np.round(w, 2))
print(f"agrees with Rohit's choices on {acc:.0%} of pairs")` },
    prod: { colab: true, why: 'DPO on a tiny GPT-2 in PyTorch. First SFT on two styles (generic and specific) so the model is torn; then DPO with a frozen reference shifts it to the preferred style, including for a colour it never saw in the preference data. TRL’s DPOTrainer wraps the same loss.', src: `${QUIET}
import copy

import torch
import torch.nn.functional as F
from transformers import GPT2Config, GPT2LMHeadModel

COLORS = ["green", "maroon", "blue", "yellow", "pink"]
GOOD = "soft breathable {c} cotton saree for daily wear ."
GENERIC = "elegant timeless {c} saree for every occasion ."
vocab = sorted({w for c in COLORS for s in (GOOD, GENERIC) for w in f"facts : {c} cotton ### {s.format(c=c)}".split()} | {"<pad>"})
idx = {w: i for i, w in enumerate(vocab)}
enc = lambda s: [idx[w] for w in s.split()]
prompt = lambda c: enc(f"facts : {c} cotton ###")

torch.manual_seed(0)
model = GPT2LMHeadModel(GPT2Config(vocab_size=len(vocab), n_positions=32, n_embd=64, n_layer=2, n_head=4))
opt = torch.optim.AdamW(model.parameters(), lr=2e-3)
for step in range(150):                            # SFT on both styles: the model is torn
    loss = 0
    for c in COLORS:
        for style in (GOOD, GENERIC):
            ids = torch.tensor(prompt(c) + enc(style.format(c=c)))
            labels = torch.tensor([-100] * len(prompt(c)) + enc(style.format(c=c)))
            loss = loss + model(ids[None], labels=labels[None]).loss
    opt.zero_grad(); (loss / 10).backward(); opt.step()


def logp(m, c, style):                             # log-probability of a whole response
    p, r = prompt(c), enc(style.format(c=c))
    ids = torch.tensor([p + r]); lp = F.log_softmax(m(ids).logits[0, :-1], -1)
    return lp[torch.arange(len(p) - 1, len(p) + len(r) - 1), ids[0, len(p):]].sum()


def report(tag):
    model.eval()
    with torch.no_grad():
        for c in ["green", "pink"]:
            diff = (logp(model, c, GOOD) - logp(model, c, GENERIC)).item()
            print(f"{tag} {c:5s}: log P(specific) - log P(generic) = {diff:+.2f}")
    model.train()


report("after SFT ")
ref = copy.deepcopy(model).eval()
opt = torch.optim.AdamW(model.parameters(), lr=5e-5); beta = 0.1
for step in range(40):                             # DPO: preference pairs for four colours, not pink
    loss = 0
    for c in ["green", "maroon", "blue", "yellow"]:
        with torch.no_grad():
            ref_w, ref_l = logp(ref, c, GOOD), logp(ref, c, GENERIC)
        m = beta * ((logp(model, c, GOOD) - ref_w) - (logp(model, c, GENERIC) - ref_l))
        loss = loss - F.logsigmoid(m)
    opt.zero_grad(); (loss / 4).backward(); opt.step()
    if step % 20 == 0:
        print(f"DPO step {step}: loss {loss.item() / 4:.3f}")
report("after DPO ")` },
  },
  industry: {
    when: ['Quality is easier to judge than to write: tone, helpfulness, safety, brand fit.', 'You can collect comparisons from users, staff or a stronger model acting as judge.'],
    baseline: 'SFT first; then DPO on a few thousand preference pairs. Use full RLHF only with a team experienced in it.',
    tools: ['TRL DPOTrainer, RewardTrainer, PPOTrainer', 'Annotation tools for side-by-side comparisons'],
    tradeoffs: ['RLHF is powerful but complex and unstable; DPO is simpler and stable but needs good pairs.', 'Preference tuning can make models agree too readily ("sycophancy") or grow verbose if raters reward length.'],
    failures: ['Reward hacking: optimising a flawed reward model.', 'Biased raters: preferences encode their habits, for example liking longer answers.', 'Skipping the reference model or KL term: the model drifts and breaks.'],
    shopsense: 'ShopSense shows sellers two drafts and logs which one they publish. 3,000 such pairs, used for DPO, raised "sounds like us" ratings from 61% to 78% without changing fact accuracy.',
    interview: [
      ['What does the KL penalty in RLHF do?', 'Keeps the tuned model close to the reference so it cannot exploit weaknesses in the reward model or lose its general abilities.'],
      ['How does DPO differ from RLHF?', 'DPO optimises a closed-form loss on preference pairs directly, using a frozen reference, with no separate reward model or reinforcement-learning loop.'],
    ],
  },
  quiz: [
    { q: 'Rewards 2.1 and −0.4 give P(first preferred) ≈', opts: ['0.5', '0.92', '2.5', '0.08'], a: 1, why: 'σ(2.5).' },
    { q: 'At the start of DPO (model = reference), the loss is…', opts: ['0', 'log 2 ≈ 0.69', '1', 'Infinite'], a: 1, why: 'm = 0, −log σ(0).' },
    { q: 'Why the KL penalty in RLHF?', opts: ['Speed', 'Prevent reward hacking and drift', 'Reduce data', 'Tokenization'], a: 1, why: 'Leash to the reference.' },
    { q: 'DPO needs…', opts: ['A reward model and PPO', 'Preference pairs and a frozen reference', 'Only raw text', 'Labels for every token'], a: 1, why: 'Direct loss.' },
    { q: 'Raters who always favour longer drafts will make the model…', opts: ['Shorter', 'More verbose', 'More accurate', 'Unchanged'], a: 1, why: 'It learns their bias.' },
  ],
  exercise: {
    task: ['Write <code>bt_prob(r_a, r_b)</code> (Bradley–Terry) and <code>dpo_loss(pol_w, ref_w, pol_l, ref_l, beta)</code>.'],
    starter: `from math import exp, log


def bt_prob(r_a, r_b):
    pass


def dpo_loss(pol_w, ref_w, pol_l, ref_l, beta=0.1):
    pass


print(round(bt_prob(2.1, -0.4), 3), round(dpo_loss(-12, -14, -15, -13), 3))`,
    check: `assert abs(bt_prob(1, 1) - 0.5) < 1e-12 and abs(bt_prob(2.1, -0.4) - 1 / (1 + exp(-2.5))) < 1e-12
assert abs(dpo_loss(-14, -14, -13, -13) - log(2)) < 1e-12
assert abs(dpo_loss(-12, -14, -15, -13) - (-log(1 / (1 + exp(-0.4))))) < 1e-12`,
    solution: `from math import exp, log


def bt_prob(r_a, r_b):
    return 1 / (1 + exp(-(r_a - r_b)))


def dpo_loss(pol_w, ref_w, pol_l, ref_l, beta=0.1):
    m = beta * ((pol_w - ref_w) - (pol_l - ref_l))
    return -log(1 / (1 + exp(-m)))


print(round(bt_prob(2.1, -0.4), 3), round(dpo_loss(-12, -14, -15, -13), 3))`,
    hint: 'Both use the sigmoid of a difference; DPO’s difference is of log-ratios, times β.',
  },
};

export default [l07, l08, l09, l10];
