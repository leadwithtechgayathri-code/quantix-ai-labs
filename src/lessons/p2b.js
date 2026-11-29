import { B, Tl, O, T, Z, L, row, bars, mg } from '../kit.js';

const DATA = '#c4cdfb', GOOD = '#c1e4b1', BAD = '#ffc4b1', SIGNAL = '#fddf98', MODEL = '#d9cafb', SYS = '#b2e5da';

// shared tiny dataset for the browser examples: 2 features per photo, label 1 = saree
const DATASET = `import numpy as np

rng = np.random.default_rng(0)
n = 2_000
X = rng.normal(size=(n, 2))
y = (X[:, 0] * 1.5 - X[:, 1] + rng.normal(0, 0.7, n) > 0).astype(float)
X_train, y_train, X_val, y_val = X[:1600], y[:1600], X[1600:], y[1600:]
`;

// ===================================================================== P2.07
const l07 = {
  id: 'p2-07', title: 'The training loop', time: '35 minutes',
  sub: 'Every deep learning project runs the same loop: take a batch, predict, measure the loss, backpropagate, update. Then check on data the model has not seen.',
  plain: 'Training is practice with marking. The model looks at 32 photos, guesses, gets its marks (the loss), learns from the mistakes, and moves on to the next 32. Going through all the photos once is one epoch. After each epoch we give it a test it has not practised on, to see whether it is really improving.',
  terms: [
    ['Batch', 'The small group of examples used for one update, for example 32 photos.'],
    ['Step', 'One update of the weights, from one batch.'],
    ['Epoch', 'One full pass through the training data.'],
    ['Validation set', 'Examples held back from training, used to check real progress.'],
    ['Shuffle', 'Mix the order each epoch, so batches are not always the same.'],
  ],
  learn: ['Write the five steps of the training loop in order', 'Count steps per epoch and total updates', 'Watch training and validation loss and know what each tells you'],
  legend: [[DATA, 'data'], [MODEL, 'model'], [BAD, 'loss and gradients'], [GOOD, 'validation']],
  steps: [
    {
      t: 'Start with batches', b: ['Rohit’s category has 2,000 labelled photos. We hold back 400 for validation and train on 1,600, in batches of 32.', 'That is 1,600 / 32 = <b>50 steps</b> per epoch.'],
      n: 'Shuffle before every epoch so each batch is a fair mix.',
      s: { ds: B('1,600 training\nphotos', 0, 0, { c: 'blue', w: 2.0, d: 2.0, h: 1.0, fs: 10.5 }), bt: Tl('batch of 32', 3.8, 0, { top: 1, c: 'blue', w: 2.0, d: 1.2, fs: 11 }), vl: B('400 validation\nphotos', 0, 4.0, { c: 'green', w: 2.0, d: 1.6, h: 0.6, fs: 10 }) },
      l: { a: L('ds', 'bt', { flow: 1, t: 'shuffle' }) },
    },
    {
      t: 'Forward, loss, backward, update', b: ['For each batch: <b>1</b> forward pass (predict), <b>2</b> loss (how wrong), <b>3</b> backward pass (gradients, P2.06), <b>4</b> update (gradient descent, P2.05), <b>5</b> reset the gradients for the next batch.'],
      n: 'These five lines are the heart of every training script you will ever read.',
      clear: true,
      s: mg(row('lp', ['1 forward', '2 loss', '3 backward', '4 update'], { x: 0, y: 0, dx: 2.8, c: 'violet', w: 2.3, d: 1.2, top: 1, fs: 11 }), { lp1: { c: 'coral' }, lp2: { c: 'coral' }, lp3: { c: 'teal' }, rs: T('5 reset gradients, next batch', 4.2, 2.4, { z: 0, fs: 13, b: 1, c: 'muted' }) }),
      l: { a: L('lp0', 'lp1', { flow: 1 }), b: L('lp1', 'lp2', { flow: 1 }), c: L('lp2', 'lp3', { flow: 1 }) },
    },
    {
      t: 'After each epoch, check validation', b: ['After 50 steps, run the model on the 400 validation photos with no updates. Training loss says how well it fits what it has seen; validation loss says how well it will do on new photos.'],
      n: 'Never update the weights on validation data.',
      s: { vk: T('validation check: no updates', 4.2, 4.0, { z: 0, fs: 13, b: 1, c: 'green' }) },
    },
    {
      t: 'Read the two curves', b: ['Both losses fall together: keep training. Training keeps falling while validation rises: the model is memorising, called overfitting (P2.10). Neither falls: something is wrong (P2.21).'],
      n: 'Bars: validation loss by epoch. It falls, flattens, then starts to rise at epoch 7.',
      clear: true,
      s: mg(bars('v', [2.4, 1.6, 1.15, 0.95, 0.86, 0.82, 0.85, 0.93], { x: 0, y: 0, dx: 0, dy: -1.0, w: 0.7, d: 0.7, c: 'green', labels: ['ep 1', '2', '3', '4', '5', '6', '7', '8'] }), { v6: { c: 'coral' }, v7: { c: 'coral' }, cap: T('best at epoch 6, then it starts to overfit', 2.6, 1.2, { z: 0, fs: 13, b: 1, c: 'coral' }) }),
    },
  ],
  math: {
    blocks: [
      { h: 'Counting', f: 'steps per epoch = ⌈training examples / batch size⌉\ntotal updates = epochs × steps per epoch' },
      { h: 'One step', f: 'ŷ = model(X_batch)\nL = loss(ŷ, y_batch)\ng = ∂L/∂weights          (backpropagation)\nweights ← weights − η g   (gradient descent)' },
    ],
    example: {
      intro: '1,600 training photos, batch size 32, 10 epochs.',
      steps: ['Steps per epoch: 1,600 / 32 = <b>50</b>.', 'Total updates: 10 × 50 = <b>500</b>.', 'With batch size 30 it would be ⌈1,600 / 30⌉ = 54 steps (the last batch has only 10 photos).', 'Validation runs 10 times, once per epoch, with no updates.'],
    },
  },
  code: {
    scratch: { why: 'A complete training loop in NumPy: batches, epochs and a validation check.', src: DATASET + `
w, b, lr, batch = np.zeros(2), 0.0, 0.5, 32
sig = lambda z: 1 / (1 + np.exp(-z))
bce = lambda p, t: -np.mean(t * np.log(p + 1e-9) + (1 - t) * np.log(1 - p + 1e-9))

for epoch in range(1, 6):
    order = rng.permutation(len(X_train))                  # shuffle
    for start in range(0, len(order), batch):
        idx = order[start:start + batch]
        p = sig(X_train[idx] @ w + b)                       # 1 forward
        g = (p - y_train[idx]) / len(idx)                   # 2-3 loss gradient
        w -= lr * X_train[idx].T @ g; b -= lr * g.sum()     # 4 update
    train_loss = bce(sig(X_train @ w + b), y_train)
    val_loss = bce(sig(X_val @ w + b), y_val)               # check, no update
    acc = np.mean((sig(X_val @ w + b) > 0.5) == y_val)
    print(f"epoch {epoch}: train {train_loss:.3f}  val {val_loss:.3f}  val accuracy {acc:.1%}")` },
    library: { colab: true, why: 'The same loop in PyTorch, the way real projects write it.', src: `import torch
from torch import nn
from torch.utils.data import DataLoader, TensorDataset

torch.manual_seed(0)
n = 2_000
X = torch.randn(n, 2)
y = ((X[:, 0] * 1.5 - X[:, 1] + 0.7 * torch.randn(n)) > 0).float()
train = DataLoader(TensorDataset(X[:1600], y[:1600]), batch_size=32, shuffle=True)
X_val, y_val = X[1600:], y[1600:]

model = nn.Linear(2, 1)
loss_fn = nn.BCEWithLogitsLoss()
opt = torch.optim.SGD(model.parameters(), lr=0.5)

for epoch in range(1, 6):
    model.train()
    for xb, yb in train:
        logits = model(xb).squeeze(1)      # 1 forward
        loss = loss_fn(logits, yb)         # 2 loss
        opt.zero_grad()                    # 5 reset (done before backward)
        loss.backward()                    # 3 backward
        opt.step()                         # 4 update
    model.eval()
    with torch.no_grad():
        v = model(X_val).squeeze(1)
        print(f"epoch {epoch}: val loss {loss_fn(v, y_val).item():.3f}  val accuracy {((v > 0) == y_val.bool()).float().mean().item():.1%}")
print("steps per epoch:", len(train))` },
    prod: { why: 'A loop that keeps the best weights and stops when validation stops improving.', src: DATASET + `
sig = lambda z: 1 / (1 + np.exp(-z))
bce = lambda p, t: -np.mean(t * np.log(p + 1e-9) + (1 - t) * np.log(1 - p + 1e-9))


def fit(X, y, Xv, yv, lr=0.5, batch=32, max_epochs=50, patience=3, seed=0):
    r = np.random.default_rng(seed)
    w, b = np.zeros(X.shape[1]), 0.0
    best = (np.inf, w.copy(), b, 0); waited = 0
    for epoch in range(1, max_epochs + 1):
        order = r.permutation(len(X))
        for s in range(0, len(X), batch):
            idx = order[s:s + batch]
            g = (sig(X[idx] @ w + b) - y[idx]) / len(idx)
            w -= lr * X[idx].T @ g; b -= lr * g.sum()
        val = bce(sig(Xv @ w + b), yv)
        if val < best[0] - 1e-4:
            best, waited = (val, w.copy(), b, epoch), 0
        else:
            waited += 1
            if waited >= patience:
                break
    return best


val, w, b, epoch = fit(X_train, y_train, X_val, y_val)
print(f"best validation loss {val:.4f} at epoch {epoch}; weights {np.round(w, 2)}")` },
  },
  industry: {
    when: ['Every model in Phases 2–4 trains with this loop.', 'Fine-tuning a pretrained model uses the same loop with fewer epochs (P2.16).'],
    baseline: 'A short run on a small subset first: the loss must fall. Then the full run with validation every epoch.',
    tools: ['PyTorch loop with DataLoader', 'PyTorch Lightning, Hugging Face Trainer, Keras fit() wrap the same loop'],
    tradeoffs: ['More epochs can improve fit but risk overfitting; validation decides.', 'Validating every epoch costs time on big datasets; validate every N steps instead.'],
    failures: ['Forgetting optimizer.zero_grad(), so gradients add up across batches.', 'Leaving dropout on during validation (forgetting model.eval()).', 'Not shuffling, so each epoch sees batches in the same order.'],
    shopsense: 'The photo classifier trains for about 10 epochs on reviewer-corrected photos; validation decides which epoch’s weights go to production.',
    interview: [
      ['What are the steps of a training loop?', 'Forward pass, compute loss, zero gradients, backward pass, optimizer step; validate periodically without updating.'],
      ['What is an epoch?', 'One full pass over the training data, made of many mini-batch steps.'],
    ],
  },
  quiz: [
    { q: '1,600 photos, batch size 32. Steps per epoch?', opts: ['32', '50', '1,600', '51,200'], a: 1, why: '1,600 / 32.' },
    { q: 'Which comes right after the loss?', opts: ['Update', 'Backward pass', 'Forward pass', 'Validation'], a: 1, why: 'Gradients come before the update.' },
    { q: 'Training loss falls, validation loss rises. This is…', opts: ['Underfitting', 'Overfitting', 'A bug in the loss', 'Perfect'], a: 1, why: 'Memorising the training data.' },
    { q: 'Do we update weights on validation data?', opts: ['Yes, every epoch', 'No, only measure', 'Only at the end', 'Only if loss rises'], a: 1, why: 'It must stay unseen.' },
    { q: 'Why shuffle each epoch?', opts: ['Faster maths', 'So batches are a fair, changing mix', 'To save memory', 'Required by NumPy'], a: 1, why: 'Avoids the same order every time.' },
  ],
  exercise: {
    task: ['Write <code>training_plan(n_train, batch, epochs)</code> returning <code>(steps_per_epoch, total_updates)</code>. The last batch may be smaller.'],
    starter: `def training_plan(n_train, batch, epochs):
    pass


print(training_plan(1600, 32, 10))`,
    check: `assert training_plan(1600, 32, 10) == (50, 500)
assert training_plan(1600, 30, 10) == (54, 540)
assert training_plan(10, 32, 3) == (1, 3)`,
    solution: `from math import ceil


def training_plan(n_train, batch, epochs):
    steps = ceil(n_train / batch)
    return steps, steps * epochs


print(training_plan(1600, 32, 10))`,
    hint: 'Use <code>math.ceil</code> so a partly full last batch still counts as a step.',
  },
};

// ===================================================================== P2.08
const l08 = {
  id: 'p2-08', title: 'Optimizers and learning-rate schedules', time: '40 minutes',
  sub: 'Plain gradient descent zigzags and stalls. Momentum and Adam take smarter steps, and a learning-rate schedule changes the step size over training.',
  plain: 'Plain gradient descent is a walker who only looks at the ground under their feet. Momentum is a ball that keeps rolling, so it does not zigzag. Adam is a walker who also remembers how bumpy each direction has been and takes careful steps where it is steep. A schedule starts gently, walks fast, then slows down near the bottom.',
  terms: [
    ['Optimizer', 'The rule that turns gradients into weight updates.'],
    ['Momentum', 'Keep part of the previous step, like a rolling ball.'],
    ['Adam', 'Adapts the step size for each weight using running averages of the gradient and its square.'],
    ['AdamW', 'Adam with weight decay applied correctly; the modern default.'],
    ['Warm-up', 'Start with a small learning rate and raise it over the first steps.'],
    ['Cosine decay', 'Lower the learning rate smoothly, like the right half of a cosine curve.'],
  ],
  learn: ['Explain and compute momentum and Adam updates', 'Choose AdamW and sensible defaults for a new project', 'Build a warm-up plus cosine schedule and pick a batch size'],
  legend: [[BAD, 'plain SGD'], [SIGNAL, 'momentum'], [GOOD, 'Adam'], [DATA, 'learning rate']],
  steps: [
    {
      t: 'A long, narrow valley', b: ['Real losses are often steep in one direction and nearly flat in another. Plain gradient descent bounces between the steep walls and crawls along the flat floor.', 'Coral dots: plain SGD, zigzagging.'],
      n: 'This is why plain SGD needs a tiny learning rate on such losses, and is slow.',
      s: { vz: Z('narrow valley', 3.6, 1.0, 9.0, 2.6, { c: 'slate' }), ...Object.fromEntries([[0, -0.2], [1.0, 2.0], [2.0, 0.0], [3.0, 1.9], [4.0, 0.2], [5.0, 1.7]].map(([x, y], i) => [`s${i}`, O(x, y, { r: 0.22, c: 'coral' })])), gl: O(8.0, 1.0, { r: 0.3, c: 'green', sub: 'minimum' }) },
    },
    {
      t: 'Momentum: keep rolling', b: ['Momentum keeps 90% of the previous step and adds the new gradient: v = 0.9·v + g; w ← w − η·v.', 'The side-to-side pushes cancel out; the push along the floor adds up. The path straightens.'],
      n: 'Amber dots: momentum, smoother and faster along the valley.',
      s: Object.fromEntries([[0, 0.3], [1.4, 1.3], [2.8, 0.8], [4.2, 1.2], [5.6, 0.95], [7.0, 1.05]].map(([x, y], i) => [`m${i}`, O(x, y, { r: 0.22, c: 'amber' })])),
    },
    {
      t: 'Adam: a step size for each weight', b: ['Adam keeps a running average of each weight’s gradient (direction) and of its square (how bumpy). Steep, bumpy directions get smaller steps; flat ones get bigger steps.', '<b>AdamW</b>, Adam with proper weight decay, is the default for most deep learning today.'],
      n: 'Green dots: Adam heads almost straight to the minimum.',
      s: Object.fromEntries([[0, 0.9], [1.6, 0.95], [3.2, 1.0], [4.8, 1.0], [6.4, 1.0]].map(([x, y], i) => [`a${i}`, O(x, y, { r: 0.22, c: 'green' })])),
    },
    {
      t: 'Schedules: warm up, then cool down', b: ['At the start, weights are random and gradients are wild, so begin with a small learning rate and raise it over the first few hundred steps (<b>warm-up</b>). Then lower it smoothly (<b>cosine decay</b>) so training settles into a good spot.'],
      n: 'Bars: learning rate over training, rising then falling.',
      clear: true,
      s: mg(bars('lr', [0.3, 0.9, 1.6, 2.2, 2.2, 2.05, 1.7, 1.2, 0.7, 0.3, 0.08], { x: 0, y: 0, dx: 0, dy: -0.85, w: 0.6, d: 0.6, c: 'blue' }), { lr0: { c: 'amber' }, lr1: { c: 'amber' }, lr2: { c: 'amber' }, wl: T('warm-up', 1.2, 0.6, { z: 0, fs: 13, b: 1, c: 'amber' }), cl: T('cosine decay', 2.0, -6.6, { z: 0, fs: 13, b: 1, c: 'blue' }) }),
    },
    {
      t: 'Batch size and a good default', b: ['Bigger batches give smoother gradients and use the GPU better, but need more memory; when you multiply the batch size by k, a common rule is to multiply the learning rate by about k too.', 'A safe start for fine-tuning an image model: <b>AdamW, learning rate 3e-4, weight decay 0.01, warm-up 5% of steps, cosine decay, batch size 32–64</b>.'],
      n: 'Change one thing at a time from a known-good default.',
      clear: true,
      s: mg(row('df', ['AdamW', 'lr 3e-4', 'decay 0.01', 'warm-up 5%', 'cosine', 'batch 32–64'], { x: 0, y: 0, dx: 0, dy: 1.5, c: 'green', w: 2.6, d: 1.0, top: 1, fs: 11 }), {}),
    },
  ],
  math: {
    blocks: [
      { h: 'Momentum', f: 'v ← β·v + g          (β ≈ 0.9)\nw ← w − η·v' },
      { h: 'Adam', f: 'm ← β₁m + (1 − β₁)g          (average direction, β₁ = 0.9)\nv ← β₂v + (1 − β₂)g²         (average size², β₂ = 0.999)\nm̂ = m/(1 − β₁ᵗ),  v̂ = v/(1 − β₂ᵗ)   (bias correction)\nw ← w − η · m̂ / (√v̂ + ε)' },
      { h: 'Warm-up + cosine', f: 'step < W:   η = η_max · step / W\nafterwards: η = η_max · ½(1 + cos(π · (step − W)/(T − W)))' },
    ],
    example: {
      intro: 'Momentum with β = 0.9 and η = 0.1, the same gradient g = 1 three times.',
      steps: ['Step 1: v = 0 + 1 = 1; move 0.1.', 'Step 2: v = 0.9 + 1 = 1.9; move 0.19.', 'Step 3: v = 1.71 + 1 = 2.71; move 0.271.', 'A steady push builds speed (towards 10× the plain step); pushes that flip sign cancel instead.'],
    },
  },
  code: {
    scratch: { why: 'SGD, momentum and Adam on a long narrow valley, written out by hand.', src: `import numpy as np

grad = lambda w: np.array([0.2 * w[0], 10.0 * w[1]])   # loss = 0.1·x² + 5·y²  (flat in x, steep in y)
loss = lambda w: 0.1 * w[0] ** 2 + 5 * w[1] ** 2


def run(kind, steps=60, lr=0.09):
    w, v, m, s = np.array([-8.0, 1.0]), np.zeros(2), np.zeros(2), np.zeros(2)
    for t in range(1, steps + 1):
        g = grad(w)
        if kind == "sgd":
            w = w - lr * g
        elif kind == "momentum":
            v = 0.9 * v + g; w = w - lr * v
        else:                                            # adam
            m = 0.9 * m + 0.1 * g; s = 0.999 * s + 0.001 * g ** 2
            mh, sh = m / (1 - 0.9 ** t), s / (1 - 0.999 ** t)
            w = w - 0.3 * mh / (np.sqrt(sh) + 1e-8)
    return loss(w)


for kind in ["sgd", "momentum", "adam"]:
    print(f"{kind:9s} loss after 60 steps: {run(kind):.4f}")` },
    library: { why: 'A warm-up plus cosine learning-rate schedule, step by step.', src: `from math import cos, pi


def lr_at(step, total=1000, warmup=50, peak=3e-4, floor=0.0):
    if step < warmup:
        return peak * (step + 1) / warmup
    progress = (step - warmup) / max(1, total - warmup)
    return floor + (peak - floor) * 0.5 * (1 + cos(pi * progress))


for step in [0, 10, 49, 50, 250, 500, 750, 999]:
    print(f"step {step:4d}: lr = {lr_at(step):.2e}")` },
    prod: { colab: true, why: 'AdamW with warm-up and cosine decay in PyTorch, the standard fine-tuning setup.', src: `import torch
from torch import nn

torch.manual_seed(0)
model = nn.Sequential(nn.Linear(64, 128), nn.ReLU(), nn.Linear(128, 20))
opt = torch.optim.AdamW(model.parameters(), lr=3e-4, weight_decay=0.01)

total, warmup = 1000, 50
sched = torch.optim.lr_scheduler.SequentialLR(
    opt,
    [torch.optim.lr_scheduler.LinearLR(opt, start_factor=0.02, total_iters=warmup),
     torch.optim.lr_scheduler.CosineAnnealingLR(opt, T_max=total - warmup)],
    milestones=[warmup])

X, y = torch.randn(512, 64), torch.randint(0, 20, (512,))
for step in range(total):
    idx = torch.randint(0, 512, (32,))
    loss = nn.functional.cross_entropy(model(X[idx]), y[idx])
    opt.zero_grad(); loss.backward(); opt.step(); sched.step()
    if step in (0, 49, 500, 999):
        print(f"step {step:4d}: lr {sched.get_last_lr()[0]:.2e}  loss {loss.item():.3f}")` },
  },
  industry: {
    when: ['Every training run needs an optimizer and usually a schedule.', 'Fine-tuning pretrained models (P2.16) is especially sensitive to the learning rate.'],
    baseline: 'AdamW with warm-up and cosine decay; for CNNs trained from scratch, SGD with momentum is still competitive.',
    tools: ['torch.optim.AdamW, SGD(momentum=0.9)', 'torch.optim.lr_scheduler (LinearLR, CosineAnnealingLR, OneCycleLR)'],
    tradeoffs: ['Adam converges fast with little tuning; SGD with momentum sometimes generalises slightly better on vision tasks.', 'Bigger batches are faster per epoch but may need more epochs or a larger learning rate.'],
    failures: ['No warm-up on a large model: early gradients blow the weights up.', 'Using Adam’s weight_decay instead of AdamW, so regularisation behaves oddly.', 'Changing batch size without adjusting the learning rate.'],
    shopsense: 'The photo classifier fine-tunes with AdamW at 3e-4, 5% warm-up and cosine decay over 10 epochs.',
    interview: [
      ['Why does momentum help?', 'It averages gradients over steps, cancelling oscillations and building speed along consistent directions.'],
      ['Why use learning-rate warm-up?', 'Early gradients from random weights are large and noisy; a small rate at first avoids destabilising training.'],
    ],
  },
  quiz: [
    { q: 'Momentum β = 0.9, gradients 1, 1. Velocity after step 2?', opts: ['1', '1.9', '2', '0.9'], a: 1, why: '0.9 × 1 + 1.' },
    { q: 'What does Adam adapt?', opts: ['The batch size', 'The step size for each weight', 'The loss', 'The data'], a: 1, why: 'Per-weight scaling by gradient history.' },
    { q: 'Modern default optimizer for most deep learning?', opts: ['Plain SGD', 'AdamW', 'Newton’s method', 'Random search'], a: 1, why: 'Adam with decoupled weight decay.' },
    { q: 'Warm-up means…', opts: ['Start with a large learning rate', 'Raise the learning rate gradually at the start', 'Train on a warm GPU', 'Lower the rate at the end'], a: 1, why: 'Gentle start.' },
    { q: 'You double the batch size. A common adjustment is to…', opts: ['Halve the learning rate', 'Roughly double the learning rate', 'Remove warm-up', 'Nothing ever'], a: 1, why: 'The linear scaling rule of thumb.' },
  ],
  exercise: {
    task: ['Write <code>lr_at(step, total, warmup, peak)</code>: linear warm-up from peak/warmup to peak over the first <code>warmup</code> steps, then cosine decay to 0 at the last step.'],
    starter: `from math import cos, pi


def lr_at(step, total, warmup, peak):
    pass


print([round(lr_at(s, 100, 10, 1.0), 3) for s in [0, 9, 10, 55, 99]])`,
    check: `assert abs(lr_at(0, 100, 10, 1.0) - 0.1) < 1e-12
assert abs(lr_at(9, 100, 10, 1.0) - 1.0) < 1e-12
assert abs(lr_at(10, 100, 10, 1.0) - 1.0) < 1e-12
assert abs(lr_at(55, 100, 10, 1.0) - 0.5 * (1 + cos(pi * 45 / 90))) < 1e-12`,
    solution: `from math import cos, pi


def lr_at(step, total, warmup, peak):
    if step < warmup:
        return peak * (step + 1) / warmup
    progress = (step - warmup) / (total - warmup)
    return peak * 0.5 * (1 + cos(pi * progress))


print([round(lr_at(s, 100, 10, 1.0), 3) for s in [0, 9, 10, 55, 99]])`,
    hint: 'During warm-up use (step + 1) / warmup; afterwards measure progress from the end of warm-up.',
  },
};

// ===================================================================== P2.09
const l09 = {
  id: 'p2-09', title: 'Initialisation and normalisation', time: '35 minutes',
  sub: 'Deep networks are hard to train when signals grow or shrink layer after layer. Good starting weights and normalisation layers keep the numbers in a healthy range.',
  plain: 'Imagine whispering a message down a line of 20 people. If each person speaks a little louder, the end is a scream; a little quieter, and it fades to nothing. Initialisation sets the starting volume right, and normalisation is a person in the line who resets the volume so the message arrives clearly.',
  terms: [
    ['Initialisation', 'How weights are set before training starts.'],
    ['He initialisation', 'Random weights scaled by √(2 / inputs), designed for ReLU layers.'],
    ['Exploding / vanishing', 'Signals or gradients that grow huge or shrink to almost zero across layers.'],
    ['BatchNorm', 'Rescales each feature using the mean and spread across the batch. Common in CNNs.'],
    ['LayerNorm', 'Rescales each example’s features using its own mean and spread. Used in transformers.'],
  ],
  learn: ['Explain exploding and vanishing activations through many layers', 'Use He (or Xavier) initialisation for the right layers', 'Compute layer normalisation by hand and choose BatchNorm or LayerNorm'],
  legend: [[BAD, 'exploding'], [SIGNAL, 'vanishing'], [GOOD, 'healthy'], [MODEL, 'normalisation']],
  steps: [
    {
      t: 'Twenty layers, weights too big', b: ['Pass one photo through 20 ReLU layers with random weights that are slightly too large. The typical size of the activations grows every layer.', 'By layer 20 the numbers are astronomically large; training breaks immediately.'],
      n: 'Bars: size of activations by layer, growing out of control.',
      s: mg(bars('e', [0.3, 0.5, 0.8, 1.3, 2.1, 3.4], { x: 0, y: 0, dx: 0, dy: -1.1, w: 0.7, d: 0.7, c: 'coral', labels: ['1', '4', '8', '12', '16', '20'] }), { ec: T('weights too big: exploding', 1.2, 1.4, { z: 0, fs: 13, b: 1, c: 'coral' }) }),
    },
    {
      t: 'Weights too small', b: ['With weights slightly too small, the signal shrinks every layer instead. By layer 20 it is almost zero, and so are the gradients: earlier layers stop learning.'],
      n: 'Bars: the same network with small weights, fading away.',
      clear: true,
      s: mg(bars('v', [2.0, 1.2, 0.7, 0.4, 0.2, 0.08], { x: 0, y: 0, dx: 0, dy: -1.1, w: 0.7, d: 0.7, c: 'amber', labels: ['1', '4', '8', '12', '16', '20'] }), { vc: T('weights too small: vanishing', 1.2, 1.4, { z: 0, fs: 13, b: 1, c: 'amber' }) }),
    },
    {
      t: 'He initialisation: the right volume', b: ['Scale random weights by <b>√(2 / number of inputs)</b>. For ReLU layers this keeps the activation size roughly the same from layer 1 to layer 20.', 'PyTorch layers use a similar rule by default; you mainly need to know why.'],
      n: 'Bars stay level: a healthy signal at every depth.',
      clear: true,
      s: mg(bars('h', [1.0, 1.05, 0.95, 1.0, 1.02, 0.98], { x: 0, y: 0, dx: 0, dy: -1.1, w: 0.7, d: 0.7, c: 'green', labels: ['1', '4', '8', '12', '16', '20'] }), { hc: T('He initialisation: stays healthy', 1.2, 1.4, { z: 0, fs: 13, b: 1, c: 'green' }) }),
    },
    {
      t: 'Normalisation layers reset the volume', b: ['A normalisation layer subtracts the mean and divides by the spread, then lets the network rescale with two learned numbers (γ, β).', 'Example: [2, 4, 6, 8] has mean 5 and spread 2.24, so it becomes <b>[−1.34, −0.45, 0.45, 1.34]</b>.'],
      n: 'Deep networks today almost always include normalisation layers.',
      clear: true,
      s: { a: Tl('[2, 4, 6, 8]', 0, 0, { top: 1, c: 'blue', w: 2.4, d: 1.1, fs: 11 }), nm: B('normalise', 3.6, 0, { c: 'violet', w: 1.8, d: 1.2, h: 0.7, fs: 11 }), o: Tl('[−1.34, −0.45,\n0.45, 1.34]', 7.6, 0, { top: 1, c: 'green', w: 3.0, d: 1.8, fs: 11 }) },
      l: { x: L('a', 'nm', { flow: 1 }), y: L('nm', 'o', { flow: 1, c: 'green' }) },
    },
    {
      t: 'BatchNorm or LayerNorm?', b: ['<b>BatchNorm</b> normalises each feature across the photos in a batch: standard in CNNs, but it behaves differently in training and evaluation, and needs reasonable batch sizes.', '<b>LayerNorm</b> normalises within each example: independent of batch size, standard in transformers (Phase 3).'],
      n: 'CNN → BatchNorm; transformer → LayerNorm.',
      clear: true,
      s: { bn: Tl('BatchNorm\nacross the batch\n(CNNs)', 0, 0, { top: 1, c: 'violet', w: 3.6, d: 2.2, fs: 11 }), ln: Tl('LayerNorm\nwithin one example\n(transformers)', 0, 3.0, { top: 1, c: 'violet', w: 3.6, d: 2.2, fs: 11 }) },
    },
  ],
  math: {
    blocks: [
      { h: 'He initialisation (ReLU)', f: 'W ~ Normal(0, σ²)   with   σ = √(2 / n_in)', p: 'Xavier (Glorot) uses √(1 / n_in) or √(2 / (n_in + n_out)), suited to tanh and sigmoid.' },
      { h: 'Normalisation', f: 'x̂ = (x − μ) / √(σ² + ε)\ny = γ · x̂ + β        (γ, β learned)' },
      { h: 'Where μ and σ come from', f: 'BatchNorm: per feature, over the batch\nLayerNorm: per example, over its features' },
    ],
    example: {
      intro: 'Layer-normalise x = [2, 4, 6, 8] with γ = 1, β = 0.',
      steps: ['Mean μ = (2 + 4 + 6 + 8) / 4 = 5.', 'Variance = (9 + 1 + 1 + 9) / 4 = 5; spread √5 = 2.236.', 'x̂ = [−3, −1, 1, 3] / 2.236 = <b>[−1.34, −0.45, 0.45, 1.34]</b>.', 'Mean 0 and spread 1, whatever the input scale.'],
    },
  },
  code: {
    scratch: { why: 'Activation size through 20 ReLU layers with three different starting scales.', src: `import numpy as np

rng = np.random.default_rng(0)
n = 256
x0 = rng.normal(size=(64, n))
for name, scale in [("too big (1.0)", 1.0), ("too small (0.01)", 0.01), ("He sqrt(2/n)", np.sqrt(2 / n))]:
    x, sizes = x0, []
    for layer in range(1, 21):
        x = np.maximum(0, x @ (rng.normal(size=(n, n)) * scale))
        if layer in (1, 5, 10, 20):
            sizes.append(f"L{layer}: {x.std():.2e}")
    print(f"{name:17s}", "  ".join(sizes))` },
    library: { why: 'Layer normalisation by hand, checked against the formula.', src: `import numpy as np


def layer_norm(x, gamma=1.0, beta=0.0, eps=1e-5):
    mu = x.mean(axis=-1, keepdims=True)
    var = x.var(axis=-1, keepdims=True)
    return gamma * (x - mu) / np.sqrt(var + eps) + beta


print(np.round(layer_norm(np.array([2.0, 4.0, 6.0, 8.0])), 2))
batch = np.array([[2.0, 4.0, 6.0, 8.0], [100.0, 200.0, 300.0, 400.0]])
print(np.round(layer_norm(batch), 2), " <- same result at any scale")
bn = (batch - batch.mean(axis=0)) / np.sqrt(batch.var(axis=0) + 1e-5)
print("batch norm (per feature, across the batch):\\n", np.round(bn, 2))` },
    prod: { colab: true, why: 'A CNN block with BatchNorm, and the train/eval difference that often causes bugs.', src: `import torch
from torch import nn

torch.manual_seed(0)
block = nn.Sequential(nn.Conv2d(3, 16, 3, padding=1, bias=False), nn.BatchNorm2d(16), nn.ReLU())
x = torch.randn(8, 3, 32, 32) * 5 + 2

block.train()
out = block[1](block[0](x))
print(f"train mode: mean {out.mean().item():.3f}, std {out.std().item():.3f}")

block.eval()                      # now uses running averages, not this batch
out_eval = block[1](block[0](x))
print(f"eval mode:  mean {out_eval.mean().item():.3f}, std {out_eval.std().item():.3f}")
print("Always call model.eval() before validation or serving.")` },
  },
  industry: {
    when: ['Every deep network: frameworks pick sensible initialisation, and architectures include normalisation layers.', 'Debugging a network whose loss is NaN or does not move (P2.21).'],
    baseline: 'Framework default initialisation plus BatchNorm (CNNs) or LayerNorm (transformers).',
    tools: ['torch.nn.init.kaiming_normal_ (He), xavier_uniform_', 'nn.BatchNorm2d, nn.LayerNorm'],
    tradeoffs: ['BatchNorm adds batch dependence and train/eval differences; LayerNorm avoids both but is less common in CNNs.'],
    failures: ['Forgetting model.eval(), so BatchNorm uses the batch’s statistics at serving time.', 'Very small batches (2–4) making BatchNorm statistics noisy.', 'Custom layers initialised with large weights, giving NaN losses.'],
    shopsense: 'The photo classifier’s CNN uses BatchNorm in every block; the serving code always calls model.eval() before scoring.',
    interview: [
      ['Why does initialisation matter in deep networks?', 'Poor scales make activations and gradients explode or vanish through many layers, preventing training.'],
      ['Difference between BatchNorm and LayerNorm?', 'BatchNorm normalises each feature across the batch; LayerNorm normalises each example across its features.'],
    ],
  },
  quiz: [
    { q: 'Layer-normalise [2, 4, 6, 8]. The first value becomes about…', opts: ['−3', '−1.34', '0', '2'], a: 1, why: '(2 − 5) / 2.236.' },
    { q: 'He initialisation uses a scale of…', opts: ['1', '√(2 / n_in)', 'n_in', '0.01 always'], a: 1, why: 'Designed for ReLU.' },
    { q: 'Activations shrink to almost zero by layer 20. This is…', opts: ['Exploding', 'Vanishing', 'Overfitting', 'Normal'], a: 1, why: 'Signals fade away.' },
    { q: 'Transformers mostly use…', opts: ['BatchNorm', 'LayerNorm', 'No normalisation', 'Dropout only'], a: 1, why: 'Independent of batch size.' },
    { q: 'Why call model.eval() before validation with BatchNorm?', opts: ['Faster', 'To use running statistics instead of the batch’s', 'To freeze weights', 'No reason'], a: 1, why: 'Train and eval behave differently.' },
  ],
  exercise: {
    task: ['Write <code>layer_norm(x)</code> for a Python list: subtract the mean, divide by √(variance + 1e-5), with γ = 1 and β = 0.'],
    starter: `def layer_norm(x):
    pass


print([round(v, 2) for v in layer_norm([2, 4, 6, 8])])`,
    check: `out = layer_norm([2, 4, 6, 8])
assert [round(v, 2) for v in out] == [-1.34, -0.45, 0.45, 1.34]
assert abs(sum(layer_norm([10, 20, 30]))) < 1e-9`,
    solution: `def layer_norm(x):
    mu = sum(x) / len(x)
    var = sum((v - mu) ** 2 for v in x) / len(x)
    return [(v - mu) / (var + 1e-5) ** 0.5 for v in x]


print([round(v, 2) for v in layer_norm([2, 4, 6, 8])])`,
    hint: 'Variance is the average of squared differences from the mean (divide by n, not n − 1).',
  },
};

// ===================================================================== P2.10
const l10 = {
  id: 'p2-10', title: 'Regularisation', time: '40 minutes',
  sub: 'A big network can memorise its training photos instead of learning what a saree looks like. Regularisation keeps it honest: dropout, weight decay, early stopping and augmentation.',
  plain: 'A student who memorises last year’s exam answers scores 100% on practice and fails the real exam. Regularisation stops the model memorising: sometimes hide some of its neurons (dropout), keep its weights small (weight decay), stop studying when the practice test stops improving (early stopping), and show it the same photo in new ways (augmentation).',
  terms: [
    ['Overfitting', 'Doing well on training data but worse on new data, because the model memorised.'],
    ['Dropout', 'During training, switch off a random share of neurons each step.'],
    ['Weight decay', 'Gently pull all weights towards zero each update (L2 regularisation).'],
    ['Early stopping', 'Stop training when validation loss stops improving, and keep the best weights.'],
    ['Augmentation', 'Create new training examples by flipping, cropping or changing the colour of photos.'],
  ],
  learn: ['Recognise overfitting from training and validation curves', 'Apply dropout, weight decay, early stopping and augmentation', 'Choose which regulariser to try first for image models'],
  legend: [[DATA, 'training loss'], [GOOD, 'validation loss'], [BAD, 'overfitting'], [SIGNAL, 'regulariser']],
  steps: [
    {
      t: 'The curves split apart', b: ['Training loss keeps falling. Validation loss falls, then rises from epoch 6: the model is memorising Rohit’s exact photos, including their backgrounds and lighting.'],
      n: 'Blue: training loss. Green: validation loss. The gap is overfitting.',
      s: mg(bars('t', [2.4, 1.6, 1.1, 0.8, 0.55, 0.38, 0.25, 0.16], { x: 0, y: 0, dx: 0, dy: -1.0, w: 0.55, d: 0.55, c: 'blue' }), bars('v', [2.5, 1.8, 1.35, 1.1, 1.0, 0.98, 1.08, 1.25], { x: 0.75, y: 0, dx: 0, dy: -1.0, w: 0.55, d: 0.55, c: 'green' }), { v6: { c: 'coral' }, v7: { c: 'coral' }, cap: T('the gap grows: overfitting', 2.8, 1.0, { z: 0, fs: 13, b: 1, c: 'coral' }) }),
    },
    {
      t: 'Dropout: switch off random neurons', b: ['Each training step, hide a random 30% of the neurons in a layer. No neuron can rely on one particular other neuron, so the network learns several ways to recognise a saree.', 'At evaluation time all neurons are used again.'],
      n: 'Faded neurons are dropped for this step only; a different set next step.',
      clear: true,
      s: Object.fromEntries(Array.from({ length: 10 }, (_, i) => [`n${i}`, O((i % 5) * 1.6, Math.floor(i / 5) * 1.8, { r: 0.35, c: [1, 4, 7].includes(i) ? 'slate' : 'violet', o: [1, 4, 7].includes(i) ? 0.25 : 1 })])),
    },
    {
      t: 'Weight decay and early stopping', b: ['<b>Weight decay</b> shrinks every weight a little each step, which favours simpler patterns. <b>Early stopping</b> watches validation loss and keeps the weights from the best epoch.', 'Both are cheap and almost always worth using.'],
      n: 'With AdamW, weight decay is one setting (P2.08).',
      clear: true,
      s: { wd: Tl('weight decay\nw ← w − η·λ·w', 0, 0, { top: 1, c: 'amber', w: 3.4, d: 1.8, fs: 11 }), es: Tl('early stopping\nkeep epoch 6', 0, 2.6, { top: 1, c: 'green', w: 3.4, d: 1.8, fs: 11 }) },
    },
    {
      t: 'Augmentation: the same saree, new views', b: ['Flip the photo, crop it a little, change brightness: it is still a saree. Each epoch the model sees slightly different versions, so it cannot memorise exact pixels.', 'For product photos this is often the single most effective regulariser. Only augment training data, never validation.'],
      n: 'Choose augmentations that keep the label true: a flipped saree is still a saree.',
      clear: true,
      s: mg(row('ag', ['original', 'flipped', 'cropped', 'darker'], { x: 0, y: 0, dx: 2.6, c: 'coral', w: 2.0, d: 2.0, top: 1, fs: 11 }), { ag3: { c: 'amber' } }),
    },
    {
      t: 'Curves held together', b: ['With augmentation, dropout and weight decay, validation loss keeps falling with training loss and ends lower than before: better on new photos.'],
      n: 'Regularisation trades a little training fit for much better generalisation.',
      clear: true,
      s: mg(bars('t2', [2.4, 1.7, 1.25, 0.98, 0.82, 0.72, 0.66, 0.62], { x: 0, y: 0, dx: 0, dy: -1.0, w: 0.55, d: 0.55, c: 'blue' }), bars('v2', [2.5, 1.8, 1.32, 1.04, 0.88, 0.79, 0.74, 0.71], { x: 0.75, y: 0, dx: 0, dy: -1.0, w: 0.55, d: 0.55, c: 'green' }), { cap: T('curves stay together', 2.8, 1.0, { z: 0, fs: 13, b: 1, c: 'green' }) }),
    },
  ],
  math: {
    blocks: [
      { h: 'Weight decay (L2)', f: 'loss = data loss + λ · Σ w²\nupdate adds  − η · λ · w   (AdamW applies it directly)' },
      { h: 'Dropout (inverted)', f: 'training: h̃ = h · mask / (1 − p),   mask ~ Bernoulli(1 − p)\nevaluation: h̃ = h', p: 'Dividing by (1 − p) keeps the average the same, so nothing changes at evaluation.' },
      { h: 'Early stopping', f: 'stop when validation has not improved for `patience` epochs; restore the best weights'.replace(/`/g, '') },
    ],
    example: {
      intro: 'Validation losses by epoch: 1.20, 0.95, 0.83, 0.80, 0.82, 0.85, 0.90; patience 3.',
      steps: ['Best so far: 0.80 at epoch 4.', 'Epochs 5, 6, 7 do not improve: three waits.', 'Patience reached: stop after epoch 7.', 'Restore the weights from <b>epoch 4</b>.'],
    },
  },
  code: {
    scratch: { why: 'Early stopping and inverted dropout by hand.', src: `import numpy as np

val = [1.20, 0.95, 0.83, 0.80, 0.82, 0.85, 0.90, 0.95]
best, best_epoch, waited, patience = float("inf"), 0, 0, 3
for epoch, v in enumerate(val, start=1):
    if v < best:
        best, best_epoch, waited = v, epoch, 0
    else:
        waited += 1
        if waited == patience:
            print(f"stop after epoch {epoch}; restore epoch {best_epoch} (val {best})")
            break

rng = np.random.default_rng(0)
h = np.ones(10)
p = 0.3
mask = rng.random(10) > p
print("kept neurons:", mask.astype(int), " scaled values:", np.round(h * mask / (1 - p), 2))
print("average stays about 1:", round(float((np.ones(100_000) * (rng.random(100_000) > p) / (1 - p)).mean()), 3))` },
    library: { why: 'Weight decay taming an over-flexible model in NumPy.', src: `import numpy as np

rng = np.random.default_rng(0)
x = np.sort(rng.uniform(-1, 1, 20)); y = np.sin(3 * x) + rng.normal(0, 0.2, 20)
xv = np.linspace(-1, 1, 200); yv = np.sin(3 * xv)
feats = lambda t: np.vander(t, 15, increasing=True)          # a very flexible model

for lam in [0.0, 1e-3, 1e-1]:
    A = feats(x)
    w = np.linalg.solve(A.T @ A + lam * np.eye(A.shape[1]), A.T @ y)
    train = np.mean((A @ w - y) ** 2); valid = np.mean((feats(xv) @ w - yv) ** 2)
    print(f"weight decay {lam:<6}: train MSE {train:.3f}  validation MSE {valid:8.3f}  largest weight {np.abs(w).max():10.1f}")` },
    prod: { colab: true, why: 'Dropout, AdamW weight decay and augmentation together in PyTorch.', src: `import torch
from torch import nn
from torchvision import transforms

torch.manual_seed(0)
train_tf = transforms.Compose([
    transforms.RandomResizedCrop(224, scale=(0.8, 1.0)),
    transforms.RandomHorizontalFlip(),
    transforms.ColorJitter(brightness=0.3, contrast=0.2),
])
head = nn.Sequential(nn.Flatten(), nn.Dropout(0.3), nn.Linear(3 * 224 * 224, 20))
opt = torch.optim.AdamW(head.parameters(), lr=3e-4, weight_decay=0.05)

photo = torch.rand(3, 256, 256)
views = torch.stack([train_tf(photo) for _ in range(4)])
print("four augmented views:", tuple(views.shape), " all different:", not torch.allclose(views[0], views[1]))
head.train(); a, b = head(views), head(views)
print("dropout makes two training passes differ:", not torch.allclose(a, b))
head.eval(); print("in eval mode they match:", torch.allclose(head(views), head(views)))` },
  },
  industry: {
    when: ['Whenever validation loss rises while training loss falls.', 'Small datasets, such as a new category with a few hundred photos.'],
    baseline: 'Augmentation + AdamW weight decay + early stopping; add dropout in the classifier head if still overfitting.',
    tools: ['torchvision.transforms (v2), albumentations', 'nn.Dropout', 'AdamW(weight_decay=…)'],
    tradeoffs: ['Too much regularisation underfits: both losses stay high.', 'Strong augmentation can create unrealistic images or change the label.'],
    failures: ['Augmenting the validation set.', 'Augmentations that change the meaning (rotating text, flipping left/right shoes into each other).', 'Leaving dropout active at serving time.'],
    shopsense: 'Product photos get flips, small crops and brightness changes; the validation photos stay untouched so the score reflects real uploads.',
    interview: [
      ['How do you detect overfitting?', 'Training loss keeps decreasing while validation loss stalls or increases.'],
      ['Why scale by 1/(1 − p) in dropout?', 'To keep the expected activation the same, so no change is needed at evaluation time.'],
    ],
  },
  quiz: [
    { q: 'Validation: 1.20, 0.95, 0.83, 0.80, 0.82, 0.85, 0.90, patience 3. Which epoch’s weights are kept?', opts: ['3', '4', '7', '1'], a: 1, why: 'Lowest validation loss.' },
    { q: 'Dropout p = 0.3 means…', opts: ['30% of neurons kept', '30% of neurons switched off each training step', '30% fewer epochs', 'Learning rate 0.3'], a: 1, why: 'A random 30% hidden.' },
    { q: 'Which should never be augmented?', opts: ['Training photos', 'Validation photos', 'Rare categories', 'Dark photos'], a: 1, why: 'Validation must reflect reality.' },
    { q: 'Weight decay pushes weights…', opts: ['Up', 'Towards zero', 'To random values', 'To one'], a: 1, why: 'Simpler models.' },
    { q: 'Both training and validation loss stay high. Most likely…', opts: ['Overfitting', 'Underfitting or too much regularisation', 'Perfect fit', 'Leakage'], a: 1, why: 'The model cannot even fit training data.' },
  ],
  exercise: {
    task: ['Write <code>early_stop(val_losses, patience)</code> returning the 1-based epoch whose weights should be kept.'],
    starter: `def early_stop(val_losses, patience):
    pass


print(early_stop([1.20, 0.95, 0.83, 0.80, 0.82, 0.85, 0.90, 0.95], 3))`,
    check: `assert early_stop([1.20, 0.95, 0.83, 0.80, 0.82, 0.85, 0.90, 0.95], 3) == 4
assert early_stop([3, 2, 1], 2) == 3
assert early_stop([1.0, 1.1, 0.9, 1.2, 1.3], 1) == 1`,
    solution: `def early_stop(val_losses, patience):
    best, best_epoch, waited = float("inf"), 0, 0
    for epoch, v in enumerate(val_losses, start=1):
        if v < best:
            best, best_epoch, waited = v, epoch, 0
        else:
            waited += 1
            if waited >= patience:
                break
    return best_epoch


print(early_stop([1.20, 0.95, 0.83, 0.80, 0.82, 0.85, 0.90, 0.95], 3))`,
    hint: 'Track the best loss and its epoch; count epochs without improvement and stop when the count reaches patience.',
  },
};

// ===================================================================== P2.11
const l11 = {
  id: 'p2-11', title: 'PyTorch fundamentals', time: '45 minutes',
  sub: 'PyTorch does the hard parts for you: tensors that can live on a GPU, gradients computed automatically, and building blocks for models and data. Here you meet the four you will use every day.',
  plain: 'So far you computed gradients by hand. PyTorch is like a calculator that records every step of your sum and can play it backwards to find all the gradients at once. You still write the forward pass; PyTorch writes the backward pass for you.',
  terms: [
    ['Tensor', 'PyTorch’s version of a NumPy array, which can also run on a GPU and track gradients.'],
    ['Autograd', 'PyTorch’s automatic backpropagation: call loss.backward() and every gradient is filled in.'],
    ['nn.Module', 'The base class for models. You define the layers and the forward pass.'],
    ['DataLoader', 'Serves shuffled batches from a dataset.'],
    ['Device', 'Where tensors live: "cpu" or "cuda" (a GPU).'],
  ],
  learn: ['Create tensors and move them between NumPy, CPU and GPU', 'Use autograd to get gradients and check them against P2.06', 'Write a small nn.Module and train it with a DataLoader'],
  legend: [[DATA, 'tensor'], [MODEL, 'module'], [BAD, 'gradient'], [SYS, 'data loader']],
  steps: [
    {
      t: 'Tensors: NumPy arrays with extras', b: ['A tensor holds numbers with a shape and a type, just like NumPy (D.01). Two extras: it can move to a GPU with <code>.to("cuda")</code>, and it can remember how it was computed.'],
      n: 'torch.from_numpy and .numpy() convert between the two worlds.',
      s: { np: Tl('NumPy array', 0, 0, { top: 1, c: 'slate', w: 2.4, d: 1.2, fs: 11 }), tt: Tl('tensor (CPU)', 3.8, 0, { top: 1, c: 'blue', w: 2.4, d: 1.2, fs: 11 }), gpu: Tl('tensor (GPU)', 7.6, 0, { top: 1, c: 'violet', w: 2.4, d: 1.2, fs: 11 }) },
      l: { a: L('np', 'tt', { flow: 1, t: 'from_numpy' }), b: L('tt', 'gpu', { flow: 1, t: '.to("cuda")' }) },
    },
    {
      t: 'Autograd records the forward pass', b: ['Mark weights with <code>requires_grad=True</code>. As you compute y = w₂ · ReLU(w₁ · x), PyTorch records each operation in a graph.', 'Call <code>loss.backward()</code> and it runs backpropagation for you.'],
      n: 'This is exactly the tiny network from P2.06.',
      clear: true,
      s: { x: Tl('x = 2', 0, 0, { top: 1, c: 'blue', w: 1.6, d: 1.0, fs: 11 }), h: B('ReLU(w₁x)', 3.4, 0, { c: 'violet', w: 1.8, d: 1.2, h: 0.7, fs: 10.5 }), y: B('w₂ · h', 6.8, 0, { c: 'violet', w: 1.6, d: 1.2, h: 0.7, fs: 10.5 }), ls: B('loss', 10.0, 0, { c: 'slate', w: 1.4, d: 1.2, h: 0.6, fs: 11 }) },
      l: { a: L('x', 'h', { flow: 1 }), b: L('h', 'y', { flow: 1 }), c: L('y', 'ls', { flow: 1 }) },
    },
    {
      t: 'Same gradients as by hand', b: ['After <code>loss.backward()</code>: <code>w1.grad</code> = <b>−4.5</b> and <code>w2.grad</code> = <b>−1.5</b>, exactly the numbers you computed in P2.06.', 'From now on you write the forward pass; autograd writes the backward pass.'],
      n: 'Coral arrows: the backward pass PyTorch ran for you.',
      s: { ls: { c: 'coral', t: 'loss 1.125' }, g1: T('w₁.grad = −4.5', 3.4, 1.9, { z: 0, fs: 12.5, b: 1, c: 'coral' }), g2: T('w₂.grad = −1.5', 6.8, 1.9, { z: 0, fs: 12.5, b: 1, c: 'coral' }) },
      l: { r1: L('ls', 'y', { c: 'coral', flow: 1 }), r2: L('y', 'h', { c: 'coral', flow: 1 }) },
    },
    {
      t: 'nn.Module and DataLoader', b: ['Real models subclass <code>nn.Module</code>: layers in <code>__init__</code>, the forward pass in <code>forward</code>. A <code>DataLoader</code> shuffles the dataset and serves batches.', 'Together with an optimizer, that is the full training loop from P2.07.'],
      n: 'Every PyTorch project you read follows this shape.',
      clear: true,
      s: { dl: B('DataLoader\nbatches', 0, 0, { c: 'teal', w: 2.0, d: 1.4, h: 0.8, fs: 10.5 }), md: B('nn.Module\nforward()', 3.8, 0, { c: 'violet', w: 2.0, d: 1.4, h: 1.0, fs: 10.5 }), op: B('optimizer\nstep()', 7.6, 0, { c: 'amber', w: 2.0, d: 1.4, h: 0.8, fs: 10.5 }) },
      l: { a: L('dl', 'md', { flow: 1 }), b: L('md', 'op', { flow: 1, t: 'loss.backward()' }) },
    },
  ],
  math: {
    blocks: [
      { h: 'The four-line pattern', f: 'loss = loss_fn(model(xb), yb)\noptimizer.zero_grad()\nloss.backward()\noptimizer.step()' },
      { h: 'What backward() computes', f: 'for every parameter p with requires_grad:  p.grad = ∂loss/∂p', p: 'The same chain rule as P2.06, recorded automatically during the forward pass.' },
    ],
    example: {
      intro: 'x = 2, w₁ = 0.5, w₂ = 1.5, target 3, loss ½(y − 3)².',
      steps: ['Forward: h = ReLU(1) = 1, y = 1.5, loss = 1.125.', 'loss.backward() fills w₂.grad = (y − t) · h = <b>−1.5</b>.', 'and w₁.grad = (y − t) · w₂ · 1 · x = <b>−4.5</b>.', 'Identical to the hand calculation in P2.06.'],
    },
  },
  code: {
    scratch: { why: 'What autograd automates: a tiny recorder that replays operations backwards (runs in the browser).', src: `class T:
    """A scalar that records how it was made, like a PyTorch tensor with requires_grad."""
    def __init__(self, v, parents=(), grad_fns=()):
        self.v, self.grad, self.parents, self.grad_fns = v, 0.0, parents, grad_fns

    def __mul__(self, o):
        return T(self.v * o.v, (self, o), (lambda g: g * o.v, lambda g: g * self.v))

    def relu(self):
        return T(max(0.0, self.v), (self,), (lambda g: g * (1.0 if self.v > 0 else 0.0),))

    def backward(self, g=1.0):
        self.grad += g
        for p, f in zip(self.parents, self.grad_fns):
            p.backward(f(g))


x, w1, w2 = T(2.0), T(0.5), T(1.5)
y = w2 * (w1 * x).relu()
dloss_dy = y.v - 3.0                  # loss = 0.5 (y - 3)^2
y.backward(dloss_dy)
print("w1.grad =", w1.grad, " w2.grad =", w2.grad)` },
    library: { colab: true, why: 'Tensors, devices and autograd in real PyTorch, matching P2.06.', src: `import numpy as np
import torch

a = np.array([[1.0, 2.0], [3.0, 4.0]])
t = torch.from_numpy(a).float()
device = "cuda" if torch.cuda.is_available() else "cpu"
print("tensor:", t.shape, t.dtype, "on", t.to(device).device)

x = torch.tensor(2.0)
w1 = torch.tensor(0.5, requires_grad=True)
w2 = torch.tensor(1.5, requires_grad=True)
y = w2 * torch.relu(w1 * x)
loss = 0.5 * (y - 3.0) ** 2
loss.backward()
print(f"loss {loss.item():.3f}  w1.grad {w1.grad.item():.1f}  w2.grad {w2.grad.item():.1f}")` },
    prod: { colab: true, why: 'A small nn.Module, a Dataset and a DataLoader: the skeleton of every project.', src: `import torch
from torch import nn
from torch.utils.data import DataLoader, Dataset

torch.manual_seed(0)


class PhotoFeatures(Dataset):
    """Pretend each photo is already 64 numbers; label = category 0..4."""
    def __init__(self, n=1000):
        self.X = torch.randn(n, 64)
        self.y = (self.X[:, :5].argmax(dim=1))
    def __len__(self):
        return len(self.X)
    def __getitem__(self, i):
        return self.X[i], self.y[i]


class Classifier(nn.Module):
    def __init__(self, n_in=64, n_classes=5):
        super().__init__()
        self.net = nn.Sequential(nn.Linear(n_in, 128), nn.ReLU(), nn.Linear(128, n_classes))
    def forward(self, x):
        return self.net(x)


device = "cuda" if torch.cuda.is_available() else "cpu"
model = Classifier().to(device)
loader = DataLoader(PhotoFeatures(), batch_size=32, shuffle=True)
opt = torch.optim.AdamW(model.parameters(), lr=1e-3)
for epoch in range(1, 4):
    correct = 0
    for xb, yb in loader:
        xb, yb = xb.to(device), yb.to(device)
        logits = model(xb)
        loss = nn.functional.cross_entropy(logits, yb)
        opt.zero_grad(); loss.backward(); opt.step()
        correct += (logits.argmax(1) == yb).sum().item()
    print(f"epoch {epoch}: training accuracy {correct / len(loader.dataset):.1%}")
print("parameters:", sum(p.numel() for p in model.parameters()))` },
  },
  industry: {
    when: ['Almost all deep learning research and much of industry uses PyTorch.', 'Fine-tuning pretrained vision and language models (P2.16, Phase 3).'],
    baseline: 'Plain PyTorch with a clear training loop; add a framework (Lightning, Hugging Face Trainer) when the project grows.',
    tools: ['torch, torch.nn, torch.utils.data', 'torchvision for images', 'PyTorch Lightning, Hugging Face Accelerate'],
    tradeoffs: ['Writing the loop yourself gives control and clarity; frameworks give logging, checkpoints and multi-GPU with less code.'],
    failures: ['Tensors on different devices (one on CPU, one on GPU).', 'Forgetting optimizer.zero_grad().', 'Calling .item() or printing inside tight loops on a GPU, which slows training.'],
    shopsense: 'The Phase 2 project’s training script is an nn.Module, a Dataset of product photos and the four-line loop, run in Colab with a GPU.',
    interview: [
      ['What does loss.backward() do?', 'It runs backpropagation through the recorded graph, storing ∂loss/∂p in p.grad for every parameter.'],
      ['What goes in an nn.Module’s __init__ and forward?', 'Layers and parameters in __init__; the computation from input to output in forward.'],
    ],
  },
  quiz: [
    { q: 'After loss.backward(), where is the gradient of a weight w?', opts: ['w.data', 'w.grad', 'loss.grad', 'optimizer.grad'], a: 1, why: 'Stored on the tensor.' },
    { q: 'Why call optimizer.zero_grad()?', opts: ['To reset the weights', 'Gradients accumulate otherwise', 'To free the GPU', 'To shuffle data'], a: 1, why: 'PyTorch adds gradients by default.' },
    { q: 'Where do you write the forward pass of a model?', opts: ['__init__', 'forward', 'backward', 'DataLoader'], a: 1, why: 'forward(self, x).' },
    { q: 'What does a DataLoader provide?', opts: ['Gradients', 'Shuffled batches', 'GPU memory', 'A loss'], a: 1, why: 'Batching and shuffling.' },
    { q: 'P2.06 network in PyTorch: w1.grad equals…', opts: ['−1.5', '−4.5', '1.125', '0'], a: 1, why: 'Same as by hand.' },
  ],
  exercise: {
    task: ['A DataLoader without shuffling serves index ranges. Write <code>batch_ranges(n, size)</code> returning a list of (start, end) pairs covering 0..n.'],
    starter: `def batch_ranges(n, size):
    pass


print(batch_ranges(10, 4))`,
    check: `assert batch_ranges(10, 4) == [(0, 4), (4, 8), (8, 10)]
assert batch_ranges(64, 32) == [(0, 32), (32, 64)]
assert batch_ranges(0, 8) == []`,
    solution: `def batch_ranges(n, size):
    return [(s, min(s + size, n)) for s in range(0, n, size)]


print(batch_ranges(10, 4))`,
    hint: 'Step through <code>range(0, n, size)</code> and cap each end at n.',
  },
};

// ===================================================================== P2.12
const l12 = {
  id: 'p2-12', title: 'Image data pipelines', time: '40 minutes',
  sub: 'Before any model sees a photo, the photo must be organised, split, resized and normalised the same way every time. Most image-model problems start here.',
  plain: 'A data pipeline is a kitchen prep line. Photos arrive in every size and lighting, from different sellers. The line sorts them into shelves (train, validation, test), cuts them to the same size, adjusts the colours to a standard, and for practice only, adds small variations. The model only ever sees what comes out of this line.',
  terms: [
    ['Train / validation / test', 'Photos for learning, for tuning decisions, and for one final honest score.'],
    ['Group split', 'Keep all photos of the same product in the same split, so the model is not tested on a product it has already seen.'],
    ['Resize', 'Change every photo to the size the model expects, such as 224 × 224.'],
    ['Normalise', 'Shift and scale pixel values to a standard range, using fixed means and spreads per colour channel.'],
    ['Transform', 'One step of the pipeline, such as resize, crop, flip or normalise.'],
  ],
  learn: ['Organise photos into train, validation and test folders without leakage', 'Resize and normalise images consistently for training and serving', 'Build separate training and evaluation pipelines, with augmentation only in training'],
  legend: [[DATA, 'raw photo'], [SYS, 'pipeline step'], [GOOD, 'ready tensor'], [BAD, 'leak']],
  steps: [
    {
      t: 'Photos arrive messy', b: ['Rohit’s uploads come in different sizes (4000 × 3000, 1080 × 1080, 720 × 1280), lighting and backgrounds. A model needs every input the same shape: (3, 224, 224).'],
      n: 'The pipeline turns any photo into exactly the tensor the model expects.',
      s: { p0: B('', 0, 0, { c: 'coral', w: 2.6, d: 0.1, h: 2.0, sub: '4000 × 3000', noshadow: 1 }), p1: B('', 3.4, 0, { c: 'amber', w: 1.8, d: 0.1, h: 1.8, sub: '1080 × 1080', noshadow: 1 }), p2: B('', 6.2, 0, { c: 'violet', w: 1.3, d: 0.1, h: 2.3, sub: '720 × 1280', noshadow: 1 }) },
    },
    {
      t: 'Split by product, not by photo', b: ['Sellers upload several photos of one saree. If two photos of the same saree land in train and test, the test score is inflated: the model has effectively seen it.', 'Split by <b>product ID</b>: every photo of a product goes to the same split (about 80 / 10 / 10).'],
      n: 'This is P1.16’s leakage, in image form.',
      warn: true,
      clear: true,
      s: { tr: Tl('train 80%', 0, 0, { top: 1, c: 'blue', w: 3.0, d: 1.4, fs: 11.5 }), va: Tl('validation 10%', 4.0, 0, { top: 1, c: 'green', w: 3.0, d: 1.4, fs: 11.5 }), te: Tl('test 10%', 8.0, 0, { top: 1, c: 'slate', w: 3.0, d: 1.4, fs: 11.5 }), rule: T('all photos of one product stay together', 4.0, 2.6, { z: 0, fs: 13, b: 1, c: 'coral' }) },
    },
    {
      t: 'Resize, crop, normalise', b: ['Resize the short side to 256, crop the centre 224 × 224, turn pixels 0–255 into 0–1, then normalise each channel with fixed values (for pretrained ImageNet models: mean 0.485, 0.456, 0.406 and spread 0.229, 0.224, 0.225).'],
      n: 'Use exactly the normalisation the pretrained model was trained with (P2.16).',
      clear: true,
      s: mg(row('st', ['resize 256', 'crop 224', '÷ 255', 'normalise'], { x: 0, y: 0, dx: 2.7, c: 'teal', w: 2.2, d: 1.2, top: 1, fs: 11 }), { out: Tl('(3, 224, 224)', 10.8, 0, { top: 1, c: 'green', w: 2.4, d: 1.2, fs: 11 }) }),
      l: { a: L('st0', 'st1', { flow: 1 }), b: L('st1', 'st2', { flow: 1 }), c: L('st2', 'st3', { flow: 1 }), d: L('st3', 'out', { flow: 1, c: 'green' }) },
    },
    {
      t: 'Two pipelines: train and evaluation', b: ['<b>Training</b> adds random crops, flips and colour changes (P2.10). <b>Validation, test and serving</b> use the plain, fixed steps only, so scores are repeatable and serving matches evaluation.'],
      n: 'A mismatch between training and serving preprocessing is a classic silent bug (P1.22).',
      clear: true,
      s: { trp: Tl('train:\ncrop, flip, colour', 0, 0, { top: 1, c: 'amber', w: 3.6, d: 1.6, fs: 11 }), evp: Tl('serving:\nresize, centre crop', 0, 2.6, { top: 1, c: 'teal', w: 3.6, d: 1.6, fs: 11 }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Per-channel normalisation', f: 'x_c ← (x_c / 255 − mean_c) / std_c        for c in (R, G, B)' },
      { h: 'Example for one red pixel', f: 'pixel 200 → 200/255 = 0.784 → (0.784 − 0.485) / 0.229 = 1.31' },
      { h: 'Group split', f: 'assign each product ID to a split (for example by a hash of the ID), then send all its photos there' },
    ],
    example: {
      intro: 'A red value of 200 and a green value of 50.',
      steps: ['Red: 200 / 255 = 0.784; (0.784 − 0.485) / 0.229 = <b>1.31</b>.', 'Green: 50 / 255 = 0.196; (0.196 − 0.456) / 0.224 = <b>−1.16</b>.', 'Values now sit roughly between −2 and +2, the range the pretrained model expects.', 'The same numbers must be used at serving time.'],
    },
  },
  code: {
    scratch: { why: 'Resize, normalise and flip a tiny image with NumPy only.', src: `import numpy as np

rng = np.random.default_rng(0)
photo = rng.integers(0, 256, size=(6, 8, 3)).astype(np.float32)      # height 6, width 8, RGB


def resize_nearest(img, h, w):
    rows = (np.arange(h) * img.shape[0] / h).astype(int)
    cols = (np.arange(w) * img.shape[1] / w).astype(int)
    return img[rows][:, cols]


MEAN, STD = np.array([0.485, 0.456, 0.406]), np.array([0.229, 0.224, 0.225])
small = resize_nearest(photo, 4, 4)
x = ((small / 255.0 - MEAN) / STD).transpose(2, 0, 1)                 # channels first
flipped = x[:, :, ::-1]
print("raw", photo.shape, "-> resized", small.shape, "-> tensor", x.shape)
print("value range after normalising:", round(float(x.min()), 2), "to", round(float(x.max()), 2))
print("flip keeps the shape:", flipped.shape)
print("red 200 ->", round((200 / 255 - 0.485) / 0.229, 2))` },
    library: { why: 'A leak-free split by product ID, plus folder layout, with Pillow and the standard library.', src: `import hashlib
import tempfile
from collections import Counter
from pathlib import Path

from PIL import Image


def split_of(product_id: str) -> str:
    h = int(hashlib.md5(product_id.encode()).hexdigest(), 16) % 100
    return "train" if h < 80 else "val" if h < 90 else "test"


photos = [(f"SAR-{i // 3:03d}", f"SAR-{i // 3:03d}_{i % 3}.jpg") for i in range(300)]   # 3 photos per product
root = Path(tempfile.mkdtemp())
for pid, name in photos:
    folder = root / split_of(pid) / "sarees"
    folder.mkdir(parents=True, exist_ok=True)
    Image.new("RGB", (64, 48), (200, 50, 50)).save(folder / name)

print(Counter(p.parts[-3] for p in root.rglob("*.jpg")))
by_split = {s: {p.stem.split("_")[0] for p in (root / s).rglob("*.jpg")} for s in ["train", "val", "test"]}
print("products in both train and test:", len(by_split["train"] & by_split["test"]))` },
    prod: { colab: true, why: 'torchvision train and evaluation pipelines with ImageFolder and DataLoader.', src: `import tempfile
from pathlib import Path

import torch
from PIL import Image
from torch.utils.data import DataLoader
from torchvision import datasets, transforms

root = Path(tempfile.mkdtemp())
for split in ["train", "val"]:
    for cat, colour in [("sarees", (200, 40, 60)), ("bedsheets", (230, 230, 240))]:
        d = root / split / cat; d.mkdir(parents=True)
        for i in range(8):
            Image.new("RGB", (300 + i * 20, 400), colour).save(d / f"{i}.jpg")

MEAN, STD = [0.485, 0.456, 0.406], [0.229, 0.224, 0.225]
train_tf = transforms.Compose([transforms.RandomResizedCrop(224, scale=(0.7, 1.0)), transforms.RandomHorizontalFlip(),
                               transforms.ColorJitter(0.3, 0.2), transforms.ToTensor(), transforms.Normalize(MEAN, STD)])
eval_tf = transforms.Compose([transforms.Resize(256), transforms.CenterCrop(224), transforms.ToTensor(), transforms.Normalize(MEAN, STD)])

train = DataLoader(datasets.ImageFolder(root / "train", train_tf), batch_size=4, shuffle=True)
val = DataLoader(datasets.ImageFolder(root / "val", eval_tf), batch_size=4)
xb, yb = next(iter(train))
print("classes:", train.dataset.classes)
print("batch:", tuple(xb.shape), "labels:", yb.tolist())
print("eval pipeline is deterministic:", torch.equal(val.dataset[0][0], val.dataset[0][0]))` },
  },
  industry: {
    when: ['Every image project, before any model work.', 'Whenever accuracy in production is lower than in testing: check the pipeline first.'],
    baseline: 'ImageFolder layout, a product-level split, fixed evaluation transforms shared by validation and serving.',
    tools: ['Pillow, torchvision.transforms (v2), torchvision.datasets.ImageFolder', 'albumentations', 'DVC or object storage for versioned image sets (Phase 6)'],
    tradeoffs: ['Larger input sizes keep detail (zari patterns) but cost memory and time.', 'Heavy augmentation helps small datasets but slows data loading.'],
    failures: ['Photos of one product in both train and test.', 'Different resize or normalisation at serving time.', 'Images rotated by phone metadata (EXIF) not handled, so some photos are sideways.', 'Data loading slower than the GPU, which then sits idle.'],
    shopsense: 'The project splits by product ID, uses the same evaluation transforms in validation and in the serving API, and fixes EXIF rotation on upload.',
    interview: [
      ['How do you split image data to avoid leakage?', 'By a grouping key such as product or user ID, so related images never appear in both train and test.'],
      ['Why use different transforms for training and evaluation?', 'Training uses random augmentation to regularise; evaluation needs fixed, repeatable preprocessing that matches serving.'],
    ],
  },
  quiz: [
    { q: 'Red pixel 200 with mean 0.485 and std 0.229 normalises to about…', opts: ['0.78', '1.31', '200', '−1.31'], a: 1, why: '(0.784 − 0.485) / 0.229.' },
    { q: 'Three photos of the same saree should go…', opts: ['To different splits', 'All to the same split', 'Only to test', 'Nowhere'], a: 1, why: 'Avoid leakage.' },
    { q: 'Where should random flips be applied?', opts: ['Training only', 'Validation only', 'Serving', 'Everywhere'], a: 0, why: 'Augmentation is for training.' },
    { q: 'Accuracy is lower in production than in testing. First check…', opts: ['A bigger model', 'Preprocessing differences between serving and evaluation', 'More epochs', 'The learning rate'], a: 1, why: 'Train/serve skew.' },
    { q: 'Which normalisation values should a pretrained model get?', opts: ['Any', 'Exactly those it was trained with', 'Mean 0 always', 'None'], a: 1, why: 'Inputs must match its training.' },
  ],
  exercise: {
    task: ['Write <code>group_split(product_ids, val_share)</code>: sort the unique IDs, put the last <code>round(len(unique) × val_share)</code> of them in validation, and return a dict mapping each photo’s product ID to "train" or "val".'],
    starter: `def group_split(product_ids, val_share):
    pass


ids = ["A", "A", "B", "C", "C", "C", "D", "E"]
print(group_split(ids, 0.4))`,
    check: `s = group_split(["A", "A", "B", "C", "C", "C", "D", "E"], 0.4)
assert s == {"A": "train", "B": "train", "C": "train", "D": "val", "E": "val"}
assert set(group_split(["X"], 0.0).values()) == {"train"}`,
    solution: `def group_split(product_ids, val_share):
    unique = sorted(set(product_ids))
    n_val = round(len(unique) * val_share)
    val = set(unique[len(unique) - n_val:]) if n_val else set()
    return {p: ("val" if p in val else "train") for p in unique}


ids = ["A", "A", "B", "C", "C", "C", "D", "E"]
print(group_split(ids, 0.4))`,
    hint: 'Work with <code>sorted(set(product_ids))</code> so each product is decided once.',
  },
};

// ===================================================================== P2.13
const l13 = {
  id: 'p2-13', title: 'GPUs and mixed precision', time: '35 minutes',
  sub: 'Training an image model means billions of multiplications. GPUs do thousands at once, and using 16-bit numbers where it is safe makes training faster and lighter.',
  plain: 'A CPU is a few brilliant workers doing tasks one after another. A GPU is thousands of simpler workers doing the same small task at the same time, which is exactly what multiplying big grids of numbers needs. Mixed precision is like writing some numbers with fewer digits: less to carry, and still accurate enough.',
  terms: [
    ['GPU', 'A processor with thousands of small cores, ideal for doing the same calculation on many numbers at once.'],
    ['float32', 'Standard 32-bit numbers, 4 bytes each, about 7 significant digits.'],
    ['float16 / bfloat16', '16-bit numbers, 2 bytes each. Faster on modern GPUs; bfloat16 keeps a wider range.'],
    ['Mixed precision', 'Do most maths in 16-bit while keeping sensitive values in 32-bit.'],
    ['Gradient scaling', 'Multiply the loss before backward so tiny float16 gradients do not become zero.'],
  ],
  learn: ['Explain why GPUs speed up deep learning', 'Estimate memory for weights, gradients and optimizer state', 'Use mixed precision safely, with autocast and gradient scaling'],
  legend: [[DATA, 'CPU work'], [MODEL, 'GPU work'], [GOOD, 'saved'], [BAD, 'precision risk']],
  steps: [
    {
      t: 'Same sum, many workers', b: ['Multiplying a batch of photos by a weight matrix is millions of independent multiply-adds. A CPU does them on a few cores; a GPU spreads them over thousands of cores.', 'For deep learning, a GPU is often 10–50× faster.'],
      n: 'Each small block is one core. The GPU has far more of them.',
      s: { cz: Z('CPU: 8 cores', 1.4, 1.0, 3.6, 3.0, { c: 'slate' }), ...Object.fromEntries(Array.from({ length: 8 }, (_, i) => [`c${i}`, B('', 0.2 + (i % 4) * 0.8, 0.2 + Math.floor(i / 4) * 1.4, { c: 'blue', w: 0.6, d: 0.6, h: 0.5 })])), gz: Z('GPU: thousands of cores', 7.6, 1.0, 6.4, 3.0, { c: 'violet' }), ...Object.fromEntries(Array.from({ length: 40 }, (_, i) => [`g${i}`, B('', 4.8 + (i % 10) * 0.6, 0.0 + Math.floor(i / 10) * 0.65, { c: 'violet', w: 0.4, d: 0.4, h: 0.3 })])) },
    },
    {
      t: 'Memory: more than the weights', b: ['Training a model with 25 million parameters in float32 with AdamW needs, per parameter: the weight (4 bytes), its gradient (4), and two Adam averages (8): <b>16 bytes</b>.', '25M × 16 bytes = <b>400 MB</b>, before counting the activations of each batch.'],
      n: 'Activations often take more memory than the model itself; they grow with batch size.',
      clear: true,
      s: mg(row('mm', ['weights\n100 MB', 'gradients\n100 MB', 'Adam state\n200 MB', 'activations\ngrow with batch'], { x: 0, y: 0, dx: 0, dy: 2.1, c: 'blue', w: 3.0, d: 1.7, top: 1, fs: 11 }), { mm3: { c: 'amber' } }),
    },
    {
      t: 'Mixed precision: half the bytes', b: ['16-bit numbers take half the memory and run much faster on modern GPUs. With <code>torch.autocast</code>, matrix multiplies run in 16-bit, while sums and the master weights stay in 32-bit.', 'Typical result: 1.5–3× faster training and room for bigger batches.'],
      n: 'bfloat16 (on newer GPUs) has float32’s range, so it rarely needs any special care.',
      clear: true,
      s: { f32: Tl('float32: 4 bytes', 0, 0, { top: 1, c: 'blue', w: 4.0, d: 1.2, fs: 11.5 }), f16: Tl('float16: 2 bytes', 0, 2.4, { top: 1, c: 'green', w: 2.0, d: 1.2, fs: 11.5 }) },
    },
    {
      t: 'The catch: tiny numbers vanish', b: ['float16 cannot store numbers smaller than about 0.00000006. Small gradients would round to zero and stop learning.', '<b>Gradient scaling</b> multiplies the loss by, say, 65,536 before backward, then divides the gradients back before the update. Nothing is lost.'],
      n: 'PyTorch’s GradScaler does this automatically, and skips steps that overflow.',
      warn: true,
      clear: true,
      s: { tiny: Tl('1e-8 in float16\n→ 0 (lost)', 0, 0, { top: 1, c: 'coral', w: 3.4, d: 1.8, fs: 11.5 }), fix: Tl('× 65,536 first\n→ 0.00066 (kept)', 0, 2.6, { top: 1, c: 'green', w: 3.4, d: 1.8, fs: 11.5 }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Training memory (AdamW, float32)', f: 'bytes ≈ parameters × (4 weight + 4 gradient + 8 Adam) = parameters × 16\n+ activations (grow with batch size and image size)' },
      { h: 'Gradient scaling', f: 'backward on  S · loss      (S ≈ 2¹⁶)\ngradients ÷ S before the optimizer step' },
    ],
    example: {
      intro: 'A ResNet-50-sized model: 25 million parameters.',
      steps: ['Weights in float32: 25M × 4 = <b>100 MB</b>.', 'Weights + gradients + AdamW state: 25M × 16 = <b>400 MB</b>.', 'Activations for a batch of 64 photos at 224 × 224 can add several GB.', 'Mixed precision roughly halves the activation memory, so the batch can grow or the GPU can be smaller.'],
    },
  },
  code: {
    scratch: { why: 'Why parallel, vectorised maths matters, and float16’s limits, in NumPy.', src: `import time

import numpy as np

rng = np.random.default_rng(0)
A, Bm = rng.normal(size=(120, 120)), rng.normal(size=(120, 120))

t0 = time.perf_counter()
C_loop = [[sum(A[i, k] * Bm[k, j] for k in range(120)) for j in range(120)] for i in range(40)]
loop_t = (time.perf_counter() - t0) * 3            # 40 of 120 rows, scaled up
t0 = time.perf_counter(); C = A @ Bm; vec_t = time.perf_counter() - t0
print(f"vectorised matmul is about {loop_t / vec_t:,.0f}x faster than a Python loop")

print("float16 bytes per number:", np.dtype(np.float16).itemsize, " float32:", np.dtype(np.float32).itemsize)
print("1e-8 as float16:", np.float16(1e-8))
scaled = np.float16(1e-8 * 65536)                   # survives in float16
print("scaled first:", scaled, "-> unscaled in float32:", float(scaled) / 65536)
print("2049 as float16:", np.float16(2049), "(rounding at large values too)")` },
    library: { why: 'A memory budget calculator for training on a GPU.', src: `def training_memory_gb(params_millions: float, bytes_per_param: int = 16, activation_gb: float = 0.0) -> float:
    """Weights + gradients + AdamW state (16 bytes per parameter in float32) + activations."""
    return params_millions * 1e6 * bytes_per_param / 1e9 + activation_gb


for name, p, act in [("ResNet-18", 11.7, 1.5), ("ResNet-50", 25.6, 5.0), ("ViT-Base", 86.6, 6.0)]:
    full = training_memory_gb(p, 16, act)
    mixed = training_memory_gb(p, 16, act / 2)          # activations roughly halve
    print(f"{name:10s} {p:5.1f}M params: float32 ~{full:4.1f} GB, mixed precision ~{mixed:4.1f} GB")
print("A free Colab T4 has 15 GB.")` },
    prod: { colab: true, why: 'Mixed-precision training in PyTorch with autocast and GradScaler (falls back to CPU if there is no GPU).', src: `import time

import torch
from torch import nn

device = "cuda" if torch.cuda.is_available() else "cpu"
torch.manual_seed(0)
model = nn.Sequential(nn.Linear(1024, 2048), nn.ReLU(), nn.Linear(2048, 20)).to(device)
opt = torch.optim.AdamW(model.parameters(), lr=1e-3)
scaler = torch.amp.GradScaler(device, enabled=(device == "cuda"))
X = torch.randn(256, 1024, device=device); y = torch.randint(0, 20, (256,), device=device)

t0 = time.perf_counter()
for step in range(50):
    with torch.autocast(device_type=device, dtype=torch.float16 if device == "cuda" else torch.bfloat16):
        loss = nn.functional.cross_entropy(model(X), y)
    opt.zero_grad()
    scaler.scale(loss).backward()
    scaler.step(opt)
    scaler.update()
print(f"device {device}: 50 mixed-precision steps, final loss {loss.item():.3f}")
with torch.autocast(device_type=device, dtype=torch.float16 if device == "cuda" else torch.bfloat16):
    print("matmul output dtype inside autocast:", model(X[:1]).dtype)
print("master weights stay:", next(model.parameters()).dtype)` },
  },
  industry: {
    when: ['Any image or language model larger than a toy.', 'Fine-tuning in Colab or on cloud GPUs.'],
    baseline: 'One GPU with mixed precision (bfloat16 if supported); scale out only when one GPU is clearly too slow.',
    tools: ['torch.autocast, torch.amp.GradScaler', 'Google Colab, Kaggle, cloud GPUs', 'nvidia-smi to watch memory and usage'],
    tradeoffs: ['GPUs are fast but expensive; small models or tabular data may be fine on a CPU.', 'float16 needs gradient scaling; bfloat16 does not, but needs newer hardware.'],
    failures: ['Out-of-memory errors: reduce batch size, use mixed precision, or gradient accumulation.', 'A data loader too slow to keep the GPU busy.', 'Mixing devices: model on GPU, data on CPU.'],
    shopsense: 'The photo classifier fine-tunes in under an hour on one Colab GPU with mixed precision; serving runs on CPU after export (P2.22).',
    interview: [
      ['Why are GPUs good for deep learning?', 'Neural networks are dominated by large matrix multiplications, which GPUs run in parallel across thousands of cores.'],
      ['What does gradient scaling solve?', 'Small gradients underflowing to zero in float16; scaling the loss keeps them representable.'],
    ],
  },
  quiz: [
    { q: 'Bytes per parameter for training with AdamW in float32?', opts: ['4', '8', '16', '32'], a: 2, why: 'Weight, gradient, two Adam averages.' },
    { q: '25 million parameters with AdamW in float32 need about…', opts: ['25 MB', '100 MB', '400 MB', '4 GB'], a: 2, why: '25M × 16 bytes.' },
    { q: 'float16 uses how many bytes per number?', opts: ['1', '2', '4', '8'], a: 1, why: '16 bits.' },
    { q: 'What problem does gradient scaling fix?', opts: ['Overfitting', 'Tiny gradients becoming zero in float16', 'Slow data loading', 'Wrong labels'], a: 1, why: 'Underflow.' },
    { q: 'Out of GPU memory. A quick first fix is…', opts: ['Bigger batch', 'Smaller batch or mixed precision', 'More epochs', 'Higher learning rate'], a: 1, why: 'Reduces activation memory.' },
  ],
  exercise: {
    task: ['Write <code>training_memory_mb(params, mixed=False)</code>: 16 bytes per parameter for weights, gradients and AdamW state. With <code>mixed=True</code>, add 2 more bytes per parameter for a 16-bit copy of the weights. Use 1 MB = 1,000,000 bytes.'],
    starter: `def training_memory_mb(params, mixed=False):
    pass


print(training_memory_mb(25_000_000), training_memory_mb(25_000_000, mixed=True))`,
    check: `assert training_memory_mb(25_000_000) == 400
assert training_memory_mb(25_000_000, mixed=True) == 450
assert training_memory_mb(1_000_000) == 16`,
    solution: `def training_memory_mb(params, mixed=False):
    per_param = 16 + (2 if mixed else 0)
    return params * per_param / 1_000_000


print(training_memory_mb(25_000_000), training_memory_mb(25_000_000, mixed=True))`,
    hint: 'Pick the bytes per parameter first (16 or 18), then multiply and convert to MB.',
  },
};

export default [l07, l08, l09, l10, l11, l12, l13];
