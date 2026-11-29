import { B, Tl, O, T, Z, L, row, bars, mg } from '../kit.js';

const DATA = '#c4cdfb', GOOD = '#c1e4b1', BAD = '#ffc4b1', SIGNAL = '#fddf98', MODEL = '#d9cafb';

// ===================================================================== P3.10
const l10 = {
  id: 'p3-10', title: 'Queries, keys and values', time: '40 minutes',
  sub: 'Real attention gives every token three separate vectors: a query (what am I looking for?), a key (what do I offer?) and a value (what do I pass on?). Learned projections make these, so a word no longer simply matches itself.',
  plain: 'Think of a library. Your question is the query. Each book has a label on its spine, the key. The book’s contents are the value. You compare your question with every label, then read mostly from the books whose labels match. In attention, each word asks a question, shows a label, and offers its content, all as learned vectors.',
  terms: [
    ['Query (Q)', 'What a token is looking for: its vector multiplied by a learned matrix W_Q.'],
    ['Key (K)', 'What a token can be matched on: its vector times W_K.'],
    ['Value (V)', 'What a token passes on when attended to: its vector times W_V.'],
    ['Projection', 'Multiplying by a learned matrix to get a new vector.'],
    ['Causal mask', 'In decoders, blocks attention to future tokens so a word sees only the words before it.'],
  ],
  learn: ['Compute Q, K and V from token vectors with projection matrices', 'Run attention as softmax(QKᵀ/√d)V', 'Apply a causal mask and explain why decoders need it'],
  legend: [[DATA, 'token vector'], [SIGNAL, 'query'], [GOOD, 'key'], [MODEL, 'value']],
  steps: [
    {
      t: 'Three roles for each token', b: ['Each token vector x is multiplied by three learned matrices: q = x W_Q, k = x W_K, v = x W_V.', 'The query asks, the key is matched against, the value is what gets mixed into the output.'],
      n: 'One token, three learned views of it.',
      s: { x: Tl('"it"', 0, 1.8, { top: 1, c: 'blue', w: 1.8, d: 1.4, fs: 11 }), q: Tl('query', 4.0, 0, { top: 1, c: 'amber', w: 1.9, d: 1.3, fs: 11 }), k: Tl('key', 4.0, 1.8, { top: 1, c: 'green', w: 1.9, d: 1.3, fs: 11 }), v: Tl('value', 4.0, 3.6, { top: 1, c: 'violet', w: 1.9, d: 1.3, fs: 11 }) },
      l: { a: L('x', 'q', { flow: 1, t: 'W_Q' }), b: L('x', 'k', { flow: 1, t: 'W_K' }), c: L('x', 'v', { flow: 1, t: 'W_V' }) },
    },
    {
      t: 'Match queries with keys', b: ['The query of "it" is compared with the key of every word: scores = q · k / √d.', 'Because W_Q and W_K are different, "it" can match "saree" strongly without matching itself.'],
      n: 'Amber: the query of "it". Green: the keys it is compared with.',
      clear: true,
      s: mg(row('k', ['saree', 'arrived', 'late', 'it'], { x: 0, y: 0, dx: 2.3, c: 'green', w: 1.9, d: 1.3, top: 1, fs: 11 }), { q: Tl('query of "it"', 3.4, 3.0, { top: 1, c: 'amber', w: 2.6, d: 1.3, fs: 11 }) }),
      l: { a: L('q', 'k0', { c: 'amber' }), b: L('q', 'k1', { c: 'amber' }), c: L('q', 'k2', { c: 'amber' }), d: L('q', 'k3', { c: 'amber' }) },
    },
    {
      t: 'Mix the values', b: ['Softmax turns the scores into weights; the output is the weighted sum of the <b>values</b>, not the original vectors.', 'All tokens at once: output = softmax(Q Kᵀ / √d) V.'],
      n: 'The values carry the content that flows into each output.',
      clear: true,
      s: { f: Tl('softmax(Q Kᵀ / √d)\n· V', 0, 0, { top: 1, c: 'violet', w: 4.2, d: 2.2, fs: 12 }) },
    },
    {
      t: 'Causal mask for generation', b: ['A model that writes text must not peek at words it has not written yet. Set scores for future positions to −∞ before softmax, so their weights become 0.', 'The weight matrix becomes lower-triangular: word 3 sees words 1–3 only.'],
      n: 'Coral cells: blocked future positions.',
      clear: true,
      s: Object.fromEntries([0, 1, 2, 3].flatMap((i) => [0, 1, 2, 3].map((j) => [`c${i}${j}`, Tl(j > i ? '−∞' : 'ok', j * 1.3, i * 1.3, { top: 1, c: j > i ? 'coral' : 'green', w: 1.15, d: 1.15, fs: 10 })]))),
    },
  ],
  math: {
    blocks: [
      { h: 'Projections', f: 'Q = X W_Q      K = X W_K      V = X W_V        X: (n, d)   W: (d, d_k)' },
      { h: 'Scaled dot-product attention', f: 'Attention(Q, K, V) = softmax(Q Kᵀ / √d_k) V' },
      { h: 'Causal mask', f: 'scores[i, j] = −∞  when j > i        (no attention to the future)' },
    ],
    example: {
      intro: 'q(it) = [1, 0], keys: saree [2, 0], arrived [0, 1], it [0.5, 0.5]; d_k = 2.',
      steps: ['Scores q·k: saree 2, arrived 0, it 0.5; divided by √2: 1.41, 0, 0.35.', 'Softmax: exp = [4.11, 1, 1.42]; sum 6.53 → weights [<b>0.63</b>, 0.15, 0.22].', 'With raw vectors "it" matched itself best (P3.09); separate W_Q and W_K let it prefer "saree".', 'Output = 0.63 v(saree) + 0.15 v(arrived) + 0.22 v(it).'],
    },
  },
  code: {
    scratch: { why: 'Attention weights from a query and keys, by hand.', src: `from math import exp, sqrt

q_it = [1.0, 0.0]
keys = {"saree": [2.0, 0.0], "arrived": [0.0, 1.0], "it": [0.5, 0.5]}
scores = {w: sum(a * b for a, b in zip(q_it, k)) / sqrt(2) for w, k in keys.items()}
total = sum(exp(s) for s in scores.values())
for w, s in scores.items():
    print(f"it -> {w:8s} score {s:.2f}  weight {exp(s) / total:.2f}")` },
    library: { why: 'Q, K, V projections, attention and a causal mask in NumPy.', src: `import numpy as np

rng = np.random.default_rng(0)
n, d, dk = 5, 8, 4
X = rng.normal(size=(n, d))
Wq, Wk, Wv = (rng.normal(size=(d, dk)) / np.sqrt(d) for _ in range(3))


def attention(X, causal=False):
    Q, K, V = X @ Wq, X @ Wk, X @ Wv
    scores = Q @ K.T / np.sqrt(dk)
    if causal:
        scores = np.where(np.triu(np.ones((n, n)), k=1) == 1, -np.inf, scores)
    A = np.exp(scores - scores.max(1, keepdims=True)); A /= A.sum(1, keepdims=True)
    return A, A @ V


A, out = attention(X)
print("output shape:", out.shape, "| each word's top match is itself in", int((A.argmax(1) == np.arange(n)).sum()), "of", n, "rows")
Ac, _ = attention(X, causal=True)
print("causal weights (row = word, column = word it attends to):\\n", Ac.round(2))` },
    prod: { colab: true, why: 'Single-head attention as a PyTorch module, checked against the fused function, with the causal mask.', src: `import math

import torch
import torch.nn.functional as F
from torch import nn

torch.manual_seed(0)


class SingleHeadAttention(nn.Module):
    def __init__(self, d, dk):
        super().__init__()
        self.q, self.k, self.v = nn.Linear(d, dk, bias=False), nn.Linear(d, dk, bias=False), nn.Linear(d, dk, bias=False)

    def forward(self, x, causal=False):
        Q, K, V = self.q(x), self.k(x), self.v(x)
        s = Q @ K.transpose(-2, -1) / math.sqrt(Q.shape[-1])
        if causal:
            s = s.masked_fill(torch.triu(torch.ones(x.shape[1], x.shape[1], dtype=torch.bool), 1), float("-inf"))
        return s.softmax(-1) @ V


att = SingleHeadAttention(16, 8)
x = torch.randn(2, 6, 16)
mine = att(x, causal=True)
fused = F.scaled_dot_product_attention(att.q(x), att.k(x), att.v(x), is_causal=True)
print("matches PyTorch's fused attention:", torch.allclose(mine, fused, atol=1e-6), "| shape", tuple(mine.shape))
print("parameters:", sum(p.numel() for p in att.parameters()), "= 3 x 16 x 8")` },
  },
  industry: {
    when: ['Inside every transformer: encoders (BERT), decoders (GPT) and encoder-decoders (T5).', 'Cross-attention: queries from one sequence, keys and values from another (translation, image captioning).'],
    baseline: 'Use library attention modules; implement by hand only to learn.',
    tools: ['torch.nn.MultiheadAttention', 'F.scaled_dot_product_attention with is_causal=True'],
    tradeoffs: ['Separate Q, K, V projections add parameters (3d² per layer) but let the model learn what to match and what to pass on.'],
    failures: ['Forgetting the causal mask when training a generator: it learns to copy the next word and fails at generation time.', 'Masking padding keys but not handling fully masked rows (NaNs).'],
    shopsense: 'ShopSense’s search model uses cross-attention between a query and a listing when re-ranking the top results (Phase 5).',
    interview: [
      ['What are Q, K and V?', 'Learned projections of the token vectors: queries are compared with keys to get weights, and the weights mix the values.'],
      ['Why does a decoder need a causal mask?', 'So each position can only use earlier positions, matching how text is generated one token at a time.'],
    ],
  },
  quiz: [
    { q: 'The output of attention is a weighted sum of…', opts: ['Queries', 'Keys', 'Values', 'Scores'], a: 2, why: 'Weights mix the values.' },
    { q: 'Scores compare…', opts: ['Values with values', 'Queries with keys', 'Keys with values', 'Tokens with labels'], a: 1, why: 'q · k.' },
    { q: 'A causal mask sets future scores to…', opts: ['0', '1', '−∞', '√d'], a: 2, why: 'exp(−∞) = 0 after softmax.' },
    { q: 'Parameters in W_Q, W_K, W_V for d = 16, d_k = 8 (no bias)?', opts: ['128', '384', '256', '48'], a: 1, why: '3 × 16 × 8.' },
    { q: 'Why separate W_Q and W_K?', opts: ['Faster', 'So a token need not match itself best', 'Fewer parameters', 'Required for padding'], a: 1, why: 'Different learned views.' },
  ],
  exercise: {
    task: ['Write <code>causal_mask(n)</code> returning an n × n list of lists with True where attention is <b>blocked</b> (column after row).'],
    starter: `def causal_mask(n):
    pass


print(causal_mask(3))`,
    check: `assert causal_mask(3) == [[False, True, True], [False, False, True], [False, False, False]]
assert causal_mask(1) == [[False]]`,
    solution: `def causal_mask(n):
    return [[j > i for j in range(n)] for i in range(n)]


print(causal_mask(3))`,
    hint: 'Position i may see j ≤ i, so block j > i.',
  },
};

// ===================================================================== P3.11
const l11 = {
  id: 'p3-11', title: 'Multi-head attention', time: '35 minutes',
  sub: 'One attention pattern cannot capture everything. Multi-head attention runs several smaller attentions side by side, each free to focus on a different relationship, then joins their outputs.',
  plain: 'When you read "the blue silk saree arrived late", you notice several things at once: which word "blue" describes, what arrived, when it arrived. Multi-head attention gives the model several readers. Each head looks at the sentence in its own way, and their notes are combined.',
  terms: [
    ['Head', 'One attention computation with its own Q, K, V projections.'],
    ['Head size', 'Hidden size divided by the number of heads, such as 768 / 12 = 64.'],
    ['Concatenate', 'Join the heads’ outputs side by side into one vector.'],
    ['Output projection', 'A final learned matrix W_O that mixes the joined heads.'],
  ],
  learn: ['Split a hidden vector into heads and join them again', 'Count the parameters of a multi-head attention layer', 'Explain why several heads help'],
  legend: [[DATA, 'token vectors'], [SIGNAL, 'head 1'], [GOOD, 'head 2'], [MODEL, 'joined output']],
  steps: [
    {
      t: 'Split into heads', b: ['With hidden size 768 and 12 heads, each head works on 64 numbers. The input is projected into 12 sets of Q, K and V.', 'Total work is about the same as one big head; it is just divided.'],
      n: 'Each slab is one head working on its own slice.',
      s: mg(row('h', ['head 1', 'head 2', 'head 3', '… head 12'], { x: 0, y: 0, dx: 2.4, c: 'amber', w: 2.0, d: 1.4, top: 1, fs: 11 }), { h1: { c: 'green' }, h2: { c: 'blue' }, h3: { c: 'violet' } }),
    },
    {
      t: 'Different heads, different patterns', b: ['After training, heads specialise: one links adjectives to their nouns ("blue" → "saree"), another links a verb to its subject ("arrived" → "saree"), another looks at the previous word.', 'Nobody programs this; it emerges from training.'],
      n: 'Amber arrow: head 1 links “blue” to “saree”. Green arrow: head 2 links “arrived” to “saree”.',
      clear: true,
      s: mg(row('w', ['blue', 'silk', 'saree', 'arrived', 'late'], { x: 0, y: 0, dx: 2.1, c: 'blue', w: 1.7, d: 1.2, top: 1, fs: 11 }), { w2: { y: 2.8, c: 'violet' } }),
      l: { a: L('w0', 'w2', { c: 'amber' }), b: L('w3', 'w2', { c: 'green' }) },
    },
    {
      t: 'Join and mix', b: ['The 12 head outputs (64 numbers each) are concatenated back into 768 numbers, then multiplied by W_O so the heads can share what they found.', 'Parameters: 4 × 768 × 768 ≈ 2.4 million per layer (Q, K, V and O).'],
      n: 'Concatenate, then project.',
      clear: true,
      s: { c: Tl('12 × 64\nconcatenated', 0, 0, { top: 1, c: 'amber', w: 3.0, d: 1.6, fs: 11 }), o: B('W_O', 3.8, 0, { c: 'violet', w: 1.4, d: 1.4, h: 0.8, fs: 11 }), out: Tl('768 numbers\nper token', 6.6, 0, { top: 1, c: 'green', w: 2.6, d: 1.6, fs: 11 }) },
      l: { a: L('c', 'o', { flow: 1 }), b: L('o', 'out', { flow: 1 }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Multi-head attention', f: 'headᵢ = Attention(X W_Qⁱ, X W_Kⁱ, X W_Vⁱ)\nMHA(X) = Concat(head₁, …, head_h) W_O' },
      { h: 'Sizes', f: 'd_head = d / h        768 / 12 = 64' },
      { h: 'Parameters (with biases)', f: '4 · (d · d + d)        4 · (768 · 768 + 768) = 2,362,368' },
    ],
    example: {
      intro: 'd = 512, h = 8.',
      steps: ['d_head = 512 / 8 = <b>64</b>.', 'Q, K, V, O weights: 4 × 512 × 512 = 1,048,576; biases 4 × 512 = 2,048.', 'Total: <b>1,050,624</b> parameters, the same as with one 512-wide head.', 'Each head’s attention matrix is n × n; there are 8 of them.'],
    },
  },
  code: {
    scratch: { why: 'Splitting a hidden vector into heads and joining it back, with plain lists.', src: `hidden = list(range(12))          # one token, hidden size 12
heads = 3
size = len(hidden) // heads
split = [hidden[i * size:(i + 1) * size] for i in range(heads)]
print("split into", heads, "heads of", size, ":", split)
joined = [x for h in split for x in h]
print("joined back:", joined, "| same:", joined == hidden)
for d, h in [(768, 12), (512, 8), (4096, 32)]:
    print(f"hidden {d}, {h} heads -> head size {d // h}, attention parameters {4 * (d * d + d):,}")` },
    library: { why: 'Multi-head attention in NumPy with reshapes, and what each head attends to.', src: `import numpy as np

rng = np.random.default_rng(0)
n, d, h = 5, 8, 2
dh = d // h
X = rng.normal(size=(n, d))
Wq, Wk, Wv, Wo = (rng.normal(size=(d, d)) / np.sqrt(d) for _ in range(4))


def split(M):                                   # (n, d) -> (h, n, dh)
    return M.reshape(n, h, dh).transpose(1, 0, 2)


Q, K, V = split(X @ Wq), split(X @ Wk), split(X @ Wv)
scores = Q @ K.transpose(0, 2, 1) / np.sqrt(dh)            # (h, n, n): one attention map per head
A = np.exp(scores - scores.max(-1, keepdims=True)); A /= A.sum(-1, keepdims=True)
heads = A @ V                                              # (h, n, dh)
out = heads.transpose(1, 0, 2).reshape(n, d) @ Wo          # join heads, then mix with W_O
print("attention maps:", A.shape, "| output:", out.shape)
for i in range(h):
    print(f"head {i + 1}: word 0 attends most to word {int(A[i, 0].argmax())}")` },
    prod: { colab: true, why: 'PyTorch nn.MultiheadAttention: shapes, per-head weights and parameter count.', src: `import torch
from torch import nn

torch.manual_seed(0)
mha = nn.MultiheadAttention(embed_dim=64, num_heads=8, batch_first=True)
x = torch.randn(2, 10, 64)                               # 2 reviews, 10 tokens each
pad = torch.zeros(2, 10, dtype=torch.bool); pad[1, 7:] = True   # last 3 tokens of review 2 are padding
out, weights = mha(x, x, x, key_padding_mask=pad, average_attn_weights=False)
print("output:", tuple(out.shape), "| weights per head:", tuple(weights.shape))
print("attention to padding in review 2:", weights[1, :, :, 7:].sum().item())
print("parameters:", sum(p.numel() for p in mha.parameters()), "= 4 x (64 x 64 + 64)")` },
  },
  industry: {
    when: ['Every transformer layer.', 'Choosing model sizes: hidden size must divide evenly by the number of heads.'],
    baseline: 'Common settings: 768 hidden with 12 heads, 1024 with 16, 4096 with 32.',
    tools: ['torch.nn.MultiheadAttention', 'Hugging Face model configs (num_attention_heads)'],
    tradeoffs: ['More heads give more patterns but each is narrower.', 'Grouped-query attention shares keys and values across heads to save memory in LLM serving (Phase 4).'],
    failures: ['Choosing a hidden size that the number of heads does not divide.', 'Reading meaning into individual heads without testing it.'],
    shopsense: 'ShopSense’s 6-layer review model has 8 heads per layer; pruning two weak heads per layer sped it up 10% with no accuracy loss.',
    interview: [
      ['Why use several attention heads?', 'Each head can learn a different relationship between tokens; combined, they represent more than one attention pattern could.'],
      ['How many parameters does multi-head attention have?', 'About 4·d² (Q, K, V and output projections) plus biases, independent of the number of heads.'],
    ],
  },
  quiz: [
    { q: 'Hidden size 768 with 12 heads: head size?', opts: ['12', '64', '768', '9,216'], a: 1, why: '768 / 12.' },
    { q: 'Head outputs are combined by…', opts: ['Averaging', 'Concatenating, then W_O', 'Taking the max', 'Adding scores'], a: 1, why: 'Concat + projection.' },
    { q: 'Parameters of MHA with d = 512 (ignoring biases)?', opts: ['262,144', '1,048,576', '2,097,152', '512'], a: 1, why: '4 × 512².' },
    { q: 'More heads with the same hidden size means…', opts: ['More parameters', 'Narrower heads, same parameters', 'Longer sequences', 'No attention'], a: 1, why: 'd is divided.' },
    { q: 'Do heads get assigned roles by programmers?', opts: ['Yes', 'No, roles emerge from training', 'Only head 1', 'Only in BERT'], a: 1, why: 'Learned.' },
  ],
  exercise: {
    task: ['Write <code>split_heads(vec, h)</code> splitting a list into h equal chunks (raise ValueError if it does not divide), and <code>mha_params(d)</code> = 4·(d·d + d).'],
    starter: `def split_heads(vec, h):
    pass


def mha_params(d):
    pass


print(split_heads([1, 2, 3, 4, 5, 6], 3), mha_params(768))`,
    check: `assert split_heads([1, 2, 3, 4, 5, 6], 3) == [[1, 2], [3, 4], [5, 6]]
assert mha_params(768) == 2362368
try:
    split_heads([1, 2, 3], 2); raise AssertionError("should raise")
except ValueError:
    pass`,
    solution: `def split_heads(vec, h):
    if len(vec) % h:
        raise ValueError("hidden size must divide by the number of heads")
    s = len(vec) // h
    return [vec[i * s:(i + 1) * s] for i in range(h)]


def mha_params(d):
    return 4 * (d * d + d)


print(split_heads([1, 2, 3, 4, 5, 6], 3), mha_params(768))`,
    hint: 'Check len(vec) % h first, then slice in steps of len(vec) // h.',
  },
};

// ===================================================================== P3.12
const l12 = {
  id: 'p3-12', title: 'Positional encoding', time: '35 minutes',
  sub: 'Attention compares every word with every word but has no idea of order: shuffle the words and the scores are unchanged. Positional encodings add information about where each token sits, so "not good" differs from "good, not".',
  plain: 'Attention on its own treats a sentence like a bag of words. "Dog bites man" and "man bites dog" would look the same. So before the first layer, each token’s vector gets a position signal added: a pattern of numbers that is different for position 1, 2, 3 and so on.',
  terms: [
    ['Permutation invariance', 'Shuffling the inputs gives the same result (shuffled the same way). Plain attention behaves like this.'],
    ['Positional encoding', 'A vector added to each token’s embedding that depends on its position.'],
    ['Sinusoidal encoding', 'Fixed sine and cosine waves of different frequencies, from the original transformer.'],
    ['Learned positions', 'A trainable vector per position, as in BERT and GPT-2.'],
    ['RoPE', 'Rotary position embedding: rotates queries and keys by an angle that depends on position. Used in many modern LLMs.'],
  ],
  learn: ['Show that attention without positions ignores word order', 'Compute sinusoidal positional encodings', 'Compare sinusoidal, learned and rotary positions'],
  legend: [[DATA, 'word embedding'], [SIGNAL, 'position signal'], [GOOD, 'combined'], [BAD, 'order lost']],
  steps: [
    {
      t: 'Attention ignores order', b: ['"not good, very bad" and "good, not very bad" contain the same words. Without positions, attention gives each word the same output in both sentences.', 'Order matters, so the model must be told positions.'],
      n: 'Same words, different meaning.',
      warn: true,
      s: { a: Tl('not good,\nvery bad', 0, 0, { top: 1, c: 'coral', w: 2.8, d: 1.6, fs: 11 }), b2: Tl('good, not\nvery bad', 0, 2.6, { top: 1, c: 'green', w: 2.8, d: 1.6, fs: 11 }), m: Tl('same bag\nof words', 4.4, 1.3, { top: 1, c: 'slate', w: 2.4, d: 1.6, fs: 11 }) },
      l: { a: L('a', 'm', { c: 'muted' }), b: L('b2', 'm', { c: 'muted' }) },
    },
    {
      t: 'Add a position signal', b: ['Token vector + position vector → the input to layer 1. Position 1 gets one pattern, position 2 another.', 'The same word at different positions now enters with different vectors.'],
      n: 'Word meaning plus where it sits.',
      clear: true,
      s: { w: Tl('"good"', 0, 0, { top: 1, c: 'blue', w: 2.0, d: 1.4, fs: 11 }), p: Tl('position 2', 0, 2.4, { top: 1, c: 'amber', w: 2.2, d: 1.4, fs: 11 }), plus: O(3.6, 1.2, { r: 0.35, c: 'slate', sub: '+' }), o: Tl('input to\nlayer 1', 6.2, 1.2, { top: 1, c: 'green', w: 2.2, d: 1.6, fs: 11 }) },
      l: { a: L('w', 'plus', { flow: 1 }), b: L('p', 'plus', { flow: 1 }), c: L('plus', 'o', { flow: 1 }) },
    },
    {
      t: 'Sinusoidal waves', b: ['The original transformer used sine and cosine waves: fast waves in the first numbers, slower waves later. Each position gets a unique pattern, like the hands of a clock.', 'No parameters to learn, and nearby positions get similar patterns.'],
      n: 'Bars: one dimension of the encoding across positions 0–7.',
      clear: true,
      s: mg(bars('s', [0, 0.84, 0.91, 0.14, -0.76, -0.96, -0.28, 0.66].map((v) => (v + 1.1) * 1.2), { x: 0, y: 0, dx: 0, dy: -1.0, w: 0.6, d: 0.6, c: 'amber', labels: ['0', '', '2', '', '4', '', '6', ''] }), {}),
    },
    {
      t: 'Learned and rotary positions', b: ['<b>Learned:</b> BERT and GPT-2 learn one vector per position up to a maximum (512 or 1,024). They cannot go beyond it.', '<b>RoPE:</b> many modern LLMs rotate queries and keys by position, so attention scores depend on the distance between words. It extends to longer contexts more gracefully.'],
      n: 'Choose with the model: you rarely build this yourself.',
      clear: true,
      s: mg(row('k', ['sinusoidal\nfixed', 'learned\nmax length', 'RoPE\nrelative'], { x: 0, y: 0, dx: 0, dy: 2.7, c: 'violet', w: 3.0, d: 1.8, top: 1, fs: 11 }), {}),
    },
  ],
  math: {
    blocks: [
      { h: 'Sinusoidal encoding', f: 'PE(pos, 2i)   = sin(pos / 10000^(2i/d))\nPE(pos, 2i+1) = cos(pos / 10000^(2i/d))' },
      { h: 'Input to the first layer', f: 'x_pos = embedding(token) + PE(pos)' },
      { h: 'RoPE idea', f: 'rotate q and k by angle pos · θ  →  q_m · k_n depends on (m − n)', p: 'Attention then depends on how far apart two tokens are.' },
    ],
    example: {
      intro: 'd = 4, position 1.',
      steps: ['i = 0: angle = 1 / 10000⁰ = 1 → sin 1 = <b>0.841</b>, cos 1 = <b>0.540</b>.', 'i = 1: angle = 1 / 10000^(2/4) = 1 / 100 = 0.01 → sin = 0.010, cos = 1.000.', 'PE(1) = [0.841, 0.540, 0.010, 1.000].', 'PE(0) = [0, 1, 0, 1]: different, so the model can tell the positions apart.'],
    },
  },
  code: {
    scratch: { why: 'Proof that attention without positions ignores order, using NumPy.', src: `import numpy as np

rng = np.random.default_rng(0)
E = {w: rng.normal(size=4) for w in ["not", "good", "very", "bad"]}


def attend(words):
    X = np.stack([E[w] for w in words])
    A = np.exp(X @ X.T / 2); A /= A.sum(1, keepdims=True)
    return dict(zip(words, A @ X))


a = attend(["not", "good", "very", "bad"])
b = attend(["good", "not", "very", "bad"])
print("output for 'good' identical in both orders:", np.allclose(a["good"], b["good"]))` },
    library: { why: 'Sinusoidal positional encodings in NumPy, and how they break the tie.', src: `import numpy as np


def sinusoidal(n, d):
    pos = np.arange(n)[:, None]
    i = np.arange(0, d, 2)[None, :]
    angle = pos / 10000 ** (i / d)
    pe = np.zeros((n, d))
    pe[:, 0::2], pe[:, 1::2] = np.sin(angle), np.cos(angle)
    return pe


PE = sinusoidal(8, 4)
print("PE(0):", PE[0].round(3), " PE(1):", PE[1].round(3))
sims = PE @ PE.T
print("dot product of position 3 with positions 0-7:", sims[3].round(2), "(highest for itself and its neighbours)")

rng = np.random.default_rng(0)
E = {w: rng.normal(size=4) for w in ["not", "good", "very", "bad"]}
def first_layer_input(words):
    return {w: E[w] + PE[i] for i, w in enumerate(words)}
a, b = first_layer_input(["not", "good", "very", "bad"]), first_layer_input(["good", "not", "very", "bad"])
print("'good' now enters differently in the two orders:", not np.allclose(a["good"], b["good"]))` },
    prod: { colab: true, why: 'Learned positions as in BERT and GPT-2, and the hard limit they impose.', src: `import torch
from torch import nn

torch.manual_seed(0)
vocab, max_len, d = 1000, 16, 32
tok_emb, pos_emb = nn.Embedding(vocab, d), nn.Embedding(max_len, d)


def embed(ids):
    pos = torch.arange(ids.shape[1])
    return tok_emb(ids) + pos_emb(pos)


x = embed(torch.tensor([[5, 9, 2, 7]]))
print("input to layer 1:", tuple(x.shape))
same_word = embed(torch.tensor([[7, 7]]))[0]
print("same token at positions 0 and 1 differs:", not torch.allclose(same_word[0], same_word[1]))
try:
    embed(torch.randint(0, vocab, (1, 20)))
except IndexError:
    print("20 tokens with max_len 16 -> IndexError: learned positions cannot go past the maximum")` },
  },
  industry: {
    when: ['Built into every transformer; it matters when you need longer inputs than the model was trained on.'],
    baseline: 'Use the model’s own position scheme; for long contexts prefer models built with RoPE or similar relative schemes.',
    tools: ['Model configs: max_position_embeddings, rope_scaling'],
    tradeoffs: ['Learned positions are simple but capped at the training length.', 'Relative schemes like RoPE generalise better to longer inputs, but quality still drops far beyond training length.'],
    failures: ['Feeding inputs longer than max_position_embeddings.', 'Assuming a model handles a long context well just because it accepts it.'],
    shopsense: 'ShopSense’s review model was trained with 256 positions; long reviews are split into overlapping windows rather than stretched past the limit.',
    interview: [
      ['Why do transformers need positional encodings?', 'Self-attention is permutation-invariant; without position information it cannot use word order.'],
      ['Learned vs sinusoidal vs RoPE?', 'Learned: a trained vector per position up to a maximum; sinusoidal: fixed waves; RoPE: rotates queries and keys so attention depends on relative distance.'],
    ],
  },
  quiz: [
    { q: 'Without positions, attention is…', opts: ['Order-aware', 'Blind to word order', 'Faster', 'Causal'], a: 1, why: 'Permutation-invariant.' },
    { q: 'PE(1, 0) with the sinusoidal formula?', opts: ['0', '0.841', '1', '0.540'], a: 1, why: 'sin(1).' },
    { q: 'Positional encodings are usually…', opts: ['Multiplied with logits', 'Added to token embeddings', 'Used only at the output', 'Learned by the tokenizer'], a: 1, why: 'Added at the input.' },
    { q: 'A model with 512 learned positions gets 600 tokens. Typically…', opts: ['It works fine', 'Error or truncation', 'It compresses', 'It translates'], a: 1, why: 'No vector for position 513+.' },
    { q: 'RoPE makes attention depend on…', opts: ['Absolute position only', 'The distance between tokens', 'The vocabulary', 'The batch'], a: 1, why: 'Relative rotation.' },
  ],
  exercise: {
    task: ['Write <code>pe(pos, d)</code> returning the sinusoidal encoding (a list of d numbers) for one position.'],
    starter: `from math import cos, sin


def pe(pos, d):
    pass


print([round(x, 3) for x in pe(1, 4)])`,
    check: `r = pe(1, 4)
assert [round(x, 3) for x in r] == [0.841, 0.54, 0.01, 1.0]
assert pe(0, 2) == [0.0, 1.0]`,
    solution: `from math import cos, sin


def pe(pos, d):
    out = []
    for i in range(0, d, 2):
        angle = pos / 10000 ** (i / d)
        out += [sin(angle), cos(angle)]
    return out[:d]


print([round(x, 3) for x in pe(1, 4)])`,
    hint: 'For each even i, angle = pos / 10000^(i/d); append sin then cos.',
  },
};

// ===================================================================== P3.13
const l13 = {
  id: 'p3-13', title: 'The transformer block', time: '40 minutes',
  sub: 'A transformer is the same block stacked many times: attention to mix information between tokens, a small feed-forward network to process each token, with residual connections and layer normalisation around both.',
  plain: 'Each block does two jobs. First, the tokens talk to each other (attention). Then each token thinks on its own (a small two-layer network). Shortcuts carry the original signal around each job, and normalisation keeps the numbers in a healthy range. BERT-base stacks 12 of these blocks; big LLMs stack 80 or more.',
  terms: [
    ['Feed-forward network (FFN)', 'Two linear layers with an activation in between, applied to each token separately; usually 4× wider inside.'],
    ['Residual connection', 'Add the block’s input to its output: x + f(x) (P2.15).'],
    ['Layer normalisation', 'Rescales each token’s vector to mean 0 and spread 1 (P2.09).'],
    ['Pre-norm', 'Normalising before attention and FFN, as most modern models do.'],
    ['Encoder layer', 'One transformer block; models stack many.'],
  ],
  learn: ['Draw the flow through one block: norm, attention, add, norm, FFN, add', 'Count the parameters of a block', 'Run a block forward in NumPy and in PyTorch'],
  legend: [[DATA, 'tokens'], [MODEL, 'attention'], [SIGNAL, 'feed-forward'], [GOOD, 'shortcut']],
  steps: [
    {
      t: 'Tokens talk: attention', b: ['Normalise each token vector, run multi-head attention, and add the result back to the input: x = x + MHA(LN(x)).', 'Information moves between tokens here.'],
      n: 'The green path is the residual shortcut.',
      s: { x: Tl('tokens', 0, 0, { top: 1, c: 'blue', w: 2.2, d: 1.6, fs: 11 }), ln1: B('norm', 3.0, 0, { c: 'slate', w: 1.8, d: 1.5, h: 0.6, fs: 11 }), at: B('attention', 6.0, 0, { c: 'violet', w: 2.4, d: 1.8, h: 1.1, fs: 11 }), a1: O(6.0, 3.0, { r: 0.45, c: 'green', sub: 'add' }) },
      l: { a: L('x', 'ln1', { flow: 1 }), b: L('ln1', 'at', { flow: 1 }), c: L('at', 'a1', { flow: 1 }), d: L('x', 'a1', { c: 'green' }) },
    },
    {
      t: 'Tokens think: feed-forward', b: ['Then each token separately goes through a two-layer network: 768 → 3,072 → 768 with GELU in between: x = x + FFN(LN(x)).', 'Most of a transformer’s parameters live here.'],
      n: 'Amber: the per-token feed-forward network.',
      s: { ln2: B('norm', 9.0, 3.0, { c: 'slate', w: 1.8, d: 1.5, h: 0.6, fs: 11 }), ff: B('feed-\nforward', 12.0, 3.0, { c: 'amber', w: 2.4, d: 1.8, h: 1.1, fs: 11 }), a2: O(12.0, 5.2, { r: 0.45, c: 'green', sub: 'add' }) },
      l: { e: L('a1', 'ln2', { flow: 1 }), f: L('ln2', 'ff', { flow: 1 }), g: L('ff', 'a2', { flow: 1 }), h: L('a1', 'a2', { c: 'green' }) },
    },
    {
      t: 'Stack the block', b: ['Output shape equals input shape, so blocks stack: 12 for BERT-base, 32 to 80+ for large LLMs.', 'Early blocks capture local patterns; later blocks build more abstract meaning.'],
      n: 'The same design, repeated.',
      clear: true,
      s: mg(row('b', ['block 1', 'block 2', '…', 'block 12'], { x: 1.0, y: 1.0, dx: 3.0, c: 'violet', w: 2.4, d: 1.8, top: 1, fs: 11 }), { b2: { c: 'slate' } }),
      l: { a: L('b0', 'b1', { flow: 1 }), b: L('b1', 'b2', { flow: 1 }), c: L('b2', 'b3', { flow: 1 }) },
    },
    {
      t: 'Where the parameters are', b: ['Per BERT-base block: attention 4 × 768² ≈ 2.4M, feed-forward 2 × 768 × 3,072 ≈ 4.7M, plus small norms. About <b>7.1M</b> per block.', '12 blocks ≈ 85M, plus a 23M embedding table ≈ 110M in total.'],
      n: 'Bars: millions of parameters in one block.',
      clear: true,
      s: mg(bars('p', [2.36, 4.72, 0.05].map((v) => v * 0.7), { x: 4.0, y: 3.0, dx: 0, dy: -2.2, w: 1.4, d: 1.4, c: 'violet', labels: ['attention', 'feed-forward', 'norms'] }), { p1: { c: 'amber' }, p2: { c: 'slate' } }),
    },
  ],
  math: {
    blocks: [
      { h: 'Pre-norm block', f: 'x ← x + MHA(LayerNorm(x))\nx ← x + FFN(LayerNorm(x))' },
      { h: 'Feed-forward network', f: 'FFN(x) = W₂ · GELU(W₁ x + b₁) + b₂        W₁: d → 4d,  W₂: 4d → d' },
      { h: 'Parameters per block', f: 'attention 4(d² + d) + FFN (d·4d + 4d + 4d·d + d) + 2 norms × 2d' },
    ],
    example: {
      intro: 'd = 768.',
      steps: ['Attention: 4 × (768² + 768) = <b>2,362,368</b>.', 'FFN: 768 × 3,072 + 3,072 + 3,072 × 768 + 768 = <b>4,722,432</b>.', 'Norms: 2 × 2 × 768 = 3,072.', 'One block ≈ <b>7,087,872</b>; 12 blocks ≈ 85M.'],
    },
  },
  code: {
    scratch: { why: 'Counting parameters per block and for a BERT-base-sized stack.', src: `def block_params(d, ffn_mult=4):
    attention = 4 * (d * d + d)
    ffn = d * ffn_mult * d + ffn_mult * d + ffn_mult * d * d + d
    norms = 2 * 2 * d
    return attention, ffn, norms


a, f, n = block_params(768)
print(f"attention {a:,}  feed-forward {f:,}  norms {n:,}  block {a + f + n:,}")
total = 12 * (a + f + n) + 30_522 * 768 + 512 * 768
print(f"12 blocks + embeddings ≈ {total / 1e6:.0f}M parameters (BERT-base is about 110M)")` },
    library: { why: 'One pre-norm transformer block forward pass in NumPy.', src: `import numpy as np

rng = np.random.default_rng(0)
n, d, h = 6, 16, 4
dh = d // h
W = {k: rng.normal(size=(d, d)) / np.sqrt(d) for k in "qkvo"}
W1, W2 = rng.normal(size=(d, 4 * d)) / np.sqrt(d), rng.normal(size=(4 * d, d)) / np.sqrt(4 * d)


def layer_norm(x, eps=1e-5):
    return (x - x.mean(-1, keepdims=True)) / np.sqrt(x.var(-1, keepdims=True) + eps)


def mha(x):
    split = lambda M: M.reshape(n, h, dh).transpose(1, 0, 2)
    Q, K, V = split(x @ W["q"]), split(x @ W["k"]), split(x @ W["v"])
    A = Q @ K.transpose(0, 2, 1) / np.sqrt(dh)
    A = np.exp(A - A.max(-1, keepdims=True)); A /= A.sum(-1, keepdims=True)
    return (A @ V).transpose(1, 0, 2).reshape(n, d) @ W["o"]


gelu = lambda z: 0.5 * z * (1 + np.tanh(np.sqrt(2 / np.pi) * (z + 0.044715 * z ** 3)))


def block(x):
    x = x + mha(layer_norm(x))
    return x + gelu(layer_norm(x) @ W1) @ W2


x = rng.normal(size=(n, d))
y = block(block(x))                       # two stacked blocks
print("input", x.shape, "-> output", y.shape, "(same shape, so blocks stack)")
print("change caused by two blocks (mean absolute):", round(float(np.abs(y - x).mean()), 3))` },
    prod: { colab: true, why: 'PyTorch’s TransformerEncoderLayer, its parameter count, and a 6-layer stack.', src: `import torch
from torch import nn

torch.manual_seed(0)
layer = nn.TransformerEncoderLayer(d_model=768, nhead=12, dim_feedforward=3072, activation="gelu", norm_first=True, batch_first=True)
print(f"one block: {sum(p.numel() for p in layer.parameters()):,} parameters")
stack = nn.TransformerEncoder(nn.TransformerEncoderLayer(d_model=128, nhead=4, dim_feedforward=512, batch_first=True, norm_first=True), num_layers=6, enable_nested_tensor=False)
x = torch.randn(2, 20, 128)
pad = torch.zeros(2, 20, dtype=torch.bool); pad[1, 15:] = True
print("6-block stack output:", tuple(stack(x, src_key_padding_mask=pad).shape))
print(f"6-block stack (d=128): {sum(p.numel() for p in stack.parameters()):,} parameters")` },
  },
  industry: {
    when: ['Understanding model cards and sizes.', 'Building small custom transformers for focused tasks.'],
    baseline: 'Use a pretrained model; build a small one only when you have lots of in-domain data and tight latency limits.',
    tools: ['torch.nn.TransformerEncoderLayer', 'Hugging Face model classes'],
    tradeoffs: ['More layers and width raise accuracy and cost together; latency grows roughly with depth.', 'Pre-norm trains more stably than the original post-norm.'],
    failures: ['Building a huge model for a small dataset.', 'Ignoring that the feed-forward layers dominate parameters and compute.'],
    shopsense: 'ShopSense distilled a 12-block review model into a 4-block one: 3× faster with 1.5 points lower accuracy, an acceptable trade for real-time use.',
    interview: [
      ['What is inside a transformer block?', 'Layer norm, multi-head attention and a residual add, then layer norm, a position-wise feed-forward network and another residual add.'],
      ['Where are most of the parameters?', 'In the feed-forward layers (about two-thirds of each block) and the embedding table.'],
    ],
  },
  quiz: [
    { q: 'The feed-forward network acts on…', opts: ['All tokens mixed', 'Each token separately', 'Only [CLS]', 'The vocabulary'], a: 1, why: 'Position-wise.' },
    { q: 'Inner width of the FFN for d = 768 (usual)?', opts: ['768', '1,536', '3,072', '12'], a: 2, why: '4 × d.' },
    { q: 'Residual connections compute…', opts: ['f(x)', 'x + f(x)', 'x · f(x)', 'LN(x)'], a: 1, why: 'Shortcut.' },
    { q: 'Why can blocks be stacked?', opts: ['They share weights', 'Output shape equals input shape', 'They are linear', 'They have no parameters'], a: 1, why: 'Same shape.' },
    { q: 'Roughly what share of a block’s parameters is in the FFN?', opts: ['10%', 'Two-thirds', 'All', 'None'], a: 1, why: '4.7M of 7.1M.' },
  ],
  exercise: {
    task: ['Write <code>layer_norm(v, eps=1e-5)</code> for a list of numbers: subtract the mean and divide by √(variance + eps).'],
    starter: `from math import sqrt


def layer_norm(v, eps=1e-5):
    pass


print([round(x, 3) for x in layer_norm([1, 2, 3, 4])])`,
    check: `r = layer_norm([1, 2, 3, 4])
assert abs(sum(r)) < 1e-9 and abs(sum(x * x for x in r) / 4 - 1) < 1e-4
assert [round(x, 3) for x in r] == [-1.342, -0.447, 0.447, 1.342]`,
    solution: `from math import sqrt


def layer_norm(v, eps=1e-5):
    m = sum(v) / len(v)
    var = sum((x - m) ** 2 for x in v) / len(v)
    return [(x - m) / sqrt(var + eps) for x in v]


print([round(x, 3) for x in layer_norm([1, 2, 3, 4])])`,
    hint: 'Use the population variance (divide by len(v)).',
  },
};

// ===================================================================== P3.14
const l14 = {
  id: 'p3-14', title: 'Next-token prediction', time: '40 minutes',
  sub: 'GPT-style models learn by one simple task: predict the next token, at every position, across huge amounts of text. The loss is cross-entropy; perplexity turns it into "how many choices was the model torn between".',
  plain: 'Show the model "soft silk sar" and ask for the next piece; the answer is "ee". Do this for every position of every sentence, billions of times. To get good at it, the model has to learn spelling, grammar, facts and even some reasoning. That is all pretraining is.',
  terms: [
    ['Next-token prediction', 'Predict token t+1 from tokens 1…t, at every position.'],
    ['Teacher forcing', 'During training, the model always sees the true previous tokens, not its own guesses.'],
    ['Cross-entropy loss', 'Minus the log probability the model gave to the true next token (D.03).'],
    ['Perplexity', 'e^loss: the effective number of tokens the model is choosing between. Lower is better.'],
    ['Shifted targets', 'Targets are the inputs moved one position left.'],
  ],
  learn: ['Build inputs and shifted targets from text', 'Compute cross-entropy loss and perplexity', 'Train a tiny character-level transformer on product text'],
  legend: [[DATA, 'input token'], [GOOD, 'target token'], [SIGNAL, 'probability'], [MODEL, 'model']],
  steps: [
    {
      t: 'Every position is a training example', b: ['Text "silk saree" as characters. Inputs: s i l k _ s a r e e. Targets: the same shifted by one: i l k _ s a r e e .', 'One sentence gives as many examples as it has tokens.'],
      n: 'Blue: what the model sees. Green: what it must predict.',
      s: { ...row('i', ['s', 'i', 'l', 'k', '_'], { x: 0, y: 0, dx: 1.5, c: 'blue', w: 1.2, d: 1.2, top: 1, fs: 12 }), ...row('t', ['i', 'l', 'k', '_', 's'], { x: 0, y: 3.0, dx: 1.5, c: 'green', w: 1.2, d: 1.2, top: 1, fs: 12 }) },
    },
    {
      t: 'Causal mask keeps it honest', b: ['At position 3 ("l"), the model may only look at "s i l". The causal mask (P3.10) hides the answer.', 'All positions are still trained at once, in one forward pass.'],
      n: 'Each prediction uses only earlier tokens.',
      s: { i3: { c: 'slate' }, i4: { c: 'slate' } },
    },
    {
      t: 'Loss: surprise at the true token', b: ['If the model gives the true next token probability 0.6, the loss is −ln 0.6 = 0.51. Probability 0.05 gives 3.0.', 'Average over all positions; training lowers it.'],
      n: 'Bars: loss for different probabilities of the true token.',
      clear: true,
      s: mg(bars('l', [0.11, 0.51, 1.2, 3.0].map((v) => v * 0.9), { x: 0, y: 0, dx: 0, dy: -1.6, w: 0.9, d: 0.9, c: 'coral', labels: ['p 0.9', 'p 0.6', 'p 0.3', 'p 0.05'] }), { l0: { c: 'green' } }),
    },
    {
      t: 'Perplexity', b: ['Perplexity = e^loss. Loss 2.3 → perplexity 10: the model is as unsure as if choosing among 10 tokens equally.', 'A good character model on product text reaches about 3; random guessing over 40 characters gives 40.'],
      n: 'Use perplexity to compare language models on the same text and tokenizer.',
      clear: true,
      s: mg(row('p', ['random\nperplexity 40', 'trained\nperplexity ≈ 3'], { x: 0, y: 0, dx: 0, dy: 2.7, c: 'coral', w: 3.2, d: 1.8, top: 1, fs: 11 }), { p1: { c: 'green' } }),
    },
  ],
  math: {
    blocks: [
      { h: 'Language-model loss', f: 'L = −(1 / T) Σₜ ln P(x_{t+1} | x₁ … x_t)' },
      { h: 'Perplexity', f: 'PPL = e^L' },
      { h: 'Inputs and targets', f: 'inputs  = tokens[0 : T]\ntargets = tokens[1 : T + 1]' },
    ],
    example: {
      intro: 'The model gives the true next tokens probabilities 0.5, 0.25 and 0.8.',
      steps: ['Losses: −ln 0.5 = 0.693, −ln 0.25 = 1.386, −ln 0.8 = 0.223.', 'Mean loss = (0.693 + 1.386 + 0.223) / 3 = <b>0.767</b>.', 'Perplexity = e^0.767 = <b>2.15</b>.', 'Uniform over 40 characters: loss ln 40 = 3.69, perplexity 40.'],
    },
  },
  code: {
    scratch: { why: 'Inputs, shifted targets, loss and perplexity by hand.', src: `from math import exp, log

text = "silk saree"
inputs, targets = text[:-1], text[1:]
for a, b in zip(inputs, targets):
    print(f"see {a!r} -> predict {b!r}")
probs = [0.5, 0.25, 0.8]
loss = sum(-log(p) for p in probs) / len(probs)
print(f"loss {loss:.3f}, perplexity {exp(loss):.2f}; uniform over 40 characters: perplexity {exp(log(40)):.0f}")` },
    library: { why: 'A character bigram model evaluated by perplexity on held-out text, against uniform guessing.', src: `import numpy as np

train = "soft silk saree with zari border. lovely cotton saree for daily wear. silk saree for the festival. " * 20
test = "soft cotton saree with lovely border."
chars = sorted(set(train + test)); ix = {c: i for i, c in enumerate(chars)}
C = np.ones((len(chars), len(chars)))                       # add-one smoothing
for a, b in zip(train, train[1:]):
    C[ix[a], ix[b]] += 1
P = C / C.sum(1, keepdims=True)
nll = -np.mean([np.log(P[ix[a], ix[b]]) for a, b in zip(test, test[1:])])
print(f"characters: {len(chars)}; uniform perplexity {len(chars)}")
print(f"bigram model on unseen text: loss {nll:.2f}, perplexity {np.exp(nll):.1f}")` },
    prod: { colab: true, why: 'Train a tiny character-level GPT on ShopSense product text with next-token prediction, then sample from it.', src: `import torch
from torch import nn

torch.manual_seed(0)
text = ("soft silk saree with zari border. lovely cotton saree for daily wear. silk saree for the festival. "
        "printed cotton kurta for office. soft cotton bedsheet with floral print. ") * 30
chars = sorted(set(text)); stoi = {c: i for i, c in enumerate(chars)}
data = torch.tensor([stoi[c] for c in text])
T, d = 32, 64


class TinyGPT(nn.Module):
    def __init__(self):
        super().__init__()
        self.tok, self.pos = nn.Embedding(len(chars), d), nn.Embedding(T, d)
        layer = nn.TransformerEncoderLayer(d, 4, 4 * d, dropout=0.0, batch_first=True, norm_first=True)
        self.blocks = nn.TransformerEncoder(layer, 2, enable_nested_tensor=False)
        self.head = nn.Linear(d, len(chars))

    def forward(self, x):
        mask = nn.Transformer.generate_square_subsequent_mask(x.shape[1])   # causal mask
        h = self.blocks(self.tok(x) + self.pos(torch.arange(x.shape[1])), mask=mask, is_causal=True)
        return self.head(h)


model = TinyGPT()
opt = torch.optim.AdamW(model.parameters(), lr=3e-3)
for step in range(301):
    starts = torch.randint(0, len(data) - T - 1, (32,))
    x = torch.stack([data[s:s + T] for s in starts]); y = torch.stack([data[s + 1:s + T + 1] for s in starts])
    loss = nn.functional.cross_entropy(model(x).reshape(-1, len(chars)), y.reshape(-1))
    opt.zero_grad(); loss.backward(); opt.step()
    if step % 100 == 0:
        print(f"step {step}: loss {loss.item():.2f}, perplexity {loss.exp().item():.1f}")

ids = [stoi[c] for c in "soft "]
with torch.no_grad():
    for _ in range(40):
        logits = model(torch.tensor([ids[-T:]]))[0, -1]
        ids.append(int(torch.multinomial(logits.softmax(-1), 1)))
print("sample:", "".join(chars[i] for i in ids))
print("the text repeats, so this tiny model memorises it; real pretraining uses billions of varied tokens")` },
  },
  industry: {
    when: ['Pretraining LLMs (Phase 4).', 'Domain-adaptive pretraining on your own text before fine-tuning.', 'Evaluating language models by perplexity.'],
    baseline: 'Start from a pretrained LLM; only pretrain or continue pretraining when you have lots of domain text and a clear gain to show.',
    tools: ['PyTorch, Hugging Face transformers', 'nanoGPT-style training scripts'],
    tradeoffs: ['Next-token prediction needs no labels, so it scales to huge text collections, but it teaches likely text, not truthful or helpful text (Phase 4 adds instruction tuning).'],
    failures: ['Comparing perplexities across different tokenizers.', 'Leaking test text into training data.', 'Forgetting the causal mask: the loss looks amazing, generation fails.'],
    shopsense: 'ShopSense continued pretraining a small model on 2 million product descriptions; perplexity on new descriptions fell from 18 to 9 before fine-tuning for description writing.',
    interview: [
      ['What is the pretraining objective of GPT models?', 'Next-token prediction: minimise cross-entropy of the true next token at every position, with a causal mask.'],
      ['What does perplexity mean?', 'e to the power of the average loss: roughly how many tokens the model is choosing between at each step.'],
    ],
  },
  quiz: [
    { q: 'Targets for inputs "s i l k" are…', opts: ['s i l k', 'i l k _', 'k l i s', '_ s i l'], a: 1, why: 'Shifted by one.' },
    { q: 'Loss when the true token gets probability 0.6?', opts: ['0.6', '0.51', '0.4', '1.67'], a: 1, why: '−ln 0.6.' },
    { q: 'Loss 2.3 means perplexity about…', opts: ['2.3', '10', '0.1', '5'], a: 1, why: 'e^2.3 ≈ 10.' },
    { q: 'Teacher forcing means the model sees…', opts: ['Its own guesses', 'The true previous tokens', 'No previous tokens', 'The answer'], a: 1, why: 'True history in training.' },
    { q: 'Can you compare perplexity across tokenizers?', opts: ['Yes, always', 'No, different units', 'Only for English', 'Only on GPUs'], a: 1, why: 'Per-token loss depends on what a token is.' },
  ],
  exercise: {
    task: ['Write <code>perplexity(probs)</code>: given the probabilities a model gave to each true next token, return e to the mean negative log probability.'],
    starter: `from math import exp, log


def perplexity(probs):
    pass


print(round(perplexity([0.5, 0.25, 0.8]), 2))`,
    check: `assert round(perplexity([0.5, 0.25, 0.8]), 2) == 2.15
assert abs(perplexity([0.1] * 5) - 10) < 1e-9`,
    solution: `from math import exp, log


def perplexity(probs):
    return exp(sum(-log(p) for p in probs) / len(probs))


print(round(perplexity([0.5, 0.25, 0.8]), 2))`,
    hint: 'Mean of −ln p, then exp.',
  },
};

// ===================================================================== P3.15
const l15 = {
  id: 'p3-15', title: 'Encoders vs decoders', time: '35 minutes',
  sub: 'Transformers come in three shapes. Encoders like BERT read the whole text in both directions and are best for understanding. Decoders like GPT read left to right and generate. Encoder-decoders like T5 read one text and write another.',
  plain: 'An encoder is a careful reader: it sees the whole review at once and builds an understanding of it, ideal for classifying or searching. A decoder is a writer: it produces text one word at a time and can only look back at what it has written. An encoder-decoder reads with one and writes with the other, like a translator.',
  terms: [
    ['Encoder', 'A transformer whose tokens can attend in both directions; outputs one vector per token. Example: BERT.'],
    ['Decoder', 'A transformer with a causal mask that generates text left to right. Example: GPT.'],
    ['Encoder-decoder', 'An encoder reads the input; a decoder writes the output while attending to it. Example: T5.'],
    ['Masked language modelling (MLM)', 'BERT’s training task: hide 15% of tokens and predict them from both sides.'],
    ['Cross-attention', 'Decoder queries attend to encoder keys and values.'],
  ],
  learn: ['Tell encoders, decoders and encoder-decoders apart by their attention masks and training tasks', 'Prepare masked-language-model training examples', 'Pick the right family for a task'],
  legend: [[DATA, 'token'], [GOOD, 'can attend'], [BAD, 'masked'], [MODEL, 'model']],
  steps: [
    {
      t: 'Encoder: see everything', b: ['Every token attends to every other token, left and right. "bank" can use words that come after it.', 'Trained by masked language modelling: "the [MASK] arrived late" → predict "saree".'],
      n: 'Full attention: all cells allowed.',
      s: Object.fromEntries([0, 1, 2, 3].flatMap((i) => [0, 1, 2, 3].map((j) => [`e${i}${j}`, Tl('', j * 1.2, i * 1.2, { top: 1, c: 'green', w: 1.05, d: 1.05 })]))),
    },
    {
      t: 'Decoder: look back only', b: ['A causal mask lets each token see only earlier tokens. Trained by next-token prediction (P3.14); it generates text.', 'GPT, Llama and most chat LLMs are decoders.'],
      n: 'Coral cells: future positions blocked.',
      s: Object.fromEntries([0, 1, 2, 3].flatMap((i) => [0, 1, 2, 3].map((j) => [`e${i}${j}`, { c: j > i ? 'coral' : 'green' }]))),
    },
    {
      t: 'Encoder-decoder: read, then write', b: ['The encoder reads the full input (a long review). The decoder writes the output (a one-line summary), attending to the encoder through cross-attention.', 'T5 and BART work this way; good for translation and summarisation.'],
      n: 'The arrow from encoder to decoder is cross-attention: the writer looks at the reader’s output.',
      clear: true,
      s: { en: B('encoder\nreads review', 0, 0, { c: 'blue', w: 2.4, d: 1.6, h: 1.0, fs: 10 }), de: B('decoder\nwrites summary', 4.6, 0, { c: 'violet', w: 2.4, d: 1.6, h: 1.0, fs: 10 }), out: Tl('"colour faded,\nslow refund"', 8.6, 0, { top: 1, c: 'green', w: 2.8, d: 1.6, fs: 11 }) },
      l: { a: L('en', 'de', { flow: 1 }), b: L('de', 'out', { flow: 1 }) },
    },
    {
      t: 'Pick the shape for the job', b: ['<b>Classify, tag, embed for search:</b> encoder (fast, bidirectional).', '<b>Write, chat, answer open questions:</b> decoder.', '<b>Translate, summarise with a fixed input:</b> encoder-decoder, or a decoder LLM with a prompt.'],
      n: 'Large decoder LLMs can do all three via prompting, but cost more per request.',
      clear: true,
      s: mg(row('t', ['sentiment, search\n→ encoder', 'descriptions, chat\n→ decoder', 'summaries\n→ enc-dec'], { x: 0, y: 0, dx: 0, dy: 2.8, c: 'blue', w: 3.6, d: 1.9, top: 1, fs: 11 }), { t1: { c: 'violet' }, t2: { c: 'amber' } }),
    },
  ],
  math: {
    blocks: [
      { h: 'Attention masks', f: 'encoder: mask[i, j] = allowed for all j\ndecoder: mask[i, j] = allowed only if j ≤ i' },
      { h: 'Masked language modelling (BERT recipe)', f: 'choose 15% of tokens; of those:\n80% → [MASK]   10% → a random token   10% → unchanged\nloss only on the chosen positions' },
      { h: 'Training tasks', f: 'encoder: MLM      decoder: next token      encoder-decoder: output given input' },
    ],
    example: {
      intro: 'A batch of 1,000 tokens prepared for BERT-style training.',
      steps: ['15% chosen: <b>150</b> positions get a prediction target.', '80% of those, 120, become [MASK]; 15 become random tokens; 15 stay unchanged.', 'The loss is averaged over the 150 positions only.', 'The random and unchanged cases stop the model relying on seeing [MASK].'],
    },
  },
  code: {
    scratch: { why: 'Encoder and decoder attention masks side by side.', src: `n = 4
words = ["the", "saree", "arrived", "late"]
encoder = [[1] * n for _ in range(n)]
decoder = [[1 if j <= i else 0 for j in range(n)] for i in range(n)]
print("encoder (everyone sees everyone)       decoder (look back only)")
for w, e, d in zip(words, encoder, decoder):
    print(f"{w:8s} {e}                      {d}")` },
    library: { why: 'Preparing masked-language-model examples with the 80/10/10 rule.', src: `import random

random.seed(4)
tokens = "the pink silk saree arrived late but the colour is lovely and the fabric feels rich".split()
vocab = sorted(set(tokens))
inputs, labels = [], []
for t in tokens:
    if random.random() < 0.15:
        r = random.random()
        inputs.append("[MASK]" if r < 0.8 else random.choice(vocab) if r < 0.9 else t)
        labels.append(t)                      # predict the original token here
    else:
        inputs.append(t)
        labels.append("-")                    # no loss at this position
print("input: ", " ".join(inputs))
print("labels:", " ".join(labels))
print(f"positions with a target: {sum(l != '-' for l in labels)} of {len(tokens)}")` },
    prod: { colab: true, why: 'BERT (masked LM), GPT-2 (causal LM) and T5 (encoder-decoder) from Hugging Face configs: inputs, outputs and masks.', src: `import torch
from transformers import (BertConfig, BertForMaskedLM, GPT2Config, GPT2LMHeadModel,
                          T5Config, T5ForConditionalGeneration)

torch.manual_seed(0)
ids = torch.tensor([[5, 17, 42, 8, 3]])
small = dict(vocab_size=100)
bert = BertForMaskedLM(BertConfig(**small, hidden_size=32, num_hidden_layers=2, num_attention_heads=2, intermediate_size=64)).eval()
gpt = GPT2LMHeadModel(GPT2Config(**small, n_embd=32, n_layer=2, n_head=2, n_positions=32)).eval()
t5 = T5ForConditionalGeneration(T5Config(**small, d_model=32, d_ff=64, num_layers=2, num_heads=2, d_kv=16, decoder_start_token_id=0)).eval()
with torch.no_grad():
    print("BERT  (encoder) logits:", tuple(bert(ids).logits.shape), "- predicts masked tokens using both sides")
    print("GPT-2 (decoder) logits:", tuple(gpt(ids).logits.shape), "- predicts the next token, left to right")
    out = t5(input_ids=ids, decoder_input_ids=torch.tensor([[0, 9, 4]]))
    print("T5 (encoder-decoder) logits:", tuple(out.logits.shape), "- one per output token, reading the whole input")
print("in Colab, swap in from_pretrained('bert-base-uncased'), ('gpt2') and ('t5-small')")` },
  },
  industry: {
    when: ['Encoders: classification, tagging (P3.17), embeddings for search.', 'Decoders: generation, chat, agents.', 'Encoder-decoders: translation, summarisation, structured rewriting.'],
    baseline: 'For a high-volume understanding task, fine-tune a small encoder (P3.16); use a decoder LLM where you need to generate.',
    tools: ['Hugging Face AutoModelForSequenceClassification, AutoModelForCausalLM, AutoModelForSeq2SeqLM'],
    tradeoffs: ['Encoders are small, fast and strong at understanding but cannot write.', 'Decoder LLMs are flexible but slower and more expensive per request.'],
    failures: ['Using a 70B decoder to label sentiment at millions of requests a day.', 'Using a decoder’s last-token vector as a sentence embedding without a model trained for it.'],
    shopsense: 'ShopSense runs a fine-tuned encoder for review sentiment (millions a day, a few milliseconds each) and a decoder LLM for draft descriptions (thousands a day).',
    interview: [
      ['BERT vs GPT?', 'BERT is an encoder trained with masked language modelling, reading both directions; GPT is a decoder trained on next-token prediction with a causal mask, used to generate.'],
      ['When choose an encoder-decoder?', 'For tasks that map one full input to a new output, such as translation and summarisation.'],
    ],
  },
  quiz: [
    { q: 'Which can attend to future tokens?', opts: ['Decoder', 'Encoder', 'Neither', 'Only GPT'], a: 1, why: 'Bidirectional.' },
    { q: 'BERT is trained with…', opts: ['Next-token prediction', 'Masked language modelling', 'Image captions', 'Reinforcement learning'], a: 1, why: 'MLM.' },
    { q: 'Of 1,000 tokens, how many become [MASK] in the BERT recipe?', opts: ['150', '120', '15', '800'], a: 1, why: '15% × 80%.' },
    { q: 'Best family for high-volume review sentiment?', opts: ['Large decoder', 'Small fine-tuned encoder', 'Encoder-decoder', 'Diffusion model'], a: 1, why: 'Fast, cheap, accurate.' },
    { q: 'Cross-attention appears in…', opts: ['Encoders only', 'Encoder-decoders', 'Tokenizers', 'Optimizers'], a: 1, why: 'Decoder attends to encoder.' },
  ],
  exercise: {
    task: ['Write <code>mlm_counts(n_tokens, rate=0.15)</code> returning (targets, masked, random, unchanged) using the 80/10/10 rule, rounding to whole tokens.'],
    starter: `def mlm_counts(n_tokens, rate=0.15):
    pass


print(mlm_counts(1000))`,
    check: `assert mlm_counts(1000) == (150, 120, 15, 15)
assert mlm_counts(200) == (30, 24, 3, 3)`,
    solution: `def mlm_counts(n_tokens, rate=0.15):
    targets = round(n_tokens * rate)
    masked = round(targets * 0.8)
    rnd = round(targets * 0.1)
    return targets, masked, rnd, targets - masked - rnd


print(mlm_counts(1000))`,
    hint: 'Compute the targets first, then 80% and 10% of them; the rest stay unchanged.',
  },
};

// ===================================================================== P3.16
const l16 = {
  id: 'p3-16', title: 'Fine-tuning BERT for classification', time: '45 minutes',
  sub: 'Take a pretrained encoder, add a small classification head on its [CLS] vector, and train the whole thing for a few epochs with a small learning rate. A few thousand labelled reviews are enough to beat TF-IDF clearly.',
  plain: 'BERT has already learned English from millions of pages. To teach it ShopSense review sentiment, add one small layer that reads its summary vector and outputs positive, neutral or negative. Then train gently on labelled reviews so it adapts without forgetting what it knew. It is transfer learning (P2.16) for text.',
  terms: [
    ['[CLS] token', 'A special first token whose final vector is used as the summary of the whole text.'],
    ['Classification head', 'A small linear layer from the [CLS] vector to the class scores.'],
    ['Fine-tuning', 'Training all or most pretrained weights further on your task, with a small learning rate.'],
    ['Warm-up', 'Raising the learning rate gradually at the start of training (P2.08).'],
    ['Macro-F1', 'F1 averaged equally over classes, so small classes count as much as big ones.'],
  ],
  learn: ['Add a classification head to an encoder', 'Choose fine-tuning settings: learning rate, epochs, warm-up, max length', 'Compare a fine-tuned encoder with a TF-IDF baseline using macro-F1'],
  legend: [[DATA, 'review tokens'], [MODEL, 'pretrained encoder'], [GOOD, 'new head'], [SIGNAL, 'class scores']],
  steps: [
    {
      t: 'Pretrained encoder + new head', b: ['Feed "[CLS] colour faded after one wash [SEP]" into BERT. Take the final vector of [CLS] (768 numbers) and pass it through a new linear layer with 3 outputs.', 'The head is tiny: 768 × 3 + 3 = 2,307 new weights.'],
      n: 'Blue: pretrained. Green: the only new part.',
      s: { x: Tl('[CLS] colour\nfaded … [SEP]', 0, 0, { top: 1, c: 'blue', w: 3.0, d: 1.6, fs: 11 }), m: B('BERT\n12 layers', 4.0, 0, { c: 'violet', w: 2.0, d: 1.6, h: 1.2, fs: 10 }), h: B('head\n768 → 3', 7.4, 0, { c: 'green', w: 1.8, d: 1.4, h: 0.6, fs: 10 }), o: Tl('negative\n0.91', 10.4, 0, { top: 1, c: 'coral', w: 2.0, d: 1.6, fs: 11 }) },
      l: { a: L('x', 'm', { flow: 1 }), b: L('m', 'h', { flow: 1, t: '[CLS]' }), c: L('h', 'o', { flow: 1 }) },
    },
    {
      t: 'Train gently', b: ['Typical settings: learning rate 2e-5, 2–4 epochs, batch size 16–32, warm-up over the first 10% of steps, max length 128–256 tokens.', 'A large learning rate destroys the pretrained knowledge; too many epochs overfit a few thousand reviews.'],
      n: 'Small learning rate, few epochs.',
      clear: true,
      s: mg(row('s', ['lr 2e-5', '3 epochs', 'warm-up 10%', 'max 256 tokens'], { x: 0, y: 0, dx: 0, dy: 2.3, c: 'violet', w: 3.2, d: 1.4, top: 1, fs: 11 }), {}),
    },
    {
      t: 'Beat the baseline, on the right metric', b: ['On 5,000 labelled ShopSense reviews: TF-IDF + logistic regression gets macro-F1 0.71; fine-tuned BERT gets 0.84. The gain is biggest on neutral and sarcastic reviews.', 'Use macro-F1 because "neutral" is a small class that accuracy would hide.'],
      n: 'Bars: macro-F1 on the held-out test set (illustrative).',
      clear: true,
      s: mg(bars('f', [0.71, 0.84].map((v) => v * 3), { x: 0, y: 0, dx: 0, dy: -1.8, w: 1.0, d: 1.0, c: 'green', labels: ['TF-IDF', 'BERT'] }), { f0: { c: 'blue' } }),
    },
    {
      t: 'Serve it fast', b: ['BERT-base takes about 20–40 ms per review on a CPU. Distilled models (DistilBERT, MiniLM) are 2–3× faster for a point or two of F1.', 'Export to ONNX and quantise exactly as in P2.22.'],
      n: 'Same deployment toolkit as Phase 2.',
      clear: true,
      s: mg(row('d', ['BERT-base\n≈ 30 ms', 'DistilBERT\n≈ 15 ms', '+ ONNX int8\n≈ 6 ms'], { x: 0, y: 0, dx: 0, dy: 2.7, c: 'amber', w: 3.0, d: 1.8, top: 1, fs: 11 }), { d2: { c: 'green' } }),
    },
  ],
  math: {
    blocks: [
      { h: 'Classification head', f: 'scores = W h_[CLS] + b        W: (classes, 768)\np = softmax(scores),  loss = cross-entropy' },
      { h: 'Learning-rate schedule', f: 'linear warm-up to 2e-5 over 10% of steps, then linear decay to 0' },
      { h: 'Macro-F1', f: 'macro-F1 = (1 / K) Σₖ F1ₖ' },
    ],
    example: {
      intro: 'Per-class F1 on reviews: positive 0.92, negative 0.88, neutral 0.52.',
      steps: ['Macro-F1 = (0.92 + 0.88 + 0.52) / 3 = <b>0.77</b>.', 'If 80% of reviews are positive, accuracy could be 0.88 while neutral is mostly wrong.', 'Head size for 3 classes: 768 × 3 + 3 = <b>2,307</b>.', '5,000 reviews, batch 32, 3 epochs: about 470 steps; warm-up ≈ 47 steps.'],
    },
  },
  code: {
    scratch: { why: 'The classification head on a [CLS] vector, and macro-F1, in plain Python.', src: `from math import exp

cls_vector = [0.2, -0.5, 0.9, 0.1]                       # stand-in for BERT's 768 numbers
W = [[0.5, -1.0, 0.2, 0.0], [-0.3, 0.8, -0.6, 0.1], [0.0, 0.1, 0.1, 0.2]]
b = [0.0, 0.1, 0.0]
labels = ["positive", "negative", "neutral"]
scores = [sum(w * x for w, x in zip(row, cls_vector)) + bi for row, bi in zip(W, b)]
p = [exp(s) / sum(exp(t) for t in scores) for s in scores]
print({l: round(q, 2) for l, q in zip(labels, p)})

f1 = {"positive": 0.92, "negative": 0.88, "neutral": 0.52}
print("macro-F1:", round(sum(f1.values()) / 3, 2), "| head parameters for 768 -> 3:", 768 * 3 + 3)` },
    library: { why: 'The TF-IDF baseline you must beat, with per-class F1 and macro-F1.', src: `from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report
from sklearn.pipeline import make_pipeline

train = [("lovely silk, rich colour", "pos"), ("colour faded after one wash", "neg"), ("fast delivery, fits well", "pos"),
         ("arrived late, box torn", "neg"), ("it is okay, nothing special", "neu"), ("great value for money", "pos"),
         ("stitching came loose", "neg"), ("average quality, as expected", "neu"), ("beautiful border, loved it", "pos"),
         ("wrong colour sent", "neg"), ("fine for daily use", "neu"), ("excellent packing", "pos")]
test = [("rich colour and lovely silk", "pos"), ("faded colour, poor stitching", "neg"), ("okay for the price", "neu"),
        ("delivery was late", "neg"), ("loved the border", "pos"), ("nothing special, average", "neu")]
model = make_pipeline(TfidfVectorizer(ngram_range=(1, 2)), LogisticRegression(C=10, max_iter=1000))
model.fit(*zip(*train))
X_te, y_te = zip(*test)
print(classification_report(y_te, model.predict(X_te), digits=2, zero_division=0))` },
    prod: { colab: true, why: 'Fine-tuning a BERT classifier with a warm-up schedule in PyTorch. A small BERT built from a config trains on synthetic reviews here; in Colab load bert-base-uncased and real labelled reviews.', src: `import random

import torch
from transformers import BertConfig, BertForSequenceClassification, get_linear_schedule_with_warmup

torch.manual_seed(0); random.seed(0)
POS, NEG, NEU = ["lovely", "rich", "soft", "great", "beautiful"], ["faded", "torn", "late", "loose", "wrong"], ["okay", "average", "fine", "usual", "plain"]
FILL = ["the", "saree", "colour", "fabric", "delivery", "border", "was", "is", "and", "very"]
vocab = ["[PAD]", "[CLS]", "[SEP]"] + POS + NEG + NEU + FILL; ix = {w: i for i, w in enumerate(vocab)}


def review(label):
    words = random.sample(FILL, 4) + random.sample([POS, NEG, NEU][label], 2)
    random.shuffle(words)
    return [ix["[CLS]"]] + [ix[w] for w in words] + [ix["[SEP]"]], label


data = [review(i % 3) for i in range(900)]
X = torch.tensor([d[0] for d in data]); y = torch.tensor([d[1] for d in data])
config = BertConfig(vocab_size=len(vocab), hidden_size=64, num_hidden_layers=2, num_attention_heads=4, intermediate_size=128, num_labels=3)
model = BertForSequenceClassification(config)        # in Colab: .from_pretrained("bert-base-uncased", num_labels=3)
epochs, bs = 4, 32
steps = epochs * (700 // bs + 1)
opt = torch.optim.AdamW(model.parameters(), lr=1e-3)  # use about 2e-5 for a real pretrained BERT; this one starts from random weights
sched = get_linear_schedule_with_warmup(opt, int(0.1 * steps), steps)
for epoch in range(epochs):
    model.train()
    for idx in torch.randperm(700).split(bs):
        loss = model(input_ids=X[idx], labels=y[idx]).loss
        opt.zero_grad(); loss.backward(); opt.step(); sched.step()
    model.eval()
    with torch.no_grad():
        acc = (model(input_ids=X[700:]).logits.argmax(1) == y[700:]).float().mean().item()
    print(f"epoch {epoch + 1}: loss {loss.item():.3f}, held-out accuracy {acc:.1%}")
print("head:", tuple(model.classifier.weight.shape), "| learning rate now", f"{sched.get_last_lr()[0]:.1e}")
print("synthetic reviews are easy; expect lower scores, and compare with the TF-IDF baseline, on real ones")` },
  },
  industry: {
    when: ['High-volume text classification: sentiment, intent, topic, spam, routing.', 'When you have a few thousand labelled examples or more.'],
    baseline: 'TF-IDF + logistic regression first; then fine-tune a small encoder (DistilBERT, MiniLM, a multilingual model for Indian languages).',
    tools: ['Hugging Face transformers Trainer', 'Datasets, evaluate', 'ONNX Runtime for serving'],
    tradeoffs: ['Fine-tuned encoders beat TF-IDF on meaning and sarcasm, at higher cost and latency.', 'A prompted LLM needs no training data but costs far more per request and is harder to control.'],
    failures: ['Learning rate too high: the model collapses to one class.', 'Evaluating only accuracy on imbalanced classes.', 'Max length too short, cutting off the important part of reviews (P3.04).'],
    shopsense: 'ShopSense’s review sentiment runs on a fine-tuned multilingual MiniLM exported to ONNX: macro-F1 0.83 on English, Tamil and Tanglish reviews, 6 ms per review on CPU.',
    interview: [
      ['How do you fine-tune BERT for classification?', 'Add a linear head on the [CLS] (or pooled) vector, train all weights with cross-entropy using a small learning rate (about 2e-5), warm-up and a few epochs.'],
      ['Why macro-F1?', 'It weights every class equally, so poor performance on small classes such as neutral is visible.'],
    ],
  },
  quiz: [
    { q: 'The classification head usually reads…', opts: ['The last token', 'The [CLS] vector', 'The embedding table', 'The attention weights'], a: 1, why: 'Summary vector.' },
    { q: 'Typical learning rate for fine-tuning BERT?', opts: ['0.1', '2e-5', '1', '1e-9'], a: 1, why: 'Small.' },
    { q: 'Head parameters for 768 → 3 with bias?', opts: ['768', '2,304', '2,307', '3'], a: 2, why: '768 × 3 + 3.' },
    { q: 'Per-class F1 0.92, 0.88, 0.52. Macro-F1?', opts: ['0.88', '0.77', '0.52', '0.92'], a: 1, why: 'Average.' },
    { q: 'Fine-tuned model predicts everything as positive. First suspect?', opts: ['Too few layers', 'Learning rate too high or class imbalance', 'Tokenizer too big', 'Too much warm-up'], a: 1, why: 'Collapse.' },
  ],
  exercise: {
    task: ['Write <code>macro_f1(y_true, y_pred)</code> computing F1 per class (0 when undefined) and averaging over the classes in y_true.'],
    starter: `def macro_f1(y_true, y_pred):
    pass


print(round(macro_f1(["pos", "neg", "neu", "pos"], ["pos", "neg", "pos", "pos"]), 3))`,
    check: `r = macro_f1(["pos", "neg", "neu", "pos"], ["pos", "neg", "pos", "pos"])
assert abs(r - (0.8 + 1 + 0) / 3) < 1e-9
assert macro_f1(["a", "b"], ["a", "b"]) == 1`,
    solution: `def macro_f1(y_true, y_pred):
    scores = []
    for c in sorted(set(y_true)):
        tp = sum(t == c and p == c for t, p in zip(y_true, y_pred))
        fp = sum(t != c and p == c for t, p in zip(y_true, y_pred))
        fn = sum(t == c and p != c for t, p in zip(y_true, y_pred))
        scores.append(0.0 if tp == 0 else 2 * tp / (2 * tp + fp + fn))
    return sum(scores) / len(scores)


print(round(macro_f1(["pos", "neg", "neu", "pos"], ["pos", "neg", "pos", "pos"]), 3))`,
    hint: 'F1 = 2TP / (2TP + FP + FN) for each class.',
  },
};

// ===================================================================== P3.17
const l17 = {
  id: 'p3-17', title: 'Named entities and token labelling', time: '40 minutes',
  sub: 'Some tasks need a label for every token, not one per text: finding brands, colours, sizes and fabrics in a search query or listing. BIO tags turn spans into token labels, and subword tokenizers need labels aligned carefully.',
  plain: 'In "red Kanchipuram silk saree size 42", ShopSense wants to know: colour = red, origin = Kanchipuram, fabric = silk, size = 42. Each word gets a tag saying whether it begins an entity, continues one, or is outside any. A model predicts these tags word by word, and the tags are joined back into entities.',
  terms: [
    ['Named entity recognition (NER)', 'Finding spans of text that name things: brands, places, colours, sizes.'],
    ['Span', 'A run of consecutive tokens, such as "Kanchipuram silk".'],
    ['BIO tags', 'B- begins an entity, I- continues it, O is outside any entity.'],
    ['Token classification', 'A model that outputs one label per token, such as BERT with a per-token head.'],
    ['Span F1', 'Precision and recall over whole entities: an entity counts only if its span and type are exactly right.'],
  ],
  learn: ['Encode entity spans as BIO tags and decode them back', 'Align word labels to subword tokens', 'Evaluate token labelling with span-level F1'],
  legend: [[DATA, 'word'], [GOOD, 'B- tag'], [SIGNAL, 'I- tag'], [BAD, 'O tag']],
  steps: [
    {
      t: 'Entities in a query', b: ['"red Kanchipuram silk saree size 42" contains a colour (red), an origin (Kanchipuram), a fabric (silk), a product (saree) and a size (42).', 'Extracting them lets search apply exact filters.'],
      n: 'Each coloured tile is part of an entity.',
      s: mg(row('w', ['red', 'Kanchipuram', 'silk', 'saree', 'size', '42'], { x: 0, y: 0, dx: 2.4, c: 'blue', w: 2.0, d: 1.3, top: 1, fs: 10.5 }), { w0: { c: 'coral' }, w1: { c: 'amber' }, w2: { c: 'violet' }, w5: { c: 'green' } }),
    },
    {
      t: 'BIO tags', b: ['Tag each word: red → B-COLOUR, Kanchipuram → B-ORIGIN, silk → B-FABRIC, saree → O, size → O, 42 → B-SIZE.', 'A two-word entity like "sea green" is B-COLOUR, I-COLOUR.'],
      n: 'Tags sit below each word.',
      s: mg(row('t', ['B-COLOUR', 'B-ORIGIN', 'B-FABRIC', 'O', 'O', 'B-SIZE'], { x: 0, y: 2.2, dx: 2.4, c: 'green', w: 2.0, d: 1.3, top: 1, fs: 9.5 }), { t3: { c: 'slate' }, t4: { c: 'slate' } }),
    },
    {
      t: 'Subwords need aligned labels', b: ['The tokenizer may split "Kanchipuram" into "kanchi", "##pur", "##am". Give the label to the first piece and ignore the rest in the loss (label −100), or label every piece.', 'At prediction time, read the label from each word’s first piece.'],
      n: 'Only the first piece of each word carries the label.',
      clear: true,
      s: mg(row('p', ['kanchi', '##pur', '##am'], { x: 0, y: 0, dx: 2.2, c: 'amber', w: 1.9, d: 1.3, top: 1, fs: 11 }), { lab: Tl('B-ORIGIN', 0, 2.2, { top: 1, c: 'green', w: 1.9, d: 1.3, fs: 10 }), ign: Tl('ignored', 3.3, 2.2, { top: 1, c: 'slate', w: 3.4, d: 1.3, fs: 10 }) }),
    },
    {
      t: 'Score whole entities', b: ['Predicting "sea" as B-COLOUR but "green" as O gets most tokens right but the entity wrong. Span F1 counts only exact entities.', 'Report span F1 per entity type; sizes and colours are easy, brand names are hard.'],
      n: 'Partial spans count as errors.',
      warn: true,
      clear: true,
      s: { g: Tl('true: sea green\n(COLOUR)', 0, 0, { top: 1, c: 'green', w: 3.2, d: 1.8, fs: 11 }), p: Tl('predicted: sea\n(COLOUR)', 0, 3.4, { top: 1, c: 'coral', w: 3.2, d: 1.8, fs: 11 }), x: T('span wrong: no credit', 2.6, 6.0, { z: 0, fs: 13, b: 1, c: 'coral' }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Token classification', f: 'for each token i:  pᵢ = softmax(W hᵢ + b)        loss = mean cross-entropy over labelled tokens' },
      { h: 'Span F1', f: 'precision = exact predicted spans that are true / predicted spans\nrecall = exact true spans found / true spans\nF1 = 2PR / (P + R)' },
    ],
    example: {
      intro: 'A query has 4 true entities. The model predicts 4 spans: 3 exact, 1 with the wrong boundary.',
      steps: ['Precision = 3 / 4 = 0.75.', 'Recall = 3 / 4 = 0.75.', 'Span F1 = <b>0.75</b>.', 'Token accuracy could still be 90%+, which is why it is not the metric to report.'],
    },
  },
  code: {
    scratch: { why: 'Encode spans as BIO tags and decode tags back to spans.', src: `words = ["sea", "green", "Kanchipuram", "silk", "saree", "size", "42"]
spans = [(0, 2, "COLOUR"), (2, 3, "ORIGIN"), (3, 4, "FABRIC"), (6, 7, "SIZE")]


def to_bio(n, spans):
    tags = ["O"] * n
    for start, end, kind in spans:
        tags[start] = "B-" + kind
        for i in range(start + 1, end):
            tags[i] = "I-" + kind
    return tags


def to_spans(tags):
    out, start = [], None
    for i, t in enumerate(tags + ["O"]):
        if start is not None and not t.startswith("I-"):
            out.append((start, i, tags[start][2:])); start = None
        if t.startswith("B-"):
            start = i
    return out


tags = to_bio(len(words), spans)
for w, t in zip(words, tags):
    print(f"{w:12s} {t}")
print("decoded back:", to_spans(tags), "| matches:", to_spans(tags) == spans)` },
    library: { why: 'Span-level precision, recall and F1, and why token accuracy flatters a model.', src: `true = ["B-COLOUR", "I-COLOUR", "B-ORIGIN", "B-FABRIC", "O", "O", "B-SIZE"]
pred = ["B-COLOUR", "O", "B-ORIGIN", "B-FABRIC", "O", "O", "B-SIZE"]


def spans(tags):
    out, start = set(), None
    for i, t in enumerate(tags + ["O"]):
        if start is not None and not t.startswith("I-"):
            out.add((start, i, tags[start][2:])); start = None
        if t.startswith("B-"):
            start = i
    return out


T, P = spans(true), spans(pred)
precision, recall = len(T & P) / len(P), len(T & P) / len(T)
f1 = 2 * precision * recall / (precision + recall)
token_acc = sum(a == b for a, b in zip(true, pred)) / len(true)
print(f"token accuracy {token_acc:.0%} | span precision {precision:.2f}, recall {recall:.2f}, F1 {f1:.2f}")
print("missed or wrong spans:", sorted(T - P), "| extra spans:", sorted(P - T))` },
    prod: { colab: true, why: 'Aligning word labels to subword tokens and running a BERT token classifier (built from a config here; from_pretrained in Colab).', src: `import torch
from tokenizers import Tokenizer, models, pre_tokenizers, trainers
from transformers import BertConfig, BertForTokenClassification

corpus = ["red silk saree size 42", "sea green cotton kurta", "kanchipuram silk saree", "navy blue bedsheet king size"] * 30
tok = Tokenizer(models.WordPiece(unk_token="[UNK]")); tok.pre_tokenizer = pre_tokenizers.Whitespace()
tok.train_from_iterator(corpus, trainers.WordPieceTrainer(vocab_size=75, special_tokens=["[PAD]", "[UNK]"]))
LABELS = ["O", "B-COLOUR", "I-COLOUR", "B-ORIGIN", "B-FABRIC", "B-SIZE"]
words = ["kanchipuram", "silk", "saree", "size", "42"]
word_tags = ["B-ORIGIN", "B-FABRIC", "O", "O", "B-SIZE"]
enc = tok.encode(words, is_pretokenized=True)
labels, seen = [], set()
for wid in enc.word_ids:
    labels.append(-100 if wid is None or wid in seen else LABELS.index(word_tags[wid]))   # label first piece only
    seen.add(wid)
for t, l in zip(enc.tokens, labels):
    print(f"{t:10s} {LABELS[l] if l >= 0 else 'ignored (-100)'}")
model = BertForTokenClassification(BertConfig(vocab_size=tok.get_vocab_size(), hidden_size=32, num_hidden_layers=2,
                                              num_attention_heads=2, intermediate_size=64, num_labels=len(LABELS)))
out = model(input_ids=torch.tensor([enc.ids]), labels=torch.tensor([labels]))
print("logits:", tuple(out.logits.shape), "(one score per label for every token) | loss:", round(out.loss.item(), 2))` },
  },
  industry: {
    when: ['Query understanding for search filters (colour, size, brand).', 'Extracting attributes from seller descriptions.', 'Redacting personal data (names, phone numbers) from text.'],
    baseline: 'Rules and dictionaries for easy types (sizes, colours); a fine-tuned token classifier for the rest; an LLM for rare types with few labels.',
    tools: ['Hugging Face AutoModelForTokenClassification', 'spaCy', 'seqeval for span metrics'],
    tradeoffs: ['Rules are precise and cheap but brittle; models generalise but need labelled spans.', 'Labelling spans takes much longer than labelling whole texts.'],
    failures: ['Misaligned labels after subword tokenization.', 'Reporting token accuracy instead of span F1.', 'Inconsistent labelling guidelines (is "king size" a size?).'],
    shopsense: 'ShopSense extracts colour, fabric, size and origin from queries; turning them into filters raised the share of searches with a good first-page result by 9 points.',
    interview: [
      ['What are BIO tags?', 'A scheme labelling each token as beginning (B-type), inside (I-type) or outside (O) an entity, so spans can be learned as token labels.'],
      ['How do you handle subword tokens in NER?', 'Label the first subword of each word and ignore the others in the loss (−100), then read predictions from first subwords.'],
    ],
  },
  quiz: [
    { q: '"sea green" as a colour is tagged…', opts: ['B-COLOUR, B-COLOUR', 'B-COLOUR, I-COLOUR', 'I-COLOUR, I-COLOUR', 'O, B-COLOUR'], a: 1, why: 'Begin, then inside.' },
    { q: 'A word outside any entity gets…', opts: ['B', 'I', 'O', '−100'], a: 2, why: 'Outside.' },
    { q: 'Subword pieces after the first are usually labelled…', opts: ['B-', 'O', '−100 (ignored)', 'The next word’s tag'], a: 2, why: 'Excluded from the loss.' },
    { q: '4 true entities, 4 predicted, 3 exact. Span F1?', opts: ['0.9', '0.75', '0.5', '1'], a: 1, why: 'P = R = 0.75.' },
    { q: 'Why not report token accuracy?', opts: ['It is slow', 'O tokens dominate and partial spans look right', 'It needs GPUs', 'It ignores B tags'], a: 1, why: 'Flattering.' },
  ],
  exercise: {
    task: ['Write <code>bio_to_spans(tags)</code> returning a list of (start, end, type) with end exclusive. An I- tag without a preceding B- should start a new span (be forgiving).'],
    starter: `def bio_to_spans(tags):
    pass


print(bio_to_spans(["B-COLOUR", "I-COLOUR", "O", "B-SIZE"]))`,
    check: `assert bio_to_spans(["B-COLOUR", "I-COLOUR", "O", "B-SIZE"]) == [(0, 2, "COLOUR"), (3, 4, "SIZE")]
assert bio_to_spans(["O", "I-BRAND", "I-BRAND"]) == [(1, 3, "BRAND")]
assert bio_to_spans(["B-A", "B-A"]) == [(0, 1, "A"), (1, 2, "A")]`,
    solution: `def bio_to_spans(tags):
    spans, start, kind = [], None, None
    for i, t in enumerate(list(tags) + ["O"]):
        continues = t.startswith("I-") and start is not None and t[2:] == kind
        if start is not None and not continues:
            spans.append((start, i, kind)); start = None
        if t.startswith("B-") or (t.startswith("I-") and start is None):
            start, kind = i, t[2:]
    return spans


print(bio_to_spans(["B-COLOUR", "I-COLOUR", "O", "B-SIZE"]))`,
    hint: 'Close the open span whenever the tag is not an I- of the same type; open a new one on B-, or on a stray I-.',
  },
};

// ===================================================================== P3.18
const l18 = {
  id: 'p3-18', title: 'Multilingual and code-mixed text', time: '35 minutes',
  sub: 'ShopSense customers write in English, Tamil, Hindi, and mixtures like "saree colour semma ah irukku" in Latin letters. Models and tokenizers trained mostly on English struggle. Detect the language and script, measure per language, and choose models that cover your users.',
  plain: 'Many Indian shoppers type Tamil or Hindi words in English letters, mixed with English words. A model that only knows English sees "semma" (great, in Tamil slang) as noise. You need to know which languages and scripts your users write in, test the model on each, and pick or fine-tune a model that understands them.',
  terms: [
    ['Script', 'The writing system: Latin (English letters), Tamil, Devanagari (Hindi) and so on.'],
    ['Code-mixing', 'Mixing two languages in one sentence, such as Tanglish (Tamil + English) or Hinglish.'],
    ['Transliteration', 'Writing a language in another script, such as Tamil words in English letters.'],
    ['Multilingual model', 'A model pretrained on many languages, such as mBERT, XLM-R, IndicBERT or MuRIL.'],
    ['Fertility', 'Average tokens per word; high fertility means the tokenizer handles the language poorly.'],
  ],
  learn: ['Detect scripts from Unicode ranges and spot code-mixed text', 'Build a character n-gram language identifier', 'Evaluate a model per language and compare tokenizer fertility'],
  legend: [[DATA, 'English'], [SIGNAL, 'Tamil'], [MODEL, 'Hindi'], [GOOD, 'code-mixed']],
  steps: [
    {
      t: 'How customers actually write', b: ['A week of ShopSense reviews: 55% English, 15% Tamil script, 10% Hindi script, 20% code-mixed in Latin letters ("colour semma, delivery late ah").', 'An English-only model treats a fifth of reviews as half-noise.'],
      n: 'Bars: share of reviews by language and script (illustrative).',
      s: mg(bars('l', [0.55, 0.15, 0.10, 0.20].map((v) => v * 5), { x: 0, y: 0, dx: 0, dy: -1.6, w: 0.9, d: 0.9, c: 'blue', labels: ['English', 'Tamil', 'Hindi', 'mixed'] }), { l1: { c: 'amber' }, l2: { c: 'violet' }, l3: { c: 'green' } }),
    },
    {
      t: 'Scripts are easy to detect', b: ['Unicode gives each script its own range: Tamil U+0B80–U+0BFF ("சூப்பர் புடவை"), Devanagari U+0900–U+097F ("बढ़िया साड़ी"). Counting characters per range identifies the script instantly.', 'Code-mixed Latin text is harder: "semma" and "ah" look like English letters.'],
      n: 'Script by Unicode range; language needs a model.',
      clear: true,
      s: mg(row('s', ['Tamil script', 'Devanagari', 'Latin letters,\nmixed language'], { x: 0, y: 0, dx: 0, dy: 2.8, c: 'amber', w: 3.6, d: 1.9, top: 1, fs: 11 }), { s1: { c: 'violet' }, s2: { c: 'green' } }),
    },
    {
      t: 'Character n-grams spot the language', b: ['Tanglish has telltale pieces: "irukku", "semma", " ah ", "-la". A classifier on character 2–4-grams separates English from Tanglish and Hinglish well, even with spelling variety.', 'This is a cheap router: send each review to the right model or prompt.'],
      n: 'Character pieces work where whole-word vocabularies fail.',
      clear: true,
      s: { r: Tl('"colour semma\nah irukku"', 0, 0, { top: 1, c: 'green', w: 3.0, d: 1.8, fs: 11 }), m: B('char n-gram\nclassifier', 4.0, 0, { c: 'violet', w: 2.2, d: 1.6, h: 0.8, fs: 10 }), o: Tl('Tanglish\n0.94', 7.6, 0, { top: 1, c: 'green', w: 2.2, d: 1.6, fs: 11 }) },
      l: { a: L('r', 'm', { flow: 1 }), b: L('m', 'o', { flow: 1 }) },
    },
    {
      t: 'Measure every language separately', b: ['An English model scores macro-F1 0.85 on English reviews but 0.58 on Tanglish. A multilingual model fine-tuned on mixed data gets 0.83 and 0.79.', 'Always report per-language results; one overall number hides the worst-served users.'],
      n: 'Bars: macro-F1 on Tanglish reviews (illustrative).',
      clear: true,
      s: mg(bars('f', [0.58, 0.79].map((v) => v * 3), { x: 0, y: 0, dx: 0, dy: -1.8, w: 1.0, d: 1.0, c: 'green', labels: ['English model', 'multilingual'] }), { f0: { c: 'coral' } }),
    },
  ],
  math: {
    blocks: [
      { h: 'Script share', f: 'share(script) = characters in its Unicode range / all letters' },
      { h: 'Tokenizer fertility', f: 'fertility = tokens / words        English ≈ 1.3, Tamil often 3+ with English-centric tokenizers' },
      { h: 'Per-language evaluation', f: 'report metricₗ for each language l, plus the worst one' },
    ],
    example: {
      intro: 'A tokenizer turns 100 English words into 130 tokens and 100 Tamil words into 340 tokens.',
      steps: ['Fertility: English 1.3, Tamil <b>3.4</b>.', 'Tamil text costs 3.4 / 1.3 ≈ <b>2.6×</b> more tokens per word.', 'It also fills a 512-token window 2.6× faster.', 'A multilingual tokenizer with more Indic merges brings Tamil fertility down, often to around 1.5–2.'],
    },
  },
  code: {
    scratch: { why: 'Script detection from Unicode ranges.', src: `RANGES = {"Tamil": (0x0B80, 0x0BFF), "Devanagari": (0x0900, 0x097F), "Latin": (0x0041, 0x007A)}


def scripts(text):
    counts = {name: 0 for name in RANGES}
    for ch in text:
        for name, (lo, hi) in RANGES.items():
            if lo <= ord(ch) <= hi and ch.isalpha() or (name != "Latin" and lo <= ord(ch) <= hi):
                counts[name] += 1
    total = sum(counts.values()) or 1
    return {k: round(v / total, 2) for k, v in counts.items() if v}


for review in ["lovely saree, fast delivery", "புடவை மிகவும் அழகு", "साड़ी बहुत सुंदर है", "saree colour semma, அழகு"]:
    print(f"{review:30s} {scripts(review)}")` },
    library: { why: 'A character n-gram language identifier for English, Tanglish and Hinglish written in Latin letters.', src: `from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline

train = [("the colour is lovely and soft", "en"), ("delivery was late and the box was torn", "en"), ("great quality, will buy again", "en"),
         ("fits well, good value", "en"), ("colour semma ah irukku", "ta"), ("saree romba nalla irukku", "ta"),
         ("delivery late ah vandhuchu", "ta"), ("quality super, vaangalam", "ta"), ("rang bahut accha hai", "hi"),
         ("saree bahut sundar hai", "hi"), ("delivery late aaya yaar", "hi"), ("quality ekdum mast hai", "hi")]
test = [("fabric is soft and lovely", "en"), ("border semma, romba pidichadhu", "ta"), ("kapda accha hai, delivery fast", "hi"),
        ("box torn, very late", "en"), ("colour nalla irukku", "ta"), ("bahut mast saree hai", "hi")]
model = make_pipeline(TfidfVectorizer(analyzer="char_wb", ngram_range=(2, 4)), LogisticRegression(C=10, max_iter=2000))
model.fit(*zip(*train))
for text, lang in test:
    pred = model.predict([text])[0]
    print(f"{text:34s} true {lang}  predicted {pred} {'✓' if pred == lang else '✗'}")` },
    prod: { colab: true, why: 'Tokenizer fertility on unseen reviews: a byte-level BPE trained on English only vs one trained on English, Tamil and Hindi.', src: `from tokenizers import Tokenizer, models, pre_tokenizers, trainers

english = ["the colour is lovely and the fabric is soft", "delivery was fast and the packing was good",
           "great quality saree for the festival", "the border is rich and the silk is light", "wrong size sent and the return was slow"] * 60
tamil = ["புடவை மிகவும் அழகாக இருக்கிறது", "டெலிவரி தாமதமாக வந்தது", "தரம் மிகவும் நன்றாக உள்ளது", "நிறம் மிகவும் அழகு", "பார்டர் நன்றாக இருக்கிறது"] * 60
hindi = ["साड़ी बहुत सुंदर है", "डिलीवरी देर से आई", "कपड़ा बहुत अच्छा है", "रंग बहुत सुंदर है", "बॉर्डर अच्छा है"] * 60
unseen = {"English": ["the saree colour is lovely", "fast delivery and soft fabric"],
          "Tamil": ["புடவை நிறம் அழகாக உள்ளது", "டெலிவரி நன்றாக இருக்கிறது"],
          "Hindi": ["साड़ी का रंग अच्छा है", "डिलीवरी बहुत अच्छी थी"]}


def train(texts, size=500):                   # byte-level, like GPT tokenizers: never produces [UNK]
    tok = Tokenizer(models.BPE()); tok.pre_tokenizer = pre_tokenizers.ByteLevel(add_prefix_space=True)
    tok.train_from_iterator(texts, trainers.BpeTrainer(vocab_size=size, initial_alphabet=pre_tokenizers.ByteLevel.alphabet()))
    return tok


def fertility(tok, texts):
    return sum(len(tok.encode(t).tokens) for t in texts) / sum(len(t.split()) for t in texts)


en_only, multi = train(english), train(english + tamil + hindi)
for lang, texts in unseen.items():
    print(f"{lang:8s} tokens per word: English-only tokenizer {fertility(en_only, texts):4.1f} | multilingual {fertility(multi, texts):4.1f}")
print("Tamil costs several times more tokens with the English-only tokenizer: more money, less context")` },
  },
  industry: {
    when: ['Any product with Indian users: search, reviews, support chat.', 'Choosing an embedding model or LLM for a multilingual audience.'],
    baseline: 'Measure your real language mix first; then try a multilingual model (XLM-R, MuRIL, IndicBERT, multilingual sentence embeddings) and fine-tune on in-domain mixed data.',
    tools: ['Hugging Face multilingual models (XLM-R, MuRIL, IndicBERT)', 'IndicNLP and AI4Bharat tools (transliteration)', 'fastText language identification'],
    tradeoffs: ['Multilingual models cover more users but can be slightly weaker on pure English.', 'Transliterating everything to one script simplifies models but loses information and adds errors.'],
    failures: ['Evaluating only on English and shipping to everyone.', 'Dropping non-Latin characters during cleaning.', 'Treating code-mixed text as spelling mistakes.'],
    shopsense: 'ShopSense found its English-only search failed on 1 in 5 queries such as "semma saree under 1000"; a multilingual embedding model plus a Tanglish fine-tune fixed most of them (Phase 3 project).',
    interview: [
      ['How do you handle code-mixed text?', 'Measure how common it is, identify it with character n-gram models, evaluate per language, and use multilingual models fine-tuned on in-domain code-mixed data.'],
      ['What is tokenizer fertility and why does it matter?', 'Tokens per word; high fertility means higher cost, shorter effective context and often worse quality for that language.'],
    ],
  },
  quiz: [
    { q: 'Tamil characters lie in which Unicode block?', opts: ['U+0900–U+097F', 'U+0B80–U+0BFF', 'U+0041–U+007A', 'U+4E00–U+9FFF'], a: 1, why: 'Tamil block.' },
    { q: '"colour semma ah irukku" is…', opts: ['Pure English', 'Code-mixed Tamil-English in Latin letters', 'Hindi script', 'Spelling errors'], a: 1, why: 'Tanglish.' },
    { q: 'Fertility 3.4 for Tamil vs 1.3 for English means Tamil costs about…', opts: ['The same', '2.6× more tokens per word', 'Half', '4.7× fewer'], a: 1, why: '3.4 / 1.3.' },
    { q: 'Best features for identifying Tanglish vs Hinglish in Latin letters?', opts: ['Whole words only', 'Character n-grams', 'Sentence length', 'Punctuation'], a: 1, why: 'Robust to spelling variety.' },
    { q: 'Overall F1 is 0.82. What else must you report?', opts: ['Nothing', 'F1 per language, including the worst', 'Training time', 'Vocabulary size'], a: 1, why: 'Averages hide gaps.' },
  ],
  exercise: {
    task: ['Write <code>script_of(text)</code> returning "Tamil", "Devanagari", "Latin" or "mixed": count letters per script (Tamil U+0B80–U+0BFF, Devanagari U+0900–U+097F, Latin a–z/A–Z); return the single script if it has at least 80% of counted letters, else "mixed".'],
    starter: `def script_of(text):
    pass


print(script_of("lovely saree"), script_of("புடவை அழகு"), script_of("saree அழகு"))`,
    check: `assert script_of("lovely saree") == "Latin"
assert script_of("புடவை அழகு") == "Tamil"
assert script_of("साड़ी सुंदर") == "Devanagari"
assert script_of("saree அழகு") == "mixed"`,
    solution: `def script_of(text):
    counts = {"Tamil": 0, "Devanagari": 0, "Latin": 0}
    for ch in text:
        o = ord(ch)
        if 0x0B80 <= o <= 0x0BFF:
            counts["Tamil"] += 1
        elif 0x0900 <= o <= 0x097F:
            counts["Devanagari"] += 1
        elif ch.isascii() and ch.isalpha():
            counts["Latin"] += 1
    total = sum(counts.values())
    best = max(counts, key=counts.get)
    return best if total and counts[best] / total >= 0.8 else "mixed"


print(script_of("lovely saree"), script_of("புடவை அழகு"), script_of("saree அழகு"))`,
    hint: 'Check each character’s ord() against the ranges; Latin letters are ASCII letters.',
  },
};

export default [l10, l11, l12, l13, l14, l15, l16, l17, l18];
