import { B, Tl, O, T, Z, L, row, bars, mg } from '../kit.js';

const DATA = '#c4cdfb', GOOD = '#c1e4b1', BAD = '#ffc4b1', SIGNAL = '#fddf98', MODEL = '#d9cafb', SYS = '#b2e5da';

// 5×5 patch: dark cloth on the left, bright border on the right
const PATCH = [[0, 0, 9, 9, 9], [0, 0, 9, 9, 9], [0, 0, 9, 9, 9], [0, 0, 9, 9, 9], [0, 0, 9, 9, 9]];
const grid = (pre, vals, x0, y0, step, o = {}) => {
  const s = {};
  vals.forEach((r, i) => r.forEach((v, j) => { s[`${pre}${i}${j}`] = Tl(String(v), x0 + j * step, y0 + i * step, { top: 1, c: o.c ? o.c(v, i, j) : 'blue', w: step * 0.86, d: step * 0.86, fs: o.fs || 10.5 }); }));
  return s;
};

// ===================================================================== P2.14
const l14 = {
  id: 'p2-14', title: 'Convolutions', time: '40 minutes',
  sub: 'A convolution slides a small filter across the photo, looking for the same pattern everywhere. This is how the story’s network found edges, then patterns, then saree borders.',
  plain: 'Imagine a small stencil that lights up when it sits over a vertical edge. Slide it across the whole photo, one step at a time, and write down how strongly it lit up at each spot. That map of "edge here, no edge there" is a feature map. A CNN learns hundreds of such stencils by itself.',
  terms: [
    ['Filter (kernel)', 'A small grid of weights, such as 3 × 3, that detects one pattern.'],
    ['Feature map', 'The grid of filter responses across the image.'],
    ['Stride', 'How many pixels the filter moves each step.'],
    ['Padding', 'Extra border pixels (usually zeros) so the output keeps the input’s size.'],
    ['Weight sharing', 'The same filter weights are used at every position, so far fewer weights are needed.'],
  ],
  learn: ['Compute a convolution output by hand', 'Work out output sizes from stride and padding', 'Explain why convolutions need far fewer weights than fully connected layers'],
  legend: [[DATA, 'image pixel'], [SIGNAL, 'filter'], [GOOD, 'strong response'], [BAD, 'no response']],
  steps: [
    {
      t: 'A patch of Rohit’s photo', b: ['A 5 × 5 patch of pixel brightness: dark cloth (0) on the left, a bright zari border (9) on the right.', 'We want a filter that finds the edge between them.'],
      n: 'Real photos have three colour channels; one channel is enough to see the idea.',
      s: grid('p', PATCH, 0, 0, 1.25, { c: (v) => (v ? 'amber' : 'slate') }),
    },
    {
      t: 'A vertical-edge filter', b: ['The 3 × 3 filter has −1 in its left column, 0 in the middle and +1 on the right. It responds when the right side is brighter than the left.'],
      n: 'In a trained CNN, nobody writes these numbers: they are learned weights.',
      s: grid('f', [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]], 7.6, 0, 1.25, { c: () => 'violet' }),
    },
    {
      t: 'Slide, multiply, add', b: ['Place the filter over the top-left 3 × 3 window, multiply matching numbers and add: each row gives −0 + 0 + 9 = 9, so the total is <b>27</b>.', 'Move one step right and repeat: <b>27</b>. One more step: the window is all border, so −9 + 0 + 9 = <b>0</b>.'],
      n: 'The outlined 3 × 3 window is where the filter sits for the first output.',
      s: Object.fromEntries([0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => [`p${i}${j}`, { hl: 1 }]))),
    },
    {
      t: 'The feature map', b: ['Doing this at every position gives a 3 × 3 feature map: <b>27, 27, 0</b> in each row. Large values mark exactly where the edge is.', 'Stride 1 and no padding: a 5 × 5 input gives a 3 × 3 output.'],
      n: 'Green: strong edge response. Grey: none.',
      s: { ...Object.fromEntries([0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => [`p${i}${j}`, { hl: 0 }]))), ...Object.fromEntries([0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => [`f${i}${j}`, null]))), ...grid('o', [[27, 27, 0], [27, 27, 0], [27, 27, 0]], 7.6, 0, 1.25, { c: (v) => (v ? 'green' : 'slate') }) },
    },
    {
      t: 'Why so few weights', b: ['This filter has 9 weights and is reused at every position. A layer of 16 such filters on a colour photo has 3 × 3 × 3 × 16 + 16 = <b>448</b> weights.', 'A fully connected layer from a 224 × 224 colour photo to just 16 outputs would need over <b>2.4 million</b>.'],
      n: 'Weight sharing is why CNNs can handle large photos.',
      clear: true,
      s: { cv: Tl('conv, 16 filters\n448 weights', 0, 0, { top: 1, c: 'green', w: 3.6, d: 1.8, fs: 11.5 }), fc: Tl('fully connected\n2,408,464 weights', 0, 3.0, { top: 1, c: 'coral', w: 3.6, d: 1.8, fs: 11.5 }) },
    },
  ],
  math: {
    blocks: [
      { h: 'One output value', f: 'out[i, j] = Σₘ Σₙ image[i + m, j + n] · filter[m, n]  + bias' },
      { h: 'Output size', f: 'out = ⌊(n + 2p − k) / s⌋ + 1        n input, k filter, p padding, s stride' },
      { h: 'Weights in a conv layer', f: 'k × k × in_channels × out_channels  +  out_channels' },
    ],
    example: {
      intro: 'Input 224 × 224, filter 3 × 3.',
      steps: ['Stride 1, padding 0: (224 − 3) / 1 + 1 = <b>222</b>.', 'Stride 1, padding 1: (224 + 2 − 3) + 1 = <b>224</b> (size kept).', 'Stride 2, padding 1: ⌊(224 + 2 − 3) / 2⌋ + 1 = 111 + 1 = <b>112</b> (halved).', 'Weights for 3 → 64 channels: 3·3·3·64 + 64 = <b>1,792</b>.'],
    },
  },
  code: {
    scratch: { why: 'A convolution with plain loops on the 5 × 5 patch.', src: `patch = [[0, 0, 9, 9, 9]] * 5
kernel = [[-1, 0, 1]] * 3


def conv2d(img, k):
    n, kk = len(img), len(k)
    out = []
    for i in range(n - kk + 1):
        row = []
        for j in range(n - kk + 1):
            row.append(sum(img[i + m][j + c] * k[m][c] for m in range(kk) for c in range(kk)))
        out.append(row)
    return out


for r in conv2d(patch, kernel):
    print(r)
print("output size with stride 2, padding 1 on 224:", (224 + 2 - 3) // 2 + 1)` },
    library: { why: 'Vectorised convolution in NumPy, with vertical and horizontal edge filters on a striped saree.', src: `import numpy as np
from numpy.lib.stride_tricks import sliding_window_view

img = np.zeros((8, 8)); img[:, 5:] = 9; img[2, :] = 9           # a border and a horizontal stripe
vertical = np.array([[-1, 0, 1]] * 3)
horizontal = vertical.T


def conv(x, k):
    windows = sliding_window_view(x, k.shape)
    return np.einsum("ijkl,kl->ij", windows, k)


print("vertical edges:\\n", conv(img, vertical).astype(int))
print("horizontal edges:\\n", conv(img, horizontal).astype(int))
print("weights, 3x3 conv 3->16:", 3 * 3 * 3 * 16 + 16, " dense 150528->16:", 150_528 * 16 + 16)` },
    prod: { colab: true, why: 'nn.Conv2d in PyTorch, loaded with the same filter, plus shapes and weight counts.', src: `import torch
from torch import nn

patch = torch.tensor([[0, 0, 9, 9, 9]] * 5, dtype=torch.float32).view(1, 1, 5, 5)
conv = nn.Conv2d(1, 1, kernel_size=3, bias=False)
with torch.no_grad():
    conv.weight[:] = torch.tensor([[-1.0, 0.0, 1.0]] * 3)
print(conv(patch).squeeze().int())

photo = torch.randn(1, 3, 224, 224)
for stride, pad in [(1, 0), (1, 1), (2, 1)]:
    layer = nn.Conv2d(3, 64, 3, stride=stride, padding=pad)
    print(f"stride {stride}, padding {pad}: output {tuple(layer(photo).shape)}, weights {sum(p.numel() for p in layer.parameters())}")` },
  },
  industry: {
    when: ['Images, video frames, and other grid-like data such as spectrograms.', 'Any time the same pattern can appear anywhere in the input.'],
    baseline: 'Use a standard pretrained CNN (P2.16) rather than designing convolution layers by hand.',
    tools: ['torch.nn.Conv2d, torchvision models', 'OpenCV for classic filters'],
    tradeoffs: ['Convolutions are efficient and good with little data; transformers (P2.15) can do better with lots of data.'],
    failures: ['Shape mistakes from forgetting padding.', 'Very small images losing detail after several stride-2 layers.'],
    shopsense: 'Early layers of the photo classifier respond to edges and zari patterns in the saree border, exactly like the filter in this lesson.',
    interview: [
      ['Why do CNNs need fewer parameters than dense networks on images?', 'Each filter’s weights are shared across all positions, so parameters do not grow with image size.'],
      ['Output size of a 3×3 conv, stride 2, padding 1 on 64×64?', '⌊(64 + 2 − 3) / 2⌋ + 1 = 32.'],
    ],
  },
  quiz: [
    { q: 'Window [[0,0,9],[0,0,9],[0,0,9]] with filter [[-1,0,1]]×3 gives…', opts: ['9', '27', '0', '−27'], a: 1, why: 'Each row contributes 9.' },
    { q: '5 × 5 input, 3 × 3 filter, stride 1, no padding. Output size?', opts: ['5 × 5', '3 × 3', '2 × 2', '1 × 1'], a: 1, why: '5 − 3 + 1.' },
    { q: 'Padding 1 with a 3 × 3 filter and stride 1…', opts: ['Halves the size', 'Keeps the size', 'Doubles it', 'Removes channels'], a: 1, why: 'n + 2 − 3 + 1 = n.' },
    { q: 'Weights in a 3 × 3 conv from 3 to 16 channels (with bias)?', opts: ['144', '448', '432', '9'], a: 1, why: '3·3·3·16 + 16.' },
    { q: 'Weight sharing means…', opts: ['Two models share weights', 'The same filter is used at every position', 'Weights are copied to the GPU', 'Weights are averaged'], a: 1, why: 'One filter, all positions.' },
  ],
  exercise: {
    task: ['Write <code>conv_output_size(n, k, stride=1, padding=0)</code> using ⌊(n + 2p − k) / s⌋ + 1.'],
    starter: `def conv_output_size(n, k, stride=1, padding=0):
    pass


print(conv_output_size(224, 3, 2, 1))`,
    check: `assert conv_output_size(5, 3) == 3
assert conv_output_size(224, 3, 1, 1) == 224
assert conv_output_size(224, 3, 2, 1) == 112
assert conv_output_size(224, 7, 2, 3) == 112`,
    solution: `def conv_output_size(n, k, stride=1, padding=0):
    return (n + 2 * padding - k) // stride + 1


print(conv_output_size(224, 3, 2, 1))`,
    hint: 'Integer division <code>//</code> does the floor for you.',
  },
};

// ===================================================================== P2.15
const l15 = {
  id: 'p2-15', title: 'CNN architectures and Vision Transformers', time: '40 minutes',
  sub: 'Real image models stack convolutions with pooling and skip connections, shrinking the picture while growing the number of feature maps. Vision Transformers take another route: cut the photo into patches and compare every patch with every other.',
  plain: 'A CNN works like zooming out step by step: first tiny details, then larger shapes, until it sees the whole saree. Skip connections are shortcuts that let information jump past layers, so very deep networks still train. A Vision Transformer instead cuts the photo into small squares, like puzzle pieces, and lets every piece look at every other piece.',
  terms: [
    ['Pooling', 'Shrink a feature map by keeping the largest (max) or average value in each small window.'],
    ['Channels', 'The number of feature maps at a layer; it grows as the image shrinks.'],
    ['Residual (skip) connection', 'Add a layer’s input to its output: y = x + F(x).'],
    ['ResNet', 'A family of CNNs built from residual blocks; a common default.'],
    ['Vision Transformer (ViT)', 'Splits an image into patches and processes them with attention (Phase 3).'],
  ],
  learn: ['Follow the shapes through a CNN with pooling', 'Explain how residual connections make deep networks trainable', 'Compare CNNs and Vision Transformers and choose between them'],
  legend: [[DATA, 'feature map'], [MODEL, 'block'], [GOOD, 'skip connection'], [SIGNAL, 'patch']],
  steps: [
    {
      t: 'Shrink the picture, grow the features', b: ['A typical CNN halves the height and width every stage while doubling the channels: 224 → 112 → 56 → 28 → 14 → 7, with 64 → 128 → 256 → 512 feature maps.', 'Early stages see small details; late stages see large shapes.'],
      n: 'Each slab is one stage: smaller and deeper as we go right.',
      s: mg(row('st', ['224×224\n×3', '112×112\n×64', '56×56\n×128', '28×28\n×256', '7×7\n×512'], { x: 0, y: 0, dx: 2.6, c: 'blue', w: 2.0, d: 2.0, top: 1, fs: 10 }), { st0: { w: 2.4, d: 2.4, c: 'coral' }, st3: { w: 1.7, d: 1.7 }, st4: { w: 1.4, d: 1.4, c: 'violet' } }),
    },
    {
      t: 'Pooling: keep the strongest', b: ['Max pooling with a 2 × 2 window keeps the largest value of each group of four: [[1, 3], [2, 9]] becomes <b>9</b>. The map halves in size and small shifts in position matter less.'],
      n: 'Many modern CNNs use stride-2 convolutions instead of pooling; the effect is similar.',
      clear: true,
      s: { ...grid('m', [[1, 3, 0, 2], [2, 9, 1, 4], [5, 0, 6, 1], [1, 2, 3, 8]], 0, 0, 1.25, { c: () => 'blue' }), ...grid('q', [[9, 4], [5, 8]], 7.0, 0.6, 1.4, { c: () => 'green', fs: 12 }) },
    },
    {
      t: 'Skip connections: a shortcut for learning', b: ['A residual block computes y = x + F(x): the layers only learn the <b>change</b> to make. If nothing needs changing, F can stay near zero.', 'Gradients also flow straight back along the shortcut, so networks with 50 or 150 layers still train. This is ResNet.'],
      n: 'The green arrow is the shortcut that skips the two layers.',
      clear: true,
      s: { x: Tl('x', 0, 1.0, { top: 1, c: 'blue', w: 1.2, d: 1.0, fs: 12 }), f1: B('conv', 2.4, -1.2, { c: 'violet', w: 1.4, d: 1.2, h: 0.6, fs: 11 }), f2: B('conv', 5.2, -1.2, { c: 'violet', w: 1.4, d: 1.2, h: 0.6, fs: 11 }), add: O(7.8, 1.0, { r: 0.4, c: 'green', sub: 'x + F(x)' }) },
      l: { a: L('x', 'f1', { flow: 1 }), b: L('f1', 'f2', { flow: 1 }), c: L('f2', 'add', { flow: 1 }), sk: L('x', 'add', { c: 'green', flow: 1, t: 'skip' }) },
    },
    {
      t: 'Vision Transformers: photos as patches', b: ['A ViT cuts a 224 × 224 photo into 16 × 16 patches: 14 × 14 = <b>196 patches</b>. Each patch becomes a vector, and attention (Phase 3) lets every patch compare itself with every other patch.', 'ViTs shine with very large datasets and pretraining; CNNs often win with less data or tight latency budgets.'],
      n: 'You will meet attention properly in Phase 3; here, note the idea of patches as tokens.',
      clear: true,
      s: { ...Object.fromEntries(Array.from({ length: 16 }, (_, i) => [`pt${i}`, Tl('', (i % 4) * 1.1, Math.floor(i / 4) * 1.1, { c: (i + Math.floor(i / 4)) % 2 ? 'amber' : 'coral', w: 1.0, d: 1.0 })])), arr: T('196 patches → attention', 7.0, 1.6, { z: 0, fs: 13, b: 1, c: 'violet' }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Pooling output', f: 'max-pool 2 × 2, stride 2:   n → n / 2' },
      { h: 'Residual block', f: 'y = x + F(x)        ∂y/∂x = 1 + ∂F/∂x', p: 'The "1" means gradients always have a direct path back.' },
      { h: 'ViT patches', f: 'patches = (H / P) × (W / P)        224 / 16 = 14  →  196' },
    ],
    example: {
      intro: 'Shapes through a small CNN for 224 × 224 colour photos, 20 categories.',
      steps: ['Conv 3 → 32 (padding 1), max-pool: (32, 112, 112).', 'Conv 32 → 64, pool: (64, 56, 56); conv 64 → 128, pool: (128, 28, 28).', 'Global average pooling: one number per channel → 128 values.', 'Linear 128 → 20 gives the category scores, followed by softmax (D.03).'],
    },
  },
  code: {
    scratch: { why: 'Max pooling and a residual block with NumPy.', src: `import numpy as np

fmap = np.array([[1, 3, 0, 2], [2, 9, 1, 4], [5, 0, 6, 1], [1, 2, 3, 8]])
pooled = fmap.reshape(2, 2, 2, 2).max(axis=(1, 3))
print("max-pooled:\\n", pooled)

rng = np.random.default_rng(0)
x = rng.normal(size=8)
W1, W2 = rng.normal(size=(8, 8)) * 0.01, rng.normal(size=(8, 8)) * 0.01
F = W2 @ np.maximum(0, W1 @ x)
print("with tiny layer weights, a plain block outputs ≈", np.round(np.abs(F).mean(), 4), "(the signal is lost)")
print("a residual block outputs x + F(x) ≈ x:", np.allclose(x + F, x, atol=0.05))
print("ViT patches for 224x224 with 16x16 patches:", (224 // 16) ** 2)` },
    library: { why: 'Following shapes through a CNN, stage by stage.', src: `def conv_out(n, k=3, s=1, p=1):
    return (n + 2 * p - k) // s + 1


size, channels = 224, 3
plan = [("conv 3x3", 32), ("max-pool", None), ("conv 3x3", 64), ("max-pool", None), ("conv 3x3", 128), ("max-pool", None)]
weights = 0
for name, out_ch in plan:
    if out_ch:
        weights += 3 * 3 * channels * out_ch + out_ch
        channels = out_ch
        size = conv_out(size)
    else:
        size //= 2
    print(f"{name:9s} -> ({channels}, {size}, {size})")
weights += channels * 20 + 20
print("after global average pooling:", channels, "numbers; total weights with a 20-class head:", f"{weights:,}")` },
    prod: { colab: true, why: 'A residual CNN in PyTorch, and the sizes of ResNet-18 and ViT-B/16 from torchvision.', src: `import torch
from torch import nn
from torchvision.models import resnet18, vit_b_16


class Residual(nn.Module):
    def __init__(self, ch):
        super().__init__()
        self.f = nn.Sequential(nn.Conv2d(ch, ch, 3, padding=1, bias=False), nn.BatchNorm2d(ch), nn.ReLU(),
                               nn.Conv2d(ch, ch, 3, padding=1, bias=False), nn.BatchNorm2d(ch))
    def forward(self, x):
        return torch.relu(x + self.f(x))


net = nn.Sequential(nn.Conv2d(3, 32, 3, stride=2, padding=1), nn.ReLU(), Residual(32), nn.MaxPool2d(2),
                    nn.Conv2d(32, 64, 3, padding=1), nn.ReLU(), Residual(64), nn.AdaptiveAvgPool2d(1), nn.Flatten(), nn.Linear(64, 20))
x = torch.randn(2, 3, 224, 224)
for layer in net:
    x = layer(x)
    if isinstance(layer, (Residual, nn.MaxPool2d, nn.AdaptiveAvgPool2d, nn.Linear)):
        print(f"{layer.__class__.__name__:18s} -> {tuple(x.shape)}")
count = lambda m: sum(p.numel() for p in m.parameters()) / 1e6
print(f"our net {count(net):.2f}M params | ResNet-18 {count(resnet18()):.1f}M | ViT-B/16 {count(vit_b_16()):.1f}M")` },
  },
  industry: {
    when: ['Choosing a backbone for an image task.', 'Reading model cards and papers.'],
    baseline: 'A pretrained ResNet or EfficientNet for most product-photo tasks; consider a ViT when you have lots of data and a GPU budget.',
    tools: ['torchvision.models, timm (hundreds of pretrained backbones)'],
    tradeoffs: ['CNNs: fast, data-efficient, good on CPU. ViTs: strong with large-scale pretraining, heavier at inference.', 'Deeper models are more accurate but slower: the 100 ms budget decides (P2.22).'],
    failures: ['Building a custom architecture when a pretrained backbone would do better.', 'Ignoring latency until after training.'],
    shopsense: 'The project starts from ResNet-18 (11.7M parameters): accurate enough on product photos and fast on CPU.',
    interview: [
      ['Why do residual connections help?', 'They give gradients a direct path through the network and let layers learn small changes, so very deep networks train.'],
      ['How does a ViT turn an image into tokens?', 'It splits the image into fixed-size patches, flattens and projects each to a vector, adds positions, and processes them with transformer layers.'],
    ],
  },
  quiz: [
    { q: 'Max-pool 2 × 2 of [[1, 3], [2, 9]]?', opts: ['3.75', '9', '1', '15'], a: 1, why: 'Largest value.' },
    { q: 'A residual block computes…', opts: ['F(x)', 'x + F(x)', 'x · F(x)', 'F(F(x))'], a: 1, why: 'Input plus the learned change.' },
    { q: 'Patches in a 224 × 224 image with 16 × 16 patches?', opts: ['14', '196', '256', '3,136'], a: 1, why: '14 × 14.' },
    { q: 'As a CNN goes deeper, typically…', opts: ['Size grows, channels shrink', 'Size shrinks, channels grow', 'Both grow', 'Both shrink'], a: 1, why: 'Smaller maps, more features.' },
    { q: 'With little data and a tight CPU latency budget, start with…', opts: ['A huge ViT from scratch', 'A pretrained CNN such as ResNet-18', 'A dense network on pixels', 'An RNN'], a: 1, why: 'Data-efficient and fast.' },
  ],
  exercise: {
    task: ['Write <code>vit_patches(size, patch)</code> returning the number of patches, and <code>after_pools(size, n_pools)</code> returning the side length after halving <code>n_pools</code> times (integer division).'],
    starter: `def vit_patches(size, patch):
    pass


def after_pools(size, n_pools):
    pass


print(vit_patches(224, 16), after_pools(224, 5))`,
    check: `assert vit_patches(224, 16) == 196 and vit_patches(224, 32) == 49
assert after_pools(224, 5) == 7 and after_pools(224, 0) == 224`,
    solution: `def vit_patches(size, patch):
    return (size // patch) ** 2


def after_pools(size, n_pools):
    for _ in range(n_pools):
        size //= 2
    return size


print(vit_patches(224, 16), after_pools(224, 5))`,
    hint: 'Patches per side is size // patch; square it.',
  },
};

// ===================================================================== P2.16
const l16 = {
  id: 'p2-16', title: 'Transfer learning', time: '40 minutes',
  sub: 'You rarely train an image model from scratch. Start from a network already trained on millions of photos, keep what it knows about edges and shapes, and teach only a new final layer your categories.',
  plain: 'A tailor who already knows how to cut and stitch learns a new garment style in a day; a beginner needs months. A pretrained network already "knows" edges, textures and shapes from millions of photos. We keep that knowledge and only teach it the new part: your 20 ShopSense categories.',
  terms: [
    ['Pretrained model', 'A network already trained on a big dataset such as ImageNet (1.2 million photos, 1,000 categories).'],
    ['Backbone', 'The part of the network that turns a photo into features.'],
    ['Head', 'The final layer that turns features into your categories.'],
    ['Freezing', 'Keeping some weights fixed during training.'],
    ['Fine-tuning', 'Training some or all pretrained layers further on your data, with a small learning rate.'],
  ],
  learn: ['Replace a pretrained model’s head for new categories', 'Choose between feature extraction and fine-tuning', 'Set learning rates for backbone and head, and count trainable weights'],
  legend: [[DATA, 'frozen backbone'], [GOOD, 'new head (trained)'], [SIGNAL, 'unfrozen layers'], [BAD, 'old head']],
  steps: [
    {
      t: 'A network trained on millions of photos', b: ['ResNet-18 has been trained on ImageNet: 1.2 million photos of 1,000 everyday categories. Its layers already detect edges, textures, patterns and object parts.', 'Its last layer predicts those 1,000 categories, which are not ShopSense’s.'],
      n: 'Blue: the pretrained backbone. Coral: the old 1,000-category head.',
      s: mg(row('bb', ['edges', 'textures', 'patterns', 'parts'], { x: 0, y: 0, dx: 2.3, c: 'blue', w: 1.9, d: 1.6, top: 1, fs: 11 }), { old: Tl('1,000\nImageNet classes', 9.8, 0, { top: 1, c: 'coral', w: 2.4, d: 2.0, fs: 10.5 }) }),
      l: { a: L('bb3', 'old', { flow: 1 }) },
    },
    {
      t: 'Swap the head', b: ['Remove the old head and add a new layer with <b>20 outputs</b>, one per ShopSense category. It takes the backbone’s 512 features: 512 × 20 + 20 = <b>10,260</b> new weights.'],
      n: 'Only the head starts from random weights.',
      s: { old: { t: '20 ShopSense\ncategories', c: 'green' } },
    },
    {
      t: 'Freeze the backbone, train the head', b: ['With the backbone frozen, only 10,260 of 11.2 million weights train. A few hundred photos per category are often enough for a good first model, and training takes minutes.', 'This is called <b>feature extraction</b>.'],
      n: 'The backbone’s weights do not change; it acts as a fixed feature maker.',
      s: { lock: T('frozen: 11.2M weights unchanged', -0.6, 3.6, { z: 0, fs: 13, b: 1, c: 'blue' }) },
    },
    {
      t: 'Then fine-tune, gently', b: ['For extra accuracy, unfreeze the last stages and keep training with a <b>small learning rate</b> (for example 10× smaller for the backbone than the head), so the pretrained knowledge is adjusted, not destroyed.', 'Use the same normalisation the model was pretrained with (P2.12).'],
      n: 'Amber: unfrozen stages learning slowly. Blue: still frozen.',
      s: { bb2: { c: 'amber' }, bb3: { c: 'amber' }, lock: { t: 'last stages unfrozen, rate × 0.1', c: 'amber' } },
    },
  ],
  math: {
    blocks: [
      { h: 'New head weights', f: 'features × classes + classes        512 × 20 + 20 = 10,260' },
      { h: 'Two learning rates', f: 'head:      η = 1e-3\nbackbone:  η = 1e-4   (about 10× smaller)' },
      { h: 'When to choose which', f: 'little data, similar photos   → freeze, train head\nmore data or different photos → fine-tune more layers' },
    ],
    example: {
      intro: 'ResNet-18 (11.7M parameters) for 20 categories.',
      steps: ['Old head: 512 × 1,000 + 1,000 = 513,000 weights; removed.', 'New head: 512 × 20 + 20 = <b>10,260</b> weights.', 'Backbone: 11,689,512 − 513,000 = <b>11,176,512</b> weights, frozen at first.', 'Trainable share with the backbone frozen: 10,260 / 11,186,772 ≈ <b>0.09%</b>.'],
    },
  },
  code: {
    scratch: { why: 'Why good features matter: a simple head on "pretrained" features vs on raw pixels, with only 10 examples per class.', src: `import numpy as np

rng = np.random.default_rng(0)
classes, per_class, dim = 5, 10, 400
centres = rng.normal(size=(classes, 8))
mix = rng.normal(size=(8, dim))                     # pixels are a messy mix of a few true factors


def make(n):
    y = rng.integers(0, classes, n)
    factors = centres[y] + rng.normal(0, 0.6, (n, 8))
    pixels = factors @ mix + rng.normal(0, 12.0, (n, dim))   # lighting, background, camera noise
    return pixels, factors, y


def nearest_centre(train_X, train_y, test_X, test_y):
    means = np.stack([train_X[train_y == c].mean(0) for c in range(classes)])
    pred = np.argmin(((test_X[:, None, :] - means[None]) ** 2).sum(-1), axis=1)
    return (pred == test_y).mean()


Xp, Xf, y = make(classes * per_class)
Tp, Tf, ty = make(2000)
print(f"head on raw pixels:          {nearest_centre(Xp, y, Tp, ty):.1%}")
print(f"head on 'pretrained' features: {nearest_centre(Xf, y, Tf, ty):.1%}")` },
    library: { colab: true, why: 'Swap ResNet-18’s head and freeze the backbone in PyTorch.', src: `import torch
from torch import nn
from torchvision.models import resnet18, ResNet18_Weights

PRETRAINED = False          # set True in Colab to download the ImageNet weights
model = resnet18(weights=ResNet18_Weights.DEFAULT if PRETRAINED else None)

for p in model.parameters():
    p.requires_grad = False                         # freeze the backbone
model.fc = nn.Linear(model.fc.in_features, 20)      # new head, trainable by default

trainable = sum(p.numel() for p in model.parameters() if p.requires_grad)
total = sum(p.numel() for p in model.parameters())
print(f"trainable {trainable:,} of {total:,} ({trainable / total:.2%})")
print("output for 4 photos:", tuple(model(torch.randn(4, 3, 224, 224)).shape))
print("normalise inputs with:", "ImageNet mean (0.485, 0.456, 0.406), std (0.229, 0.224, 0.225)")` },
    prod: { colab: true, why: 'Fine-tuning with two learning rates: unfreeze the last stage, keep the rest frozen.', src: `import torch
from torch import nn
from torchvision.models import resnet18

torch.manual_seed(0)
model = resnet18(weights=None)                      # use weights="DEFAULT" in Colab
model.fc = nn.Linear(512, 20)
for name, p in model.named_parameters():
    p.requires_grad = name.startswith(("layer4", "fc"))

opt = torch.optim.AdamW([
    {"params": model.layer4.parameters(), "lr": 1e-4},
    {"params": model.fc.parameters(), "lr": 1e-3},
], weight_decay=0.01)
X, y = torch.randn(16, 3, 224, 224), torch.randint(0, 20, (16,))
model.train()
for step in range(3):
    loss = nn.functional.cross_entropy(model(X), y)
    opt.zero_grad(); loss.backward(); opt.step()
    print(f"step {step}: loss {loss.item():.3f}")
print("learning rates:", [g["lr"] for g in opt.param_groups])
print("trainable:", f"{sum(p.numel() for p in model.parameters() if p.requires_grad):,}")` },
  },
  industry: {
    when: ['Almost every real image project.', 'New categories with only a few hundred photos.'],
    baseline: 'Pretrained backbone + new head, frozen first; then fine-tune the last stages if validation improves.',
    tools: ['torchvision.models with weights=…', 'timm', 'Hugging Face transformers for ViTs and CLIP'],
    tradeoffs: ['Freezing is fast and safe with little data; fine-tuning more layers gains accuracy but can overfit.', 'Bigger pretrained models are more accurate but slower to serve.'],
    failures: ['Wrong input normalisation for the pretrained weights.', 'A large learning rate on the backbone wiping out pretrained knowledge.', 'Forgetting to replace the head’s output size.'],
    shopsense: 'The project’s L1 fine-tunes a pretrained ResNet-18 for 20 categories; new categories later reuse the same backbone.',
    interview: [
      ['When would you freeze the backbone?', 'With little data that resembles the pretraining data; train only the new head to avoid overfitting.'],
      ['Why use a smaller learning rate for pretrained layers?', 'To adjust useful features gently rather than overwrite them.'],
    ],
  },
  quiz: [
    { q: 'New head from 512 features to 20 classes (with bias) has…', opts: ['512', '10,240', '10,260', '20'], a: 2, why: '512 × 20 + 20.' },
    { q: 'Freezing the backbone means…', opts: ['Deleting it', 'Its weights are not updated', 'It runs faster', 'It is quantised'], a: 1, why: 'requires_grad = False.' },
    { q: 'Fine-tuning pretrained layers should use…', opts: ['A larger learning rate', 'A smaller learning rate', 'No optimizer', 'Random weights'], a: 1, why: 'Adjust, do not destroy.' },
    { q: 'You have 150 photos per category. First step?', opts: ['Train a big model from scratch', 'Freeze a pretrained backbone and train a new head', 'Use a ViT from scratch', 'Collect a million photos first'], a: 1, why: 'Fast, data-efficient.' },
    { q: 'Inputs to an ImageNet-pretrained model should be normalised with…', opts: ['Any values', 'The ImageNet mean and std', 'Mean 0.5', 'No normalisation'], a: 1, why: 'Match the pretraining.' },
  ],
  exercise: {
    task: ['Write <code>trainable_share(backbone_params, features, classes)</code>: the new head has features × classes + classes weights; return <code>(head_params, share)</code> where share = head / (backbone + head).'],
    starter: `def trainable_share(backbone_params, features, classes):
    pass


print(trainable_share(11_176_512, 512, 20))`,
    check: `head, share = trainable_share(11_176_512, 512, 20)
assert head == 10260 and abs(share - 10260 / 11186772) < 1e-12`,
    solution: `def trainable_share(backbone_params, features, classes):
    head = features * classes + classes
    return head, head / (backbone_params + head)


print(trainable_share(11_176_512, 512, 20))`,
    hint: 'Compute the head first; then divide by the total.',
  },
};

// ===================================================================== P2.17
const l17 = {
  id: 'p2-17', title: 'Detection and segmentation', time: '35 minutes',
  sub: 'Classification says what is in a photo. Detection also says where, with boxes. Segmentation goes further and labels every pixel. Choose the cheapest task that answers the business question.',
  plain: 'Classification answers "is there a saree in this photo?". Detection draws a rectangle around each item: "saree here, blouse there". Segmentation colours in exactly which pixels belong to the saree, which is useful for cutting out the background.',
  terms: [
    ['Classification', 'One label (or a few) for the whole image.'],
    ['Detection', 'Boxes around objects, each with a label and a confidence.'],
    ['Segmentation', 'A label for every pixel, giving exact outlines.'],
    ['IoU (intersection over union)', 'Overlap of two boxes: shared area divided by combined area.'],
    ['Non-maximum suppression (NMS)', 'Keep the best box and remove other boxes that overlap it heavily.'],
  ],
  learn: ['Tell classification, detection and segmentation apart and pick the right one', 'Compute IoU for two boxes', 'Explain non-maximum suppression'],
  legend: [[DATA, 'photo'], [GOOD, 'box or mask'], [BAD, 'duplicate box'], [SIGNAL, 'overlap']],
  steps: [
    {
      t: 'Three questions, three tasks', b: ['<b>Classification:</b> "is this a saree listing?" <b>Detection:</b> "where is the saree, and is there also a blouse in the photo?" <b>Segmentation:</b> "which pixels are the saree?", for removing a messy background.'],
      n: 'Each task needs more labelling effort and more compute than the one before.',
      s: mg(row('tk', ['classify: saree', 'detect: boxes', 'segment: pixels'], { x: 0, y: 0, dx: 3.6, c: 'blue', w: 3.0, d: 2.4, top: 1, fs: 11 }), { tk1: { c: 'amber' }, tk2: { c: 'green' } }),
    },
    {
      t: 'Boxes and IoU', b: ['A model predicts a box (10, 10)–(60, 60); the true box is (30, 30)–(80, 80). They share a 30 × 30 square = 900. Combined area = 2,500 + 2,500 − 900 = 4,100.', 'IoU = 900 / 4,100 = <b>0.22</b>. A detection usually counts as correct when IoU ≥ 0.5.'],
      n: 'Coral outline: predicted box. Green outline: true box. Amber: their overlap.',
      clear: true,
      s: { pb: Z('predicted', 1.6, 1.6, 3.2, 3.2, { c: 'coral' }), tb: Z('', 2.9, 2.9, 3.2, 3.2, { c: 'green' }), tl: T('true', 5.0, 4.2, { z: 0, fs: 13, b: 1, c: 'green' }), ov: Tl('900', 2.25, 2.25, { top: 1, c: 'amber', w: 1.9, d: 1.9, fs: 12 }), iou: T('IoU = 900 / 4,100 = 0.22', -0.8, 5.0, { z: 0, fs: 13, b: 1, c: 'coral' }) },
    },
    {
      t: 'Non-maximum suppression', b: ['Detectors often fire several overlapping boxes on the same saree: 0.92, 0.88 and 0.75. NMS keeps the highest-scoring box and removes others that overlap it with IoU above a threshold (for example 0.5).'],
      n: 'Coral outlines: duplicate boxes removed. The blouse box overlaps nothing, so it stays.',
      clear: true,
      s: { b2: Z('', 1.9, 1.9, 3.0, 3.0, { c: 'coral' }), b3: Z('', 1.1, 2.0, 3.0, 3.0, { c: 'coral' }), b1: Tl('saree 0.92\nkept', 1.5, 1.5, { top: 1, c: 'green', w: 2.6, d: 2.6, fs: 11 }), rm: T('0.88 and 0.75: removed', 0.4, 4.8, { z: 0, fs: 13, b: 1, c: 'coral' }), b4: Tl('blouse 0.81\nkept', 6.2, 1.0, { top: 1, c: 'green', w: 2.2, d: 2.0, fs: 11 }) },
    },
    {
      t: 'Pick the cheapest task that works', b: ['Category assignment only needs <b>classification</b>, the Phase 2 project’s task. Counting items in a bundle photo needs detection. A clean white-background product image needs segmentation.', 'Labelling boxes or masks costs far more than one label per photo, so do not choose a harder task than you need.'],
      n: 'Business question first, then the task.',
      clear: true,
      s: mg(row('ch', ['category\n→ classify', 'bundle count\n→ detect', 'white background\n→ segment'], { x: 0, y: 0, dx: 0, dy: 2.2, c: 'violet', w: 4.2, d: 1.8, top: 1, fs: 11 }), { ch0: { c: 'green' } }),
    },
  ],
  math: {
    blocks: [
      { h: 'IoU', f: 'IoU = area(A ∩ B) / area(A ∪ B) = overlap / (area A + area B − overlap)' },
      { h: 'NMS', f: 'sort boxes by score; repeat: keep the top box, drop boxes with IoU > threshold with it' },
      { h: 'Detection metric', f: 'mAP: average precision over classes (and often over IoU thresholds 0.5 … 0.95)' },
    ],
    example: {
      intro: 'Boxes A = (10, 10, 60, 60) and B = (30, 30, 80, 80) as (x1, y1, x2, y2).',
      steps: ['Overlap: x from 30 to 60, y from 30 to 60 → 30 × 30 = <b>900</b>.', 'Areas: A = 50 × 50 = 2,500; B = 2,500.', 'Union = 2,500 + 2,500 − 900 = 4,100.', 'IoU = 900 / 4,100 = <b>0.22</b>: not a match at the 0.5 threshold.'],
    },
  },
  code: {
    scratch: { why: 'IoU of two boxes with plain Python.', src: `def iou(a, b):
    x1, y1 = max(a[0], b[0]), max(a[1], b[1])
    x2, y2 = min(a[2], b[2]), min(a[3], b[3])
    overlap = max(0, x2 - x1) * max(0, y2 - y1)
    area = lambda r: (r[2] - r[0]) * (r[3] - r[1])
    return overlap / (area(a) + area(b) - overlap)


print(round(iou((10, 10, 60, 60), (30, 30, 80, 80)), 3))
print(round(iou((10, 10, 60, 60), (15, 15, 65, 65)), 3), "<- same saree, slightly shifted")
print(iou((0, 0, 10, 10), (20, 20, 30, 30)), "<- no overlap")` },
    library: { why: 'Non-maximum suppression with NumPy.', src: `import numpy as np

boxes = np.array([[10, 10, 110, 160], [14, 18, 112, 158], [5, 12, 100, 150], [200, 40, 280, 120]], float)
scores = np.array([0.92, 0.88, 0.75, 0.81])
labels = ["saree", "saree", "saree", "blouse"]


def nms(boxes, scores, thr=0.5):
    order, keep = scores.argsort()[::-1], []
    while order.size:
        i = order[0]; keep.append(int(i))
        xx1 = np.maximum(boxes[i, 0], boxes[order[1:], 0]); yy1 = np.maximum(boxes[i, 1], boxes[order[1:], 1])
        xx2 = np.minimum(boxes[i, 2], boxes[order[1:], 2]); yy2 = np.minimum(boxes[i, 3], boxes[order[1:], 3])
        inter = np.clip(xx2 - xx1, 0, None) * np.clip(yy2 - yy1, 0, None)
        area = (boxes[:, 2] - boxes[:, 0]) * (boxes[:, 3] - boxes[:, 1])
        iou = inter / (area[i] + area[order[1:]] - inter)
        order = order[1:][iou <= thr]
    return keep


for i in nms(boxes, scores):
    print(f"kept {labels[i]} {scores[i]:.2f} box {boxes[i].astype(int).tolist()}")` },
    prod: { colab: true, why: 'torchvision’s box tools and the output format of a detection model.', src: `import torch
from torchvision.models.detection import fasterrcnn_mobilenet_v3_large_fpn
from torchvision.ops import box_iou, nms

a = torch.tensor([[10., 10., 60., 60.]]); b = torch.tensor([[30., 30., 80., 80.]])
print("IoU:", round(box_iou(a, b).item(), 3))
boxes = torch.tensor([[10., 10., 110., 160.], [14., 18., 112., 158.], [200., 40., 280., 120.]])
print("NMS keeps indices:", nms(boxes, torch.tensor([0.92, 0.88, 0.81]), 0.5).tolist())

model = fasterrcnn_mobilenet_v3_large_fpn(weights=None, weights_backbone=None, num_classes=21).eval()
with torch.no_grad():
    out = model([torch.rand(3, 320, 320)])[0]
print("a detector returns, per image:", sorted(out.keys()))
print("parameters:", f"{sum(p.numel() for p in model.parameters()) / 1e6:.1f}M (use weights='DEFAULT' in Colab for a trained model)")` },
  },
  industry: {
    when: ['Detection: counting items, finding products in shelf or bundle photos, safety checks.', 'Segmentation: background removal, measuring areas, medical imaging (Phase 8).'],
    baseline: 'Start with classification if it answers the question; for detection, fine-tune a pretrained detector such as YOLO or Faster R-CNN.',
    tools: ['torchvision detection models, Ultralytics YOLO', 'Segment Anything (SAM) for masks', 'Label Studio, CVAT for labelling'],
    tradeoffs: ['Detection and segmentation need costly labels and more compute.', 'Smaller detectors are fast but miss small objects.'],
    failures: ['Choosing segmentation when classification would do.', 'NMS threshold too low, removing genuinely separate items that overlap.', 'Evaluating detection with accuracy instead of mAP.'],
    shopsense: 'ShopSense classifies photos for categories; a later feature uses segmentation to give every listing a clean white background.',
    interview: [
      ['What is IoU and why does it matter?', 'Overlap divided by union of two boxes; it decides whether a predicted box matches a true one.'],
      ['What does non-maximum suppression do?', 'Removes lower-scoring boxes that heavily overlap a higher-scoring box of the same object.'],
    ],
  },
  quiz: [
    { q: 'Boxes (10,10,60,60) and (30,30,80,80): IoU?', opts: ['0.36', '0.22', '0.5', '0.9'], a: 1, why: '900 / 4,100.' },
    { q: 'Which task labels every pixel?', opts: ['Classification', 'Detection', 'Segmentation', 'Embedding'], a: 2, why: 'Pixel-level masks.' },
    { q: 'NMS removes…', opts: ['Low-confidence classes', 'Boxes heavily overlapping a better box', 'All small boxes', 'Background pixels'], a: 1, why: 'Duplicates.' },
    { q: 'To assign one category per listing photo you need…', opts: ['Segmentation', 'Detection', 'Classification', 'All three'], a: 2, why: 'Cheapest task that works.' },
    { q: 'A common IoU threshold for a correct detection is…', opts: ['0.05', '0.5', '0.99', '1.0'], a: 1, why: 'Standard choice.' },
  ],
  exercise: {
    task: ['Write <code>iou(a, b)</code> for boxes (x1, y1, x2, y2). Return 0 when they do not overlap.'],
    starter: `def iou(a, b):
    pass


print(iou((10, 10, 60, 60), (30, 30, 80, 80)))`,
    check: `assert abs(iou((10, 10, 60, 60), (30, 30, 80, 80)) - 900 / 4100) < 1e-12
assert iou((0, 0, 10, 10), (20, 20, 30, 30)) == 0
assert iou((0, 0, 10, 10), (0, 0, 10, 10)) == 1`,
    solution: `def iou(a, b):
    w = max(0, min(a[2], b[2]) - max(a[0], b[0]))
    h = max(0, min(a[3], b[3]) - max(a[1], b[1]))
    overlap = w * h
    union = (a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - overlap
    return overlap / union


print(iou((10, 10, 60, 60), (30, 30, 80, 80)))`,
    hint: 'The overlap is the rectangle from the larger starts to the smaller ends; clip negative sizes to 0.',
  },
};

// ===================================================================== P2.18
const l18 = {
  id: 'p2-18', title: 'Image embeddings and similarity', time: '35 minutes',
  sub: 'Remove the head from a trained network and each photo becomes a list of numbers that captures what it looks like. Similar photos get similar lists, which powers duplicate detection and visual search.',
  plain: 'An embedding is a photo’s fingerprint: a list of numbers describing what it looks like. Two photos of the same saree, even with different lighting or cropping, get nearly the same fingerprint. Comparing fingerprints is how we catch a seller uploading the same product twice.',
  terms: [
    ['Embedding', 'A vector (for example 512 numbers) that summarises an image, taken from a network’s last layers.'],
    ['Cosine similarity', 'How closely two vectors point the same way: 1 is identical direction, 0 is unrelated.'],
    ['Near-duplicate', 'A photo that is almost the same as another, perhaps cropped, resized or slightly edited.'],
    ['Nearest neighbours', 'The stored items whose embeddings are most similar to a query.'],
  ],
  learn: ['Get an embedding from a CNN by removing its head', 'Compute cosine similarity and choose a duplicate threshold', 'Search for the most similar images efficiently'],
  legend: [[DATA, 'photo'], [MODEL, 'network'], [GOOD, 'similar'], [BAD, 'duplicate']],
  steps: [
    {
      t: 'The network without its head', b: ['Pass a photo through the backbone (P2.16) and stop before the head. Out comes a vector of 512 numbers: the photo’s embedding.'],
      n: 'The head turns this vector into categories; without it, the vector itself is useful.',
      s: { ph: B('', 0, 0, { c: 'coral', w: 1.6, d: 0.1, h: 1.6, sub: 'saree photo', noshadow: 1 }), bb: B('backbone', 3.4, 0, { c: 'violet', w: 2.0, d: 1.6, h: 1.0, fs: 11 }), em: Tl('512 numbers', 7.0, 0, { top: 1, c: 'green', w: 2.4, d: 1.2, fs: 11 }) },
      l: { a: L('ph', 'bb', { flow: 1 }), b: L('bb', 'em', { flow: 1, c: 'green' }) },
    },
    {
      t: 'Similar photos land close together', b: ['Plot embeddings in a simplified 2-D picture: sarees cluster together, bedsheets in another area. The same saree photographed twice lands almost on top of itself.'],
      n: 'Real embeddings have 512 dimensions; the idea is the same.',
      clear: true,
      s: { ...Object.fromEntries([[0, 0], [0.8, 0.4], [0.3, 1.0], [1.1, 1.2]].map(([x, y], i) => [`s${i}`, O(x, y, { r: 0.28, c: 'coral' })])), ...Object.fromEntries([[5, 0.2], [5.7, 0.9], [5.2, 1.6]].map(([x, y], i) => [`b${i}`, O(x, y, { r: 0.28, c: 'blue' })])), dup: O(1.25, 1.35, { r: 0.28, c: 'amber' }), sl: T('sarees', 0.5, 2.6, { z: 0, fs: 13, b: 1, c: 'coral' }), bl: T('bedsheets', 5.3, 2.8, { z: 0, fs: 13, b: 1, c: 'blue' }) },
    },
    {
      t: 'Cosine similarity', b: ['Compare two embeddings by the angle between them: cos = (a · b) / (‖a‖ ‖b‖). For a = [1, 2, 2] and b = [2, 1, 2]: 8 / (3 × 3) = <b>0.89</b>.', 'Two uploads of the same saree typically score above 0.95; different sarees score lower.'],
      n: 'Normalise vectors to length 1 first; then cosine similarity is just a dot product.',
      s: { dup: { hl: 1 }, cs: T('same saree, re-uploaded: 0.98', 1.0, 3.6, { z: 0, fs: 13, b: 1, c: 'amber' }) },
    },
    {
      t: 'Catch duplicates at upload', b: ['When Rohit uploads a photo, compare its embedding with existing listings. Above the threshold (say 0.95): flag it as a possible duplicate for review.', 'With millions of listings, a vector index (Phase 3 and 5) finds the nearest neighbours in milliseconds.'],
      n: 'Choose the threshold on labelled pairs, balancing missed duplicates against false alarms.',
      clear: true,
      s: { up: Tl('new\nupload', 0, 0, { top: 1, c: 'coral', w: 1.8, d: 1.6, fs: 11 }), ix: B('embedding\nsearch', 3.6, 0, { c: 'teal', w: 2.0, d: 1.4, h: 0.8, fs: 10.5 }), fl: Tl('0.98\npossible duplicate', 7.4, 0, { top: 1, c: 'amber', w: 3.0, d: 1.8, fs: 11 }) },
      l: { a: L('up', 'ix', { flow: 1 }), b: L('ix', 'fl', { flow: 1, c: 'amber' }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Cosine similarity', f: 'cos(a, b) = (a · b) / (‖a‖ · ‖b‖)        between −1 and 1' },
      { h: 'Normalised vectors', f: 'â = a / ‖a‖   →   cos(a, b) = â · b̂', p: 'Store normalised embeddings so every comparison is one dot product.' },
    ],
    example: {
      intro: 'a = [1, 2, 2], b = [2, 1, 2].',
      steps: ['Dot product: 1·2 + 2·1 + 2·2 = <b>8</b>.', '‖a‖ = √(1 + 4 + 4) = 3; ‖b‖ = 3.', 'cos = 8 / 9 = <b>0.89</b>.', 'Above a 0.95 duplicate threshold? No: similar, but not a duplicate.'],
    },
  },
  code: {
    scratch: { why: 'Cosine similarity and a duplicate check with plain Python.', src: `from math import sqrt


def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    return dot / (sqrt(sum(x * x for x in a)) * sqrt(sum(y * y for y in b)))


print(round(cosine([1, 2, 2], [2, 1, 2]), 3))
listing = [0.9, 0.1, 0.4, 0.7]
reupload = [0.88, 0.12, 0.41, 0.69]
other = [0.1, 0.9, 0.2, 0.3]
for name, v in [("re-upload", reupload), ("other saree", other)]:
    s = cosine(listing, v)
    print(f"{name:12s} similarity {s:.3f} ->", "possible duplicate" if s > 0.95 else "different")` },
    library: { why: 'Finding near-duplicate listings among 2,000 embeddings with NumPy.', src: `import numpy as np

rng = np.random.default_rng(0)
emb = rng.normal(size=(2000, 128))
dups = rng.choice(2000, 10, replace=False)
copies = emb[dups] + rng.normal(0, 0.15, (10, 128))         # re-uploads with small edits
allv = np.vstack([emb, copies])
allv /= np.linalg.norm(allv, axis=1, keepdims=True)

sims = allv[2000:] @ allv[:2000].T                         # each copy vs every listing
best = sims.argmax(axis=1)
print("copies matched to their originals:", int((best == dups).sum()), "of 10")
print("typical similarity, copy vs original:", round(float(sims.max(axis=1).mean()), 3))
rand = allv[:2000] @ allv[:2000].T
print("typical similarity, unrelated listings:", round(float(np.abs(rand[np.triu_indices(2000, 1)]).mean()), 3))` },
    prod: { colab: true, why: 'Embeddings from ResNet-18 with the head removed, and a top-3 similar search.', src: `import torch
from torch import nn
from torchvision.models import resnet18

torch.manual_seed(0)
backbone = resnet18(weights=None)                  # use weights="DEFAULT" in Colab for meaningful embeddings
backbone.fc = nn.Identity()                        # remove the head -> 512 numbers per photo
backbone.eval()

catalogue = nn.functional.interpolate(torch.rand(50, 3, 7, 7), size=224, mode="bilinear")   # 50 distinct 'photos'
query = catalogue[7] + 0.02 * torch.randn(3, 224, 224)     # a slightly edited re-upload of listing 7
with torch.no_grad():
    raw = backbone(catalogue)
    centre = raw.mean(0, keepdim=True)                         # subtract the average embedding first
    E = nn.functional.normalize(raw - centre, dim=1)
    q = nn.functional.normalize(backbone(query[None]) - centre, dim=1)
scores = (q @ E.T).squeeze(0)
top = scores.topk(3)
print("embedding size:", E.shape[1])
print("most similar listings:", top.indices.tolist(), "scores:", [round(s, 3) for s in top.values.tolist()])` },
  },
  industry: {
    when: ['Duplicate and near-duplicate detection.', 'Visual search ("find similar products").', 'Clustering a catalogue (P1.19) and recommendations.'],
    baseline: 'Embeddings from a pretrained backbone (or CLIP) with cosine similarity and a threshold tuned on labelled pairs.',
    tools: ['torchvision or timm backbones, CLIP', 'FAISS, vector databases (Phase 5)', 'Perceptual hashes for exact duplicates'],
    tradeoffs: ['General pretrained embeddings are quick; embeddings fine-tuned on your products separate look-alikes better.', 'Exhaustive comparison is exact but slow at scale; approximate indexes are fast but can miss a few.'],
    failures: ['Comparing unnormalised vectors with dot products.', 'Mixing embeddings from two different model versions in one index.', 'One global threshold for all categories.'],
    shopsense: 'L2 of the Phase 2 project flags near-duplicate listings at upload by comparing embeddings with existing products in the same category.',
    interview: [
      ['How do you get an image embedding from a classifier?', 'Remove or bypass the final classification layer and use the penultimate features, usually normalised.'],
      ['Why cosine similarity rather than Euclidean distance?', 'It compares direction, ignoring overall magnitude; with normalised vectors the two are equivalent for ranking.'],
    ],
  },
  quiz: [
    { q: 'cos([1, 2, 2], [2, 1, 2]) =', opts: ['0.67', '0.89', '1.0', '8'], a: 1, why: '8 / 9.' },
    { q: 'Cosine similarity of a vector with itself?', opts: ['0', '0.5', '1', 'Its length'], a: 2, why: 'Same direction.' },
    { q: 'How do you get an embedding from ResNet?', opts: ['Use the softmax output', 'Remove the head and take the 512 features', 'Use the input pixels', 'Average the weights'], a: 1, why: 'Penultimate features.' },
    { q: 'Why normalise embeddings?', opts: ['Smaller files', 'Then cosine similarity is a dot product', 'Required by PyTorch', 'To add labels'], a: 1, why: 'Fast comparisons.' },
    { q: 'You upgrade the embedding model. Old vectors should…', opts: ['Stay mixed with new ones', 'Be recomputed with the new model', 'Be averaged', 'Be deleted without replacement'], a: 1, why: 'Different spaces do not compare.' },
  ],
  exercise: {
    task: ['Write <code>cosine(a, b)</code> and <code>possible_duplicates(query, catalogue, threshold)</code> returning the indices in <code>catalogue</code> whose similarity with <code>query</code> is above the threshold.'],
    starter: `from math import sqrt


def cosine(a, b):
    pass


def possible_duplicates(query, catalogue, threshold=0.95):
    pass


print(cosine([1, 2, 2], [2, 1, 2]))`,
    check: `assert abs(cosine([1, 2, 2], [2, 1, 2]) - 8 / 9) < 1e-12
cat = [[0.9, 0.1, 0.4], [0.1, 0.9, 0.2], [0.88, 0.12, 0.41]]
assert possible_duplicates([0.9, 0.1, 0.4], cat) == [0, 2]`,
    solution: `from math import sqrt


def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    return dot / (sqrt(sum(x * x for x in a)) * sqrt(sum(y * y for y in b)))


def possible_duplicates(query, catalogue, threshold=0.95):
    return [i for i, v in enumerate(catalogue) if cosine(query, v) > threshold]


print(cosine([1, 2, 2], [2, 1, 2]))`,
    hint: 'Dot product divided by the product of the two lengths; then a list comprehension with enumerate.',
  },
};

// ===================================================================== P2.19
const l19 = {
  id: 'p2-19', title: 'Confidence, calibration and Grad-CAM', time: '45 minutes',
  sub: 'The story’s rule was "if unsure, ask Meena". That only works if "94% sure" really means right 94% of the time. This lesson checks confidence, fixes it, sets the review threshold, and shows which part of the photo the model looked at.',
  plain: 'A weather forecaster who says "90% chance of rain" should be right about 9 times in 10. If it rains only 6 times in 10, their confidence is inflated. Neural networks are often overconfident in the same way. Calibration corrects the numbers, so a threshold like "below 80%, ask a person" means what it says. Grad-CAM shows a heatmap of where the model was looking.',
  terms: [
    ['Confidence', 'The model’s top probability, such as 0.94 for "saree".'],
    ['Calibration', 'How well confidence matches real accuracy. Calibrated: 90% confident predictions are right 90% of the time.'],
    ['Reliability chart', 'Accuracy plotted against confidence, in bins. A calibrated model lies on the diagonal.'],
    ['Temperature scaling', 'Divide the scores by one number T before softmax to soften overconfident probabilities.'],
    ['Coverage', 'The share of photos the model handles automatically, without human review.'],
    ['Grad-CAM', 'A heatmap of which image regions most increased the predicted category’s score.'],
  ],
  learn: ['Measure calibration with a reliability chart and expected calibration error', 'Calibrate with temperature scaling', 'Choose a confidence threshold for a precision target, and read a Grad-CAM heatmap'],
  legend: [[GOOD, 'calibrated'], [BAD, 'overconfident'], [SIGNAL, 'review'], [DATA, 'auto']],
  steps: [
    {
      t: 'Is "90% sure" right 90% of the time?', b: ['Group the model’s predictions by confidence and check accuracy in each group. Here, predictions made with about 95% confidence are right only 80% of the time.', 'The model is <b>overconfident</b>, which is common for modern networks.'],
      n: 'Each tile is one confidence group: what the model claims, and how often it is really right.',
      s: mg(row('cb', ['claims 65%\nright 55%', 'claims 75%\nright 62%', 'claims 85%\nright 70%', 'claims 95%\nright 80%'], { x: 0, y: 0, dx: 2.9, c: 'coral', w: 2.5, d: 1.8, top: 1, fs: 11 }), {}),
    },
    {
      t: 'Temperature scaling', b: ['Divide every score by a temperature <b>T</b> before softmax (D.03). T > 1 softens the probabilities without changing which category wins.', 'Pick T on validation data to make the reliability chart match; here T = 1.8 brings the 95% claims down to about 81%, matching the 80% reality.'],
      n: 'Green: after temperature scaling, the claims match reality. One number, fitted after training.',
      s: { cb0: { t: 'claims 57%\nright 55%', c: 'green' }, cb1: { t: 'claims 64%\nright 62%', c: 'green' }, cb2: { t: 'claims 72%\nright 70%', c: 'green' }, cb3: { t: 'claims 81%\nright 80%', c: 'green' } },
    },
    {
      t: 'Set the review threshold', b: ['The business needs at least <b>95% precision</b> on auto-assigned categories. Sort predictions by calibrated confidence and find the lowest threshold where the auto-assigned group still reaches 95%.', 'Everything below goes to Meena. Here: threshold 0.82, <b>coverage 78%</b>, with 22% sent for review.'],
      n: 'Higher threshold: more precise, but more work for Meena. The business target decides.',
      clear: true,
      s: { au: Tl('auto-assign 78%\nprecision 95%', 0, 0, { top: 1, c: 'green', w: 4.6, d: 1.8, fs: 11.5 }), rv: Tl('Meena 22%', 5.6, 0, { top: 1, c: 'amber', w: 2.2, d: 1.8, fs: 11.5 }), th: T('threshold 0.82', 3.4, 2.6, { z: 0, fs: 13, b: 1, c: 'violet' }) },
    },
    {
      t: 'Unknown categories', b: ['Softmax always picks one of the 20 known categories, even for a "kurta set" it has never seen. Low confidence or high entropy (D.04) on such photos is a warning sign.', 'Route them to review, and collect them: they become the training data for the new category.'],
      n: 'Monitoring how many photos fall below the threshold also reveals drift (Phase 6).',
      warn: true,
      clear: true,
      s: { nw: Tl('kurta set\nbest guess 41%', 0, 0, { top: 1, c: 'coral', w: 2.8, d: 1.8, fs: 11 }), rv2: Tl('Meena reviews\nsaves as data', 4.8, 0, { top: 1, c: 'amber', w: 2.8, d: 1.8, fs: 11 }) },
      l: { a: L('nw', 'rv2', { flow: 1, c: 'amber' }) },
    },
    {
      t: 'Grad-CAM: where was it looking?', b: ['Grad-CAM weighs the last convolution layer’s feature maps by how much they raise the "saree" score, and draws the result as a heatmap over the photo.', 'Hot on the border and pallu: good. Hot on a watermark or the shop’s background: the model has learned a shortcut, so fix the data.'],
      n: 'Use Grad-CAM to debug and to explain decisions to reviewers.',
      clear: true,
      s: { ...Object.fromEntries(Array.from({ length: 16 }, (_, i) => { const r = Math.floor(i / 4), c = i % 4; const hot = c === 3 || (r === 3 && c >= 2); return [`h${i}`, Tl('', c * 1.1, r * 1.1, { c: hot ? 'coral' : c === 2 ? 'amber' : 'blue', w: 1.0, d: 1.0 })]; })), hl: T('hot on the border: good', 6.6, 1.6, { z: 0, fs: 13, b: 1, c: 'green' }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Expected calibration error (ECE)', f: 'ECE = Σ_bins (n_bin / n) · |accuracy_bin − confidence_bin|' },
      { h: 'Temperature scaling', f: 'p = softmax(z / T)        T fitted on validation data by minimising cross-entropy' },
      { h: 'Grad-CAM', f: 'α_k = mean over pixels of ∂score/∂A_k        heatmap = ReLU(Σ_k α_k A_k)', p: 'A_k are the last convolution layer’s feature maps.' },
    ],
    example: {
      intro: 'Two bins: 400 predictions at average confidence 0.95 with accuracy 0.80; 600 at 0.70 with accuracy 0.62.',
      steps: ['Bin 1 gap: |0.80 − 0.95| = 0.15, weight 400 / 1,000 = 0.4 → 0.06.', 'Bin 2 gap: |0.62 − 0.70| = 0.08, weight 0.6 → 0.048.', 'ECE = 0.06 + 0.048 = <b>0.108</b>: confidence is off by about 11 points on average.', 'After temperature scaling, ECE typically falls to about 0.02.'],
    },
  },
  code: {
    scratch: { why: 'Reliability bins and expected calibration error with plain Python.', src: `conf = [0.95, 0.97, 0.92, 0.96, 0.94, 0.72, 0.68, 0.75, 0.66, 0.71]
correct = [1, 1, 0, 1, 1, 1, 0, 1, 0, 1]

bins = {}
for c, ok in zip(conf, correct):
    b = min(int(c * 10), 9)                     # 0.9x -> bin 9
    bins.setdefault(b, []).append((c, ok))

ece = 0.0
for b, items in sorted(bins.items()):
    avg_c = sum(c for c, _ in items) / len(items)
    acc = sum(ok for _, ok in items) / len(items)
    ece += len(items) / len(conf) * abs(acc - avg_c)
    print(f"bin {b / 10:.1f}-{(b + 1) / 10:.1f}: confidence {avg_c:.2f}, accuracy {acc:.2f}, n = {len(items)}")
print(f"ECE = {ece:.3f}")` },
    library: { why: 'Temperature scaling, then a threshold for 95% precision, with NumPy.', src: `import numpy as np

rng = np.random.default_rng(0)
n, k = 4000, 20


def softmax(z):
    z = z - z.max(1, keepdims=True); e = np.exp(z); return e / e.sum(1, keepdims=True)


z = rng.normal(0, 1, (n, k))
z[np.arange(n), rng.integers(0, k, n)] += rng.normal(5.0, 1.5, n)
true = np.array([rng.choice(k, p=p) for p in softmax(z)])   # honest probabilities
logits = z * 2.0                                             # the network's scores are twice too sharp


def ece(p, y, bins=10):
    conf, pred = p.max(1), p.argmax(1)
    edges = np.linspace(0, 1, bins + 1); total = 0.0
    for lo, hi in zip(edges[:-1], edges[1:]):
        m = (conf > lo) & (conf <= hi)
        if m.any():
            total += m.mean() * abs((pred[m] == y[m]).mean() - conf[m].mean())
    return total


val, test = slice(0, 2000), slice(2000, None)
nll = lambda T: -np.log(softmax(logits[val] / T)[np.arange(2000), true[val]] + 1e-12).mean()
T = min(np.arange(0.5, 5.0, 0.05), key=nll)
p_raw, p_cal = softmax(logits[test]), softmax(logits[test] / T)
print(f"temperature T = {T:.2f}; ECE before {ece(p_raw, true[test]):.3f}, after {ece(p_cal, true[test]):.3f}")

conf, ok = p_cal.max(1), p_cal.argmax(1) == true[test]
for t in np.arange(0.3, 1.0, 0.01):
    m = conf >= t
    if ok[m].mean() >= 0.95:
        print(f"threshold {t:.2f}: precision {ok[m].mean():.1%}, coverage {m.mean():.1%}, to review {1 - m.mean():.1%}")
        print("(this synthetic task is hard; a real fine-tuned classifier covers far more)")
        break` },
    prod: { colab: true, why: 'Grad-CAM on a small CNN in PyTorch, using hooks on the last convolution layer.', src: `import torch
from torch import nn

torch.manual_seed(0)
net = nn.Sequential(nn.Conv2d(3, 16, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
                    nn.Conv2d(16, 32, 3, padding=1), nn.ReLU(),
                    nn.AdaptiveAvgPool2d(1), nn.Flatten(), nn.Linear(32, 20)).eval()
target_layer = net[3]
store = {}
target_layer.register_forward_hook(lambda m, i, o: store.__setitem__("A", o))
target_layer.register_full_backward_hook(lambda m, gi, go: store.__setitem__("G", go[0]))

photo = torch.rand(1, 3, 64, 64)
scores = net(photo)
cls = scores.argmax().item()
net.zero_grad(); scores[0, cls].backward()

alpha = store["G"].mean(dim=(2, 3), keepdim=True)            # importance of each feature map
cam = torch.relu((alpha * store["A"]).sum(dim=1)).squeeze()  # weighted sum, keep positive evidence
cam = cam / (cam.max() + 1e-8)
print("predicted class:", cls, " heatmap shape:", tuple(cam.shape))
print("hottest region (row, col):", divmod(int(cam.argmax()), cam.shape[1]), " share above 0.5:", round(float((cam > 0.5).float().mean()), 3))` },
  },
  industry: {
    when: ['Any human-in-the-loop system: auto-approve when sure, review when not.', 'Explaining model decisions to reviewers, auditors or users.', 'Monitoring: a rising review rate signals drift.'],
    baseline: 'Temperature scaling on validation data, a threshold chosen for the business precision target, and Grad-CAM spot checks on errors.',
    tools: ['NumPy or torch for temperature scaling', 'pytorch-grad-cam, Captum', 'Reliability charts with matplotlib'],
    tradeoffs: ['A higher threshold raises precision but sends more work to reviewers.', 'Calibration fitted on old data drifts when photos change; refit regularly.'],
    failures: ['Using raw softmax confidence as if it were calibrated.', 'Choosing the threshold on the test set.', 'Grad-CAM showing attention on watermarks or backgrounds, ignored.'],
    shopsense: 'The project’s L2 calibrates the classifier, auto-assigns above the threshold that gives 95% precision, and sends the rest to Meena’s queue with a Grad-CAM preview.',
    interview: [
      ['What does it mean for a model to be calibrated?', 'Its predicted confidence matches observed accuracy, for example 80%-confident predictions are right about 80% of the time.'],
      ['How does temperature scaling work?', 'Divide logits by a single scalar T fitted on validation data, softening or sharpening probabilities without changing the predicted class.'],
    ],
  },
  quiz: [
    { q: 'Predictions at 95% confidence are right 80% of the time. The model is…', opts: ['Calibrated', 'Overconfident', 'Underconfident', 'Perfect'], a: 1, why: 'Claims exceed reality.' },
    { q: 'Temperature T > 1…', opts: ['Changes the predicted class', 'Softens probabilities without changing the winner', 'Sharpens them', 'Removes classes'], a: 1, why: 'Same argmax, flatter softmax.' },
    { q: 'Two bins: (n 400, conf 0.95, acc 0.80) and (n 600, conf 0.70, acc 0.62). ECE?', opts: ['0.08', '0.108', '0.15', '0.23'], a: 1, why: '0.4 × 0.15 + 0.6 × 0.08.' },
    { q: 'Raising the confidence threshold usually…', opts: ['Raises coverage', 'Raises precision but sends more to review', 'Lowers precision', 'Changes nothing'], a: 1, why: 'Fewer, surer auto-decisions.' },
    { q: 'Grad-CAM is hot on a watermark, not the saree. You should…', opts: ['Ship it', 'Fix the data: the model learned a shortcut', 'Raise the threshold', 'Ignore Grad-CAM'], a: 1, why: 'It is using the wrong evidence.' },
  ],
  exercise: {
    task: ['Write <code>choose_threshold(conf, correct, target)</code>: try each distinct confidence value from lowest to highest as a threshold t, and return the first t for which predictions with conf ≥ t have precision ≥ target. Return <code>None</code> if none does.'],
    starter: `def choose_threshold(conf, correct, target):
    pass


conf = [0.55, 0.62, 0.70, 0.81, 0.85, 0.90, 0.95, 0.97]
correct = [0, 1, 0, 1, 1, 1, 1, 1]
print(choose_threshold(conf, correct, 0.95))`,
    check: `conf = [0.55, 0.62, 0.70, 0.81, 0.85, 0.90, 0.95, 0.97]
correct = [0, 1, 0, 1, 1, 1, 1, 1]
assert choose_threshold(conf, correct, 0.95) == 0.81
assert choose_threshold(conf, correct, 0.75) == 0.55
assert choose_threshold([0.9], [0], 0.5) is None`,
    solution: `def choose_threshold(conf, correct, target):
    for t in sorted(set(conf)):
        kept = [ok for c, ok in zip(conf, correct) if c >= t]
        if kept and sum(kept) / len(kept) >= target:
            return t
    return None


conf = [0.55, 0.62, 0.70, 0.81, 0.85, 0.90, 0.95, 0.97]
correct = [0, 1, 0, 1, 1, 1, 1, 1]
print(choose_threshold(conf, correct, 0.95))`,
    hint: 'For each candidate t, keep the predictions with conf ≥ t and compute their share correct.',
  },
};

// ===================================================================== P2.20
const l20 = {
  id: 'p2-20', title: 'RNNs and LSTMs', time: '35 minutes',
  sub: 'Some data comes in order: the products a shopper views, words in a review, daily sales. Recurrent networks read a sequence one step at a time, carrying a memory forward, and their limits explain why transformers took over.',
  plain: 'Reading a sentence, you keep a running sense of what it is about, updating it word by word. A recurrent network does the same: it has a small memory (the hidden state) that it updates at every step. The trouble is that old information fades, like trying to remember the first word of a very long sentence.',
  terms: [
    ['Sequence', 'Data where order matters: clicks, words, daily values.'],
    ['Hidden state', 'The network’s running memory, updated at each step.'],
    ['RNN', 'A recurrent neural network: h_t = tanh(W x_t + U h_{t−1} + b).'],
    ['LSTM', 'An RNN with gates that decide what to keep, forget and output, so memory lasts longer.'],
    ['Vanishing gradient through time', 'Gradients shrink as they flow back over many steps, so early steps learn little.'],
  ],
  learn: ['Compute an RNN’s hidden states over a short sequence', 'Explain why memory and gradients fade over long sequences', 'Explain how LSTMs help, and why transformers replaced both'],
  legend: [[DATA, 'input step'], [MODEL, 'hidden state'], [GOOD, 'remembered'], [BAD, 'faded']],
  steps: [
    {
      t: 'A shopper’s session in order', b: ['Priya views: saree → blouse → bangles → saree fall. Predicting her next category needs the order, not just the set.', 'An RNN reads one view at a time.'],
      n: 'Each tile is one step in the sequence.',
      s: mg(row('x', ['saree', 'blouse', 'bangles', 'saree fall'], { x: 0, y: 0, dx: 2.6, c: 'blue', w: 2.1, d: 1.1, top: 1, fs: 11 }), {}),
    },
    {
      t: 'One memory, updated each step', b: ['At each step the RNN mixes the new input with its previous memory: h_t = tanh(W·x_t + U·h_{t−1}). The same weights are used at every step.', 'The final memory summarises the session and feeds the prediction.'],
      n: 'The arrows along the bottom carry the memory from step to step.',
      s: mg(row('h', ['h₁', 'h₂', 'h₃', 'h₄'], { x: 0, y: 2.4, dx: 2.6, c: 'violet', w: 1.4, d: 1.1, top: 1, fs: 12 }), {}),
      l: { a: L('x0', 'h0', { flow: 1 }), b: L('x1', 'h1', { flow: 1 }), c: L('x2', 'h2', { flow: 1 }), d: L('x3', 'h3', { flow: 1 }), e: L('h0', 'h1', { flow: 1, c: 'violet' }), f: L('h1', 'h2', { flow: 1, c: 'violet' }), g: L('h2', 'h3', { flow: 1, c: 'violet' }) },
    },
    {
      t: 'Memory fades', b: ['With h_t = tanh(0.5·x_t + 0.8·h_{t−1}) and a single input at step 1 (x = 1, then 0s): h = 0.46, 0.35, 0.28, 0.22… The first view’s influence shrinks every step.', 'Gradients flowing back shrink the same way, so long-range patterns are hard to learn.'],
      n: 'Fading colour shows the first input’s influence dying away.',
      s: { h0: { t: '0.46', c: 'green' }, h1: { t: '0.35', c: 'green' }, h2: { t: '0.28', c: 'amber' }, h3: { t: '0.22', c: 'coral' } },
    },
    {
      t: 'LSTMs, then transformers', b: ['An <b>LSTM</b> adds a separate cell memory and gates that learn what to keep and forget, so information can survive many more steps.', 'But both read one step at a time, which is slow to train. <b>Transformers</b> (Phase 3) look at all steps at once with attention, and replaced RNNs for most language tasks.'],
      n: 'This is the bridge into Phase 3.',
      clear: true,
      s: { rnn: Tl('RNN\nfades fast', 0, 0, { top: 1, c: 'coral', w: 4.0, d: 1.8, fs: 11 }), lstm: Tl('LSTM\ngates keep memory', 0, 2.3, { top: 1, c: 'amber', w: 4.0, d: 1.8, fs: 11 }), tf: Tl('Transformer\nall steps at once', 0, 4.6, { top: 1, c: 'green', w: 4.0, d: 1.8, fs: 11 }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Simple RNN', f: 'h_t = tanh(W x_t + U h_{t−1} + b)        ŷ = V h_T' },
      { h: 'Why gradients vanish', f: '∂h_T/∂h_1 = Π_t ∂h_t/∂h_{t−1}   ≈ (u · tanh′)^(T−1)', p: 'If each factor is below 1, the product shrinks exponentially with length.' },
      { h: 'LSTM cell (idea)', f: 'c_t = f_t ⊙ c_{t−1} + i_t ⊙ c̃_t        forget gate f, input gate i\nh_t = o_t ⊙ tanh(c_t)                 output gate o' },
    ],
    example: {
      intro: 'h_t = tanh(0.5·x_t + 0.8·h_{t−1}), h₀ = 0, inputs 1, 0, 0, 0.',
      steps: ['h₁ = tanh(0.5) = <b>0.462</b>.', 'h₂ = tanh(0.8 × 0.462) = tanh(0.370) = <b>0.354</b>.', 'h₃ = tanh(0.283) = <b>0.276</b>; h₄ = tanh(0.221) = <b>0.217</b>.', 'After 20 steps the first input’s trace is below 0.01.'],
    },
  },
  code: {
    scratch: { why: 'A one-number RNN, showing memory fading step by step.', src: `from math import tanh

h, w, u = 0.0, 0.5, 0.8
inputs = [1, 0, 0, 0, 0, 0, 0, 0, 0, 0]
for t, x in enumerate(inputs, start=1):
    h = tanh(w * x + u * h)
    if t <= 4 or t == 10:
        print(f"step {t:2d}: h = {h:.3f}")` },
    library: { why: 'Vanishing gradients through time, and an RNN over a batch of sessions, in NumPy.', src: `import numpy as np

rng = np.random.default_rng(0)
for u in [0.5, 0.9, 1.0]:
    grads = [u ** k for k in (1, 10, 50)]
    print(f"recurrent factor {u}: gradient after 1, 10, 50 steps = " + ", ".join(f"{g:.1e}" for g in grads))

sessions = rng.integers(0, 6, size=(3, 5))             # 3 sessions, 5 views, 6 categories
E = rng.normal(size=(6, 8)) * 0.5                       # category embeddings
W, U = rng.normal(size=(8, 16)) * 0.3, rng.normal(size=(16, 16)) * 0.3
h = np.zeros((3, 16))
for t in range(5):
    h = np.tanh(E[sessions[:, t]] @ W + h @ U)
print("final memory per session:", h.shape)` },
    prod: { colab: true, why: 'An LSTM in PyTorch that learns a shopper’s next category from their recent views.', src: `import torch
from torch import nn

torch.manual_seed(0)
n_cat, n = 6, 3000
seqs = torch.randint(0, n_cat, (n, 6))
target = (seqs[:, 0] + seqs[:, -1]) % n_cat             # depends on the first AND the last view


class NextCategory(nn.Module):
    def __init__(self):
        super().__init__()
        self.emb = nn.Embedding(n_cat, 16)
        self.lstm = nn.LSTM(16, 64, batch_first=True)
        self.head = nn.Linear(64, n_cat)
    def forward(self, x):
        out, (h, c) = self.lstm(self.emb(x))
        return self.head(h[-1])


model = NextCategory()
opt = torch.optim.AdamW(model.parameters(), lr=3e-3)
for epoch in range(1, 31):
    for i in range(0, n, 100):
        loss = nn.functional.cross_entropy(model(seqs[i:i + 100]), target[i:i + 100])
        opt.zero_grad(); loss.backward(); opt.step()
    if epoch % 10 == 0:
        acc = (model(seqs).argmax(1) == target).float().mean().item()
        print(f"epoch {epoch}: accuracy {acc:.1%} (chance is {1 / n_cat:.1%})")` },
  },
  industry: {
    when: ['Small sequence problems on devices with tight memory.', 'Streaming signals processed step by step (sensors, audio).', 'Reading older code and papers.'],
    baseline: 'For most sequence tasks today, start with a transformer (Phase 3) or gradient boosting on lag features (P1.18).',
    tools: ['torch.nn.RNN, LSTM, GRU'],
    tradeoffs: ['RNNs use little memory per step and handle streams naturally, but train slowly and forget long-range context.'],
    failures: ['Exploding gradients: use gradient clipping.', 'Very long sequences: early information is lost.', 'Padding not masked, so the model learns from padding tokens.'],
    shopsense: 'An early ShopSense "next category" model used an LSTM over recent views; Phase 3 replaces it with a transformer.',
    interview: [
      ['Why do RNNs struggle with long sequences?', 'Gradients are multiplied by similar factors at every step and vanish or explode, so long-range dependencies are hard to learn.'],
      ['Why did transformers replace RNNs?', 'Attention connects all positions directly and processes sequences in parallel, which trains faster and handles long context better.'],
    ],
  },
  quiz: [
    { q: 'h₁ = tanh(0.5 × 1 + 0.8 × 0) ≈', opts: ['0.5', '0.46', '0.8', '1'], a: 1, why: 'tanh(0.5).' },
    { q: 'In an RNN, the same weights are used…', opts: ['Only at the first step', 'At every step', 'Only at the last step', 'Never twice'], a: 1, why: 'Weight sharing across time.' },
    { q: 'Recurrent factor 0.5 over 10 steps shrinks a gradient to about…', opts: ['0.5', '0.05', '0.001', '5'], a: 2, why: '0.5¹⁰ ≈ 0.001.' },
    { q: 'What do LSTM gates do?', opts: ['Speed up the GPU', 'Decide what to keep, forget and output', 'Add attention', 'Normalise inputs'], a: 1, why: 'Controlled memory.' },
    { q: 'Main reason transformers replaced RNNs?', opts: ['Smaller models', 'Parallel processing and direct long-range links', 'No training needed', 'Fewer parameters always'], a: 1, why: 'Attention over all positions at once.' },
  ],
  exercise: {
    task: ['Write <code>rnn_states(xs, w, u)</code> returning the list of hidden states for h_t = tanh(w·x_t + u·h_{t−1}) with h₀ = 0.'],
    starter: `from math import tanh


def rnn_states(xs, w, u):
    pass


print([round(h, 3) for h in rnn_states([1, 0, 0, 0], 0.5, 0.8)])`,
    check: `hs = rnn_states([1, 0, 0, 0], 0.5, 0.8)
assert [round(h, 3) for h in hs] == [0.462, 0.354, 0.276, 0.217]
assert rnn_states([], 1, 1) == []`,
    solution: `from math import tanh


def rnn_states(xs, w, u):
    h, out = 0.0, []
    for x in xs:
        h = tanh(w * x + u * h)
        out.append(h)
    return out


print([round(h, 3) for h in rnn_states([1, 0, 0, 0], 0.5, 0.8)])`,
    hint: 'Keep h in a variable and update it inside the loop, appending each new value.',
  },
};

// ===================================================================== P2.21
const l21 = {
  id: 'p2-21', title: 'Debugging training', time: '40 minutes',
  sub: 'When training goes wrong, guessing wastes days. A short checklist finds most problems in minutes: check the starting loss, overfit one batch, find a good learning rate, and read the curves.',
  plain: 'When a car will not start, a mechanic checks in order: fuel, battery, spark. Debugging a network is the same. Does the loss start where it should? Can the model memorise just eight photos? Is the learning rate sensible? Do the curves look healthy? Each check rules out a whole family of problems.',
  terms: [
    ['Initial loss check', 'Before training, the loss should be about ln(number of classes) for a classifier.'],
    ['Overfit one batch', 'Train on a single small batch; the loss should drop to almost zero. If not, there is a bug.'],
    ['Learning-rate finder', 'Increase the learning rate step by step for a short run and watch where the loss falls fastest.'],
    ['Gradient norm', 'The overall size of the gradients; sudden spikes or zeros point to problems.'],
    ['NaN', '"Not a number": what you get when values explode. Usually the learning rate is too high.'],
  ],
  learn: ['Run the four-step debugging checklist on a new model', 'Diagnose problems from training and validation curves', 'Find a learning rate with a quick range test'],
  legend: [[GOOD, 'healthy'], [BAD, 'broken'], [SIGNAL, 'check'], [DATA, 'loss']],
  steps: [
    {
      t: 'Check 1: the starting loss', b: ['A fresh 20-category classifier knows nothing, so it should give each category about 1/20. Its loss should be about ln(20) = <b>3.0</b>.', 'If it starts at 12, something is off: wrong labels, a missing softmax mix-up, or huge initial weights.'],
      n: 'A two-second check that catches surprisingly many bugs.',
      s: mg(row('ck', ['1 starting\nloss ≈ 3.0', '2 overfit\none batch', '3 learning-\nrate finder', '4 read\nthe curves'], { x: 0, y: 0, dx: 0, dy: 2.2, c: 'slate', w: 3.0, d: 1.8, top: 1, fs: 11 }), { ck0: { c: 'amber' } }),
    },
    {
      t: 'Check 2: overfit one batch', b: ['Take 8 photos and train only on them for 100 steps. A working model and pipeline will memorise them: loss near 0, accuracy 100%.', 'If it cannot, the problem is in the code (labels shuffled, data not reaching the model, gradients not flowing), not in the amount of data.'],
      n: 'This one check separates code bugs from modelling problems.',
      s: { ck0: { c: 'green' }, ck1: { c: 'amber' } },
    },
    {
      t: 'Check 3: find the learning rate', b: ['Run a short training where the learning rate grows from 1e-6 to 1 over a few hundred steps, and record the loss. Pick a rate a little below where the loss falls fastest, before it shoots up.'],
      n: 'Bars: loss as the learning rate grows from 1e-6 (left) to 1 (right). It falls, bottoms out, then explodes (coral).',
      clear: true,
      s: mg(bars('lr', [3.0, 2.8, 2.3, 1.6, 1.2, 2.6, 3.4].map((v) => v * 0.5), { x: 0, y: 6.6, dx: 0, dy: -1.1, w: 0.7, d: 0.7, c: 'blue', labels: ['1e-6', '', '', '', '', '', '1'] }), { lr3: { c: 'green' }, lr5: { c: 'coral' }, lr6: { c: 'coral' }, pick: T('green: pick about 1e-3', 2.4, 7.2, { z: 0, fs: 13, b: 1, c: 'green' }) }),
    },
    {
      t: 'Check 4: read the curves', b: ['<b>Loss becomes NaN or jumps up:</b> learning rate too high, or bad data such as division by zero. <b>Loss flat from the start:</b> learning rate too low, frozen weights, or a bug. <b>Training falls, validation rises:</b> overfitting (P2.10). <b>Both high and close:</b> underfitting: a bigger model or more training.'],
      n: 'Write down what you changed and why; change one thing at a time.',
      clear: true,
      s: mg(row('dg', ['NaN\n→ lower the rate', 'flat\n→ check code', 'gap\n→ regularise', 'both high\n→ bigger model'], { x: 0, y: 0, dx: 0, dy: 2.2, c: 'violet', w: 3.2, d: 1.8, top: 1, fs: 11 }), { dg0: { c: 'coral' }, dg2: { c: 'amber' } }),
    },
  ],
  math: {
    blocks: [
      { h: 'Expected starting loss', f: 'uniform predictions over K classes:  L₀ = −ln(1/K) = ln K\nK = 20 → 3.00     K = 2 → 0.69     K = 1,000 → 6.91' },
      { h: 'Gradient norm', f: '‖g‖ = √(Σ over all parameters of g²)', p: 'Clip it (for example to 1.0) when spikes destabilise training.' },
    ],
    example: {
      intro: 'A 20-category classifier starts with loss 2.99 and overfits one batch of 8 photos to loss 0.01.',
      steps: ['ln 20 = 3.00: the starting loss is right.', 'One batch memorised: data, labels, model and gradients all work.', 'Learning-rate finder: loss falls fastest near 3e-3 and explodes after 1e-2; choose 1e-3.', 'Full training: watch the curves and adjust one thing at a time.'],
    },
  },
  code: {
    scratch: { why: 'The starting-loss check and a curve diagnosis with plain Python.', src: `from math import log, isnan

for k in [2, 20, 1000]:
    print(f"{k:5d} classes: expected starting loss {log(k):.2f}")


def diagnose(train, val):
    if any(isnan(x) for x in train) or train[-1] > train[0]:
        return "diverging: lower the learning rate, check the data"
    if train[0] - train[-1] < 0.05 * train[0]:
        return "not learning: check the code, labels and learning rate"
    if val[-1] > min(val) * 1.1:
        return "overfitting: regularise or stop earlier"
    if train[-1] > 1.0:
        return "underfitting: bigger model or more training"
    return "healthy"


print(diagnose([3.0, 2.0, 1.2, 0.6, 0.3], [3.0, 2.1, 1.5, 1.6, 1.9]))
print(diagnose([3.0, 2.99, 2.99, 2.98], [3.0, 3.0, 3.0, 3.0]))
print(diagnose([3.0, 5.0, float("nan")], [3.0, 6.0, 9.0]))
print(diagnose([3.0, 1.5, 0.8, 0.5], [3.0, 1.6, 0.9, 0.6]))` },
    library: { why: 'Overfit one batch, and a learning-rate range test, with a small NumPy network.', src: `import numpy as np

rng = np.random.default_rng(0)
X, y = rng.normal(size=(8, 20)), rng.integers(0, 5, 8)        # one batch of 8


def train(X, y, lr, steps):
    r = np.random.default_rng(1)
    W1, W2 = r.normal(size=(20, 32)) * 0.2, r.normal(size=(32, 5)) * 0.2
    losses = []
    for _ in range(steps):
        H = np.maximum(0, X @ W1); Z = H @ W2
        P = np.exp(Z - Z.max(1, keepdims=True)); P /= P.sum(1, keepdims=True)
        loss = -np.log(P[np.arange(len(y)), y] + 1e-12).mean(); losses.append(loss)
        G = P.copy(); G[np.arange(len(y)), y] -= 1; G /= len(y)
        dW2 = H.T @ G; dH = G @ W2.T * (H > 0); dW1 = X.T @ dH
        W1 -= lr * dW1; W2 -= lr * dW2
    return losses


l = train(X, y, 0.5, 200)
print(f"overfit one batch: loss {l[0]:.2f} -> {l[-1]:.3f}  (ln 5 = {np.log(5):.2f})")
print("shuffled labels can still be memorised, so also check validation:", round(train(X, rng.permutation(y), 0.5, 200)[-1], 3))
for lr in [1e-4, 1e-3, 1e-2, 1e-1, 1.0, 10.0]:
    last = train(X, y, lr, 30)[-1]
    print(f"lr {lr:<7}: loss after 30 steps {last if np.isfinite(last) else float('nan'):.3f}")` },
    prod: { colab: true, why: 'The checklist in PyTorch: starting loss, overfitting one batch, and gradient norms.', src: `import math

import torch
from torch import nn

torch.manual_seed(0)
model = nn.Sequential(nn.Conv2d(3, 16, 3, padding=1), nn.ReLU(), nn.AdaptiveAvgPool2d(4), nn.Flatten(), nn.Linear(256, 20))
X, y = torch.randn(8, 3, 64, 64), torch.randint(0, 20, (8,))

with torch.no_grad():
    start = nn.functional.cross_entropy(model(X), y).item()
print(f"1. starting loss {start:.2f} (expect about ln 20 = {math.log(20):.2f})")

opt = torch.optim.AdamW(model.parameters(), lr=3e-3)
for step in range(150):
    loss = nn.functional.cross_entropy(model(X), y)
    opt.zero_grad(); loss.backward()
    gnorm = torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=5.0)
    opt.step()
    if step in (0, 50, 149):
        acc = (model(X).argmax(1) == y).float().mean().item()
        print(f"2. step {step:3d}: loss {loss.item():.3f}, accuracy {acc:.0%}, gradient norm {gnorm.item():.2f}")` },
  },
  industry: {
    when: ['Every new model, dataset or code change, before a long run.', 'Whenever results surprise you.'],
    baseline: 'The four checks above, plus logging loss, learning rate and gradient norm every few steps.',
    tools: ['Weights & Biases, TensorBoard, MLflow (Phase 6)', 'torch.nn.utils.clip_grad_norm_', 'LR finders in fastai or PyTorch Lightning'],
    tradeoffs: ['A few minutes of checks save hours of failed runs; skipping them is a false economy.'],
    failures: ['Tuning hyperparameters to fix what is actually a data bug.', 'Changing several things at once, so you cannot tell what helped.', 'Trusting a single run when results vary with the random seed.'],
    shopsense: 'Before every full training run of the photo classifier, the project script runs the starting-loss check and overfits one batch automatically.',
    interview: [
      ['Your loss is NaN after a few steps. What do you check?', 'The learning rate first, then the data for invalid values, then numerically unstable operations such as log(0).'],
      ['Why overfit a single batch?', 'If the model cannot memorise a tiny batch, there is a bug in the data, model or training loop, not a lack of data.'],
    ],
  },
  quiz: [
    { q: 'Expected starting loss for a 20-class classifier?', opts: ['0.05', '1', '3.0', '20'], a: 2, why: 'ln 20.' },
    { q: 'The model cannot overfit 8 photos. Most likely…', opts: ['Too little data', 'A bug in the code or data', 'Too much regularisation only', 'Perfect generalisation'], a: 1, why: 'Any working model can memorise 8 examples.' },
    { q: 'Loss becomes NaN. First suspect?', opts: ['Learning rate too high', 'Too few epochs', 'Batch too small', 'Too much data'], a: 0, why: 'Values explode.' },
    { q: 'Loss flat from the start…', opts: ['Overfitting', 'Learning rate too low, frozen weights or a bug', 'Healthy', 'NaN'], a: 1, why: 'Nothing is changing.' },
    { q: 'In a learning-rate finder, pick a rate…', opts: ['Where the loss is lowest at the end', 'A little below where the loss falls fastest', 'The largest tried', 'The smallest tried'], a: 1, why: 'Fast but stable.' },
  ],
  exercise: {
    task: ['Write <code>expected_start_loss(k)</code> = ln k, and <code>start_loss_ok(loss, k, tol=0.3)</code> returning True when the loss is within tol of ln k.'],
    starter: `from math import log


def expected_start_loss(k):
    pass


def start_loss_ok(loss, k, tol=0.3):
    pass


print(round(expected_start_loss(20), 2), start_loss_ok(2.95, 20), start_loss_ok(12.0, 20))`,
    check: `assert abs(expected_start_loss(20) - log(20)) < 1e-12
assert start_loss_ok(2.95, 20) and not start_loss_ok(12.0, 20)
assert start_loss_ok(0.7, 2)`,
    solution: `from math import log


def expected_start_loss(k):
    return log(k)


def start_loss_ok(loss, k, tol=0.3):
    return abs(loss - expected_start_loss(k)) <= tol


print(round(expected_start_loss(20), 2), start_loss_ok(2.95, 20), start_loss_ok(12.0, 20))`,
    hint: 'Compare the absolute difference with the tolerance.',
  },
};

// ===================================================================== P2.22
const l22 = {
  id: 'p2-22', title: 'Exporting and optimising models', time: '45 minutes',
  sub: 'A model in a notebook is not a product. Export it to a portable format, make it smaller and faster, and measure latency the way the business does: at the 95th percentile, under a 100 ms budget.',
  plain: 'Training is like writing a recipe in a test kitchen. Serving is cooking it thousands of times a day in a busy restaurant. Exporting writes the recipe in a format any kitchen can use (ONNX). Quantising is using smaller pans that heat faster. And we time the slowest normal dishes, not the average, because those are the customers who complain.',
  terms: [
    ['Inference', 'Using a trained model to make predictions.'],
    ['ONNX', 'An open file format for models that many runtimes can execute quickly.'],
    ['Quantisation', 'Storing weights (and sometimes activations) as 8-bit integers instead of 32-bit floats.'],
    ['Latency p95', 'The time within which 95% of requests finish. 5% are slower.'],
    ['Batching', 'Scoring several photos together to use the hardware better.'],
  ],
  learn: ['Export a PyTorch model to ONNX and check it gives the same answers', 'Quantise a model and measure size, speed and accuracy changes', 'Measure p50 and p95 latency and choose an option that meets the budget'],
  legend: [[MODEL, 'model'], [SYS, 'runtime'], [GOOD, 'meets budget'], [BAD, 'too slow']],
  steps: [
    {
      t: 'The budget: 100 ms at p95', b: ['Rohit expects the category to appear while his upload finishes. The budget is <b>100 ms per photo at the 95th percentile</b> on a CPU server.', 'The most accurate model takes <b>400 ms</b>: the story’s problem.'],
      n: 'Average latency hides the slow requests that users notice; measure percentiles.',
      s: { m: B('best model\n97% accurate', 0, 0, { c: 'violet', w: 2.2, d: 1.6, h: 1.4, fs: 10.5 }), t: Tl('400 ms', 4.2, 0, { top: 1, c: 'coral', w: 2.0, d: 1.2, fs: 12 }), bud: Tl('budget\n100 ms', 4.2, 2.4, { top: 1, c: 'green', w: 2.0, d: 1.6, fs: 11 }) },
      l: { a: L('m', 't', { flow: 1, c: 'coral' }) },
    },
    {
      t: 'Export to ONNX', b: ['Export the trained PyTorch model to an ONNX file. ONNX Runtime runs it faster than plain PyTorch on CPUs and works from Python, Java, C# or JavaScript.', 'Always check that the exported model gives the same outputs as the original, to within tiny rounding differences.'],
      n: 'Export once at the end of training; the serving code only loads the file.',
      clear: true,
      s: { pt: B('PyTorch\nmodel', 0, 0, { c: 'violet', w: 2.0, d: 1.4, h: 1.0, fs: 10.5 }), ox: Tl('model.onnx', 3.8, 0, { top: 1, c: 'blue', w: 2.2, d: 1.2, fs: 11 }), rt: B('ONNX\nRuntime', 7.6, 0, { c: 'teal', w: 2.0, d: 1.4, h: 0.8, fs: 10.5 }) },
      l: { a: L('pt', 'ox', { flow: 1, t: 'export' }), b: L('ox', 'rt', { flow: 1 }) },
    },
    {
      t: 'Quantise: four times smaller', b: ['Storing weights as 8-bit integers instead of 32-bit floats makes the model <b>4× smaller</b> and, on CPUs with int8 instructions, often 2–3× faster, usually costing less than one point of accuracy.', 'ResNet-50: 102 MB → about 26 MB.'],
      n: 'Always re-check accuracy on the validation set after quantising.',
      clear: true,
      s: { f: Tl('float32: 102 MB', 0, 0, { top: 1, c: 'blue', w: 4.0, d: 1.4, fs: 11.5 }), q: Tl('int8\n26 MB', 0, 2.6, { top: 1, c: 'green', w: 1.4, d: 1.4, fs: 11 }) },
    },
    {
      t: 'Choose the option that fits', b: ['Options: a smaller backbone (ResNet-18), quantisation, caching results for re-uploaded photos, batching, or asking the business to renegotiate the budget.', 'Here: ResNet-18 + ONNX + int8 runs at <b>38 ms p95</b> with 95.6% accuracy, meeting the budget and the 95% precision target.'],
      n: 'Measure each option on real photos and record the decision in the decision log.',
      clear: true,
      s: mg(row('op', ['ResNet-50\n400 ms', 'ResNet-18\n120 ms', '+ ONNX\n70 ms', '+ int8\n38 ms'], { x: 0, y: 0, dx: 0, dy: 2.2, c: 'coral', w: 2.8, d: 1.8, top: 1, fs: 11 }), { op1: { c: 'amber' }, op2: { c: 'green' }, op3: { c: 'green' } }),
    },
  ],
  math: {
    blocks: [
      { h: 'Percentile latency (nearest rank)', f: 'sort the n times;  p95 = time at position ⌈0.95 · n⌉' },
      { h: 'Model size', f: 'size ≈ parameters × bytes per weight        float32: 4,  int8: 1' },
      { h: 'Symmetric int8 quantisation', f: 'scale = max|w| / 127      q = round(w / scale)      w ≈ q · scale' },
    ],
    example: {
      intro: 'Twenty measured latencies in ms: 31, 33, 34, 35, 35, 36, 36, 37, 37, 38, 38, 39, 40, 41, 42, 44, 46, 51, 62, 95.',
      steps: ['Already sorted; n = 20.', 'p50: position ⌈0.5 × 20⌉ = 10 → <b>38 ms</b>.', 'p95: position ⌈0.95 × 20⌉ = 19 → <b>62 ms</b>.', 'Under the 100 ms budget, even though one request took 95 ms.'],
    },
  },
  code: {
    scratch: { why: 'Percentile latency with the nearest-rank method, and model sizes.', src: `from math import ceil

times = [31, 33, 34, 35, 35, 36, 36, 37, 37, 38, 38, 39, 40, 41, 42, 44, 46, 51, 62, 95]


def percentile(values, p):
    s = sorted(values)
    return s[ceil(p / 100 * len(s)) - 1]


print("average:", sum(times) / len(times), "ms  p50:", percentile(times, 50), "ms  p95:", percentile(times, 95), "ms")
for name, params in [("ResNet-50", 25.6e6), ("ResNet-18", 11.7e6)]:
    print(f"{name}: float32 {params * 4 / 1e6:.0f} MB, int8 {params / 1e6:.0f} MB")` },
    library: { why: 'Quantising a weight matrix to int8 with NumPy, and measuring the error it adds.', src: `import numpy as np

rng = np.random.default_rng(0)
W = rng.normal(0, 0.05, size=(512, 512)).astype(np.float32)
scale = np.abs(W).max() / 127
q = np.round(W / scale).astype(np.int8)
W_back = q.astype(np.float32) * scale

x = rng.normal(size=512).astype(np.float32)
rel_err = np.abs(W_back @ x - W @ x).mean() / np.abs(W @ x).mean()
print(f"size: float32 {W.nbytes / 1024:.0f} KB -> int8 {q.nbytes / 1024:.0f} KB")
print(f"largest weight error {np.abs(W - W_back).max():.5f}; output error {rel_err:.2%} on average")` },
    prod: { colab: true, why: 'Export to ONNX, check the outputs match, quantise, and measure p50 and p95 latency.', src: `import os
import tempfile
import time

import numpy as np
import onnxruntime as ort
import torch
from onnxruntime.quantization import CalibrationDataReader, QuantFormat, QuantType, quantize_static
from torchvision.models import resnet18

torch.manual_seed(0)
model = resnet18(weights=None, num_classes=20).eval()          # use your fine-tuned model here
x = torch.randn(1, 3, 224, 224)
folder = tempfile.mkdtemp()
fp32, int8 = os.path.join(folder, "model.onnx"), os.path.join(folder, "model.int8.onnx")
torch.onnx.export(model, x, fp32, input_names=["image"], output_names=["scores"], dynamo=False)


class Calibration(CalibrationDataReader):                      # a few real photos in practice
    def __init__(self):
        self.batches = iter([{"image": torch.randn(1, 3, 224, 224).numpy()} for _ in range(8)])
    def get_next(self):
        return next(self.batches, None)


quantize_static(fp32, int8, Calibration(), quant_format=QuantFormat.QDQ, per_channel=True,
                weight_type=QuantType.QInt8, activation_type=QuantType.QUInt8)

with torch.no_grad():
    ref = model(x).numpy()
for path in [fp32, int8]:
    sess = ort.InferenceSession(path, providers=["CPUExecutionProvider"])
    out = sess.run(None, {"image": x.numpy()})[0]
    times = []
    for _ in range(40):
        t0 = time.perf_counter(); sess.run(None, {"image": x.numpy()}); times.append((time.perf_counter() - t0) * 1000)
    times.sort()
    print(f"{os.path.basename(path):16s} {os.path.getsize(path) / 1e6:5.1f} MB  same top class: {out.argmax() == ref.argmax()}  "
          f"p50 {times[19]:.1f} ms  p95 {times[37]:.1f} ms")
print("int8 speed-up depends on the CPU: servers with int8 instructions (VNNI, AMX) gain most; always measure.")` },
  },
  industry: {
    when: ['Before any model goes to production.', 'When serving costs or latency are too high.'],
    baseline: 'Export to ONNX (or TorchScript), benchmark p50/p95 on target hardware with real photos, quantise if needed, and re-check accuracy.',
    tools: ['torch.onnx.export, ONNX Runtime', 'onnxruntime.quantization, PyTorch quantisation', 'TensorRT and OpenVINO for specific hardware'],
    tradeoffs: ['Smaller and quantised models are faster and cheaper but can lose a little accuracy.', 'Batching raises throughput but adds waiting time for each request.'],
    failures: ['Benchmarking on a laptop GPU, then serving on a CPU.', 'Reporting average latency and missing slow requests.', 'Not checking accuracy after export or quantisation.', 'Preprocessing in serving that differs from evaluation (P2.12).'],
    shopsense: 'The project’s L3 exports the classifier to ONNX with int8 weights, serves it on CPU at under 100 ms p95, and keeps a benchmark report in the repository.',
    interview: [
      ['Why measure p95 latency rather than the average?', 'Averages hide slow requests; p95 tells you what most users experience at worst.'],
      ['What does int8 quantisation trade off?', 'About 4× smaller weights and faster CPU inference for a small, measurable loss of accuracy.'],
    ],
  },
  quiz: [
    { q: 'Twenty sorted latencies: p95 is the value at position…', opts: ['18', '19', '20', '10'], a: 1, why: '⌈0.95 × 20⌉ = 19.' },
    { q: 'int8 weights are how much smaller than float32?', opts: ['2×', '4×', '8×', 'The same'], a: 1, why: '1 byte vs 4.' },
    { q: 'After exporting to ONNX you should…', opts: ['Delete the original', 'Check outputs match the original model', 'Retrain', 'Skip testing'], a: 1, why: 'Catch export mistakes.' },
    { q: 'The best model takes 400 ms against a 100 ms budget. A reasonable first option?', opts: ['Ignore the budget', 'A smaller backbone plus quantisation, then measure', 'A bigger GPU only', 'Remove preprocessing'], a: 1, why: 'Measure options against the target.' },
    { q: 'Why benchmark on the real serving hardware?', opts: ['It is required by ONNX', 'Latency differs a lot between machines', 'To save money', 'No reason'], a: 1, why: 'Laptop GPU numbers do not transfer.' },
  ],
  exercise: {
    task: ['Write <code>percentile(values, p)</code> using the nearest-rank method (sort, then take position ⌈p/100 · n⌉), and <code>meets_budget(values, budget_ms)</code> checking p95 ≤ budget.'],
    starter: `from math import ceil


def percentile(values, p):
    pass


def meets_budget(values, budget_ms=100):
    pass


times = [31, 33, 34, 35, 35, 36, 36, 37, 37, 38, 38, 39, 40, 41, 42, 44, 46, 51, 62, 95]
print(percentile(times, 95))`,
    check: `times = [31, 33, 34, 35, 35, 36, 36, 37, 37, 38, 38, 39, 40, 41, 42, 44, 46, 51, 62, 95]
assert percentile(times, 95) == 62 and percentile(times, 50) == 38
assert meets_budget(times) and not meets_budget(times, 50)
assert percentile([5, 1, 3], 100) == 5`,
    solution: `from math import ceil


def percentile(values, p):
    s = sorted(values)
    return s[ceil(p / 100 * len(s)) - 1]


def meets_budget(values, budget_ms=100):
    return percentile(values, 95) <= budget_ms


times = [31, 33, 34, 35, 35, 36, 36, 37, 37, 38, 38, 39, 40, 41, 42, 44, 46, 51, 62, 95]
print(percentile(times, 95), meets_budget(times))`,
    hint: 'Positions are 1-based in the formula, so subtract 1 for the Python index.',
  },
};

export default [l14, l15, l16, l17, l18, l19, l20, l21, l22];
