import { B, Tl, O, T, Z, L, row, bars, mg } from '../kit.js';

const DATA = '#c4cdfb', GOOD = '#c1e4b1', BAD = '#ffc4b1', SIGNAL = '#fddf98', MODEL = '#d9cafb';

// Shared toy "model": next-word scores after a short context, used by several browser examples.
const TOY = `VOCAB = ["elegant", "soft", "silk", "cotton", "saree", "with", "zari", "border", "for", "festivals", "timeless", "."]
SCORES = {                               # logits: raw scores for the next word, given the last word
    "<start>": [2.0, 1.6, 0.4, 0.3, 0.1, -1, -1, -1, -1, -1, 1.2, -2],
    "elegant": [-2, 0.2, 1.0, 0.6, 2.2, -1, -1, -1, -1, -1, 1.5, -1],
    "soft": [-1, -2, 2.4, 1.8, 0.2, -1, -1, -1, -1, -1, -1, -2],
    "silk": [-1, -1, -2, -2, 2.6, 0.3, -1, -1, -1, -1, -1, -1],
    "cotton": [-1, -1, -2, -2, 2.4, 0.3, -1, -1, 0.2, -1, -1, -1],
    "saree": [-1, -1, -1, -1, -2, 2.0, -1, -1, 1.4, -1, -1, 0.8],
    "with": [-1, -1, -1, -1, -1, -2, 2.5, 0.8, -1, -1, -1, -2],
    "zari": [-1, -1, -1, -1, -1, -1, -2, 2.8, -1, -1, -1, -1],
    "border": [-1, -1, -1, -1, -1, -1, -1, -2, 1.6, -1, -1, 1.8],
    "for": [-1, -1, -1, -1, -1, -1, -1, -1, -2, 2.6, -1, -1],
    "festivals": [-1, -1, -1, -1, -1, -1, -1, -1, -1, -2, -1, 3.0],
    "timeless": [-1, 0.2, 0.6, 0.4, 2.0, -1, -1, -1, -1, -1, -2, 0.5],
}`;

// ===================================================================== P4.01
const l01 = {
  id: 'p4-01', title: 'One word at a time: decoder models', time: '35 minutes',
  sub: 'A text generator is a loop: look at everything written so far, predict the next token, add it, and repeat. GPT, Llama, Gemini and Claude all generate this way, using a decoder with a causal mask.',
  plain: 'Your phone keyboard suggests the next word. Tap it, and it suggests another. A large language model is that keyboard, made huge and very good. It never plans a whole paragraph at once; it writes one small piece, looks at what it has, and writes the next piece, until it decides to stop.',
  terms: [
    ['Token', 'A small piece of text, often a word or part of a word (P3.03).'],
    ['Decoder model', 'A transformer that reads only earlier tokens and predicts the next one (P3.15).'],
    ['Causal mask', 'The rule that stops each position from seeing future tokens (P3.10).'],
    ['Autoregressive generation', 'Producing output one token at a time, feeding each new token back in.'],
    ['Stop token', 'A special token that means "finished"; generation ends when it is produced or a length limit is hit.'],
  ],
  learn: ['Describe generation as a loop of next-token predictions', 'Explain why a decoder can only look backwards', 'Run a generation loop with a stop token and a length limit'],
  legend: [[DATA, 'prompt token'], [GOOD, 'generated token'], [MODEL, 'model'], [SIGNAL, 'prediction']],
  steps: [
    {
      t: 'Start with a prompt', b: ['Rohit’s app sends the model: "Write a description: green cotton saree".', 'The model turns the prompt into tokens and predicts just one next token.'],
      n: 'Blue: what we gave the model.',
      s: { p: Tl('prompt:\ngreen cotton saree', 0, 0, { top: 1, c: 'blue', w: 3.2, d: 1.8, fs: 11 }), m: B('decoder\nmodel', 4.2, 0, { c: 'violet', w: 2.0, d: 1.6, h: 1.0, fs: 10 }), n1: Tl('next: "Soft"', 7.8, 0, { top: 1, c: 'green', w: 2.4, d: 1.4, fs: 11 }) },
      l: { a: L('p', 'm', { flow: 1 }), b: L('m', 'n1', { flow: 1, c: 'green' }) },
    },
    {
      t: 'Feed it back and repeat', b: ['"Soft" is added to the text, and the model predicts again, now seeing the prompt plus "Soft". Then "cotton", "with", "a"…', 'Each loop adds exactly one token. A 100-token description takes 100 loops.'],
      n: 'Green tiles: tokens the model wrote, one per loop.',
      clear: true,
      s: mg(row('w', ['Soft', 'cotton', 'with', 'a', 'woven', 'border'], { x: 0, y: 0, dx: 2.1, c: 'green', w: 1.7, d: 1.3, top: 1, fs: 11 }), {}),
      l: { a: L('w0', 'w1', { flow: 1 }), b: L('w1', 'w2', { flow: 1 }), c: L('w2', 'w3', { flow: 1 }), d: L('w3', 'w4', { flow: 1 }), e: L('w4', 'w5', { flow: 1 }) },
    },
    {
      t: 'Only looking back', b: ['While predicting the 4th word, the model may only use words 1–3. The causal mask blocks the future.', 'Training and generation then match: in both, every prediction comes only from what came before.'],
      n: 'Coral: positions a word is not allowed to see.',
      clear: true,
      s: Object.fromEntries([0, 1, 2, 3].flatMap((i) => [0, 1, 2, 3].map((j) => [`c${i}${j}`, Tl(j > i ? '✗' : '✓', j * 1.3, i * 1.3, { top: 1, c: j > i ? 'coral' : 'green', w: 1.15, d: 1.15, fs: 11 })]))),
    },
    {
      t: 'Knowing when to stop', b: ['Generation ends when the model produces a stop token ("end of text") or when it reaches a length limit set by the app, such as 120 tokens.', 'Apps always set a limit: a model that never says stop would keep writing and keep costing.'],
      n: 'Set a maximum length for every request.',
      clear: true,
      s: mg(row('s', ['…', 'border', '.', '<end>'], { x: 0, y: 0, dx: 2.0, c: 'green', w: 1.6, d: 1.3, top: 1, fs: 11 }), { s3: { c: 'coral' }, lim: T('or stop at 120 tokens', 2.4, 2.4, { z: 0, fs: 13, b: 1, c: 'violet' }) }),
    },
  ],
  math: {
    blocks: [
      { h: 'Generation loop', f: 'tokens = prompt\nrepeat:\n    p = model(tokens)            probabilities for the next token\n    t = choose(p)                 greedy or sampled (P4.03, P4.04)\n    tokens = tokens + [t]\nuntil t = <end> or len = max' },
      { h: 'Chain rule', f: 'P(t₁ … tₙ | prompt) = Πᵢ P(tᵢ | prompt, t₁ … tᵢ₋₁)' },
    ],
    example: {
      intro: 'Next-token probabilities along one generated text: "Soft" 0.4, "cotton" 0.7, "saree" 0.9, <end> 0.5.',
      steps: ['Probability of the whole text = 0.4 × 0.7 × 0.9 × 0.5 = <b>0.126</b>.', 'Four loops of the model produced four tokens.', 'With a limit of 120 tokens, at most 120 loops run, even if <end> never comes.'],
    },
  },
  code: {
    scratch: { why: 'A generation loop with a stop token and a length limit, using a tiny table of next words.', src: `next_word = {
    "<start>": "soft", "soft": "cotton", "cotton": "saree", "saree": "with",
    "with": "woven", "woven": "border", "border": "<end>",
}


def generate(max_tokens):
    out, word = [], "<start>"
    for _ in range(max_tokens):
        word = next_word[word]               # the "model": always the most likely next word
        if word == "<end>":
            break
        out.append(word)
    return " ".join(out)


print("limit 20:", generate(20))
print("limit 3: ", generate(3))` },
    library: { why: 'The loop with real probabilities: softmax over scores at every step, greedy choice, and the probability of the whole text.', src: `${TOY}
import numpy as np


def softmax(z):
    e = np.exp(np.array(z) - max(z)); return e / e.sum()


word, out, prob = "<start>", [], 1.0
for _ in range(12):
    p = softmax(SCORES[word])
    i = int(p.argmax())                     # greedy: take the most likely token
    prob *= p[i]
    word = VOCAB[i]
    out.append(word)
    if word == ".":
        break
print("generated:", " ".join(out))
print(f"loops: {len(out)}, probability of this exact text: {prob:.4f}")` },
    prod: { colab: true, why: 'The same loop written by hand around a Hugging Face decoder, checked against model.generate. A tiny untrained GPT-2 here; use from_pretrained("gpt2") in Colab for real text.', src: `import torch
from transformers import GPT2Config, GPT2LMHeadModel

torch.manual_seed(0)
model = GPT2LMHeadModel(GPT2Config(vocab_size=200, n_positions=64, n_embd=64, n_layer=2, n_head=2)).eval()
prompt = torch.tensor([[11, 42, 7]])
END, MAX = 0, 10

ids = prompt
with torch.no_grad():
    for _ in range(MAX):
        logits = model(ids).logits[0, -1]          # scores for the next token only
        nxt = logits.argmax().view(1, 1)           # greedy choice
        ids = torch.cat([ids, nxt], dim=1)
        if nxt.item() == END:
            break
    auto = model.generate(prompt, max_new_tokens=MAX, do_sample=False, eos_token_id=END, pad_token_id=END)
print("hand-written loop:", ids[0].tolist())
print("model.generate:   ", auto[0].tolist())
print("same tokens:", ids[0].tolist() == auto[0].tolist())` },
  },
  industry: {
    when: ['Every text-generating product: assistants, writing tools, code completion, chat.', 'Understanding cost and speed: output is produced one token at a time.'],
    baseline: 'Use the provider’s or library’s generate function with an explicit maximum length and stop sequences.',
    tools: ['Hugging Face model.generate', 'LLM APIs (max_tokens, stop)'],
    tradeoffs: ['Longer outputs cost more and take longer, roughly in proportion to the number of tokens.', 'The model cannot go back and fix earlier words; planning prompts (P5.04) help.'],
    failures: ['No length limit: runaway outputs and bills.', 'Expecting the model to "know" where a description should end without a stop rule.'],
    shopsense: 'ShopSense limits descriptions to 120 tokens and stops at a blank line; 95% of drafts finish on their own before the limit.',
    interview: [
      ['How does an LLM generate text?', 'Autoregressively: it predicts a distribution over the next token from all previous tokens, picks one, appends it and repeats until a stop token or length limit.'],
      ['Why do decoders use a causal mask?', 'So each position only depends on earlier tokens, which matches generation, where future tokens do not exist yet.'],
    ],
  },
  quiz: [
    { q: 'How many model passes to generate 50 tokens (simplest loop)?', opts: ['1', '50', '2,500', 'Depends on the prompt only'], a: 1, why: 'One per token.' },
    { q: 'While predicting word 4, the model can see…', opts: ['All words', 'Words 1–3 only', 'Word 5', 'Nothing'], a: 1, why: 'Causal mask.' },
    { q: 'Probabilities 0.4, 0.7, 0.9, 0.5 along a text: total probability?', opts: ['2.5', '0.126', '0.5', '0.9'], a: 1, why: 'Multiply.' },
    { q: 'Why set a maximum length?', opts: ['Required by law', 'To stop runaway generation and cost', 'To improve grammar', 'To speed up training'], a: 1, why: 'Safety net.' },
    { q: 'Which is a decoder-only model?', opts: ['BERT', 'GPT', 'Word2vec', 'ResNet'], a: 1, why: 'Generates left to right.' },
  ],
  exercise: {
    task: ['Write <code>generate(next_word, start, max_tokens)</code>: follow the dict from <code>start</code>, collecting words, stopping at "&lt;end&gt;" or after max_tokens words.'],
    starter: `def generate(next_word, start, max_tokens):
    pass


table = {"<start>": "soft", "soft": "silk", "silk": "saree", "saree": "<end>"}
print(generate(table, "<start>", 10))`,
    check: `t = {"<start>": "soft", "soft": "silk", "silk": "saree", "saree": "<end>"}
assert generate(t, "<start>", 10) == ["soft", "silk", "saree"]
assert generate(t, "<start>", 2) == ["soft", "silk"]`,
    solution: `def generate(next_word, start, max_tokens):
    out, word = [], start
    while len(out) < max_tokens:
        word = next_word[word]
        if word == "<end>":
            break
        out.append(word)
    return out


table = {"<start>": "soft", "soft": "silk", "silk": "saree", "saree": "<end>"}
print(generate(table, "<start>", 10))`,
    hint: 'Loop while you have fewer than max_tokens words; break on "<end>".',
  },
};

// ===================================================================== P4.02
const l02 = {
  id: 'p4-02', title: 'From scores to chances: logits and softmax', time: '30 minutes',
  sub: 'At every step the model outputs one raw score per vocabulary token, called logits. Softmax turns them into probabilities that add up to 1. Everything in generation, from temperature to sampling, starts here.',
  plain: 'Think of a class vote where every option gets some points, even negative ones. Softmax turns those points into percentages: the option with the most points gets the biggest share, but every option keeps a little. Logits are the points; softmax gives the percentages.',
  terms: [
    ['Logits', 'The raw scores the model gives each token before softmax; they can be any number, positive or negative.'],
    ['Softmax', 'Exponentiate every score and divide by the total, giving probabilities that sum to 1 (D.03).'],
    ['Vocabulary size', 'How many tokens the model can choose from, often 30,000 to 200,000.'],
    ['Log-probability', 'The logarithm of a probability; APIs often return these as "logprobs".'],
    ['Greedy decoding', 'Always picking the token with the highest probability.'],
  ],
  learn: ['Turn logits into probabilities with softmax by hand', 'Explain why adding a constant to all logits changes nothing', 'Read log-probabilities returned by an API'],
  legend: [[SIGNAL, 'logit'], [GOOD, 'probability'], [DATA, 'token'], [MODEL, 'model']],
  steps: [
    {
      t: 'One score per token', b: ['After "This saree is", the model scores every token: elegant 2.0, soft 1.6, timeless 1.2, cotton 0.3, … and tens of thousands more, mostly low.', 'These raw scores are <b>logits</b>. They are not probabilities: they can be negative and do not add up to 1.'],
      n: 'Bars: logits for four candidate tokens.',
      s: mg(bars('l', [2.0, 1.6, 1.2, 0.3].map((v) => v * 1.2), { x: 0, y: 0, dx: 0, dy: -1.6, w: 0.9, d: 0.9, c: 'amber', labels: ['elegant 2.0', 'soft 1.6', 'timeless 1.2', 'cotton 0.3'] }), {}),
    },
    {
      t: 'Softmax: exponentiate, then share', b: ['Raise e to each score: e^2.0 = 7.39, e^1.6 = 4.95, e^1.2 = 3.32, e^0.3 = 1.35. The total is 17.01.', 'Divide each by the total: elegant 0.43, soft 0.29, timeless 0.20, cotton 0.08. Now they add to 1.'],
      n: 'Bars: probabilities after softmax (these four only, for the example).',
      clear: true,
      s: mg(bars('p', [0.43, 0.29, 0.20, 0.08].map((v) => v * 5), { x: 0, y: 0, dx: 0, dy: -1.6, w: 0.9, d: 0.9, c: 'green', labels: ['0.43', '0.29', '0.20', '0.08'] }), {}),
    },
    {
      t: 'Only differences matter', b: ['Add 10 to every logit and softmax gives exactly the same probabilities: the common factor cancels.', 'Libraries subtract the largest logit first, so e^x never overflows. Same answer, no crash.'],
      n: 'Shifting all scores together changes nothing.',
      clear: true,
      s: { a: Tl('logits\n2.0, 1.6, 1.2', 0, 0, { top: 1, c: 'amber', w: 2.8, d: 1.6, fs: 11 }), b2: Tl('logits + 10\n12.0, 11.6, 11.2', 0, 2.6, { top: 1, c: 'amber', w: 2.8, d: 1.6, fs: 11 }), p: Tl('same\nprobabilities', 4.6, 1.3, { top: 1, c: 'green', w: 2.6, d: 1.6, fs: 11 }) },
      l: { a: L('a', 'p', { flow: 1 }), b: L('b2', 'p', { flow: 1 }) },
    },
    {
      t: 'Log-probabilities from APIs', b: ['APIs can return each chosen token’s log-probability: ln 0.43 = −0.84. Values near 0 mean the model was confident; very negative values mean it was unsure.', 'Low-confidence tokens are a useful flag: a price or fabric generated with low probability deserves a check.'],
      n: 'Confident: near 0. Unsure: far below 0.',
      clear: true,
      s: mg(row('lp', ['"elegant"\n−0.84', '"silk"\n−3.9 unsure'], { x: 0, y: 0, dx: 0, dy: 2.6, c: 'green', w: 2.8, d: 1.8, top: 1, fs: 11 }), { lp1: { c: 'coral' } }),
    },
  ],
  math: {
    blocks: [
      { h: 'Softmax', f: 'pᵢ = e^{zᵢ} / Σⱼ e^{zⱼ}' },
      { h: 'Shift invariance', f: 'softmax(z + c) = softmax(z)        so compute with z − max(z)' },
      { h: 'Log-probability', f: 'log pᵢ = zᵢ − log Σⱼ e^{zⱼ}        (the "log-sum-exp")' },
    ],
    example: {
      intro: 'Logits: elegant 2.0, soft 1.6, timeless 1.2, cotton 0.3.',
      steps: ['e^z: 7.39, 4.95, 3.32, 1.35; sum = 17.01.', 'Probabilities: <b>0.43</b>, 0.29, 0.20, 0.08.', 'Greedy picks "elegant". Its log-probability is ln 0.43 = −0.84.', 'Subtracting 2.0 first: e^0, e^−0.4, e^−0.8, e^−1.7 = 1, 0.67, 0.45, 0.18 → same 0.43, 0.29, 0.20, 0.08.'],
    },
  },
  code: {
    scratch: { why: 'Softmax by hand, its stable version, and log-probabilities.', src: `from math import exp, log

tokens = ["elegant", "soft", "timeless", "cotton"]
logits = [2.0, 1.6, 1.2, 0.3]


def softmax(z):
    m = max(z)
    e = [exp(x - m) for x in z]              # subtract the max: same result, no overflow
    return [x / sum(e) for x in e]


p = softmax(logits)
for t, prob in zip(tokens, p):
    print(f"{t:9s} prob {prob:.2f}  log-prob {log(prob):.2f}")
print("shifted by +10 gives the same:", [round(x, 2) for x in softmax([z + 10 for z in logits])])
print("huge logits still work:", [round(x, 2) for x in softmax([1000, 999, 998])])` },
    library: { why: 'Softmax over a full vocabulary in NumPy, greedy choice, and the top-5 most likely next tokens.', src: `${TOY}
import numpy as np


def softmax(z):
    z = np.array(z, dtype=float)
    e = np.exp(z - z.max()); return e / e.sum()


p = softmax(SCORES["<start>"])
print("sums to 1:", round(float(p.sum()), 6))
for i in np.argsort(-p)[:5]:
    print(f"{VOCAB[i]:10s} {p[i]:.3f}")
print("greedy first word:", VOCAB[int(p.argmax())])` },
    prod: { colab: true, why: 'Logits, probabilities and log-probabilities from a Hugging Face model, the same numbers an API returns as logprobs.', src: `import torch
from transformers import GPT2Config, GPT2LMHeadModel

torch.manual_seed(0)
model = GPT2LMHeadModel(GPT2Config(vocab_size=500, n_positions=64, n_embd=64, n_layer=2, n_head=2)).eval()
ids = torch.tensor([[11, 42, 7]])
with torch.no_grad():
    logits = model(ids).logits[0, -1]
probs = torch.softmax(logits, -1)
logprobs = torch.log_softmax(logits, -1)
top = probs.topk(5)
print("vocabulary size:", logits.shape[0], "| probabilities sum to", round(probs.sum().item(), 4))
for p, i in zip(top.values, top.indices):
    print(f"token {i.item():3d}: prob {p.item():.4f}, logprob {logprobs[i].item():.2f}")
print("same as softmax of shifted logits:", torch.allclose(probs, torch.softmax(logits + 50, -1)))` },
  },
  industry: {
    when: ['Every generation step.', 'Scoring and ranking options with a model.', 'Confidence checks using API logprobs.'],
    baseline: 'Use the library’s softmax and log_softmax; request logprobs from the API when you need confidence signals.',
    tools: ['torch.softmax, torch.log_softmax', 'API logprobs options'],
    tradeoffs: ['Logprobs give a cheap confidence signal, but a confident model can still be wrong.'],
    failures: ['Computing exp of large logits without subtracting the maximum (overflow, NaN).', 'Treating logits as probabilities.', 'Comparing logprobs across different models or tokenizers.'],
    shopsense: 'ShopSense flags any generated price, size or fabric word whose logprob is below −2.5 for the seller to confirm.',
    interview: [
      ['What are logits?', 'The unnormalised scores a model outputs for each class or token; softmax turns them into probabilities.'],
      ['Why subtract the maximum logit in softmax?', 'It avoids overflow in the exponential and leaves the result unchanged, because softmax is shift-invariant.'],
    ],
  },
  quiz: [
    { q: 'Logits can be…', opts: ['Only between 0 and 1', 'Any real number', 'Only positive', 'Only integers'], a: 1, why: 'Raw scores.' },
    { q: 'Softmax of [2.0, 1.6, 1.2, 0.3]: largest probability ≈', opts: ['0.25', '0.43', '0.61', '2.0'], a: 1, why: '7.39 / 17.01.' },
    { q: 'Adding 10 to all logits…', opts: ['Raises all probabilities', 'Changes nothing', 'Makes softmax fail', 'Lowers the top one'], a: 1, why: 'Shift invariance.' },
    { q: 'A token logprob of −0.05 means the model was…', opts: ['Very unsure', 'Very confident', 'Wrong', 'Broken'], a: 1, why: 'Probability ≈ 0.95.' },
    { q: 'Greedy decoding picks…', opts: ['A random token', 'The highest-probability token', 'The lowest', 'The last token'], a: 1, why: 'Argmax.' },
  ],
  exercise: {
    task: ['Write a numerically stable <code>softmax(z)</code> and <code>top_k_tokens(tokens, z, k)</code> returning the k tokens with the highest probability, most likely first.'],
    starter: `from math import exp


def softmax(z):
    pass


def top_k_tokens(tokens, z, k):
    pass


print(top_k_tokens(["elegant", "soft", "timeless", "cotton"], [2.0, 1.6, 1.2, 0.3], 2))`,
    check: `p = softmax([2.0, 1.6, 1.2, 0.3])
assert abs(sum(p) - 1) < 1e-12 and abs(p[0] - 0.4345) < 1e-3
assert softmax([1000, 1000]) == [0.5, 0.5]
assert top_k_tokens(["elegant", "soft", "timeless", "cotton"], [2.0, 1.6, 1.2, 0.3], 2) == ["elegant", "soft"]`,
    solution: `from math import exp


def softmax(z):
    m = max(z)
    e = [exp(x - m) for x in z]
    return [x / sum(e) for x in e]


def top_k_tokens(tokens, z, k):
    p = softmax(z)
    order = sorted(range(len(z)), key=lambda i: -p[i])
    return [tokens[i] for i in order[:k]]


print(top_k_tokens(["elegant", "soft", "timeless", "cotton"], [2.0, 1.6, 1.2, 0.3], 2))`,
    hint: 'Subtract the maximum before exp; sort indices by probability, highest first.',
  },
};

// ===================================================================== P4.03
const l03 = {
  id: 'p4-03', title: 'How creative? Temperature', time: '30 minutes',
  sub: 'Temperature is one number that controls how adventurous the model is. Low temperature makes it pick the safest words; high temperature spreads the chances out, giving variety and, eventually, nonsense.',
  plain: 'Temperature is like a spice level. At 0 the model always picks its favourite word: safe, repeatable, a bit bland. Around 0.7 it occasionally picks a less obvious word: livelier writing. At 2 it picks almost anything: the description turns into word soup.',
  terms: [
    ['Temperature (T)', 'A number that divides the logits before softmax; lower is safer, higher is more random.'],
    ['Deterministic', 'Gives the same output every time. Temperature 0 (greedy) is deterministic.'],
    ['Diversity', 'How different repeated outputs are from each other.'],
    ['Entropy', 'A measure of how spread out the chances are (D.04); temperature raises or lowers it.'],
  ],
  learn: ['Apply temperature to logits and see how probabilities change', 'Choose a temperature for a task', 'Measure the effect of temperature on variety and on mistakes'],
  legend: [[SIGNAL, 'probability'], [GOOD, 'safe choice'], [BAD, 'risky choice'], [MODEL, 'temperature']],
  steps: [
    {
      t: 'Divide the scores by T', b: ['Before softmax, every logit is divided by the temperature T. At T = 1 nothing changes: elegant 0.43, soft 0.29, timeless 0.20, cotton 0.08.'],
      n: 'Bars: probabilities at T = 1.',
      s: mg(bars('p', [0.43, 0.29, 0.20, 0.08].map((v) => v * 5), { x: 0, y: 0, dx: 0, dy: -1.6, w: 0.9, d: 0.9, c: 'amber', labels: ['elegant', 'soft', 'timeless', 'cotton'] }), { t: T('T = 1', 2.2, -6.0, { z: 2.6, fs: 14, b: 1, c: 'violet' }) }),
    },
    {
      t: 'Low temperature: play it safe', b: ['At T = 0.3 the gaps between scores are multiplied by 3. elegant jumps to 0.74; cotton falls to 0.004.', 'At T → 0 the top word always wins: greedy decoding. Same output every time.'],
      n: 'Taller top bar, tiny others.',
      s: { p0: { h: 0.74 * 5, c: 'green' }, p1: { h: 0.19 * 5 }, p2: { h: 0.05 * 5 }, p3: { h: 0.04 }, t: { t: 'T = 0.3' } },
    },
    {
      t: 'High temperature: spread it out', b: ['At T = 2 the scores are halved: elegant 0.33, soft 0.27, timeless 0.22, cotton 0.14. Unlikely words get real chances.', 'Across the whole vocabulary, thousands of odd words gain probability, which is where nonsense comes from.'],
      n: 'Flatter bars: more variety, more risk.',
      s: { p0: { h: 0.33 * 5, c: 'amber' }, p1: { h: 0.27 * 5 }, p2: { h: 0.22 * 5 }, p3: { h: 0.14 * 5, c: 'coral' }, t: { t: 'T = 2' } },
    },
    {
      t: 'Pick T for the job', b: ['<b>0 – 0.3:</b> facts, extraction, code, classification. <b>0.5 – 0.8:</b> product descriptions, emails. <b>0.9 – 1.2:</b> brainstorming slogans.', 'Above about 1.3, text usually degrades. Combine moderate temperature with top-p (P4.04).'],
      n: 'There is no single best value: test on your task.',
      clear: true,
      s: mg(row('r', ['facts and code\nT 0 – 0.3', 'descriptions\nT 0.5 – 0.8', 'brainstorming\nT 0.9 – 1.2'], { x: 0, y: 0, dx: 0, dy: 2.6, c: 'green', w: 3.4, d: 1.8, top: 1, fs: 11 }), { r1: { c: 'amber' }, r2: { c: 'violet' } }),
    },
  ],
  math: {
    blocks: [
      { h: 'Softmax with temperature', f: 'pᵢ(T) = e^{zᵢ / T} / Σⱼ e^{zⱼ / T}' },
      { h: 'Limits', f: 'T → 0: all probability on the largest logit (greedy)\nT → ∞: all tokens equally likely' },
      { h: 'Effect on the gap', f: 'pᵢ / pⱼ = e^{(zᵢ − zⱼ) / T}        lower T widens the gap' },
    ],
    example: {
      intro: 'Logits 2.0 and 0.3 (elegant vs cotton).',
      steps: ['T = 1: ratio e^{1.7} = <b>5.5×</b>.', 'T = 0.3: ratio e^{1.7/0.3} = e^{5.67} ≈ <b>289×</b>.', 'T = 2: ratio e^{0.85} ≈ <b>2.3×</b>.', 'Lower T makes the favourite far more dominant; higher T brings the others close.'],
    },
  },
  code: {
    scratch: { why: 'Temperature applied by hand to four logits.', src: `from math import exp

tokens = ["elegant", "soft", "timeless", "cotton"]
logits = [2.0, 1.6, 1.2, 0.3]


def softmax_t(z, T):
    e = [exp((x - max(z)) / T) for x in z]
    return [x / sum(e) for x in e]


for T in [0.3, 0.7, 1.0, 2.0]:
    p = softmax_t(logits, T)
    print(f"T = {T}: " + "  ".join(f"{t} {q:.2f}" for t, q in zip(tokens, p)))` },
    library: { why: 'Generating descriptions at different temperatures with the toy model, and measuring variety and entropy.', src: `${TOY}
import numpy as np


def generate(T, rng, max_len=10):
    word, out = "<start>", []
    for _ in range(max_len):
        z = np.array(SCORES[word]) / max(T, 1e-6)
        p = np.exp(z - z.max()); p /= p.sum()
        word = VOCAB[rng.choice(len(VOCAB), p=p)]
        out.append(word)
        if word == ".":
            break
    return " ".join(out)


rng = np.random.default_rng(0)
for T in [0.1, 0.7, 1.5, 3.0]:
    texts = [generate(T, rng) for _ in range(20)]
    print(f"T = {T}: {len(set(texts)):2d} different texts of 20 | e.g. {texts[0]!r}")` },
    prod: { colab: true, why: 'Hugging Face applies temperature with TemperatureLogitsWarper inside generate. Here we call it directly on one set of next-token scores and measure the effect. A small random GPT-2 stands in; use from_pretrained("gpt2") in Colab.', src: `import torch
from transformers import GPT2Config, GPT2LMHeadModel
from transformers.generation.logits_process import TemperatureLogitsWarper

torch.manual_seed(0)
model = GPT2LMHeadModel(GPT2Config(vocab_size=300, n_positions=64, n_embd=64, n_layer=2, n_head=2, tie_word_embeddings=False)).eval()
with torch.no_grad():
    model.lm_head.weight.mul_(8)                   # sharper scores, closer to a trained model
    ids = torch.tensor([[11, 42, 7]])
    scores = model(ids).logits[:, -1]
for T in [0.2, 0.7, 1.0, 2.0]:
    p = torch.softmax(TemperatureLogitsWarper(T)(ids, scores.clone()), -1)[0]
    entropy = -(p * p.clamp_min(1e-12).log()).sum().item()
    draws = torch.multinomial(p, 200, replacement=True)
    print(f"T = {T}: top token {p.max().item():.3f}, entropy {entropy:.2f}, different tokens in 200 draws {len(set(draws.tolist()))}")
print("in generate: model.generate(ids, do_sample=True, temperature=0.7)")
print("in an API:   client.chat.completions.create(..., temperature=0.7)  (P5.01)")` },
  },
  industry: {
    when: ['Every generation call has a temperature, even if it is a default.'],
    baseline: 'Start at 0–0.2 for factual or structured tasks and about 0.7 for writing; evaluate on real examples before changing.',
    tools: ['generate(temperature=…) in Hugging Face', 'temperature in OpenAI, Gemini and other APIs'],
    tradeoffs: ['Higher temperature gives variety and creativity but more errors and invented facts.', 'Temperature 0 is repeatable but can be repetitive and dull.'],
    failures: ['High temperature for factual answers: more hallucination.', 'Temperature 0 for creative copy: every listing sounds identical.', 'Tuning temperature by feel on two examples.'],
    shopsense: 'ShopSense uses T = 0.7 with top-p 0.9 for descriptions and T = 0 for extracting attributes from seller text.',
    interview: [
      ['What does temperature do?', 'Divides logits before softmax: lower values sharpen the distribution toward the top token, higher values flatten it and increase randomness.'],
      ['What temperature for JSON extraction?', 'Low, usually 0, for consistent and accurate output.'],
    ],
  },
  quiz: [
    { q: 'Temperature 0 (or near 0) behaves like…', opts: ['Random choice', 'Greedy decoding', 'Top-p 1', 'No model'], a: 1, why: 'Top token always wins.' },
    { q: 'Raising temperature makes the distribution…', opts: ['Sharper', 'Flatter', 'Unchanged', 'Negative'], a: 1, why: 'Scores divided by a larger number.' },
    { q: 'Logits 2.0 and 0.3 at T = 1: ratio of probabilities ≈', opts: ['1.7', '5.5', '289', '0.3'], a: 1, why: 'e^1.7.' },
    { q: 'Good temperature for extracting a price from text?', opts: ['0', '1.5', '3', 'Any'], a: 0, why: 'Consistency and accuracy.' },
    { q: 'Very high temperature tends to produce…', opts: ['Shorter text', 'Word soup and invented details', 'Exact copies', 'No output'], a: 1, why: 'Odd tokens gain chance.' },
  ],
  exercise: {
    task: ['Write <code>softmax_t(z, T)</code> (softmax with temperature) and <code>ratio(z1, z2, T)</code> returning p1/p2.'],
    starter: `from math import exp


def softmax_t(z, T):
    pass


def ratio(z1, z2, T):
    pass


print([round(p, 2) for p in softmax_t([2.0, 1.6, 1.2, 0.3], 2.0)], round(ratio(2.0, 0.3, 1.0), 2))`,
    check: `assert [round(p, 2) for p in softmax_t([2.0, 1.6, 1.2, 0.3], 1.0)] == [0.43, 0.29, 0.2, 0.08]
assert abs(ratio(2.0, 0.3, 1.0) - exp(1.7)) < 1e-9 and abs(ratio(2.0, 0.3, 2.0) - exp(0.85)) < 1e-9`,
    solution: `from math import exp


def softmax_t(z, T):
    m = max(z)
    e = [exp((x - m) / T) for x in z]
    return [x / sum(e) for x in e]


def ratio(z1, z2, T):
    return exp((z1 - z2) / T)


print([round(p, 2) for p in softmax_t([2.0, 1.6, 1.2, 0.3], 2.0)], round(ratio(2.0, 0.3, 1.0), 2))`,
    hint: 'Divide every logit by T before exponentiating.',
  },
};

// ===================================================================== P4.04
const l04 = {
  id: 'p4-04', title: 'Skipping silly words: top-k and top-p', time: '35 minutes',
  sub: 'Even at a sensible temperature, thousands of bad tokens keep tiny chances, and together they add up. Top-k keeps only the k most likely tokens; top-p keeps the smallest set whose chances reach p. Both remove the long tail before sampling.',
  plain: 'Picking a word is like choosing a candidate. Top-k says: only consider the best 40. Top-p says: keep adding the most likely candidates until together they make up 90% of the chance, then choose among those. Either way, the obviously silly options never get a chance.',
  terms: [
    ['Long tail', 'The huge number of unlikely tokens; each is tiny, but together they can be large.'],
    ['Top-k sampling', 'Keep the k highest-probability tokens, renormalise, then sample.'],
    ['Top-p (nucleus) sampling', 'Keep the smallest set of tokens whose probabilities add up to at least p, renormalise, then sample.'],
    ['Renormalise', 'Rescale the kept probabilities so they add up to 1 again.'],
    ['Repetition penalty', 'Lowering the score of tokens already used, to avoid loops.'],
  ],
  learn: ['Apply top-k and top-p filtering by hand', 'Explain why top-p adapts to how confident the model is', 'Choose sampling settings and spot repetition problems'],
  legend: [[GOOD, 'kept'], [BAD, 'cut'], [SIGNAL, 'probability'], [DATA, 'token']],
  steps: [
    {
      t: 'The long tail adds up', b: ['After "made of", the model gives silk 0.50, cotton 0.30, linen 0.10. The remaining 50,000 tokens share 0.10, but each is tiny.', 'With plain sampling, 1 word in 10 comes from that tail: "made of banana", "made of tuesday".'],
      n: 'Coral: the tail of thousands of unlikely tokens, drawn as one bar.',
      s: mg(bars('p', [0.5, 0.3, 0.1, 0.1].map((v) => v * 5), { x: 0, y: 0, dx: 0, dy: -1.6, w: 0.9, d: 0.9, c: 'amber', labels: ['silk', 'cotton', 'linen', '50,000 others'] }), { p3: { c: 'coral' } }),
    },
    {
      t: 'Top-k: keep the best k', b: ['With k = 2, keep silk and cotton only. Renormalise: silk 0.50 / 0.80 = 0.625, cotton 0.375.', 'The tail is gone. But k is fixed: when the model is very unsure, k = 2 may cut good options.'],
      n: 'Green: kept. Coral: cut.',
      s: { p0: { c: 'green' }, p1: { c: 'green' }, p2: { c: 'coral' }, p3: { c: 'coral' } },
    },
    {
      t: 'Top-p: keep until you reach p', b: ['With p = 0.9, add tokens from the top until the total reaches 0.9: silk 0.50 + cotton 0.30 + linen 0.10 = 0.90. Keep these three.', 'When the model is confident, few tokens are kept; when it is unsure, more are. Top-p adapts.'],
      n: 'Linen is back in: together the three reach 0.9.',
      s: { p2: { c: 'green' } },
    },
    {
      t: 'Stop the loops', b: ['Models can repeat themselves: "soft soft soft" or the same sentence twice. A repetition penalty lowers the scores of tokens already used.', 'A good default for writing: temperature 0.7, top-p 0.9, a mild repetition penalty, and a maximum length.'],
      n: 'Settings work together; test them on real examples.',
      warn: true,
      clear: true,
      s: mg(row('r', ['soft', 'soft', 'soft', 'soft'], { x: 0, y: 0, dx: 1.9, c: 'coral', w: 1.5, d: 1.2, top: 1, fs: 11 }), { fix: T('repetition penalty breaks the loop', 2.4, 2.6, { z: 0, fs: 13, b: 1, c: 'green' }) }),
    },
  ],
  math: {
    blocks: [
      { h: 'Top-k', f: 'K = the k most probable tokens\np′ᵢ = pᵢ / Σ_{j∈K} pⱼ  for i in K,  else 0' },
      { h: 'Top-p (nucleus)', f: 'sort tokens by probability; keep the smallest prefix N with Σ_{j∈N} pⱼ ≥ p\np′ᵢ = pᵢ / Σ_{j∈N} pⱼ  for i in N,  else 0' },
      { h: 'Order of operations', f: 'logits → ÷ temperature → softmax → top-k / top-p filter → renormalise → sample' },
    ],
    example: {
      intro: 'Probabilities: silk 0.50, cotton 0.30, linen 0.10, wool 0.05, tail 0.05.',
      steps: ['Top-k with k = 2: keep silk, cotton; renormalise to <b>0.625, 0.375</b>.', 'Top-p with p = 0.9: 0.50 → 0.80 → 0.90 ≥ 0.9, keep three; renormalise: 0.556, 0.333, 0.111.', 'Top-p with p = 0.5: silk alone reaches 0.5, so it behaves like greedy here.'],
    },
  },
  code: {
    scratch: { why: 'Top-k and top-p filtering by hand.', src: `probs = {"silk": 0.50, "cotton": 0.30, "linen": 0.10, "wool": 0.05, "banana": 0.03, "tuesday": 0.02}


def renorm(d):
    s = sum(d.values()); return {k: round(v / s, 3) for k, v in d.items()}


def top_k(p, k):
    return renorm(dict(sorted(p.items(), key=lambda kv: -kv[1])[:k]))


def top_p(p, threshold):
    kept, total = {}, 0.0
    for tok, q in sorted(p.items(), key=lambda kv: -kv[1]):
        kept[tok] = q; total += q
        if total >= threshold - 1e-12:
            break
    return renorm(kept)


print("top-k 2:  ", top_k(probs, 2))
print("top-p 0.9:", top_p(probs, 0.9))
print("top-p 0.5:", top_p(probs, 0.5))` },
    library: { why: 'Sampling with and without top-p on the toy model: how often a word comes from the long tail.', src: `${TOY}
import numpy as np

rng = np.random.default_rng(0)


def next_token(word, T=1.0, p_top=1.0):
    z = np.array(SCORES[word]) / T
    p = np.exp(z - z.max()); p /= p.sum()
    if p_top < 1.0:
        order = np.argsort(-p)
        keep = order[: int(np.searchsorted(np.cumsum(p[order]), p_top) + 1)]
        mask = np.zeros_like(p); mask[keep] = 1
        p = p * mask / (p * mask).sum()
    return int(rng.choice(len(p), p=p)), p


for p_top in [1.0, 0.9, 0.6]:
    tail = 0
    for _ in range(2000):
        i, full = next_token("silk", T=1.2, p_top=p_top)
        tail += VOCAB[i] not in ("saree", "with")
    _, p = next_token("silk", T=1.2, p_top=p_top)
    print(f"top-p {p_top}: tokens kept {int((p > 0).sum()):2d}, unlikely words after 'silk' {tail / 2000:.1%}")` },
    prod: { colab: true, why: 'The top-k, top-p and repetition-penalty processors that Hugging Face generate uses, applied to one set of next-token scores: how many tokens each keeps and how much of the long tail survives.', src: `import torch
from transformers import GPT2Config, GPT2LMHeadModel
from transformers.generation.logits_process import RepetitionPenaltyLogitsProcessor, TopKLogitsWarper, TopPLogitsWarper

torch.manual_seed(0)
model = GPT2LMHeadModel(GPT2Config(vocab_size=300, n_positions=64, n_embd=64, n_layer=2, n_head=2, tie_word_embeddings=False)).eval()
with torch.no_grad():
    model.lm_head.weight.mul_(8)
    ids = torch.tensor([[11, 42, 7]])
    scores = model(ids).logits[:, -1]
p0 = torch.softmax(scores, -1)[0]
tail = p0.argsort(descending=True)[50:]            # everything outside the 50 most likely tokens

for name, warp in [("no filter", None), ("top-k 20", TopKLogitsWarper(20)), ("top-p 0.9", TopPLogitsWarper(0.9)), ("top-p 0.5", TopPLogitsWarper(0.5))]:
    s = scores.clone() if warp is None else warp(ids, scores.clone())
    p = torch.softmax(s, -1)[0]
    print(f"{name:10s} tokens kept {int((p > 0).sum()):3d}, chance of a long-tail token {p[tail].sum().item():.3f}")

top = int(scores.argmax())
used = torch.tensor([[11, 42, 7, top]])           # the top token was already written once
after = torch.softmax(RepetitionPenaltyLogitsProcessor(1.3)(used, scores.clone()), -1)[0, top]
print(f"repetition penalty 1.3: chance of repeating the top token {p0[top].item():.3f} -> {after.item():.3f}")
print("in generate: model.generate(ids, do_sample=True, temperature=0.7, top_p=0.9, repetition_penalty=1.3)")` },
  },
  industry: {
    when: ['Any sampled generation: writing, chat, creative tasks.'],
    baseline: 'Temperature 0.7, top-p 0.9, top-k off or around 40–50, mild repetition penalty; tune on an evaluation set.',
    tools: ['Hugging Face generate (top_k, top_p, repetition_penalty)', 'API parameters top_p (most providers), top_k (some)'],
    tradeoffs: ['Smaller p or k is safer but more repetitive; larger is more varied but riskier.', 'Changing temperature and top-p together makes results hard to interpret: change one at a time.'],
    failures: ['Top-k too small on open-ended tasks: bland, repetitive text.', 'No repetition control: loops in long outputs.', 'Assuming top-p prevents factual errors: it only removes unlikely words.'],
    shopsense: 'Switching from plain sampling to top-p 0.9 cut "odd word" complaints in drafts by about 80% with no loss of variety.',
    interview: [
      ['Top-k vs top-p?', 'Top-k keeps a fixed number of tokens; top-p keeps a variable number whose cumulative probability reaches p, adapting to the model’s confidence.'],
      ['Why filter the tail at all?', 'Thousands of individually unlikely tokens together carry real probability; sampling them produces nonsense.'],
    ],
  },
  quiz: [
    { q: 'Top-k with k = 2 on silk 0.5, cotton 0.3, linen 0.1, … gives silk…', opts: ['0.5', '0.625', '0.8', '1'], a: 1, why: '0.5 / 0.8.' },
    { q: 'Top-p 0.9 on silk 0.5, cotton 0.3, linen 0.1 keeps…', opts: ['1 token', '2 tokens', '3 tokens', 'All'], a: 2, why: 'Sum reaches 0.9 at linen.' },
    { q: 'Top-p adapts because…', opts: ['k changes randomly', 'The number kept depends on how spread out the chances are', 'It uses temperature', 'It looks at grammar'], a: 1, why: 'Nucleus size varies.' },
    { q: '"soft soft soft soft" calls for…', opts: ['Higher temperature only', 'A repetition penalty', 'A longer prompt', 'Top-k 1'], a: 1, why: 'Penalise repeats.' },
    { q: 'Order of operations?', opts: ['Sample, then softmax', 'Temperature, softmax, filter, renormalise, sample', 'Filter, then temperature', 'Softmax only'], a: 1, why: 'Standard pipeline.' },
  ],
  exercise: {
    task: ['Write <code>top_p(probs, p)</code>: probs is a dict token → probability. Return a dict of kept tokens with renormalised probabilities.'],
    starter: `def top_p(probs, p):
    pass


print(top_p({"silk": 0.5, "cotton": 0.3, "linen": 0.1, "wool": 0.1}, 0.9))`,
    check: `r = top_p({"silk": 0.5, "cotton": 0.3, "linen": 0.1, "wool": 0.1}, 0.9)
assert set(r) == {"silk", "cotton", "linen"} and abs(r["silk"] - 0.5 / 0.9) < 1e-9
assert top_p({"a": 0.7, "b": 0.3}, 0.5) == {"a": 1.0}`,
    solution: `def top_p(probs, p):
    kept, total = {}, 0.0
    for tok, q in sorted(probs.items(), key=lambda kv: -kv[1]):
        kept[tok] = q
        total += q
        if total >= p - 1e-12:
            break
    s = sum(kept.values())
    return {t: q / s for t, q in kept.items()}


print(top_p({"silk": 0.5, "cotton": 0.3, "linen": 0.1, "wool": 0.1}, 0.9))`,
    hint: 'Sort by probability, add tokens until the running total reaches p, then divide by the kept total.',
  },
};

// ===================================================================== P4.05
const l05 = {
  id: 'p4-05', title: 'Why later words are fast: the KV cache', time: '35 minutes',
  sub: 'Without help, generating each new token would recompute attention over the whole text from scratch. The KV cache stores the keys and values of earlier tokens, so each step only computes the new token. It makes generation fast and makes memory the main cost.',
  plain: 'Imagine writing a story and, before each new word, re-reading the whole story from the first line. That is slow. Instead you keep notes of what each earlier part said. The KV cache is the model’s notes: for every token already processed it keeps the key and value vectors, so only the newest word needs fresh work.',
  terms: [
    ['Key and value', 'Vectors each token produces in attention (P3.10); later tokens look them up.'],
    ['KV cache', 'Stored keys and values of all earlier tokens, reused at every generation step.'],
    ['Prefill', 'The first step: process the whole prompt at once and fill the cache.'],
    ['Decode', 'The later steps: one new token at a time, using the cache.'],
    ['Time to first token', 'How long until the first word appears; dominated by prefill.'],
  ],
  learn: ['Explain what the KV cache stores and why it saves work', 'Separate prefill and decode, and time to first token vs tokens per second', 'Estimate KV cache memory for a model and context length'],
  legend: [[DATA, 'token'], [SIGNAL, 'cached keys and values'], [GOOD, 'new work'], [BAD, 'repeated work']],
  steps: [
    {
      t: 'Without a cache: repeat everything', b: ['To write token 5, the model recomputes keys and values for tokens 1–4, which it already computed while writing tokens 2, 3 and 4.', 'For a 500-token description that is a lot of repeated work.'],
      n: 'Coral: work repeated at every step.',
      s: mg(row('t', ['1', '2', '3', '4', '5'], { x: 0, y: 0, dx: 1.8, c: 'coral', w: 1.4, d: 1.4, top: 1, fs: 12 }), { t4: { c: 'green' } }),
    },
    {
      t: 'With a cache: keep the notes', b: ['After processing a token, save its key and value. At the next step only the new token’s query, key and value are computed; its query attends over the stored keys.', 'Work per step stays small instead of growing with the text.'],
      n: 'Amber: stored keys and values. Green: the only new work.',
      s: { t0: { c: 'amber' }, t1: { c: 'amber' }, t2: { c: 'amber' }, t3: { c: 'amber' } },
    },
    {
      t: 'Prefill, then decode', b: ['<b>Prefill:</b> the whole prompt is processed in one parallel pass and the cache is filled. This sets the time to first token.', '<b>Decode:</b> then one token per step, each fast. This sets tokens per second.'],
      n: 'A long prompt slows the first word; a long answer slows the finish.',
      clear: true,
      s: { pf: Tl('prefill:\nwhole prompt', 0, 0, { top: 1, c: 'blue', w: 2.8, d: 2.0, fs: 12 }), dc: Tl('decode:\none per step', 4.4, 0, { top: 1, c: 'green', w: 2.8, d: 2.0, fs: 12 }) },
      l: { a: L('pf', 'dc', { flow: 1 }) },
    },
    {
      t: 'The cost: memory', b: ['The cache grows with every token. For a 7-billion-parameter model (32 layers, hidden size 4,096) in 16-bit numbers, each token needs about 0.5 MB, so a 4,000-token context needs about 2 GB per request.', 'This is why long contexts and many simultaneous users need big GPUs.'],
      n: 'Bars: KV cache size grows with context length.',
      clear: true,
      s: mg(bars('m', [0.25, 0.5, 1.0, 2.0].map((v) => v * 1.5), { x: 0, y: 0, dx: 0, dy: -1.6, w: 0.9, d: 0.9, c: 'amber', labels: ['500', '1,000', '2,000', '4,000'] }), { m3: { c: 'coral' } }),
    },
  ],
  math: {
    blocks: [
      { h: 'Work per new token', f: 'without cache: recompute K, V for all t tokens  → grows with t\nwith cache:    compute q, k, v for 1 token, attend over t stored keys' },
      { h: 'KV cache size', f: 'bytes = 2 (K and V) × layers × tokens × hidden size × bytes per number' },
      { h: 'Example model', f: '2 × 32 × 1 × 4,096 × 2 bytes = 524,288 bytes ≈ 0.5 MB per token' },
    ],
    example: {
      intro: 'A 7B model: 32 layers, hidden size 4,096, 16-bit (2-byte) numbers.',
      steps: ['Per token: 2 × 32 × 4,096 × 2 = <b>0.52 MB</b>.', '4,000-token context: 4,000 × 0.52 MB ≈ <b>2.1 GB</b> for one request.', '20 users at once: about 42 GB, more than the model weights themselves (about 14 GB).', 'Generating 500 tokens without a cache recomputes about 125,000 token positions; with it, 500.'],
    },
  },
  code: {
    scratch: { why: 'Counting the work with and without a cache, and the cache memory for a model.', src: `def positions_computed(prompt, new, cache):
    if cache:
        return prompt + new                         # each token processed once
    return sum(prompt + i for i in range(1, new + 1))   # whole text again at every step


for new in [50, 200, 500]:
    print(f"prompt 100, write {new}: without cache {positions_computed(100, new, False):,} positions, with cache {positions_computed(100, new, True):,}")

layers, hidden, bytes_per = 32, 4096, 2
per_token = 2 * layers * hidden * bytes_per
for ctx in [1000, 4000, 32000]:
    print(f"context {ctx:6,}: KV cache {per_token * ctx / 1e9:.1f} GB per request")` },
    library: { why: 'Attention with and without a KV cache in NumPy: same outputs, far fewer multiplications.', src: `import numpy as np

rng = np.random.default_rng(0)
d, n = 16, 40
X = rng.normal(size=(n, d))
Wq, Wk, Wv = (rng.normal(size=(d, d)) / np.sqrt(d) for _ in range(3))


def attend(q, K, V):
    s = K @ q / np.sqrt(d); a = np.exp(s - s.max()); a /= a.sum()
    return a @ V


no_cache, ops_no = [], 0
for t in range(1, n + 1):                    # recompute keys and values for the whole prefix each step
    K, V = X[:t] @ Wk, X[:t] @ Wv; ops_no += 2 * t
    no_cache.append(attend(X[t - 1] @ Wq, K, V))

K_cache, V_cache, with_cache, ops_c = [], [], [], 0
for t in range(n):                           # compute only the new token's key and value
    K_cache.append(X[t] @ Wk); V_cache.append(X[t] @ Wv); ops_c += 2
    with_cache.append(attend(X[t] @ Wq, np.array(K_cache), np.array(V_cache)))

print("identical outputs:", np.allclose(no_cache, with_cache))
print(f"key/value projections: without cache {ops_no}, with cache {ops_c}")` },
    prod: { colab: true, why: 'Timing generation with and without the KV cache in Hugging Face transformers.', src: `import time

import torch
from transformers import GPT2Config, GPT2LMHeadModel

torch.manual_seed(0)
model = GPT2LMHeadModel(GPT2Config(vocab_size=1000, n_positions=1024, n_embd=256, n_layer=4, n_head=4)).eval()
prompt = torch.randint(0, 1000, (1, 200))
for use_cache in [False, True]:
    t0 = time.perf_counter()
    out = model.generate(prompt, max_new_tokens=150, do_sample=False, use_cache=use_cache, pad_token_id=0)
    print(f"use_cache={use_cache!s:5s}: {time.perf_counter() - t0:.2f} s for {out.shape[1] - 200} new tokens")
with torch.no_grad():
    past = model(prompt, use_cache=True).past_key_values
k = past[0][0] if isinstance(past, (tuple, list)) else past.layers[0].keys
print("cache for layer 1, keys:", tuple(k.shape), "(batch, heads, tokens, head size)")` },
  },
  industry: {
    when: ['Every LLM serving system; it drives GPU memory planning and cost (Phase 6).'],
    baseline: 'Libraries and servers enable the cache by default; serving engines manage it in pages to fit more users.',
    tools: ['Hugging Face past_key_values', 'vLLM (paged attention), TensorRT-LLM, llama.cpp'],
    tradeoffs: ['The cache trades memory for speed.', 'Long prompts raise time to first token and cache size; long answers raise total time.', 'Grouped-query attention shares keys and values across heads to shrink the cache.'],
    failures: ['Planning GPU memory for weights only and running out with real context lengths.', 'Huge prompts that make the first word slow.'],
    shopsense: 'ShopSense trimmed its description prompt from 1,800 to 600 tokens: time to first token fell by about half and each GPU served 2.5× more sellers at once.',
    interview: [
      ['What is the KV cache?', 'Stored key and value vectors of previous tokens, so each new token only computes its own projections and attends over the cache.'],
      ['What dominates time to first token?', 'Prefill: processing the whole prompt, so longer prompts mean a slower first token.'],
    ],
  },
  quiz: [
    { q: 'The KV cache stores…', opts: ['Output text', 'Keys and values of earlier tokens', 'Model weights', 'The tokenizer'], a: 1, why: 'Reused each step.' },
    { q: 'Time to first token is mostly…', opts: ['Decode', 'Prefill', 'Tokenization', 'Network only'], a: 1, why: 'Processing the prompt.' },
    { q: 'KV cache per token for 32 layers, hidden 4,096, 2 bytes?', opts: ['8 KB', '0.5 MB', '14 GB', '2 MB'], a: 1, why: '2 × 32 × 4,096 × 2.' },
    { q: 'The cache trades…', opts: ['Accuracy for speed', 'Memory for speed', 'Speed for memory', 'Nothing'], a: 1, why: 'Stores to avoid recomputing.' },
    { q: 'A longer prompt mainly increases…', opts: ['Only the bill', 'Time to first token and cache memory', 'Vocabulary size', 'Temperature'], a: 1, why: 'More to prefill and store.' },
  ],
  exercise: {
    task: ['Write <code>kv_cache_gb(layers, hidden, tokens, bytes_per=2)</code> = 2 × layers × tokens × hidden × bytes_per / 1e9.'],
    starter: `def kv_cache_gb(layers, hidden, tokens, bytes_per=2):
    pass


print(round(kv_cache_gb(32, 4096, 4000), 2))`,
    check: `assert abs(kv_cache_gb(32, 4096, 4000) - 2 * 32 * 4000 * 4096 * 2 / 1e9) < 1e-12
assert kv_cache_gb(1, 1, 1, 1) == 2e-9`,
    solution: `def kv_cache_gb(layers, hidden, tokens, bytes_per=2):
    return 2 * layers * tokens * hidden * bytes_per / 1e9


print(round(kv_cache_gb(32, 4096, 4000), 2))`,
    hint: 'Two tensors (K and V) per layer, one hidden-size vector per token each.',
  },
};

// ===================================================================== P4.06
const l06 = {
  id: 'p4-06', title: 'How much it remembers: the context window', time: '35 minutes',
  sub: 'A model can only see a fixed number of tokens at once: prompt, instructions, examples, retrieved documents and its own answer all share this context window. Anything outside it does not exist for the model, and everything inside it costs money and time.',
  plain: 'The context window is a desk. Your instructions, the listing details, a few example descriptions and the answer being written must all fit on the desk at once. If you pile on too much, something falls off the edge and the model never sees it. And a bigger pile takes longer to read and costs more.',
  terms: [
    ['Context window', 'The maximum number of tokens the model can take in at once, prompt and output together.'],
    ['Input tokens', 'Tokens you send: system instructions, history, documents, the question.'],
    ['Output tokens', 'Tokens the model generates; usually priced higher than input tokens.'],
    ['Truncation', 'Cutting text to fit, which can silently drop important parts.'],
    ['Lost in the middle', 'Models often use information at the start and end of a long context better than the middle.'],
  ],
  learn: ['Budget a context window: instructions, data, examples and the answer', 'Estimate the cost of a request from token counts', 'Choose what to keep, summarise or retrieve when text does not fit'],
  legend: [[DATA, 'instructions'], [SIGNAL, 'listing data'], [MODEL, 'examples'], [GOOD, 'answer space'], [BAD, 'does not fit']],
  steps: [
    {
      t: 'Everything shares one desk', b: ['A description request: system instructions (300 tokens), listing details (200), three example descriptions (900), and room for the answer (150).', 'Together 1,550 tokens: they must all fit in the window.'],
      n: 'Each slab is one part of the prompt, sized by tokens.',
      s: mg(row('c', ['instructions\n300', 'listing\n200', 'examples\n900', 'answer\n150'], { x: 0, y: 0, dx: 0, dy: 2.4, c: 'blue', w: 3.0, d: 1.8, top: 1, fs: 11 }), { c1: { c: 'amber' }, c2: { c: 'violet', w: 4.6 }, c3: { c: 'green' } }),
    },
    {
      t: 'Too much falls off', b: ['Add 40 customer reviews (6,000 tokens) to an 8,000-token window and the answer has no room; with naive truncation, the instructions at the top or the reviews at the end get cut.', 'The model is not told what was cut. It simply never sees it.'],
      n: 'Coral: tokens that do not fit.',
      s: { rv: Tl('40 reviews\n6,000 (overflow)', 4.6, 3.6, { top: 1, c: 'coral', w: 3.4, d: 1.8, fs: 11 }) },
    },
    {
      t: 'Bigger windows, bigger bills', b: ['Cost and time grow with tokens. At an illustrative ₹0.04 per 1,000 input tokens and ₹0.16 per 1,000 output tokens, a 1,550-token request costs about ₹0.08; a 30,000-token one about ₹1.2.', 'Across 10,000 listings, that is ₹800 versus ₹12,000.'],
      n: 'Bars: cost per request by prompt size (illustrative prices).',
      clear: true,
      s: mg(bars('b', [0.08, 0.3, 1.2].map((v) => v * 2), { x: 0, y: 0, dx: 0, dy: -1.6, w: 0.9, d: 0.9, c: 'amber', labels: ['1.5k', '7k', '30k'] }), { b2: { c: 'coral' } }),
    },
    {
      t: 'Keep, summarise or retrieve', b: ['<b>Keep</b> what the model must see: instructions, the listing facts. <b>Summarise</b> long material: 40 reviews become a 5-line summary. <b>Retrieve</b> only the relevant pieces when needed (RAG, Phase 5).', 'Put the most important material at the start or the end, not buried in the middle.'],
      n: 'Fit the task, not the window.',
      clear: true,
      s: mg(row('k', ['keep:\nfacts, rules', 'summarise:\nreviews', 'retrieve:\nonly what helps'], { x: 0, y: 0, dx: 0, dy: 2.6, c: 'green', w: 3.4, d: 1.8, top: 1, fs: 11 }), { k1: { c: 'amber' }, k2: { c: 'violet' } }),
    },
  ],
  math: {
    blocks: [
      { h: 'Budget', f: 'instructions + history + documents + question + max_output ≤ context window' },
      { h: 'Cost per request', f: 'cost = input_tokens × price_in / 1,000 + output_tokens × price_out / 1,000' },
      { h: 'Rough token count', f: 'English: about 0.75 words per token (1,000 tokens ≈ 750 words); Indian languages often need more tokens (P3.18)' },
    ],
    example: {
      intro: 'Input 1,400 tokens, output 150, prices ₹0.04 and ₹0.16 per 1,000 (illustrative).',
      steps: ['Input: 1,400 × 0.04 / 1,000 = ₹0.056.', 'Output: 150 × 0.16 / 1,000 = ₹0.024.', 'Per request: <b>₹0.08</b>; 10,000 listings: <b>₹800</b>.', 'Adding 40 full reviews (+6,000 tokens) raises it to about ₹0.32 each, ₹3,200 total.'],
    },
  },
  code: {
    scratch: { why: 'A context budget check and the cost of a request.', src: `WINDOW = 8000
parts = {"instructions": 300, "listing": 200, "examples": 900, "reviews": 6000}
max_output = 150

used = sum(parts.values()) + max_output
print(f"needed {used:,} of {WINDOW:,} tokens ->", "fits" if used <= WINDOW else f"over by {used - WINDOW:,}")


def cost(inp, out, price_in=0.04, price_out=0.16):     # rupees per 1,000 tokens (illustrative)
    return inp * price_in / 1000 + out * price_out / 1000


lean = cost(1400, 150)
heavy = cost(1400 + 6000, 150)
print(f"per request: lean ₹{lean:.3f}, with all reviews ₹{heavy:.3f}; for 10,000 listings ₹{lean * 1e4:,.0f} vs ₹{heavy * 1e4:,.0f}")` },
    library: { why: 'Fitting a prompt into a budget: keep the required parts, then add optional material by priority until the budget is used.', src: `def count_tokens(text):
    return max(1, round(len(text.split()) / 0.75))   # rough English estimate; use the real tokenizer in practice


required = {"instructions": "Write a 60-word description in Rohit Textiles' warm voice. Use only the facts given. " * 3,
            "listing": "green cotton saree, 5.5 m, woven border, blouse piece included, machine wash, price 1299"}
optional = [("review summary", "Customers praise the soft feel and true colour; two mention light fading after many washes."),
            ("example 1", "A soft cotton saree in deep green with a woven border, made for long, easy days. " * 4),
            ("example 2", "Light, breathable and easy to drape, this cotton saree pairs with any blouse. " * 4),
            ("all 40 reviews", "Lovely colour and soft fabric, will buy again. " * 400)]
BUDGET = 400 - 150                                   # leave 150 tokens for the answer
prompt, used = list(required), sum(count_tokens(t) for t in required.values())
for name, text in optional:
    n = count_tokens(text)
    if used + n <= BUDGET:
        prompt.append(name); used += n
    else:
        print(f"skipped {name!r} ({n} tokens)")
print("prompt parts:", prompt, "| tokens used:", used, "of", BUDGET)` },
    prod: { colab: true, why: 'Counting real tokens with a tokenizer and truncating safely: keep the start and the end, mark what was cut.', src: `from tokenizers import Tokenizer, models, pre_tokenizers, trainers

corpus = ["lovely colour and soft fabric, will buy again", "colour faded after many washes, otherwise good",
          "delivery was fast and the packing was neat"] * 50
tok = Tokenizer(models.BPE(unk_token="[UNK]")); tok.pre_tokenizer = pre_tokenizers.Whitespace()
tok.train_from_iterator(corpus, trainers.BpeTrainer(vocab_size=200, special_tokens=["[UNK]"]))

reviews = "Order 1: lovely colour and soft fabric. " + "Middle: delivery was fast and the packing was neat. " * 60 + "Latest: colour faded after many washes."
ids = tok.encode(reviews).ids
LIMIT = 120


def keep_ends(ids, limit, head=60):
    if len(ids) <= limit:
        return ids
    marker = tok.encode("[ ... cut ... ]").ids             # the marker counts toward the limit too
    return ids[:head] + marker + ids[-(limit - head - len(marker)):]


short = keep_ends(ids, LIMIT)
print(f"review text: {len(ids)} tokens -> {len(short)} (limit {LIMIT}) after keeping the start and the end")
print("the latest complaint survives:", "faded" in tok.decode(short))` },
  },
  industry: {
    when: ['Every prompt: chat history, RAG, long documents, many examples.'],
    baseline: 'Count tokens with the model’s tokenizer, set a budget per part of the prompt, summarise or retrieve long material, and always reserve room for the answer.',
    tools: ['Tokenizers (tiktoken, Hugging Face)', 'Provider token-counting endpoints', 'Prompt caching for repeated long prefixes'],
    tradeoffs: ['Longer context means more information but higher cost, slower first token and sometimes worse use of the middle.', 'Summaries are cheap but lose detail; retrieval keeps detail but adds complexity (Phase 5).'],
    failures: ['Silent truncation of instructions or of the latest message.', 'Stuffing the whole catalogue into every prompt.', 'Estimating tokens by words for Tamil or Hindi text.'],
    shopsense: 'ShopSense description prompts are capped at 1,500 tokens: rules, listing facts, two style examples and a 5-line review summary. Moving from "all reviews" to a summary cut cost per draft by 70%.',
    interview: [
      ['What happens when input exceeds the context window?', 'The request fails or text is truncated, and the model never sees the cut part; you must budget, summarise or retrieve.'],
      ['Why not always use the largest context window?', 'Cost and latency grow with tokens, and models may use information in the middle of very long contexts less reliably.'],
    ],
  },
  quiz: [
    { q: 'The context window limits…', opts: ['Only the prompt', 'Prompt and output together', 'Only the output', 'The vocabulary'], a: 1, why: 'They share the window.' },
    { q: 'Input 1,400 at ₹0.04/1k and output 150 at ₹0.16/1k cost…', opts: ['₹0.08', '₹0.8', '₹8', '₹0.008'], a: 0, why: '0.056 + 0.024.' },
    { q: '1,000 English tokens are roughly…', opts: ['100 words', '750 words', '5,000 words', '1 page of code exactly'], a: 1, why: '0.75 words per token.' },
    { q: 'Best fix for 40 long reviews that do not fit?', opts: ['Truncate from the start', 'Summarise or retrieve the relevant parts', 'Raise temperature', 'Remove the instructions'], a: 1, why: 'Keep what matters.' },
    { q: '"Lost in the middle" suggests putting key facts…', opts: ['In the middle', 'At the start or end', 'Nowhere', 'In the output'], a: 1, why: 'Better used there.' },
  ],
  exercise: {
    task: ['Write <code>fits(parts, max_output, window)</code> returning True if the token counts in the dict plus max_output fit, and <code>request_cost(inp, out, price_in, price_out)</code> with prices per 1,000 tokens.'],
    starter: `def fits(parts, max_output, window):
    pass


def request_cost(inp, out, price_in, price_out):
    pass


print(fits({"rules": 300, "listing": 200}, 150, 8000), round(request_cost(1400, 150, 0.04, 0.16), 3))`,
    check: `assert fits({"rules": 300, "listing": 200}, 150, 8000)
assert not fits({"rules": 300, "reviews": 7700}, 150, 8000)
assert abs(request_cost(1400, 150, 0.04, 0.16) - 0.08) < 1e-12`,
    solution: `def fits(parts, max_output, window):
    return sum(parts.values()) + max_output <= window


def request_cost(inp, out, price_in, price_out):
    return inp * price_in / 1000 + out * price_out / 1000


print(fits({"rules": 300, "listing": 200}, 150, 8000), round(request_cost(1400, 150, 0.04, 0.16), 3))`,
    hint: 'Remember to include the space reserved for the answer.',
  },
};

export default [l01, l02, l03, l04, l05, l06];
