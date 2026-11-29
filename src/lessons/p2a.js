import { B, Tl, O, T, Z, L, row, bars, mg } from '../kit.js';

const DATA = '#c4cdfb', GOOD = '#c1e4b1', BAD = '#ffc4b1', SIGNAL = '#fddf98', MODEL = '#d9cafb';

// ===================================================================== P2.01
const l01 = {
  id: 'p2-01', title: 'A single neuron', time: '30 minutes',
  sub: 'Every deep network is built from one tiny unit repeated millions of times. Understand the neuron and the rest of Phase 2 is just more of them, arranged cleverly.',
  plain: 'A neuron is a tiny voter. It looks at a few pieces of evidence, gives each one an importance (a weight), adds them up, and then decides how strongly to say "yes". For Rohit’s photo, the evidence could be "has a border", "drapes like cloth" and "looks like a flat rectangle".',
  terms: [
    ['Input', 'A piece of evidence fed into the neuron, as a number.'],
    ['Weight', 'How important an input is. Positive weights push towards "yes", negative ones towards "no".'],
    ['Bias', 'A starting value added before deciding, like a default leaning.'],
    ['Weighted sum (z)', 'Inputs times weights, added up, plus the bias.'],
    ['Activation', 'A function that turns z into the neuron’s output, such as sigmoid (0 to 1).'],
  ],
  learn: ['Compute a neuron’s weighted sum, bias and activation by hand', 'Explain what positive and negative weights mean', 'Write a neuron for one example and for a whole batch'],
  legend: [[DATA, 'input'], [MODEL, 'neuron'], [GOOD, 'output'], [SIGNAL, 'weight']],
  steps: [
    {
      t: 'Three pieces of evidence', b: ['Suppose earlier steps give three numbers for Rohit’s photo, each between 0 and 1: <b>border 0.9</b>, <b>drape 0.7</b>, <b>flat rectangle 0.2</b>.', 'The neuron must decide: is this a saree?'],
      n: 'Inputs are just numbers. Later, the network will learn these too (P2.14).',
      s: { i0: Tl('border 0.9', 0, 0, { top: 1, c: 'blue', w: 2.4, d: 1.4, fs: 11 }), i1: Tl('drape 0.7', 0, 2.2, { top: 1, c: 'blue', w: 2.4, d: 1.4, fs: 11 }), i2: Tl('flat\nrectangle 0.2', 0, 4.4, { top: 1, c: 'blue', w: 2.4, d: 1.4, fs: 11 }) },
    },
    {
      t: 'Each input gets a weight', b: ['The weights say how much each clue matters: <b>border × 2.0</b>, <b>drape × 1.5</b>, <b>flat rectangle × −2.5</b>.', 'A negative weight means "this clue argues against saree": bedsheets are flat rectangles.'],
      n: 'Learning means finding good weights. For now we set them by hand.',
      s: { n: B('neuron', 5.6, 2.2, { c: 'violet', w: 1.6, d: 1.6, h: 1.0, fs: 11 }) },
      l: { a: L('i0', 'n', { flow: 1, t: '× 2.0' }), b: L('i1', 'n', { flow: 1, t: '× 1.5' }), c: L('i2', 'n', { flow: 1, c: 'coral', t: '× −2.5' }) },
    },
    {
      t: 'Add them up, plus a bias', b: ['z = 0.9×2.0 + 0.7×1.5 + 0.2×(−2.5) + bias (−1.0)', 'z = 1.8 + 1.05 − 0.5 − 1.0 = <b>1.35</b>'],
      n: 'The bias is a default leaning. Here, −1 means "lean towards no unless the evidence is strong".',
      s: { z: T('z = 1.35', 5.6, 4.2, { z: 0, fs: 13, b: 1, c: 'violet' }) },
    },
    {
      t: 'Squash it into a decision', b: ['The <b>sigmoid</b> activation turns any number into a value between 0 and 1: σ(1.35) = 1 / (1 + e^−1.35) = <b>0.79</b>.', 'The neuron says: "79% saree".'],
      n: 'Big z gives an output near 1, very negative z gives near 0, and z = 0 gives exactly 0.5.',
      s: { out: Tl('saree 0.79', 9.4, 2.2, { top: 1, c: 'green', w: 2.2, d: 1.2, fs: 11.5 }) },
      l: { d: L('n', 'out', { flow: 1, c: 'green', t: 'sigmoid' }) },
    },
    {
      t: 'What if it is a bedsheet?', b: ['A bedsheet photo: border 0.3, drape 0.2, flat rectangle 0.9.', 'z = 0.6 + 0.3 − 2.25 − 1.0 = −2.35, so σ(z) = <b>0.09</b>: "9% saree". The same weights give a sensible answer for a different photo.'],
      n: 'One neuron = one weighted vote. Phase 2 is about learning those weights automatically.',
      s: { i0: { t: 'border 0.3' }, i1: { t: 'drape 0.2' }, i2: { t: 'flat\nrectangle 0.9' }, z: { t: 'z = −2.35' }, out: { t: 'saree 0.09', c: 'coral' } },
    },
  ],
  math: {
    blocks: [
      { h: 'Weighted sum', f: 'z = w₁x₁ + w₂x₂ + … + wₙxₙ + b = w · x + b' },
      { h: 'Sigmoid activation', f: 'σ(z) = 1 / (1 + e^(−z))        σ(0) = 0.5', p: 'Output between 0 and 1, read as a probability for a yes/no question.' },
      { h: 'A batch at once', f: 'z = X w + b        X has one row per photo', p: 'The same weights are used for every photo; NumPy does all rows together.' },
    ],
    example: {
      intro: 'x = [0.9, 0.7, 0.2], w = [2.0, 1.5, −2.5], b = −1.0.',
      steps: ['w · x = 1.8 + 1.05 − 0.5 = 2.35.', 'z = 2.35 − 1.0 = <b>1.35</b>.', 'e^(−1.35) = 0.259; σ = 1 / 1.259 = <b>0.794</b>.', 'Read it as "79% likely to be a saree".'],
    },
  },
  code: {
    scratch: { why: 'One neuron with plain Python.', src: `from math import exp


def neuron(x, w, b):
    z = sum(xi * wi for xi, wi in zip(x, w)) + b
    return z, 1 / (1 + exp(-z))


w, b = [2.0, 1.5, -2.5], -1.0
for name, x in [("saree photo", [0.9, 0.7, 0.2]), ("bedsheet photo", [0.3, 0.2, 0.9])]:
    z, p = neuron(x, w, b)
    print(f"{name:15s} z = {z:5.2f}  ->  saree probability {p:.2f}")` },
    library: { why: 'The same neuron for a whole batch of photos with NumPy.', src: `import numpy as np

X = np.array([[0.9, 0.7, 0.2],      # saree
              [0.3, 0.2, 0.9],      # bedsheet
              [0.6, 0.5, 0.5],      # unclear
              [0.95, 0.9, 0.1]])    # very clear saree
w = np.array([2.0, 1.5, -2.5])
b = -1.0

z = X @ w + b
p = 1 / (1 + np.exp(-z))
for zi, pi in zip(z, p):
    print(f"z = {zi:5.2f}   p(saree) = {pi:.2f}")` },
    prod: { why: 'A tiny neuron class with input checks, the shape every later layer follows.', src: `import numpy as np


class Neuron:
    def __init__(self, weights, bias: float):
        self.w = np.asarray(weights, dtype=float)
        self.b = float(bias)

    def __call__(self, X) -> np.ndarray:
        X = np.atleast_2d(np.asarray(X, dtype=float))
        if X.shape[1] != self.w.size:
            raise ValueError(f"expected {self.w.size} inputs per example, got {X.shape[1]}")
        return 1 / (1 + np.exp(-(X @ self.w + self.b)))


saree_vote = Neuron([2.0, 1.5, -2.5], bias=-1.0)
print(np.round(saree_vote([[0.9, 0.7, 0.2], [0.3, 0.2, 0.9]]), 3))
try:
    saree_vote([[0.9, 0.7]])
except ValueError as err:
    print("rejected:", err)` },
  },
  industry: {
    when: ['Every neural network: image models, language models and recommenders are all built from this unit.', 'Logistic regression (P1.06) is exactly one sigmoid neuron.'],
    baseline: 'A single neuron is logistic regression: always a fair baseline before a deep network.',
    tools: ['NumPy for understanding', 'torch.nn.Linear followed by an activation (P2.11)'],
    tradeoffs: ['One neuron can only draw a straight dividing line; real photos need many neurons in layers (P2.02).'],
    failures: ['Inputs on very different scales (rupees vs 0–1 scores) make some weights dominate: normalise inputs (P2.12).'],
    shopsense: 'The final "saree 94%" in the story comes from neurons like this one, sitting on top of layers that learned the clues automatically.',
    interview: [
      ['What does a single neuron compute?', 'A weighted sum of its inputs plus a bias, passed through an activation function.'],
      ['How is a sigmoid neuron related to logistic regression?', 'They are the same model: a linear score passed through the sigmoid.'],
    ],
  },
  quiz: [
    { q: 'x = [1, 2], w = [0.5, 1], b = −1. What is z?', opts: ['1.5', '1.5 − 1 = 1.5', '1.5', '3.5'], a: 0, why: '0.5 + 2 − 1 = 1.5.' },
    { q: 'σ(0) equals…', opts: ['0', '0.5', '1', 'undefined'], a: 1, why: 'Exactly halfway.' },
    { q: 'A negative weight on "flat rectangle" means…', opts: ['The clue is ignored', 'The clue argues against saree', 'The input is negative', 'An error'], a: 1, why: 'It lowers z.' },
    { q: 'What does the bias do?', opts: ['Multiplies inputs', 'Adds a default leaning before the activation', 'Normalises inputs', 'Picks the activation'], a: 1, why: 'Shifts z up or down.' },
    { q: 'One sigmoid neuron is the same model as…', opts: ['A decision tree', 'Logistic regression', 'k-means', 'A random forest'], a: 1, why: 'Linear score + sigmoid.' },
  ],
  exercise: {
    task: ['Write <code>neuron(x, w, b)</code> returning the sigmoid output for one example (lists of numbers).'],
    starter: `from math import exp


def neuron(x, w, b):
    pass


print(neuron([0.9, 0.7, 0.2], [2.0, 1.5, -2.5], -1.0))`,
    check: `assert abs(neuron([0.9, 0.7, 0.2], [2.0, 1.5, -2.5], -1.0) - 0.7941296281990528) < 1e-9
assert neuron([0, 0], [1, 1], 0) == 0.5`,
    solution: `from math import exp


def neuron(x, w, b):
    z = sum(a * c for a, c in zip(x, w)) + b
    return 1 / (1 + exp(-z))


print(neuron([0.9, 0.7, 0.2], [2.0, 1.5, -2.5], -1.0))`,
    hint: 'Weighted sum with <code>zip</code>, add the bias, then 1 / (1 + e^−z).',
  },
};
// fix the deliberately simple first quiz question
l01.quiz[0] = { q: 'x = [1, 2], w = [0.5, 1], b = −1. What is z?', opts: ['0.5', '1.5', '2.5', '3.5'], a: 1, why: '0.5×1 + 1×2 − 1 = 1.5.' };

// ===================================================================== P2.02
const l02 = {
  id: 'p2-02', title: 'Layers and depth', time: '35 minutes',
  sub: 'One neuron can only draw a straight line. Put neurons side by side in a layer, stack layers, and the network can learn shapes no single neuron can.',
  plain: 'A layer is a row of neurons that all look at the same inputs, each looking for something different. Stacking layers lets later neurons combine what earlier ones found, the way the story’s network went from edges to patterns to "saree".',
  terms: [
    ['Layer', 'A group of neurons that all receive the same inputs.'],
    ['Hidden layer', 'A layer between the input and the output. Its values are not shown to the user.'],
    ['Depth', 'How many layers are stacked.'],
    ['Non-linear', 'Not a straight line. Activations such as ReLU bend the output, which is what makes depth useful.'],
    ['Parameters', 'All the weights and biases the network learns.'],
  ],
  learn: ['Compute a small two-layer network by hand', 'Explain why stacking layers without activations adds nothing', 'Count the parameters of a network'],
  legend: [[DATA, 'input'], [MODEL, 'hidden neuron'], [GOOD, 'output'], [BAD, 'cannot separate']],
  steps: [
    {
      t: 'A problem one neuron cannot solve', b: ['Two yes/no clues: "has a border" and "is patterned". Suppose plain sarees have a border, and patterned ones have none; anything with <b>both or neither</b> is something else.', 'Saree means exactly one of the two clues. No single straight line can separate these four cases.'],
      n: 'This pattern is called XOR ("exclusive or"). It is the classic test of depth.',
      s: { c00: O(0, 3.6, { r: 0.5, c: 'slate', sub: 'neither: no' }), c10: O(3.6, 3.6, { r: 0.5, c: 'green', sub: 'border only: saree' }), c01: O(0, 0, { r: 0.5, c: 'green', sub: 'pattern only: saree' }), c11: O(3.6, 0, { r: 0.5, c: 'slate', sub: 'both: no' }), q: T('one straight line cannot split green from grey', 0.6, 8.0, { z: 0, fs: 12.5, b: 1, c: 'coral' }) },
    },
    {
      t: 'Add a hidden layer of two neurons', b: ['Hidden neuron h₁ = ReLU(x₁ + x₂) counts the clues. Hidden neuron h₂ = ReLU(x₁ + x₂ − 1) fires only when both are present.', 'Output y = h₁ − 2·h₂.'],
      n: 'ReLU(z) = max(0, z): keep positive values, replace negatives with 0.',
      clear: true,
      s: { x1: Tl('x₁ border', 0, 0, { top: 1, c: 'blue', w: 1.8, d: 1.0, fs: 11 }), x2: Tl('x₂ pattern', 0, 3.0, { top: 1, c: 'blue', w: 1.8, d: 1.0, fs: 11 }), h1: B('h₁', 3.8, 0, { c: 'violet', w: 1.1, d: 1.1, h: 0.8, fs: 12 }), h2: B('h₂', 3.8, 3.0, { c: 'violet', w: 1.1, d: 1.1, h: 0.8, fs: 12 }), y: B('y', 7.2, 1.5, { c: 'green', w: 1.1, d: 1.1, h: 0.8, fs: 12 }) },
      l: { a: L('x1', 'h1', { flow: 1 }), b: L('x2', 'h1', { flow: 1 }), c: L('x1', 'h2', { flow: 1 }), d: L('x2', 'h2', { flow: 1 }), e: L('h1', 'y', { flow: 1, t: '+1' }), f: L('h2', 'y', { flow: 1, c: 'coral', t: '−2' }) },
    },
    {
      t: 'Check all four cases', b: ['Neither: h₁ = 0, h₂ = 0, y = 0 (no). Border only: h₁ = 1, h₂ = 0, y = 1 (saree). Pattern only: y = 1 (saree). Both: h₁ = 2, h₂ = 1, y = 2 − 2 = 0 (no).', 'Two layers solved what one neuron could not.'],
      n: 'The hidden neurons created new clues ("how many", "both") that make the problem easy.',
      s: { tbl: T('neither → 0 · one clue → 1 · both → 0', 3.6, 5.6, { z: 0, fs: 12.5, b: 1, c: 'green' }) },
    },
    {
      t: 'Why the activation matters', b: ['Without ReLU, h₁ and h₂ are just weighted sums, and y is a weighted sum of weighted sums: still one straight line.', 'Stacking linear layers collapses into a single linear layer. The bend in the activation is what makes depth powerful.'],
      n: 'Two linear layers W₂(W₁x) equal one linear layer (W₂W₁)x.',
      warn: true,
      s: { h1: { c: 'slate' }, h2: { c: 'slate' }, tbl: { t: 'no activation → still one straight line', c: 'coral' } },
    },
    {
      t: 'Real networks are big', b: ['A photo network might go 150,528 inputs → 128 hidden → 20 categories. That is 150,528×128 + 128 + 128×20 + 20 = <b>19,270,292</b> parameters.', 'All of them are learned from Meena’s corrections. P2.05–P2.06 show how.'],
      n: 'Most of those parameters sit in the first layer. Convolutions (P2.14) need far fewer.',
      clear: true,
      s: mg(row('ly', ['150,528 inputs', '128 hidden', '20 categories'], { x: 0, y: 0, dx: 3.4, c: 'violet', w: 2.6, d: 1.2, top: 1, fs: 10.5 }), { ly0: { c: 'blue' }, ly2: { c: 'green' }, cnt: T('19,270,292 parameters to learn', 2.0, 3.6, { z: 0, fs: 13, b: 1, c: 'violet' }) }),
      l: { a: L('ly0', 'ly1', { flow: 1 }), b: L('ly1', 'ly2', { flow: 1 }) },
    },
  ],
  math: {
    blocks: [
      { h: 'A layer is many neurons at once', f: 'h = activation(W₁ x + b₁)        W₁ has one row per hidden neuron' },
      { h: 'Two layers', f: 'y = W₂ h + b₂ = W₂ · activation(W₁ x + b₁) + b₂' },
      { h: 'Counting parameters', f: 'layer from n inputs to m outputs: n·m weights + m biases' },
    ],
    example: {
      intro: 'Parameters of a 150,528 → 128 → 20 network.',
      steps: ['Layer 1: 150,528 × 128 = 19,267,584 weights + 128 biases.', 'Layer 2: 128 × 20 = 2,560 weights + 20 biases.', 'Total = 19,267,584 + 128 + 2,560 + 20 = <b>19,270,292</b>.', 'At 4 bytes each, about 77 MB of weights.'],
    },
  },
  code: {
    scratch: { why: 'The two-layer XOR network by hand.', src: `def relu(z):
    return max(0.0, z)


def network(x1, x2):
    h1 = relu(x1 + x2)
    h2 = relu(x1 + x2 - 1)
    return h1 - 2 * h2


for x1, x2 in [(0, 0), (1, 0), (0, 1), (1, 1)]:
    print(f"border={x1} pattern={x2} -> {network(x1, x2):.0f}")` },
    library: { why: 'A two-layer network in NumPy, and proof that linear layers collapse.', src: `import numpy as np

X = np.array([[0, 0], [1, 0], [0, 1], [1, 1]], dtype=float)
W1 = np.array([[1.0, 1.0], [1.0, 1.0]]); b1 = np.array([0.0, -1.0])
W2 = np.array([1.0, -2.0])

H = np.maximum(0, X @ W1.T + b1)           # ReLU hidden layer
print("with ReLU:   ", H @ W2)

H_lin = X @ W1.T + b1                      # same weights, no activation
print("without ReLU:", H_lin @ W2, "(a straight-line function of the inputs)")
W_single = W2 @ W1; b_single = W2 @ b1
print("one layer gives the same:", X @ W_single + b_single)` },
    prod: { why: 'Counting parameters for any stack of layers, before training anything.', src: `def count_params(sizes: list[int]) -> int:
    """sizes = [inputs, hidden..., outputs] for fully connected layers."""
    return sum(n * m + m for n, m in zip(sizes, sizes[1:]))


for sizes in [[2, 2, 1], [150_528, 128, 20], [150_528, 512, 256, 20]]:
    p = count_params(sizes)
    print(f"{str(sizes):24s} {p:>12,} parameters  ~{p * 4 / 1e6:,.1f} MB")` },
  },
  industry: {
    when: ['Fully connected layers appear in every network, usually at the end, turning learned features into a decision.', 'Tabular data with many interacting features.'],
    baseline: 'For tabular data, gradient boosting (P1.12) often still beats a fully connected network; try it first.',
    tools: ['NumPy for understanding', 'torch.nn.Linear and nn.Sequential (P2.11)'],
    tradeoffs: ['Deeper networks can learn more complex patterns but are harder to train (P2.09) and need more data.', 'Wide first layers on raw pixels waste parameters; convolutions share them (P2.14).'],
    failures: ['Forgetting activations between layers, so a deep network behaves like a linear model.', 'Huge first layers that run out of memory.'],
    shopsense: 'The photo classifier ends with a fully connected layer that turns learned image features into 20 category scores.',
    interview: [
      ['Why do neural networks need non-linear activations?', 'Without them, any stack of layers collapses into a single linear transformation.'],
      ['How many parameters does a layer from 100 inputs to 10 outputs have?', '100 × 10 weights + 10 biases = 1,010.'],
    ],
  },
  quiz: [
    { q: 'Why can a single neuron not solve XOR?', opts: ['Too few inputs', 'It can only draw one straight dividing line', 'No bias', 'Wrong activation'], a: 1, why: 'XOR needs a bent boundary.' },
    { q: 'ReLU(−3) equals…', opts: ['−3', '0', '3', '1'], a: 1, why: 'Negative values become 0.' },
    { q: 'Two linear layers without activations are equivalent to…', opts: ['A deep network', 'One linear layer', 'A decision tree', 'Nothing'], a: 1, why: 'W₂W₁ is one matrix.' },
    { q: 'Parameters in a layer from 4 inputs to 3 outputs?', opts: ['7', '12', '15', '16'], a: 2, why: '4×3 + 3.' },
    { q: 'In the XOR network, what does h₂ detect?', opts: ['Either clue', 'Both clues together', 'Neither clue', 'The border only'], a: 1, why: 'ReLU(x₁ + x₂ − 1) fires only when both are 1.' },
  ],
  exercise: {
    task: ['Write <code>count_params(sizes)</code> for fully connected layers, where <code>sizes</code> lists the number of units in each layer from input to output.'],
    starter: `def count_params(sizes):
    pass


print(count_params([150528, 128, 20]))`,
    check: `assert count_params([2, 2, 1]) == 9
assert count_params([150528, 128, 20]) == 19270292
assert count_params([4, 3]) == 15`,
    solution: `def count_params(sizes):
    return sum(n * m + m for n, m in zip(sizes, sizes[1:]))


print(count_params([150528, 128, 20]))`,
    hint: 'Pair each layer with the next using <code>zip(sizes, sizes[1:])</code>; each pair adds n·m weights and m biases.',
  },
};

// ===================================================================== P2.03
const l03 = {
  id: 'p2-03', title: 'Activation functions', time: '30 minutes',
  sub: 'The activation is the bend that makes depth useful. Different bends suit different jobs, and a bad choice can stop a network from learning at all.',
  plain: 'An activation decides what a neuron passes on. ReLU says "pass positive values, block negative ones". Sigmoid squeezes everything into 0 to 1, like a dimmer switch. Softmax shares 100% between categories. Choosing well is mostly simple rules.',
  terms: [
    ['ReLU', 'max(0, z): the default for hidden layers. Fast and simple.'],
    ['Sigmoid', 'Squeezes any number into 0 to 1. Used for yes/no outputs.'],
    ['Tanh', 'Like sigmoid but from −1 to 1.'],
    ['GELU', 'A smooth version of ReLU, standard in transformers (Phase 3).'],
    ['Softmax', 'Turns a row of scores into probabilities that add up to 1 (D.03).'],
    ['Vanishing gradient', 'When the slope becomes so small that earlier layers almost stop learning.'],
  ],
  learn: ['Compute ReLU, sigmoid, tanh and GELU for given inputs', 'Choose the activation for hidden layers and for each kind of output', 'Explain dead ReLUs and saturating sigmoids'],
  legend: [[DATA, 'input z'], [GOOD, 'output'], [BAD, 'zero (no learning)'], [SIGNAL, 'small negative']],
  steps: [
    {
      t: 'Five inputs to test', b: ['We feed the same five values into each activation: <b>z = −2, −1, 0, 1, 2</b>, and compare what comes out.'],
      n: 'Bars show the output for each z, from z = −2 on the left to z = 2 on the right.',
      s: mg(bars('z', [0.2, 0.2, 0.2, 0.2, 0.2], { x: 0, y: 0, dx: 1.7, w: 1.1, d: 1.1, c: 'blue', labels: ['−2', '−1', '0', '1', '2'] }), { tl: T('inputs z', 2.0, 4.6, { z: 0, fs: 13, b: 1, c: 'muted' }) }),
    },
    {
      t: 'ReLU: block the negatives', b: ['ReLU gives <b>0, 0, 0, 1, 2</b>. Positive values pass unchanged; negative ones become 0.', 'It is cheap and its slope is exactly 1 for positive inputs, so gradients flow well. The default for hidden layers.'],
      n: 'Coral bars are outputs of 0: no signal and no learning through that path.',
      s: { z0: { h: 0.06, c: 'coral' }, z1: { h: 0.06, c: 'coral' }, z2: { h: 0.06, c: 'coral' }, z3: { h: 1.0, c: 'green' }, z4: { h: 2.0, c: 'green' }, tl: { t: 'ReLU: 0, 0, 0, 1, 2' } },
    },
    {
      t: 'Sigmoid: squeeze into 0 to 1', b: ['Sigmoid gives <b>0.12, 0.27, 0.50, 0.73, 0.88</b>. Useful for a final yes/no output.', 'But its slope is at most 0.25 and almost 0 for large |z|. Stack many sigmoids and gradients shrink towards nothing.'],
      n: 'Sigmoid in hidden layers is a classic cause of vanishing gradients.',
      s: { z0: { h: 0.24, c: 'green' }, z1: { h: 0.54, c: 'green' }, z2: { h: 1.0, c: 'green' }, z3: { h: 1.46, c: 'green' }, z4: { h: 1.76, c: 'green' }, tl: { t: 'sigmoid: 0.12, 0.27, 0.50, 0.73, 0.88' } },
    },
    {
      t: 'GELU: a smooth ReLU', b: ['GELU gives about <b>−0.05, −0.16, 0, 0.84, 1.95</b>. Almost ReLU, but smooth and letting a little negative signal through.', 'Transformers (Phase 3) use GELU; CNNs mostly use ReLU.'],
      n: 'Small differences, but GELU often trains a little better in very deep models.',
      s: { z0: { h: 0.06, c: 'amber' }, z1: { h: 0.12, c: 'amber' }, z2: { h: 0.06, c: 'slate' }, z3: { h: 0.84, c: 'green' }, z4: { h: 1.95, c: 'green' }, tl: { t: 'GELU: −0.05, −0.16, 0, 0.84, 1.95' } },
    },
    {
      t: 'Which one where?', b: ['<b>Hidden layers:</b> ReLU (CNNs) or GELU (transformers). <b>Yes/no output:</b> sigmoid. <b>One of many categories:</b> softmax (D.03). <b>A number such as price:</b> no activation.', 'A "dead ReLU" is a neuron whose input is always negative: it outputs 0 forever. Good initialisation (P2.09) and sensible learning rates prevent it.'],
      n: 'The output activation must match the question you are asking.',
      clear: true,
      s: mg(row('r', ['hidden\nReLU or GELU', 'yes / no\nsigmoid', 'categories\nsoftmax', 'price\nnone'], { x: 0, y: 0, dx: 0, dy: 2.1, c: 'green', w: 3.0, d: 1.7, top: 1, fs: 10.5 }), {}),
    },
  ],
  math: {
    blocks: [
      { h: 'Definitions', f: 'ReLU(z) = max(0, z)\nσ(z) = 1 / (1 + e^(−z))\ntanh(z) = (e^z − e^(−z)) / (e^z + e^(−z))\nGELU(z) ≈ z · σ(1.702 z)' },
      { h: 'Slopes (used by backpropagation)', f: 'ReLU′(z) = 1 if z > 0, else 0\nσ′(z) = σ(z)(1 − σ(z))  ≤ 0.25', p: 'Ten stacked sigmoids can shrink a gradient by 0.25¹⁰ ≈ 0.000001.' },
    ],
    example: {
      intro: 'Sigmoid at z = 2 and its slope.',
      steps: ['e^(−2) = 0.135; σ(2) = 1 / 1.135 = <b>0.881</b>.', 'Slope σ′(2) = 0.881 × 0.119 = <b>0.105</b>.', 'At z = 0 the slope is 0.5 × 0.5 = 0.25, the largest it ever gets.', 'ReLU at z = 2 has slope 1: four times more gradient than the best sigmoid.'],
    },
  },
  code: {
    scratch: { why: 'The four activations and their outputs for z = −2 to 2.', src: `from math import exp, tanh, erf, sqrt


def relu(z): return max(0.0, z)
def sigmoid(z): return 1 / (1 + exp(-z))
def gelu(z): return 0.5 * z * (1 + erf(z / sqrt(2)))


zs = [-2, -1, 0, 1, 2]
for name, f in [("relu", relu), ("sigmoid", sigmoid), ("tanh", tanh), ("gelu", gelu)]:
    print(f"{name:8s}", [round(f(z), 2) for z in zs])` },
    library: { why: 'Slopes in NumPy, and how stacked sigmoids shrink a gradient.', src: `import numpy as np

z = np.array([-4.0, -2.0, 0.0, 2.0, 4.0])
sig = 1 / (1 + np.exp(-z))
print("sigmoid slope:", np.round(sig * (1 - sig), 3))
print("ReLU slope:   ", (z > 0).astype(float))

for layers in [1, 5, 10, 20]:
    print(f"{layers:2d} sigmoid layers -> gradient shrinks to at most {0.25 ** layers:.1e}")` },
    prod: { why: 'Finding dead ReLU neurons in a layer.', src: `import numpy as np

rng = np.random.default_rng(0)
X = rng.normal(size=(1000, 64))
W = rng.normal(size=(64, 32)) * 0.2
b = rng.normal(size=32) * 0.2
b[:5] = -10.0                                   # five neurons pushed far negative

H = np.maximum(0, X @ W + b)
dead = np.where((H > 0).mean(axis=0) == 0)[0]
print(f"{len(dead)} of 32 neurons never fire on 1,000 examples: {dead.tolist()}")
print("share of active outputs:", round(float((H > 0).mean()), 2))` },
  },
  industry: {
    when: ['Every layer needs one; the choice is mostly standard.', 'Output layers: the activation follows the task.'],
    baseline: 'ReLU in CNN hidden layers, GELU in transformers, softmax or sigmoid on outputs.',
    tools: ['torch.nn.ReLU, GELU, Sigmoid, Softmax'],
    tradeoffs: ['Smooth activations (GELU, SiLU) can train slightly better but cost a little more compute.'],
    failures: ['Sigmoid or tanh in deep hidden stacks: vanishing gradients.', 'Dead ReLUs after a learning rate that is too high.', 'Adding softmax before a loss that already includes it (D.03).'],
    shopsense: 'The photo classifier uses ReLU inside its CNN layers and softmax over the 20 categories at the end.',
    interview: [
      ['Why is ReLU the default for hidden layers?', 'It is cheap and has a slope of 1 for positive inputs, so gradients do not vanish.'],
      ['What is a dead ReLU?', 'A neuron whose input is always negative, so it always outputs 0 and receives no gradient.'],
    ],
  },
  quiz: [
    { q: 'ReLU(2) and ReLU(−2)?', opts: ['2 and −2', '2 and 0', '1 and 0', '0 and 2'], a: 1, why: 'Negatives become 0.' },
    { q: 'Maximum slope of sigmoid?', opts: ['1', '0.5', '0.25', '0'], a: 2, why: 'At z = 0: 0.5 × 0.5.' },
    { q: 'Activation for the output of a 20-category classifier?', opts: ['ReLU', 'Sigmoid', 'Softmax', 'None'], a: 2, why: 'Probabilities over categories.' },
    { q: 'Activation for predicting a price?', opts: ['Softmax', 'Sigmoid', 'None (linear)', 'ReLU always'], a: 2, why: 'Any real number is allowed.' },
    { q: 'Transformers usually use which hidden activation?', opts: ['Sigmoid', 'GELU', 'Tanh', 'Step'], a: 1, why: 'A smooth ReLU.' },
  ],
  exercise: {
    task: ['Write <code>relu(z)</code>, <code>sigmoid(z)</code> and <code>sigmoid_slope(z)</code> = σ(z)(1 − σ(z)).'],
    starter: `from math import exp


def relu(z):
    pass


def sigmoid(z):
    pass


def sigmoid_slope(z):
    pass


print(relu(-2), relu(2))`,
    check: `assert relu(-2) == 0 and relu(2) == 2
assert abs(sigmoid(2) - 0.8807970779778823) < 1e-12
assert abs(sigmoid_slope(0) - 0.25) < 1e-12`,
    solution: `from math import exp


def relu(z):
    return max(0, z)


def sigmoid(z):
    return 1 / (1 + exp(-z))


def sigmoid_slope(z):
    s = sigmoid(z)
    return s * (1 - s)


print(relu(-2), relu(2), sigmoid(2), sigmoid_slope(0))`,
    hint: 'Reuse <code>sigmoid</code> inside <code>sigmoid_slope</code>.',
  },
};

// ===================================================================== P2.04
const l04 = {
  id: 'p2-04', title: 'Loss functions', time: '30 minutes',
  sub: 'Training needs one number that says how wrong the model is. That number, the loss, decides what the model learns, so it must match what the business cares about.',
  plain: 'The loss is the model’s score of its own mistakes: 0 means perfect, bigger means worse. Training is just "change the weights to make this number smaller". If the loss measures the wrong thing, the model gets very good at the wrong thing.',
  terms: [
    ['Loss', 'One number measuring how wrong the predictions are. Training tries to make it small.'],
    ['MSE (mean squared error)', 'Average of (prediction − truth)². For predicting numbers such as price.'],
    ['Cross-entropy', '−ln(probability of the correct answer), from D.03. For categories.'],
    ['Class weights', 'Making mistakes on some categories cost more, for rare or important cases.'],
  ],
  learn: ['Choose MSE for numbers and cross-entropy for categories', 'Compute both losses by hand and read what the values mean', 'Weight the loss when some mistakes cost more than others'],
  legend: [[DATA, 'prediction'], [GOOD, 'truth'], [BAD, 'loss'], [SIGNAL, 'weight']],
  steps: [
    {
      t: 'Predicting a number: price', b: ['A model predicts the price of 3 sarees: <b>₹1,200, ₹4,500, ₹900</b>. True prices: <b>₹1,300, ₹4,900, ₹900</b>.', 'Errors: −100, −400, 0.'],
      n: 'Blue bars: predictions. Green bars: the truth.',
      s: mg(bars('p', [1.2, 4.5, 0.9].map((v) => v / 1.6), { x: 0, y: 0, dx: 2.6, w: 0.9, d: 0.9, c: 'blue', labels: ['₹1,200', '₹4,500', '₹900'] }), bars('t', [1.3, 4.9, 0.9].map((v) => v / 1.6), { x: 1.0, y: 0, dx: 2.6, w: 0.9, d: 0.9, c: 'green', labels: ['₹1,300', '₹4,900', '₹900'] })),
    },
    {
      t: 'MSE: square, then average', b: ['MSE = ((−100)² + (−400)² + 0²) / 3 = (10,000 + 160,000) / 3 = <b>56,667</b>.', 'Squaring makes big misses count much more: the ₹400 miss contributes 16 times as much as the ₹100 one.'],
      n: 'Its square root, about ₹238, is in rupees and easier to explain (RMSE, P1.08).',
      s: { mse: T('MSE = 56,667   (RMSE ≈ ₹238)', 3.0, 3.6, { z: 0, fs: 13, b: 1, c: 'coral' }) },
    },
    {
      t: 'Predicting a category: cross-entropy', b: ['For a photo that really is a saree, three models give p(saree) = <b>0.9</b>, <b>0.6</b> and <b>0.1</b>.', 'Cross-entropy: −ln 0.9 = <b>0.11</b>, −ln 0.6 = <b>0.51</b>, −ln 0.1 = <b>2.30</b>.'],
      n: 'Using MSE for categories works poorly: cross-entropy gives much stronger signals when the model is confidently wrong.',
      clear: true,
      s: bars('c', [0.11, 0.51, 2.30].map((v) => v * 1.2 + 0.1), { x: 0, y: 0, dx: 2.6, w: 1.4, d: 1.4, c: 'coral', labels: ['p = 0.9 → 0.11', 'p = 0.6 → 0.51', 'p = 0.1 → 2.30'] }),
    },
    {
      t: 'Match the loss to the business', b: ['Putting a <b>kurta under sarees</b> annoys shoppers. Putting a <b>knife under kids’ toys</b> is dangerous. Equal loss treats both mistakes the same.', 'Class weights (P1.17) make costly mistakes count more, so the model works harder to avoid them.'],
      n: 'Ask the business which mistakes are worst before choosing the loss.',
      clear: true,
      s: { a: Tl('kurta in sarees\ncost 1', 0, 0, { top: 1, c: 'amber', w: 3.6, d: 1.8, fs: 10.5 }), bb: Tl('knife in kids’ toys\ncost 20', 0, 2.6, { top: 1, c: 'coral', w: 3.6, d: 1.8, fs: 10.5 }), w: T('weighted loss = Σ weight × loss', 1.8, 4.8, { z: 0, fs: 13, b: 1, c: 'violet' }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Mean squared error', f: 'MSE = (1/n) Σᵢ (ŷᵢ − yᵢ)²' },
      { h: 'Cross-entropy (D.03)', f: 'CE = −(1/n) Σᵢ ln p(correct class of example i)' },
      { h: 'Weighted loss', f: 'L = (1/n) Σᵢ w_{class(i)} · lossᵢ' },
    ],
    example: {
      intro: 'Predictions ₹1,200, ₹4,500, ₹900; truth ₹1,300, ₹4,900, ₹900.',
      steps: ['Errors: −100, −400, 0.', 'Squares: 10,000, 160,000, 0; sum 170,000.', 'MSE = 170,000 / 3 = <b>56,667</b>.', 'RMSE = √56,667 ≈ <b>₹238</b>: a typical miss in rupees.'],
    },
  },
  code: {
    scratch: { why: 'MSE and cross-entropy by hand.', src: `from math import log, sqrt

pred, truth = [1200, 4500, 900], [1300, 4900, 900]
mse = sum((p - t) ** 2 for p, t in zip(pred, truth)) / len(pred)
print(f"MSE = {mse:,.0f}   RMSE = ₹{sqrt(mse):,.0f}")

for p in [0.9, 0.6, 0.1]:
    print(f"p(correct) = {p}: cross-entropy = {-log(p):.2f}")` },
    library: { why: 'Why cross-entropy beats MSE for categories: compare the gradients.', src: `import numpy as np

p = np.array([0.99, 0.9, 0.6, 0.1, 0.01])       # probability given to the correct class
z = np.log(p / (1 - p))                         # the score that produced it (sigmoid)

grad_ce = p - 1                                  # d(cross-entropy)/dz
grad_mse = 2 * (p - 1) * p * (1 - p)             # d((p - 1)^2)/dz
for pi, gc, gm in zip(p, grad_ce, grad_mse):
    print(f"p = {pi:4.2f}   CE gradient {gc:6.2f}   MSE gradient {gm:6.3f}")
print("When confidently wrong (p = 0.01), MSE barely pushes; cross-entropy pushes hard.")` },
    prod: { why: 'A weighted cross-entropy where dangerous mistakes cost more.', src: `import numpy as np

classes = ["sarees", "kurtas", "kids_toys", "kitchen_knives"]
weights = np.array([1.0, 1.0, 5.0, 5.0])          # safety-critical categories cost more

probs = np.array([[0.7, 0.2, 0.05, 0.05],
                  [0.1, 0.8, 0.05, 0.05],
                  [0.1, 0.1, 0.2, 0.6]])          # a toy predicted as a knife
labels = np.array([0, 1, 2])

per_example = -np.log(probs[np.arange(3), labels])
print("plain CE   :", round(float(per_example.mean()), 3))
print("weighted CE:", round(float((weights[labels] * per_example).sum() / weights[labels].sum()), 3))` },
  },
  industry: {
    when: ['Every training run starts by choosing the loss.', 'Changing the loss is often the fix when a model optimises the wrong behaviour.'],
    baseline: 'Cross-entropy for classification, MSE (or MAE if outliers matter) for regression; weights only when costs truly differ.',
    tools: ['torch.nn.CrossEntropyLoss (with weight=), MSELoss, L1Loss'],
    tradeoffs: ['MSE punishes outliers heavily; MAE is more robust but trains less smoothly.', 'Heavy class weights can make the model over-predict rare classes.'],
    failures: ['MSE on probabilities for classification: slow, weak learning.', 'A loss that ignores what the business actually measures.'],
    shopsense: 'The photo classifier trains with cross-entropy; safety-sensitive categories get higher weights so they are rarely confused.',
    interview: [
      ['Which loss for multi-class classification, and why?', 'Cross-entropy: it matches probabilistic outputs and gives strong gradients when the model is confidently wrong.'],
      ['How do you make some errors cost more?', 'Use class weights or a custom weighted loss.'],
    ],
  },
  quiz: [
    { q: 'Errors −100, −400, 0. MSE?', opts: ['166.7', '56,667', '170,000', '500'], a: 1, why: '170,000 / 3.' },
    { q: 'Loss for predicting a delivery time in hours?', opts: ['Cross-entropy', 'MSE or MAE', 'Softmax', 'Accuracy'], a: 1, why: 'It is a number.' },
    { q: 'p(correct) = 0.1. Cross-entropy ≈', opts: ['0.1', '0.9', '2.30', '0.01'], a: 2, why: '−ln 0.1.' },
    { q: 'Why does squaring matter in MSE?', opts: ['Makes it negative', 'Big misses count much more', 'Ignores outliers', 'No reason'], a: 1, why: 'A 4× bigger miss costs 16×.' },
    { q: 'How do you make dangerous mistakes cost more?', opts: ['Use accuracy', 'Class weights in the loss', 'More layers', 'A bigger batch'], a: 1, why: 'Weighted loss.' },
  ],
  exercise: {
    task: ['Write <code>mse(pred, truth)</code> and <code>cross_entropy(p_correct)</code> for a list of probabilities given to the correct class (average −ln p).'],
    starter: `from math import log


def mse(pred, truth):
    pass


def cross_entropy(p_correct):
    pass


print(mse([1200, 4500, 900], [1300, 4900, 900]))`,
    check: `assert abs(mse([1200, 4500, 900], [1300, 4900, 900]) - 170000 / 3) < 1e-9
assert abs(cross_entropy([0.9, 0.1]) - (-(log(0.9) + log(0.1)) / 2)) < 1e-12`,
    solution: `from math import log


def mse(pred, truth):
    return sum((p - t) ** 2 for p, t in zip(pred, truth)) / len(pred)


def cross_entropy(p_correct):
    return -sum(log(p) for p in p_correct) / len(p_correct)


print(mse([1200, 4500, 900], [1300, 4900, 900]), cross_entropy([0.9, 0.6, 0.1]))`,
    hint: 'Both are averages: sum the per-example losses and divide by how many there are.',
  },
};

// ===================================================================== P2.05
const VALLEY = [0, 1, 2, 3, 4, 5, 6].map((w) => (w - 3) ** 2);
const l05 = {
  id: 'p2-05', title: 'Gradient descent', time: '35 minutes',
  sub: 'Learning means repeatedly nudging the weights downhill on the loss. The size of each nudge, the learning rate, decides whether training is fast, slow or falls apart.',
  plain: 'Imagine standing on a hillside in thick fog, trying to reach the bottom of the valley. You cannot see far, but you can feel which way the ground slopes. So you take a step downhill, feel again, and repeat. That is gradient descent. The learning rate is your step size.',
  terms: [
    ['Gradient', 'The slope of the loss: which way is uphill, and how steep (D.02).'],
    ['Learning rate', 'How big a step to take each time. Too small is slow; too big overshoots.'],
    ['Step (update)', 'w ← w − learning rate × gradient.'],
    ['Converge', 'Settle at (or very near) the bottom.'],
    ['Mini-batch', 'A small random group of examples used to estimate the slope quickly.'],
  ],
  learn: ['Apply the update w ← w − η·gradient by hand', 'Explain what happens with learning rates that are too small or too large', 'Explain why training uses mini-batches'],
  legend: [[DATA, 'loss at w'], [GOOD, 'current position'], [SIGNAL, 'step'], [BAD, 'overshoot']],
  steps: [
    {
      t: 'The loss is a valley', b: ['Take one weight w and a simple loss <b>L(w) = (w − 3)²</b>. Bars show the loss for w = 0 to 6. The best weight is w = 3, where the loss is 0.', 'We start at <b>w = 0</b>, loss 9.'],
      n: 'Real networks have millions of weights, but the idea is the same in every direction.',
      s: mg(bars('v', VALLEY.map((v) => v / 3 + 0.08), { x: 0, y: 0, dx: 1.5, w: 1.0, d: 1.0, c: 'blue', labels: ['w=0', '1', '2', '3', '4', '5', '6'] }), { ball: O(0, 0, { z: 3.4, r: 0.32, c: 'green', hl: 1 }), lab: T('start: w = 0, loss 9', 4.5, 4.4, { z: 0, fs: 15, b: 1, c: 'green' }) }),
    },
    {
      t: 'Feel the slope, step downhill', b: ['The slope is L′(w) = 2(w − 3) = <b>−6</b> at w = 0. Negative slope means downhill is to the right.', 'With learning rate 0.1: w ← 0 − 0.1 × (−6) = <b>0.6</b>.'],
      n: 'Always step against the gradient: that is the "descent".',
      s: { ball: { x: 0.9, z: 1.92 }, lab: { t: 'step 1: w = 0.6, loss 5.76' } },
    },
    {
      t: 'Repeat: steps shrink as it flattens', b: ['Step 2: slope −4.8, w = 1.08. Step 3: w = 1.46. After 20 steps, <b>w ≈ 2.97</b>.', 'Steps get smaller automatically, because the slope gets smaller near the bottom.'],
      n: 'This is why a fixed learning rate can still settle down.',
      s: { ball: { x: 4.45, z: 0.1 }, lab: { t: 'after 20 steps: w ≈ 2.97' } },
    },
    {
      t: 'Learning rate too small, or too big', b: ['With <b>0.01</b>, after 20 steps w is only 1.0: far too slow.', 'With <b>1.1</b>, each step overshoots further: w goes 6.6, −1.3, 8.2… and the loss explodes.'],
      n: 'The learning rate is the first thing to tune in any training run.',
      warn: true,
      s: { ball: { x: 1.5, z: 1.4, c: 'amber' }, lab: { t: 'η = 0.01: slow   ·   η = 1.1: explodes', c: 'coral' } },
    },
    {
      t: 'Mini-batches: a quick, noisy slope', b: ['With 1 million photos, computing the exact slope uses every photo for every step: very slow.', 'Instead, estimate the slope from a <b>mini-batch</b> of, say, 32 photos. Each step is a little noisy but thousands of times cheaper. This is stochastic gradient descent (SGD).'],
      n: 'The noise even helps a little: it can shake the weights out of poor spots.',
      s: { ball: { x: 4.5, z: 0.1, c: 'green' }, lab: { t: 'each step uses a mini-batch of 32 photos', c: 'violet' } },
    },
  ],
  math: {
    blocks: [
      { h: 'The update rule', f: 'w ← w − η · ∂L/∂w        η = learning rate' },
      { h: 'For L(w) = (w − 3)²', f: '∂L/∂w = 2(w − 3)\nw ← w − η · 2(w − 3)' },
      { h: 'Mini-batch gradient', f: 'g ≈ (1/B) Σ_{i in batch} ∂Lᵢ/∂w        B = batch size' },
    ],
    example: {
      intro: 'Start at w = 0 with η = 0.1.',
      steps: ['Slope 2(0 − 3) = −6; w = 0 + 0.6 = <b>0.6</b>.', 'Slope 2(0.6 − 3) = −4.8; w = 0.6 + 0.48 = <b>1.08</b>.', 'Slope −3.84; w = 1.08 + 0.384 = <b>1.464</b>.', 'Each step closes 20% of the remaining gap: 3 − w shrinks 3 → 2.4 → 1.92 → 1.536.'],
    },
  },
  code: {
    scratch: { why: 'Gradient descent on (w − 3)² with three learning rates.', src: `def descend(lr, steps=20, w=0.0):
    path = [w]
    for _ in range(steps):
        w = w - lr * 2 * (w - 3)
        path.append(w)
    return path


for lr in [0.1, 0.01, 1.1]:
    p = descend(lr)
    print(f"lr={lr:<5} first steps {[round(x, 2) for x in p[:4]]}  after 20: {p[-1]:.3g}")` },
    library: { why: 'Mini-batch SGD fitting a line to 10,000 noisy points.', src: `import numpy as np

rng = np.random.default_rng(0)
x = rng.uniform(0, 10, 10_000)
y = 3.0 * x + 7.0 + rng.normal(0, 2, x.size)        # true slope 3, intercept 7

w, b, lr, batch = 0.0, 0.0, 0.01, 32
for step in range(3001):
    idx = rng.integers(0, x.size, batch)
    err = (w * x[idx] + b) - y[idx]
    w -= lr * 2 * np.mean(err * x[idx])
    b -= lr * 2 * np.mean(err)
    if step % 1000 == 0:
        print(f"step {step:4d}: w = {w:.2f}, b = {b:.2f}, batch MSE = {np.mean(err ** 2):.1f}")` },
    prod: { why: 'A tiny learning-rate sweep: the first experiment in any new training job.', src: `import numpy as np

rng = np.random.default_rng(1)
x = rng.uniform(0, 10, 5_000)
y = 3.0 * x + 7.0 + rng.normal(0, 2, x.size)


def train(lr: float, steps: int = 400) -> float:
    w = b = 0.0
    for _ in range(steps):
        idx = rng.integers(0, x.size, 64)
        err = (w * x[idx] + b) - y[idx]
        w -= lr * 2 * np.mean(err * x[idx]); b -= lr * 2 * np.mean(err)
        if not np.isfinite(w) or abs(w) > 1e6:
            return float("inf")
    return float(np.mean((w * x + b - y) ** 2))


for lr in [1e-4, 1e-3, 1e-2, 3e-2, 1e-1]:
    mse = train(lr)
    print(f"lr {lr:<7} final MSE {'diverged' if mse == float('inf') else round(mse, 2)}")` },
  },
  industry: {
    when: ['Every neural network is trained with a form of gradient descent.', 'The learning rate is the first hyperparameter to tune.'],
    baseline: 'Start with a known-good learning rate for your optimiser (P2.08), then sweep a few values around it on a small run.',
    tools: ['torch.optim.SGD, Adam, AdamW (P2.08)', 'Learning-rate finders (P2.21)'],
    tradeoffs: ['Bigger batches give smoother slopes and use hardware better but need more memory and sometimes a larger learning rate.'],
    failures: ['Loss becoming NaN: learning rate too high.', 'Loss barely moving: learning rate too low or a bug.', 'Not shuffling data, so mini-batches are not representative.'],
    shopsense: 'Training the photo classifier is thousands of mini-batch steps, each using 32 of Rohit’s and other sellers’ photos.',
    interview: [
      ['What happens if the learning rate is too high?', 'Updates overshoot the minimum and the loss oscillates or diverges, often to NaN.'],
      ['Why use mini-batches?', 'They estimate the gradient cheaply, allowing many more updates per second; the noise can also help generalisation.'],
    ],
  },
  quiz: [
    { q: 'L(w) = (w − 3)², w = 0, η = 0.1. Next w?', opts: ['−0.6', '0.6', '3', '0.3'], a: 1, why: '0 − 0.1 × (−6).' },
    { q: 'Gradient descent steps…', opts: ['Along the gradient', 'Against the gradient', 'Randomly', 'Only when loss rises'], a: 1, why: 'Downhill is opposite the slope.' },
    { q: 'Learning rate 1.1 on this loss…', opts: ['Converges fast', 'Diverges', 'Stays still', 'Reaches exactly 3'], a: 1, why: 'Each step overshoots further.' },
    { q: 'Why do steps shrink near the minimum with a fixed learning rate?', opts: ['The rate decays', 'The slope gets smaller', 'Batches shrink', 'They do not'], a: 1, why: 'Step = η × slope.' },
    { q: 'A mini-batch is…', opts: ['The whole dataset', 'A small random subset used for one update', 'One weight', 'A test set'], a: 1, why: 'Cheap, noisy gradient estimate.' },
  ],
  exercise: {
    task: ['Write <code>descend(lr, steps, w=0.0)</code> that runs gradient descent on L(w) = (w − 3)² and returns the final w.'],
    starter: `def descend(lr, steps, w=0.0):
    pass


print(descend(0.1, 3))`,
    check: `assert abs(descend(0.1, 1) - 0.6) < 1e-12
assert abs(descend(0.1, 3) - 1.464) < 1e-9
assert abs(descend(0.1, 200) - 3) < 1e-6`,
    solution: `def descend(lr, steps, w=0.0):
    for _ in range(steps):
        w = w - lr * 2 * (w - 3)
    return w


print(descend(0.1, 3), descend(0.1, 200))`,
    hint: 'The slope is 2(w − 3); update w ← w − lr × slope inside a loop.',
  },
};

// ===================================================================== P2.06
const l06 = {
  id: 'p2-06', title: 'Backpropagation', time: '40 minutes',
  sub: 'Gradient descent needs the slope for every weight. Backpropagation computes all of them in one backward sweep, by passing blame from the loss back through each layer.',
  plain: 'When the team misses a target, a good manager traces back who contributed how much. Backpropagation does that for a network: it starts at the error and passes "blame" backwards, layer by layer, so every weight learns how much it contributed and which way to change.',
  terms: [
    ['Forward pass', 'Compute the prediction from the inputs, left to right.'],
    ['Backward pass', 'Compute gradients from the loss, right to left.'],
    ['Local gradient', 'How one step’s output changes with its input, for example ReLU′ = 1 or 0.'],
    ['Chain rule', 'Multiply local gradients along the path (P0.15, D.02).'],
    ['Autograd', 'The part of PyTorch that does backpropagation for you (P2.11).'],
  ],
  learn: ['Run a forward and backward pass by hand on a tiny network', 'Explain how the chain rule passes blame from layer to layer', 'Check backpropagation against a numerical gradient'],
  legend: [[DATA, 'input'], [GOOD, 'forward value'], [BAD, 'gradient (blame)'], [MODEL, 'weight']],
  steps: [
    {
      t: 'A tiny network', b: ['Input <b>x = 2</b>. Hidden: <b>h = ReLU(w₁ · x)</b> with w₁ = 0.5. Output: <b>y = w₂ · h</b> with w₂ = 1.5. Target <b>t = 3</b>.', 'Loss L = ½(y − t)².'],
      n: 'Two weights, one path. Big networks repeat this pattern millions of times.',
      s: { x: Tl('x = 2', 0, 0, { top: 1, c: 'blue', w: 1.6, d: 1.0, fs: 11 }), h: B('h', 3.4, 0, { c: 'violet', w: 1.2, d: 1.2, h: 0.8, fs: 12 }), y: B('y', 6.8, 0, { c: 'violet', w: 1.2, d: 1.2, h: 0.8, fs: 12 }), ls: B('loss', 10.2, 0, { c: 'slate', w: 1.4, d: 1.2, h: 0.6, fs: 11 }) },
      l: { a: L('x', 'h', { flow: 1, t: 'w₁ = 0.5' }), b: L('h', 'y', { flow: 1, t: 'w₂ = 1.5' }), c: L('y', 'ls', { flow: 1, t: 't = 3' }) },
    },
    {
      t: 'Forward pass', b: ['h = ReLU(0.5 × 2) = <b>1</b>. y = 1.5 × 1 = <b>1.5</b>. Loss = ½(1.5 − 3)² = <b>1.125</b>.', 'The prediction is too low.'],
      n: 'Green values flow left to right.',
      s: { h: { t: 'h = 1', c: 'green' }, y: { t: 'y = 1.5', c: 'green' }, ls: { t: 'L = 1.125', c: 'coral' } },
    },
    {
      t: 'Backward: start at the loss', b: ['∂L/∂y = y − t = <b>−1.5</b> (D.02): increasing y would lower the loss.', 'Blame for w₂: ∂L/∂w₂ = ∂L/∂y × h = −1.5 × 1 = <b>−1.5</b>.'],
      n: 'Coral values flow right to left.',
      s: { gy: T('∂L/∂y = −1.5', 8.5, 1.9, { z: 0, fs: 12.5, b: 1, c: 'coral' }), gw2: T('∂L/∂w₂ = −1.5', 5.1, -1.9, { z: 0, fs: 12.5, b: 1, c: 'coral' }) },
      l: { r1: L('ls', 'y', { c: 'coral', flow: 1 }) },
    },
    {
      t: 'Pass blame to the hidden layer', b: ['Blame for h: ∂L/∂h = ∂L/∂y × w₂ = −1.5 × 1.5 = <b>−2.25</b>.', 'Through ReLU: its input was positive, so ReLU passes the gradient unchanged (local gradient 1).'],
      n: 'Each step multiplies by its local gradient: that is the chain rule.',
      s: { gh: T('∂L/∂h = −2.25', 5.1, 1.9, { z: 0, fs: 12.5, b: 1, c: 'coral' }) },
      l: { r2: L('y', 'h', { c: 'coral', flow: 1 }) },
    },
    {
      t: 'Blame for the first weight, then update', b: ['∂L/∂w₁ = ∂L/∂h × ReLU′ × x = −2.25 × 1 × 2 = <b>−4.5</b>.', 'Update with learning rate 0.1: w₁ = 0.5 + 0.45 = <b>0.95</b>, w₂ = 1.5 + 0.15 = <b>1.65</b>. New prediction: 1.65 × ReLU(1.9) = 3.14, much closer to 3.'],
      n: 'One forward pass, one backward pass, every gradient. Then gradient descent (P2.05) takes the step.',
      s: { gw1: T('∂L/∂w₁ = −4.5', 1.7, -1.9, { z: 0, fs: 12.5, b: 1, c: 'coral' }), upd: T('after one update: y = 3.14 (target 3)', 5.1, 4.0, { z: 0, fs: 13, b: 1, c: 'green' }) },
      l: { r3: L('h', 'x', { c: 'coral', flow: 1 }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Forward', f: 'z = w₁x    h = ReLU(z)    y = w₂h    L = ½(y − t)²' },
      { h: 'Backward (chain rule, right to left)', f: '∂L/∂y = y − t\n∂L/∂w₂ = ∂L/∂y · h\n∂L/∂h = ∂L/∂y · w₂\n∂L/∂z = ∂L/∂h · ReLU′(z)\n∂L/∂w₁ = ∂L/∂z · x' },
      { h: 'Why it is efficient', f: 'one backward pass ≈ the cost of one or two forward passes, for all weights at once' },
    ],
    example: {
      intro: 'x = 2, w₁ = 0.5, w₂ = 1.5, t = 3.',
      steps: ['Forward: z = 1, h = 1, y = 1.5, L = 1.125.', '∂L/∂y = −1.5; ∂L/∂w₂ = −1.5 × 1 = <b>−1.5</b>.', '∂L/∂h = −1.5 × 1.5 = −2.25; ReLU′(1) = 1; ∂L/∂w₁ = −2.25 × 2 = <b>−4.5</b>.', 'With η = 0.1: w₁ = 0.95, w₂ = 1.65; new y = 1.65 × 1.9 = <b>3.135</b>.'],
    },
  },
  code: {
    scratch: { why: 'Forward, backward and one update for the tiny network, by hand.', src: `x, t = 2.0, 3.0
w1, w2, lr = 0.5, 1.5, 0.1

for step in range(3):
    z = w1 * x
    h = max(0.0, z)
    y = w2 * h
    loss = 0.5 * (y - t) ** 2
    dy = y - t
    dw2 = dy * h
    dh = dy * w2
    dz = dh * (1.0 if z > 0 else 0.0)
    dw1 = dz * x
    print(f"step {step}: y = {y:.3f}  loss = {loss:.4f}  dw1 = {dw1:.3f}  dw2 = {dw2:.3f}")
    w1 -= lr * dw1
    w2 -= lr * dw2` },
    library: { why: 'Backpropagation for a two-layer network in NumPy, checked numerically.', src: `import numpy as np

rng = np.random.default_rng(0)
X = rng.normal(size=(16, 3)); T = rng.normal(size=(16, 1))
W1 = rng.normal(size=(3, 4)) * 0.5; W2 = rng.normal(size=(4, 1)) * 0.5


def forward(W1, W2):
    Z = X @ W1; H = np.maximum(0, Z); Y = H @ W2
    return Z, H, Y, 0.5 * np.mean((Y - T) ** 2)


Z, H, Y, L = forward(W1, W2)
dY = (Y - T) / len(X)
dW2 = H.T @ dY
dH = dY @ W2.T
dZ = dH * (Z > 0)
dW1 = X.T @ dZ

eps, i, j = 1e-6, 1, 2
Wp = W1.copy(); Wp[i, j] += eps
Wm = W1.copy(); Wm[i, j] -= eps
num = (forward(Wp, W2)[3] - forward(Wm, W2)[3]) / (2 * eps)
print(f"loss {L:.4f}; dW1[{i},{j}] backprop {dW1[i, j]:.6f} vs numerical {num:.6f}")` },
    prod: { why: 'A miniature autograd: each value remembers how to pass blame back, the idea behind PyTorch.', src: `class Value:
    def __init__(self, data, parents=(), backward=lambda: None):
        self.data, self.grad, self._parents, self._backward = data, 0.0, parents, backward

    def __mul__(self, other):
        out = Value(self.data * other.data, (self, other))
        def back():
            self.grad += other.data * out.grad
            other.grad += self.data * out.grad
        out._backward = back
        return out

    def relu(self):
        out = Value(max(0.0, self.data), (self,))
        def back():
            self.grad += (1.0 if self.data > 0 else 0.0) * out.grad
        out._backward = back
        return out

    def backward(self):
        order, seen = [], set()
        def visit(v):
            if v not in seen:
                seen.add(v)
                for p in v._parents:
                    visit(p)
                order.append(v)
        visit(self)
        self.grad = 1.0
        for v in reversed(order):
            v._backward()


x, w1, w2 = Value(2.0), Value(0.5), Value(1.5)
y = w2 * (w1 * x).relu()
loss_grad = y.data - 3.0                 # dL/dy for L = 0.5 (y - 3)^2
y.backward()
print("dy/dw1 =", w1.grad, " dy/dw2 =", w2.grad)
print("dL/dw1 =", loss_grad * w1.grad, " dL/dw2 =", loss_grad * w2.grad)` },
  },
  industry: {
    when: ['Every training step of every neural network.', 'Debugging: zero, exploding or NaN gradients usually point to one specific layer.'],
    baseline: 'Let autograd compute gradients (P2.11), but know what it does so you can debug it.',
    tools: ['PyTorch autograd, loss.backward()', 'torch.autograd.gradcheck', 'micrograd (Andrej Karpathy’s teaching library)'],
    tradeoffs: ['Backpropagation stores forward values for the backward pass, which costs memory; gradient checkpointing trades compute for memory.'],
    failures: ['Vanishing gradients through many sigmoids (P2.03).', 'Exploding gradients in deep or recurrent networks (P2.20).', 'Forgetting to reset gradients between steps, so they accumulate.'],
    shopsense: 'Each of Meena’s corrections becomes a training example; backpropagation turns the mistake into small changes to millions of weights.',
    interview: [
      ['Explain backpropagation in one sentence.', 'It applies the chain rule from the loss backwards through the network to compute every parameter’s gradient in one pass.'],
      ['Why do we store activations during the forward pass?', 'The backward pass needs them to compute local gradients, for example h for ∂L/∂w₂.'],
    ],
  },
  quiz: [
    { q: 'x = 2, w₁ = 0.5, w₂ = 1.5. What is y?', opts: ['1', '1.5', '3', '0.75'], a: 1, why: 'h = 1, y = 1.5 × 1.' },
    { q: 'With t = 3, ∂L/∂y = y − t equals…', opts: ['1.5', '−1.5', '4.5', '0'], a: 1, why: '1.5 − 3.' },
    { q: '∂L/∂w₂ = ∂L/∂y × h =', opts: ['−1.5', '−2.25', '1.5', '−4.5'], a: 0, why: '−1.5 × 1.' },
    { q: 'The gradient through ReLU when its input is negative is…', opts: ['1', '0', 'The input', '−1'], a: 1, why: 'ReLU is flat there.' },
    { q: 'Backpropagation computes gradients…', opts: ['One weight at a time with nudging', 'For all weights in one backward pass', 'Only for the last layer', 'Randomly'], a: 1, why: 'That is why it is efficient.' },
  ],
  exercise: {
    task: ['Write <code>backprop(x, w1, w2, t)</code> for h = ReLU(w1·x), y = w2·h, L = ½(y − t)². Return <code>(loss, dw1, dw2)</code>.'],
    starter: `def backprop(x, w1, w2, t):
    pass


print(backprop(2.0, 0.5, 1.5, 3.0))`,
    check: `loss, dw1, dw2 = backprop(2.0, 0.5, 1.5, 3.0)
assert abs(loss - 1.125) < 1e-12 and abs(dw1 + 4.5) < 1e-12 and abs(dw2 + 1.5) < 1e-12
assert backprop(2.0, -0.5, 1.5, 3.0)[1] == 0`,
    solution: `def backprop(x, w1, w2, t):
    z = w1 * x
    h = max(0.0, z)
    y = w2 * h
    dy = y - t
    dw2 = dy * h
    dz = dy * w2 * (1.0 if z > 0 else 0.0)
    return 0.5 * dy ** 2, dz * x, dw2


print(backprop(2.0, 0.5, 1.5, 3.0))`,
    hint: 'Do the forward pass first and keep z and h; then multiply local gradients from the loss backwards.',
  },
};

export default [l01, l02, l03, l04, l05, l06];
