import { B, Tl, O, T, Z, L, row, bars, mg } from '../kit.js';

const DATA = '#c4cdfb', GOOD = '#c1e4b1', BAD = '#ffc4b1', SIGNAL = '#fddf98', MODEL = '#d9cafb';

// ===================================================================== D.01
const d01 = {
  id: 'd-01', title: 'Tensors and shapes', time: '30 minutes',
  sub: 'Every photo, every batch and every layer in deep learning is a tensor: a box of numbers with a shape. Reading shapes is the first skill you need.',
  plain: 'A tensor is just numbers arranged in a box. One number, a row of numbers, a grid of numbers, a stack of grids: the only thing that changes is how many directions the box has. Rohit’s photo is a stack of three colour grids, and 32 photos together make one bigger box.',
  terms: [
    ['Tensor', 'Numbers arranged in a box with one or more directions (axes). A list is a 1-D tensor, a grid is 2-D.'],
    ['Shape', 'How many numbers sit along each direction, written like (3, 224, 224).'],
    ['Axis', 'One direction of the box. Axis 0 is the first number in the shape.'],
    ['Channel', 'One colour layer of a photo: red, green or blue.'],
    ['Batch', 'A group of examples processed together, such as 32 photos at once.'],
  ],
  learn: ['Describe scalars, vectors, matrices and higher tensors by their shape', 'Read an image batch as (batch, channels, height, width) and count its numbers', 'Reshape, flatten and broadcast without mixing up axes'],
  legend: [[DATA, 'numbers'], [SIGNAL, 'shape'], [GOOD, 'result'], [MODEL, 'batch']],
  steps: [
    {
      t: 'One number', b: ['One pixel’s red value is a single number between 0 and 255, for example 212. A single number is a <b>scalar</b>. Its shape is empty: <code>()</code>.'],
      n: 'Start tiny. Everything else is built from single numbers like this.',
      s: { p0: B('212', 0, 0, { c: 'blue', w: 1.0, d: 1.0, h: 0.5, fs: 12 }), sh: T('shape ()', 0, 1.6, { z: 0, fs: 13, b: 1, c: 'amber' }) },
    },
    {
      t: 'A row of numbers', b: ['A row of 4 pixel values is a <b>vector</b>. Its shape is <code>(4,)</code>: four numbers along one direction.'],
      n: 'One direction means one number in the shape.',
      clear: true,
      s: mg(row('v', ['212', '198', '37', '205'], { x: 0, y: 0, dx: 1.4, c: 'blue', w: 1.2, d: 1.0, top: 1, fs: 11 }), { sh: T('shape (4,)', 2.1, 1.9, { z: 0, fs: 13, b: 1, c: 'amber' }) }),
    },
    {
      t: 'A grid of numbers', b: ['A small black-and-white image of 3 rows and 4 columns is a <b>matrix</b>, shape <code>(3, 4)</code>. Real photos are 224 × 224.'],
      n: 'Two directions: rows, then columns.',
      clear: true,
      s: (() => { const o = {}; const v = [[212, 198, 37, 205], [41, 188, 19, 220], [176, 33, 201, 45]]; v.forEach((r, i) => r.forEach((x, j) => { o[`g${i}${j}`] = Tl(String(x), j * 1.3, i * 1.3, { top: 1, c: 'blue', w: 1.1, d: 1.1, fs: 10.5 }); })); o.sh = T('shape (3, 4): rows, columns', 2.0, 5.4, { z: 0, fs: 13, b: 1, c: 'amber' }); return o; })(),
    },
    {
      t: 'A colour photo: three grids', b: ['A colour photo has three grids stacked: red, green and blue <b>channels</b>. Rohit’s photo is <code>(3, 224, 224)</code> = 150,528 numbers, the same number you saw in the story.'],
      n: 'PyTorch puts channels first: (channels, height, width).',
      clear: true,
      s: { r: Tl('red\n224 × 224', 0, 0, { top: 1, c: 'coral', w: 2.4, d: 2.4, fs: 11 }), g: Tl('green\n224 × 224', 3.0, 0, { top: 1, c: 'green', w: 2.4, d: 2.4, fs: 11 }), bl: Tl('blue\n224 × 224', 6.0, 0, { top: 1, c: 'blue', w: 2.4, d: 2.4, fs: 11 }), sh: T('shape (3, 224, 224)', 6.0, 3.1, { z: 0, fs: 13, b: 1, c: 'amber' }) },
    },
    {
      t: 'A batch of photos', b: ['Training looks at many photos at once. 32 photos make a <b>batch</b> with shape <code>(32, 3, 224, 224)</code>: almost 4.8 million numbers.', 'Most deep learning bugs are shape bugs. Always print the shape.'],
      n: 'Four directions: which photo, which colour, which row, which column.',
      clear: true,
      s: { ...Object.fromEntries(Array.from({ length: 5 }, (_, i) => [`ph${i}`, B(i === 4 ? '… ×32' : '', i * 1.0, -i * 1.0, { c: 'violet', w: 2.0, d: 2.0, h: 0.3, fs: 10.5 })])), sh: T('shape (32, 3, 224, 224)', 2.6, 3.2, { z: 0, fs: 13, b: 1, c: 'amber' }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Counting numbers in a tensor', f: 'size = product of the shape\n(32, 3, 224, 224) → 32 × 3 × 224 × 224 = 4,816,896', p: 'Memory = size × bytes per number. float32 uses 4 bytes, so this batch needs about 19.3 MB.' },
      { h: 'Reshape and flatten', f: 'reshape keeps the numbers and their order, only the shape changes\n(32, 3, 224, 224) → (32, 150528)    with x.reshape(32, -1)', p: '<code>-1</code> means "work this number out for me".' },
      { h: 'Broadcasting (from P0.03)', f: 'x: (32, 3, 224, 224)   mean: (1, 3, 1, 1)\nx − mean subtracts each channel’s mean from every pixel of that channel', p: 'Sizes are compared from the right; a size of 1 stretches to match.' },
    ],
    example: {
      intro: 'How big is one training batch of Rohit’s photos?',
      steps: ['Shape (32, 3, 224, 224).', '32 × 3 = 96; 224 × 224 = 50,176; 96 × 50,176 = <b>4,816,896</b> numbers.', 'At 4 bytes each: 19,267,584 bytes ≈ <b>19.3 MB</b>.', 'With batch size 256 it is 8 times bigger, about 154 MB: one reason large batches need a GPU with more memory.'],
    },
  },
  code: {
    scratch: { why: 'Shapes with plain Python lists, to see the idea without any library.', src: `pixel = 212                                   # scalar
row = [212, 198, 37, 205]                     # vector
grid = [[212, 198, 37, 205],
        [41, 188, 19, 220],
        [176, 33, 201, 45]]                   # matrix


def shape(x):
    """Walk down the first element until we reach a plain number."""
    dims = []
    while isinstance(x, list):
        dims.append(len(x))
        x = x[0]
    return tuple(dims)


print(shape(pixel), shape(row), shape(grid))
photo = [grid, grid, grid]                    # 3 channels
batch = [photo] * 32
print("photo:", shape(photo), " batch:", shape(batch))` },
    library: { why: 'The same in NumPy: shapes, slicing, flattening and per-channel normalising.', src: `import numpy as np

rng = np.random.default_rng(0)
batch = rng.integers(0, 256, size=(32, 3, 224, 224)).astype(np.float32)
print("batch shape:", batch.shape, "numbers:", batch.size, f"memory: {batch.nbytes / 1e6:.1f} MB")
print("one photo:", batch[0].shape, " one channel:", batch[0, 0].shape)

flat = batch.reshape(32, -1)
print("flattened:", flat.shape)

mean = batch.mean(axis=(0, 2, 3), keepdims=True)       # one mean per channel
std = batch.std(axis=(0, 2, 3), keepdims=True)
normalised = (batch - mean) / std                       # broadcasting
print("channel mean shape:", mean.shape, " normalised mean ≈", abs(round(float(normalised.mean()), 4)))` },
    prod: { why: 'A shape check that fails early with a clear message, used before feeding a model.', src: `import numpy as np


def check_image_batch(x: np.ndarray, size: int = 224) -> None:
    """Raise a clear error unless x is (batch, 3, size, size) float32."""
    if x.ndim != 4:
        raise ValueError(f"expected 4 axes (batch, channels, height, width), got shape {x.shape}")
    b, c, h, w = x.shape
    if c != 3:
        raise ValueError(f"expected 3 colour channels first, got {c} (is the batch channels-last?)")
    if (h, w) != (size, size):
        raise ValueError(f"expected {size}x{size} images, got {h}x{w}; resize first")
    if x.dtype != np.float32:
        raise ValueError(f"expected float32, got {x.dtype}")


good = np.zeros((8, 3, 224, 224), dtype=np.float32)
check_image_batch(good)
print("ok:", good.shape)
for bad in [np.zeros((8, 224, 224, 3), np.float32), np.zeros((3, 224, 224), np.float32)]:
    try:
        check_image_batch(bad)
    except ValueError as err:
        print("rejected:", err)` },
  },
  industry: {
    when: ['Every deep learning program: data loaders, models and outputs all pass tensors around.', 'Debugging: most crashes in training code are shape mismatches.'],
    baseline: 'Print shapes at every step of a new pipeline, and write them as comments next to the code.',
    tools: ['NumPy arrays', 'PyTorch tensors (P2.11): same ideas, can run on a GPU', 'einops for readable reshapes'],
    tradeoffs: ['Channels-first (PyTorch) vs channels-last (TensorFlow, images on disk): convert once, in one place.', 'Bigger batches use the hardware better but need more memory.'],
    failures: ['Feeding a channels-last image to a channels-first model: it runs, but learns nonsense.', 'Flattening across the batch axis, mixing different photos together.', 'Running out of GPU memory because a batch is larger than expected.'],
    shopsense: 'Every photo Rohit uploads becomes a (3, 224, 224) tensor; the project’s data pipeline (P2.12) checks the shape before training or scoring.',
    interview: [
      ['What is the shape of a batch of 16 RGB images of 128×128 in PyTorch?', '(16, 3, 128, 128): batch, channels, height, width.'],
      ['What does reshape(32, -1) do?', 'Keeps 32 rows and flattens everything else into one axis, working out the length automatically.'],
    ],
  },
  quiz: [
    { q: 'What is the shape of one 224×224 colour photo in PyTorch order?', opts: ['(224, 224)', '(3, 224, 224)', '(224, 224, 3, 1)', '(150528, 3)'], a: 1, why: 'Channels first, then height and width.' },
    { q: 'How many numbers are in a tensor of shape (2, 3, 4)?', opts: ['9', '24', '12', '234'], a: 1, why: '2 × 3 × 4.' },
    { q: 'A float32 batch of shape (32, 3, 224, 224) uses about…', opts: ['19 KB', '19 MB', '1.9 GB', '150 KB'], a: 1, why: '4,816,896 numbers × 4 bytes.' },
    { q: 'x.reshape(32, -1) on shape (32, 3, 224, 224) gives…', opts: ['(32, 3)', '(32, 150528)', '(150528, 32)', 'an error'], a: 1, why: '3 × 224 × 224 = 150,528.' },
    { q: 'To subtract a per-channel mean from a (32, 3, 224, 224) batch, the mean should have shape…', opts: ['(32,)', '(1, 3, 1, 1)', '(224, 224)', '(3, 224)'], a: 1, why: 'Size-1 axes stretch by broadcasting.' },
  ],
  exercise: {
    task: ['Write <code>tensor_size(shape)</code> returning how many numbers a tensor holds, and <code>megabytes(shape, bytes_per=4)</code> returning its memory in MB (1 MB = 1,000,000 bytes).'],
    starter: `def tensor_size(shape):
    pass


def megabytes(shape, bytes_per=4):
    pass


print(tensor_size((32, 3, 224, 224)), megabytes((32, 3, 224, 224)))`,
    check: `assert tensor_size((2, 3, 4)) == 24
assert tensor_size((32, 3, 224, 224)) == 4816896
assert abs(megabytes((32, 3, 224, 224)) - 19.267584) < 1e-9
assert abs(megabytes((10,), bytes_per=8) - 0.00008) < 1e-12`,
    solution: `def tensor_size(shape):
    n = 1
    for s in shape:
        n *= s
    return n


def megabytes(shape, bytes_per=4):
    return tensor_size(shape) * bytes_per / 1_000_000


print(tensor_size((32, 3, 224, 224)), megabytes((32, 3, 224, 224)))`,
    hint: 'Multiply all the numbers in the shape together, then multiply by the bytes per number.',
  },
};

// ===================================================================== D.02
const d02 = {
  id: 'd-02', title: 'Gradients of whole layers', time: '35 minutes',
  sub: 'A network layer is y = Wx + b. To learn, it needs to know how the error changes when each weight changes. This lesson works that out by hand, for a whole layer at once.',
  plain: 'A gradient answers one question: "if I nudge this number a little, does the error go up or down, and by how much?" For a layer, we ask that question for every weight at once, and the answers form a grid of the same shape as the weights.',
  terms: [
    ['Layer', 'A step that turns inputs x into outputs y with y = Wx + b.'],
    ['Weight matrix W', 'The grid of numbers a layer learns. One row per output, one column per input.'],
    ['Bias b', 'An extra number added to each output, also learned.'],
    ['Loss', 'One number that measures how wrong the outputs are. Lower is better.'],
    ['Gradient', 'How much the loss changes when a number is nudged. Same shape as that number.'],
    ['Chain rule', 'Multiply the small effects along a path (P0.15). Backpropagation is the chain rule, applied layer by layer.'],
  ],
  learn: ['Compute a layer’s output y = Wx + b by hand', 'Derive the gradients for W, b and x from the gradient of the output', 'Check gradients numerically by nudging a weight'],
  legend: [[DATA, 'input'], [MODEL, 'weights'], [GOOD, 'forward value'], [BAD, 'gradient (blame)']],
  steps: [
    {
      t: 'A layer turns 2 inputs into 2 outputs', b: ['Inputs <b>x = [1, 2]</b>. Weights <b>W = [[0.5, −1], [1, 0]]</b>, bias <b>b = [0, 1]</b>.', 'Each output is a weighted sum of all inputs plus its bias.'],
      n: 'Row i of W holds the weights for output i.',
      s: { x0: Tl('x₁ = 1', 0, 0, { top: 1, c: 'blue', w: 1.6, d: 1.0, fs: 11 }), x1: Tl('x₂ = 2', 0, 2.6, { top: 1, c: 'blue', w: 1.6, d: 1.0, fs: 11 }), W: B('W, b', 3.6, 1.3, { c: 'violet', w: 1.8, d: 2.6, h: 0.7, fs: 11 }), y0: Tl('y₁', 7.2, 0, { top: 1, c: 'slate', w: 1.6, d: 1.0, fs: 11 }), y1: Tl('y₂', 7.2, 2.6, { top: 1, c: 'slate', w: 1.6, d: 1.0, fs: 11 }) },
      l: { a: L('x0', 'W', { flow: 1 }), b: L('x1', 'W', { flow: 1 }), c: L('W', 'y0', { flow: 1 }), d: L('W', 'y1', { flow: 1 }) },
    },
    {
      t: 'Forward: compute the outputs', b: ['y₁ = 0.5×1 + (−1)×2 + 0 = <b>−1.5</b>', 'y₂ = 1×1 + 0×2 + 1 = <b>2</b>'],
      n: 'Green numbers flow forward, left to right.',
      s: { y0: { t: 'y₁ = −1.5', c: 'green' }, y1: { t: 'y₂ = 2', c: 'green' } },
    },
    {
      t: 'How wrong? The loss', b: ['The targets are <b>t = [0, 2]</b>. Loss = ½ × ((−1.5 − 0)² + (2 − 2)²) = <b>1.125</b>.', 'The gradient of this loss with respect to each output is simply <b>y − t</b> = [−1.5, 0].'],
      n: 'y₂ is already right, so its gradient is 0: nothing to fix there.',
      s: { ls: B('loss 1.125', 10.6, 1.3, { c: 'coral', w: 1.8, d: 1.4, h: 0.6, fs: 10.5 }), g0: T('∂L/∂y₁ = −1.5', 9.0, -1.0, { z: 0.2, fs: 12, b: 1, c: 'coral' }), g1: T('∂L/∂y₂ = 0', 9.0, 3.8, { z: 0.2, fs: 12, b: 1, c: 'coral' }) },
      l: { e: L('y0', 'ls', { c: 'muted' }), f: L('y1', 'ls', { c: 'muted' }) },
    },
    {
      t: 'Backward: blame for each weight', b: ['A weight’s gradient = (gradient of its output) × (its input). In matrix form: <b>∂L/∂W = (y − t) xᵀ</b> = [[−1.5, −3], [0, 0]].', 'Only the first row has blame, because only y₁ was wrong.'],
      n: 'Coral arrows flow backwards: from the loss to the weights.',
      s: { W: { c: 'coral', t: '∂W' }, gW: T('∂L/∂W = [[−1.5, −3], [0, 0]]', 3.0, 4.6, { z: 0, fs: 12.5, b: 1, c: 'coral' }) },
      l: { r0: L('y0', 'W', { c: 'coral', flow: 1 }) },
    },
    {
      t: 'Blame for the inputs, too', b: ['To keep going back through earlier layers, we also need the gradient for x: <b>∂L/∂x = Wᵀ (y − t)</b> = [−0.75, 1.5].', 'This is backpropagation: each layer turns "blame for my outputs" into "blame for my weights" and "blame for my inputs".'],
      n: 'The input gradient is passed to the previous layer, which repeats the same step.',
      s: { x0: { t: '∂x₁ = −0.75', c: 'coral' }, x1: { t: '∂x₂ = 1.5', c: 'coral' } },
      l: { r1: L('W', 'x0', { c: 'coral', flow: 1 }), r2: L('W', 'x1', { c: 'coral', flow: 1 }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Forward', f: 'y = W x + b        L = ½ ‖y − t‖²' },
      { h: 'Backward (the three gradients every layer needs)', f: 'g = ∂L/∂y = y − t\n∂L/∂W = g xᵀ        (outer product: same shape as W)\n∂L/∂b = g\n∂L/∂x = Wᵀ g        (sent back to the previous layer)' },
      { h: 'Numerical check', f: '∂L/∂w ≈ (L(w + ε) − L(w − ε)) / 2ε     with ε ≈ 10⁻⁵', p: 'Slow, but a reliable way to test hand-written gradients.' },
    ],
    example: {
      intro: 'x = [1, 2], W = [[0.5, −1], [1, 0]], b = [0, 1], t = [0, 2].',
      steps: ['Forward: y = [−1.5, 2]; loss = ½(2.25 + 0) = <b>1.125</b>.', 'g = y − t = [−1.5, 0].', '∂L/∂W = g xᵀ = [[−1.5×1, −1.5×2], [0, 0]] = <b>[[−1.5, −3], [0, 0]]</b>; ∂L/∂b = [−1.5, 0].', '∂L/∂x = Wᵀ g = [0.5×(−1.5) + 1×0, (−1)×(−1.5) + 0×0] = <b>[−0.75, 1.5]</b>.'],
    },
  },
  code: {
    scratch: { why: 'The forward pass, the three gradients and a numerical check, with plain Python.', src: `x = [1.0, 2.0]
W = [[0.5, -1.0], [1.0, 0.0]]
b = [0.0, 1.0]
t = [0.0, 2.0]


def forward(W, b):
    y = [sum(W[i][j] * x[j] for j in range(2)) + b[i] for i in range(2)]
    loss = 0.5 * sum((y[i] - t[i]) ** 2 for i in range(2))
    return y, loss


y, loss = forward(W, b)
g = [y[i] - t[i] for i in range(2)]
dW = [[g[i] * x[j] for j in range(2)] for i in range(2)]
dx = [sum(W[i][j] * g[i] for i in range(2)) for j in range(2)]
print("y =", y, " loss =", loss)
print("dW =", dW, " db =", g, " dx =", dx)

eps = 1e-5                                     # nudge one weight and watch the loss
W[0][1] += eps; _, up = forward(W, b)
W[0][1] -= 2 * eps; _, down = forward(W, b)
W[0][1] += eps
print("numerical dW[0][1] =", round((up - down) / (2 * eps), 6))` },
    library: { why: 'The same in NumPy, for a batch of inputs at once.', src: `import numpy as np

rng = np.random.default_rng(0)
X = rng.normal(size=(5, 4))          # 5 examples, 4 inputs each
T = rng.normal(size=(5, 3))          # 3 outputs each
W = rng.normal(size=(3, 4)) * 0.1
b = np.zeros(3)


def loss_fn(W, b):
    Y = X @ W.T + b
    return 0.5 * np.sum((Y - T) ** 2), Y


L, Y = loss_fn(W, b)
G = Y - T                            # (5, 3)
dW = G.T @ X                         # (3, 4): sums the outer products over the batch
db = G.sum(axis=0)
dX = G @ W                           # (5, 4): sent to the previous layer
print("shapes:", dW.shape, db.shape, dX.shape)

num = np.zeros_like(W)
for i in range(3):
    for j in range(4):
        Wp, Wm = W.copy(), W.copy()
        Wp[i, j] += 1e-5; Wm[i, j] -= 1e-5
        num[i, j] = (loss_fn(Wp, b)[0] - loss_fn(Wm, b)[0]) / 2e-5
print("max difference, analytic vs numerical:", f"{np.abs(num - dW).max():.2e}")` },
    prod: { why: 'A reusable gradient checker, the tool used to test every hand-written layer.', src: `import numpy as np


def grad_check(f, param: np.ndarray, analytic: np.ndarray, eps: float = 1e-5) -> float:
    """Return the largest relative error between analytic and numerical gradients of f()."""
    num = np.zeros_like(param)
    it = np.nditer(param, flags=["multi_index"])
    for _ in it:
        idx = it.multi_index
        old = param[idx]
        param[idx] = old + eps; up = f()
        param[idx] = old - eps; down = f()
        param[idx] = old
        num[idx] = (up - down) / (2 * eps)
    return float(np.max(np.abs(num - analytic) / np.maximum(1e-8, np.abs(num) + np.abs(analytic))))


rng = np.random.default_rng(1)
X, T = rng.normal(size=(8, 6)), rng.normal(size=(8, 2))
W = rng.normal(size=(2, 6))
f = lambda: 0.5 * np.sum((X @ W.T - T) ** 2)
dW = (X @ W.T - T).T @ X
err = grad_check(f, W, dW)
print(f"relative error {err:.1e} ->", "PASS" if err < 1e-6 else "FAIL")` },
  },
  industry: {
    when: ['Understanding what autograd does for you (P2.11).', 'Writing a custom layer or loss.', 'Debugging gradients that are zero, huge or NaN (P2.21).'],
    baseline: 'Trust autograd for standard layers, but gradient-check anything you write yourself.',
    tools: ['NumPy for hand-written checks', 'PyTorch autograd and torch.autograd.gradcheck'],
    tradeoffs: ['Hand-derived gradients teach intuition but are easy to get wrong; numerical checks are slow but reliable.'],
    failures: ['A transposed weight matrix: shapes may still match for square layers, so results are silently wrong.', 'Forgetting to sum gradients over the batch.'],
    shopsense: 'The image classifier in the project has millions of weights, but each layer follows exactly these three rules during training.',
    interview: [
      ['For y = Wx + b, what is ∂L/∂W in terms of g = ∂L/∂y?', 'g xᵀ: the outer product of the output gradient and the input.'],
      ['Why do we need ∂L/∂x if x is not learned?', 'Because x is the previous layer’s output; its gradient is passed back so earlier layers can learn.'],
    ],
  },
  quiz: [
    { q: 'x = [1, 2], W = [[0.5, −1], [1, 0]], b = [0, 1]. What is y₁?', opts: ['0.5', '−1.5', '2', '1.5'], a: 1, why: '0.5×1 − 1×2 + 0.' },
    { q: 'With L = ½‖y − t‖², ∂L/∂y equals…', opts: ['y + t', 'y − t', '(y − t)²', 't − y squared'], a: 1, why: 'Derivative of ½(y − t)².' },
    { q: 'What shape does ∂L/∂W have?', opts: ['Same as x', 'Same as W', 'Same as y', 'A single number'], a: 1, why: 'One gradient per weight.' },
    { q: 'If an output is already correct, its weights’ gradients are…', opts: ['Large', 'Zero', 'Negative', 'Random'], a: 1, why: 'g for that output is 0.' },
    { q: 'Why check gradients numerically?', opts: ['It is faster', 'To catch mistakes in hand-written gradients', 'Autograd needs it', 'To save memory'], a: 1, why: 'A slow but trustworthy reference.' },
  ],
  exercise: {
    task: ['Write <code>layer_grads(W, b, x, t)</code> for y = Wx + b and L = ½‖y − t‖² using NumPy. Return <code>(loss, dW, db, dx)</code>.'],
    starter: `import numpy as np


def layer_grads(W, b, x, t):
    pass


W = np.array([[0.5, -1.0], [1.0, 0.0]]); b = np.array([0.0, 1.0])
print(layer_grads(W, b, np.array([1.0, 2.0]), np.array([0.0, 2.0])))`,
    check: `loss, dW, db, dx = layer_grads(W, b, np.array([1.0, 2.0]), np.array([0.0, 2.0]))
assert abs(loss - 1.125) < 1e-12
assert np.allclose(dW, [[-1.5, -3.0], [0.0, 0.0]]) and np.allclose(db, [-1.5, 0.0]) and np.allclose(dx, [-0.75, 1.5])`,
    solution: `import numpy as np


def layer_grads(W, b, x, t):
    y = W @ x + b
    g = y - t
    loss = 0.5 * np.sum(g ** 2)
    return loss, np.outer(g, x), g, W.T @ g


W = np.array([[0.5, -1.0], [1.0, 0.0]]); b = np.array([0.0, 1.0])
print(layer_grads(W, b, np.array([1.0, 2.0]), np.array([0.0, 2.0])))`,
    hint: 'g = y − t; then <code>np.outer(g, x)</code>, <code>g</code> and <code>W.T @ g</code>.',
  },
};

// ===================================================================== D.03
const d03 = {
  id: 'd-03', title: 'Softmax and cross-entropy', time: '35 minutes',
  sub: 'A classifier gives raw scores. Softmax turns them into probabilities that add up to 1, and cross-entropy measures how good those probabilities are. Together they train almost every classifier.',
  plain: 'The network gives each category a score, like marks in an exam. Softmax turns the marks into percentages that add up to 100%. Cross-entropy then asks one question: how much probability did you give to the right answer? Give it 90% and the penalty is small; give it 10% and the penalty is large.',
  terms: [
    ['Score (logit)', 'A raw number the network gives each category. Bigger means "more likely", but it is not a probability yet.'],
    ['Softmax', 'Turns scores into probabilities: always positive, always adding up to 1.'],
    ['Cross-entropy', 'The penalty −ln(probability given to the correct category). Small when the model is right and confident.'],
    ['One-hot label', 'The correct answer written as 1 for the right category and 0 for the others.'],
    ['Overflow', 'A number too big for the computer to store, such as e¹⁰⁰⁰.'],
  ],
  learn: ['Turn scores into probabilities with softmax, by hand and in code', 'Compute cross-entropy and explain why confident mistakes cost the most', 'Use the log-sum-exp trick and the simple gradient p − y'],
  legend: [[DATA, 'score'], [SIGNAL, 'exp'], [GOOD, 'probability'], [BAD, 'penalty']],
  steps: [
    {
      t: 'Raw scores for one photo', b: ['For Rohit’s photo the network outputs scores: <b>saree 2.0</b>, <b>bedsheet 1.0</b>, <b>kurta 0.1</b>.', 'Scores can be any number, even negative. We need probabilities.'],
      n: 'Bar height shows the score.',
      s: bars('s', [2.0, 1.0, 0.1].map((v) => v * 1.0 + 0.1), { x: 0, y: 0, dx: 2.4, w: 1.4, d: 1.4, c: 'blue', labels: ['saree 2.0', 'bedsheet 1.0', 'kurta 0.1'] }),
    },
    {
      t: 'Step 1: make them positive with eˣ', b: ['Raise e to each score: e² = 7.39, e¹ = 2.72, e⁰·¹ = 1.11. All positive, and bigger scores grow much faster.'],
      n: 'eˣ keeps the order and makes every value positive.',
      clear: true,
      s: bars('e', [7.39, 2.72, 1.11].map((v) => v / 2.6), { x: 0, y: 0, dx: 2.4, w: 1.4, d: 1.4, c: 'amber', labels: ['7.39', '2.72', '1.11'] }),
    },
    {
      t: 'Step 2: divide by the total', b: ['Total = 7.39 + 2.72 + 1.11 = 11.21. Probabilities: <b>saree 0.66</b>, <b>bedsheet 0.24</b>, <b>kurta 0.10</b>. They add up to 1.'],
      n: 'That is softmax: exponentiate, then normalise.',
      clear: true,
      s: bars('p', [0.66, 0.24, 0.10].map((v) => v * 4), { x: 0, y: 0, dx: 2.4, w: 1.4, d: 1.4, c: 'green', labels: ['saree 0.66', 'bedsheet 0.24', 'kurta 0.10'] }),
    },
    {
      t: 'How good is that? Cross-entropy', b: ['If the photo really is a saree, the penalty is −ln(0.66) = <b>0.42</b>. If it were a bedsheet: −ln(0.24) = <b>1.42</b>.', 'A confident wrong answer (say 0.01 for the right class) costs −ln(0.01) = 4.6: confident mistakes are punished hardest.'],
      n: 'Only the probability of the correct category matters.',
      s: { p0: { hl: 1 }, pen: T('true = saree → penalty 0.42', 2.4, 3.6, { z: 0, fs: 13, b: 1, c: 'coral' }) },
    },
    {
      t: 'The beautiful gradient', b: ['Softmax followed by cross-entropy has the simplest possible gradient for the scores: <b>p − y</b>. Here: [0.66 − 1, 0.24, 0.10] = [−0.34, 0.24, 0.10].', 'Raise the saree score, lower the others, each in proportion to how wrong it is.'],
      n: 'This is the g = ∂L/∂y from D.02 for a classifier.',
      s: { pen: { t: 'gradient p − y = [−0.34, 0.24, 0.10]' } },
    },
  ],
  math: {
    blocks: [
      { h: 'Softmax', f: 'pᵢ = e^{zᵢ} / Σⱼ e^{zⱼ}' },
      { h: 'Cross-entropy for the correct class c', f: 'L = −ln p_c' },
      { h: 'Gradient with respect to the scores', f: '∂L/∂zᵢ = pᵢ − yᵢ        (y is the one-hot label)' },
      { h: 'Log-sum-exp trick', f: 'softmax(z) = softmax(z − max(z))', p: 'Subtracting the largest score changes nothing mathematically but stops e¹⁰⁰⁰ from overflowing.' },
    ],
    example: {
      intro: 'Scores z = [2.0, 1.0, 0.1] for saree, bedsheet, kurta; the photo is a saree.',
      steps: ['e^z = [7.389, 2.718, 1.105]; total 11.212.', 'p = [0.659, 0.242, 0.099].', 'Loss = −ln 0.659 = <b>0.417</b>.', 'Gradient p − y = [0.659 − 1, 0.242, 0.099] = <b>[−0.341, 0.242, 0.099]</b>.'],
    },
  },
  code: {
    scratch: { why: 'Softmax, cross-entropy and the gradient with plain Python.', src: `from math import exp, log

scores = {"saree": 2.0, "bedsheet": 1.0, "kurta": 0.1}
exps = {k: exp(v) for k, v in scores.items()}
total = sum(exps.values())
probs = {k: v / total for k, v in exps.items()}
print({k: round(v, 3) for k, v in probs.items()}, "sum =", round(sum(probs.values()), 6))

for truth in ["saree", "bedsheet"]:
    print(f"true {truth:8s} -> loss {-log(probs[truth]):.3f}")
print("confident mistake (p = 0.01):", round(-log(0.01), 2))
print("gradient:", {k: round(probs[k] - (k == "saree"), 3) for k in probs})` },
    library: { why: 'A numerically stable softmax and cross-entropy for a batch, in NumPy.', src: `import numpy as np


def softmax(z):
    z = z - z.max(axis=1, keepdims=True)          # log-sum-exp trick
    e = np.exp(z)
    return e / e.sum(axis=1, keepdims=True)


def cross_entropy(z, labels):
    p = softmax(z)
    return -np.log(p[np.arange(len(labels)), labels]).mean(), p


z = np.array([[2.0, 1.0, 0.1], [0.5, 2.5, 0.3], [1000.0, 999.0, 0.0]])
labels = np.array([0, 1, 0])
loss, p = cross_entropy(z, labels)
print(np.round(p, 3))
print(f"mean loss {loss:.3f}  (no overflow even with a score of 1000)")
grad = p.copy(); grad[np.arange(3), labels] -= 1
print("gradient row 1:", np.round(grad[0], 3))` },
    prod: { why: 'Why naive softmax breaks, and the stable version libraries use.', src: `import numpy as np

z = np.array([1000.0, 999.0, 998.0])
with np.errstate(over="ignore", invalid="ignore"):
    naive = np.exp(z) / np.exp(z).sum()
print("naive:", naive)


def log_softmax(z: np.ndarray) -> np.ndarray:
    m = z.max()
    return z - m - np.log(np.exp(z - m).sum())


stable = np.exp(log_softmax(z))
print("stable:", np.round(stable, 4))
print("loss if class 0 is correct:", round(float(-log_softmax(z)[0]), 4))` },
  },
  industry: {
    when: ['Every multi-class classifier: product categories, intents, next-token prediction in LLMs (Phase 3–4).', 'Turning model scores into confidence values for decisions (P2.19).'],
    baseline: 'Use the framework’s combined, stable loss (PyTorch nn.CrossEntropyLoss takes raw scores).',
    tools: ['NumPy for understanding', 'torch.nn.CrossEntropyLoss, F.log_softmax'],
    tradeoffs: ['Softmax always picks among known categories, so it cannot say "none of these" on its own (P2.19 handles unknown categories).'],
    failures: ['Applying softmax twice (once in the model, once inside the loss).', 'Overflow from a hand-written softmax without the max trick.', 'Treating softmax outputs as calibrated probabilities without checking (P2.19).'],
    shopsense: 'The photo classifier gives 20 category scores; softmax turns them into the "saree 94%" shown in the story, and cross-entropy trains it.',
    interview: [
      ['Why subtract the max before softmax?', 'It prevents overflow in exp without changing the result.'],
      ['What is the gradient of softmax + cross-entropy with respect to the logits?', 'p − y: predicted probabilities minus the one-hot label.'],
    ],
  },
  quiz: [
    { q: 'Softmax outputs always…', opts: ['Sum to 1 and are positive', 'Are between −1 and 1', 'Are whole numbers', 'Equal the scores'], a: 0, why: 'They form a probability distribution.' },
    { q: 'p(correct) = 0.66. Cross-entropy ≈', opts: ['0.66', '0.42', '1.42', '0.34'], a: 1, why: '−ln 0.66.' },
    { q: 'Which costs most?', opts: ['p(correct) = 0.9', 'p(correct) = 0.5', 'p(correct) = 0.01', 'All equal'], a: 2, why: '−ln 0.01 ≈ 4.6.' },
    { q: 'Gradient of softmax + cross-entropy with respect to the scores?', opts: ['p', 'p − y', 'y − p squared', '1 / p'], a: 1, why: 'The classic simple result.' },
    { q: 'Why subtract the largest score first?', opts: ['To change the answer', 'To avoid overflow', 'To make it faster to train', 'Required by Python'], a: 1, why: 'Same result, no huge exponentials.' },
  ],
  exercise: {
    task: ['Write a stable <code>softmax(scores)</code> for a Python list, and <code>cross_entropy(scores, correct)</code> returning −ln of the probability at index <code>correct</code>.'],
    starter: `from math import exp, log


def softmax(scores):
    pass


def cross_entropy(scores, correct):
    pass


print(softmax([2.0, 1.0, 0.1]))`,
    check: `p = softmax([2.0, 1.0, 0.1])
assert abs(sum(p) - 1) < 1e-12 and abs(p[0] - 0.6590011388859679) < 1e-12
assert abs(cross_entropy([2.0, 1.0, 0.1], 0) - 0.4170300162778335) < 1e-12
assert abs(softmax([1000.0, 1000.0])[0] - 0.5) < 1e-12`,
    solution: `from math import exp, log


def softmax(scores):
    m = max(scores)
    e = [exp(s - m) for s in scores]
    total = sum(e)
    return [v / total for v in e]


def cross_entropy(scores, correct):
    return -log(softmax(scores)[correct])


print(softmax([2.0, 1.0, 0.1]), cross_entropy([2.0, 1.0, 0.1], 0))`,
    hint: 'Subtract the largest score before calling <code>exp</code>; then divide each value by the total.',
  },
};

// ===================================================================== D.04
const d04 = {
  id: 'd-04', title: 'Entropy and KL divergence', time: '30 minutes',
  sub: 'Entropy measures how uncertain a prediction is. KL divergence measures how far one set of probabilities is from another. You will use both in Phase 2 and again in Phases 4 and 8.',
  plain: 'Entropy is a "surprise meter". If the model says "saree, 94%", there is little uncertainty, so entropy is low. If it says "40% saree, 35% kurta, 25% bedsheet", it is unsure, so entropy is high. KL divergence compares two sets of probabilities and says how different they are.',
  terms: [
    ['Entropy', 'Average uncertainty of a set of probabilities. Low when one option dominates, highest when all options are equally likely.'],
    ['Bit', 'The unit of entropy when using log base 2. One bit is the uncertainty of a fair coin toss.'],
    ['KL divergence', 'How different probabilities Q are from probabilities P. Zero only when they match.'],
    ['Cross-entropy', 'Entropy plus KL divergence: the loss from D.03, seen in a new way.'],
  ],
  learn: ['Compute entropy and use it to spot unsure predictions', 'Compute KL divergence and explain why it is not symmetric', 'Connect cross-entropy loss to entropy and KL'],
  legend: [[GOOD, 'confident'], [SIGNAL, 'unsure'], [DATA, 'real share P'], [MODEL, 'model share Q']],
  steps: [
    {
      t: 'A confident prediction', b: ['For a clear photo the model says <b>saree 0.94, kurta 0.04, bedsheet 0.02</b>. One option dominates.', 'Entropy = <b>0.38 bits</b>: very little uncertainty.'],
      n: 'Low entropy: the model is sure.',
      s: mg(bars('c', [0.94, 0.04, 0.02].map((v) => v * 3.2 + 0.05), { x: 0, y: 0, dx: 2.2, w: 1.3, d: 1.3, c: 'green', labels: ['saree 0.94', 'kurta 0.04', 'bedsheet 0.02'] }), { ec: T('entropy 0.38 bits', 2.2, 3.4, { z: 0, fs: 13, b: 1, c: 'green' }) }),
    },
    {
      t: 'An unsure prediction', b: ['For Rohit’s dark photo: <b>saree 0.40, kurta 0.35, bedsheet 0.25</b>. Entropy = <b>1.56 bits</b>, close to the maximum of 1.58 for three options.', 'High entropy is a signal to send the photo to Meena (P2.19).'],
      n: 'Same model, very different certainty.',
      clear: true,
      s: mg(bars('u', [0.40, 0.35, 0.25].map((v) => v * 3.2 + 0.05), { x: 0, y: 0, dx: 2.2, w: 1.3, d: 1.3, c: 'amber', labels: ['saree 0.40', 'kurta 0.35', 'bedsheet 0.25'] }), { eu: T('entropy 1.56 bits → ask Meena', 2.2, 3.4, { z: 0, fs: 13, b: 1, c: 'amber' }) }),
    },
    {
      t: 'Comparing two distributions: KL', b: ['Real uploads this week: <b>P = 50% sarees, 30% kurtas, 20% bedsheets</b>. The model’s average predictions: <b>Q = 40%, 40%, 20%</b>.', 'KL(P ‖ Q) = Σ P log₂(P/Q) = <b>0.037 bits</b>. Small, but not zero: the model leans too much towards kurtas.'],
      n: 'Blue: what really happened. Violet: what the model expects.',
      clear: true,
      s: mg(bars('P', [0.5, 0.3, 0.2].map((v) => v * 4), { x: 0, y: 0, dx: 2.6, w: 1.0, d: 1.0, c: 'blue', labels: ['saree', 'kurta', 'bedsheet'] }), bars('Q', [0.4, 0.4, 0.2].map((v) => v * 4), { x: 1.1, y: 0, dx: 2.6, w: 1.0, d: 1.0, c: 'violet' }), { kl: T('KL(P ‖ Q) = 0.037 bits', 3.0, 3.6, { z: 0, fs: 13, b: 1, c: 'coral' }) }),
    },
    {
      t: 'Cross-entropy = entropy + KL', b: ['The loss from D.03 splits into two parts: the uncertainty that is really there (entropy of P) plus the extra cost of the model being wrong (KL).', 'Training lowers cross-entropy, which can only lower the KL part: it pulls the model’s probabilities towards reality.'],
      n: 'You will meet KL again in Phase 4 (preference training, distillation).',
      s: { kl: { t: 'cross-entropy = H(P) + KL(P ‖ Q)' } },
    },
  ],
  math: {
    blocks: [
      { h: 'Entropy', f: 'H(P) = −Σᵢ pᵢ log₂ pᵢ        (0 log 0 counts as 0)', p: 'For k options the maximum is log₂ k, reached when all are equally likely.' },
      { h: 'KL divergence', f: 'KL(P ‖ Q) = Σᵢ pᵢ log₂ (pᵢ / qᵢ)  ≥ 0', p: 'Not symmetric: KL(P ‖ Q) ≠ KL(Q ‖ P) in general.' },
      { h: 'The link to the loss', f: 'H(P, Q) = −Σᵢ pᵢ log₂ qᵢ = H(P) + KL(P ‖ Q)' },
    ],
    example: {
      intro: 'Entropy of the unsure prediction [0.40, 0.35, 0.25].',
      steps: ['0.40 × log₂(1/0.40) = 0.40 × 1.322 = 0.529.', '0.35 × log₂(1/0.35) = 0.35 × 1.515 = 0.530; 0.25 × log₂(4) = 0.500.', 'Total ≈ <b>1.56 bits</b>, against a maximum of log₂ 3 = 1.585.', 'The confident [0.94, 0.04, 0.02] gives only 0.38 bits.'],
    },
  },
  code: {
    scratch: { why: 'Entropy and KL with plain Python, in bits.', src: `from math import log2


def entropy(p):
    return -sum(x * log2(x) for x in p if x > 0)


def kl(p, q):
    return sum(a * log2(a / b) for a, b in zip(p, q) if a > 0)


print("confident:", round(entropy([0.94, 0.04, 0.02]), 3), "bits")
print("unsure:   ", round(entropy([0.40, 0.35, 0.25]), 3), "bits  (max", round(log2(3), 3), ")")
P, Q = [0.5, 0.3, 0.2], [0.4, 0.4, 0.2]
print("KL(P||Q) =", round(kl(P, Q), 4), " KL(Q||P) =", round(kl(Q, P), 4))
cross = -sum(a * log2(b) for a, b in zip(P, Q))
print("cross-entropy", round(cross, 4), "= entropy", round(entropy(P), 4), "+ KL", round(kl(P, Q), 4))` },
    library: { why: 'Flagging unsure photos by entropy, for a batch of predictions.', src: `import numpy as np
from scipy.stats import entropy as scipy_entropy

rng = np.random.default_rng(0)
logits = rng.normal(0, 1.5, size=(8, 20))           # 8 photos, 20 categories
logits[:5, 3] += 6                                   # five clear sarees
p = np.exp(logits - logits.max(1, keepdims=True)); p /= p.sum(1, keepdims=True)

H = -(p * np.log2(p)).sum(axis=1)
print("entropy per photo (bits):", np.round(H, 2))
print("max possible:", round(np.log2(20), 2), "bits")
print("send to review (entropy > 2 bits):", np.where(H > 2)[0].tolist())
print("scipy agrees:", np.allclose(H, scipy_entropy(p, base=2, axis=1)))` },
    prod: { why: 'Watching whether this week’s uploads drift away from what the model saw in training.', src: `import numpy as np


def kl_bits(p: np.ndarray, q: np.ndarray, eps: float = 1e-9) -> float:
    p = np.asarray(p, float) + eps; q = np.asarray(q, float) + eps
    p /= p.sum(); q /= q.sum()
    return float(np.sum(p * np.log2(p / q)))


training_mix = np.array([0.30, 0.25, 0.20, 0.15, 0.10])     # category shares at training time
weeks = {"normal week": [0.31, 0.24, 0.21, 0.14, 0.10],
         "festival week": [0.55, 0.15, 0.12, 0.10, 0.08]}
for name, mix in weeks.items():
    d = kl_bits(np.array(mix), training_mix)
    print(f"{name:13s} KL = {d:.3f} bits ->", "ALERT: mix has shifted" if d > 0.05 else "ok")` },
  },
  industry: {
    when: ['Spotting unsure predictions to route to people (P2.19).', 'Monitoring drift between training and live data (Phase 6).', 'Training methods that compare distributions: distillation, preference training (Phases 4 and 8).'],
    baseline: 'Use maximum probability and entropy together as simple uncertainty signals; tune the threshold on validation data.',
    tools: ['NumPy, scipy.stats.entropy', 'torch.nn.KLDivLoss'],
    tradeoffs: ['Entropy is cheap but depends on the model being calibrated (P2.19).', 'KL is asymmetric; choose the direction that matches your question.'],
    failures: ['log(0) errors: add a tiny epsilon.', 'Mixing natural log and log₂ (nats vs bits) in one report.'],
    shopsense: 'High-entropy photos go to Meena’s queue; a weekly KL check on category mix warns when festival uploads look different from training data.',
    interview: [
      ['What does high entropy in a classifier’s output mean?', 'The probabilities are spread out: the model is unsure.'],
      ['Is KL divergence a distance?', 'Not strictly: it is not symmetric and does not satisfy the triangle inequality, but it is zero only when the distributions match.'],
    ],
  },
  quiz: [
    { q: 'Which prediction has the highest entropy?', opts: ['[0.94, 0.04, 0.02]', '[0.6, 0.3, 0.1]', '[0.34, 0.33, 0.33]', '[1, 0, 0]'], a: 2, why: 'Closest to equal.' },
    { q: 'Entropy of [1, 0, 0] is…', opts: ['1 bit', '0 bits', '1.58 bits', 'undefined'], a: 1, why: 'No uncertainty at all.' },
    { q: 'KL(P ‖ Q) = 0 means…', opts: ['P and Q are identical', 'P is uniform', 'Q is wrong', 'Nothing'], a: 0, why: 'KL is zero only when they match.' },
    { q: 'Cross-entropy H(P, Q) equals…', opts: ['H(P) − KL', 'H(P) + KL(P ‖ Q)', 'KL only', 'H(Q)'], a: 1, why: 'Entropy plus the extra cost.' },
    { q: 'A photo with entropy close to the maximum should usually…', opts: ['Be auto-assigned', 'Go to human review', 'Be deleted', 'Be ignored'], a: 1, why: 'The model is unsure.' },
  ],
  exercise: {
    task: ['Write <code>entropy_bits(p)</code> and <code>needs_review(p, limit)</code>, which returns True when the entropy is above <code>limit</code>.'],
    starter: `from math import log2


def entropy_bits(p):
    pass


def needs_review(p, limit=1.0):
    pass


print(entropy_bits([0.94, 0.04, 0.02]))`,
    check: `assert abs(entropy_bits([0.5, 0.5]) - 1.0) < 1e-12
assert entropy_bits([1.0, 0.0]) == 0
assert needs_review([0.40, 0.35, 0.25]) and not needs_review([0.94, 0.04, 0.02])`,
    solution: `from math import log2


def entropy_bits(p):
    return -sum(x * log2(x) for x in p if x > 0)


def needs_review(p, limit=1.0):
    return entropy_bits(p) > limit


print(entropy_bits([0.94, 0.04, 0.02]), needs_review([0.40, 0.35, 0.25]))`,
    hint: 'Skip zero probabilities, since 0 × log 0 counts as 0.',
  },
};

export default [d01, d02, d03, d04];
