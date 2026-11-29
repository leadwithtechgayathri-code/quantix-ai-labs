// Phase 2 project: Product Image Intelligence
import { B, Tl, O, T, Z, Cy, L } from '../kit.js';

const L1 = `import numpy as np

CATEGORIES = ["saree", "bedsheet", "kurta", "phone", "bangles", "handbag"]


def make_photos(n=3000, seed=0, size=32, light=(0.7, 1.15), categories=CATEGORIES):
    """Synthetic product photos: one simple visual signature per category, random colour, position, lighting and noise."""
    rng = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:size, 0:size] / size
    X = np.zeros((n, 3, size, size), np.float32)
    y = rng.integers(0, len(categories), n)
    for i, c in enumerate(y):
        name = categories[c]
        bg = rng.uniform(0.75, 0.95, 3)                       # studio-ish background
        fg, acc = rng.uniform(0.1, 0.9, 3), rng.uniform(0.1, 0.9, 3)
        cx, cy = rng.uniform(0.4, 0.6, 2)
        img = np.ones((3, size, size)) * bg[:, None, None]
        if name == "saree":                                    # draped cloth with a striped border
            m = (np.abs(xx - cx) < 0.35) & (np.abs(yy - cy) < 0.4)
            border = m & (xx - cx > 0.22) & ((yy * 16).astype(int) % 2 == 0)
            img[:, m] = fg[:, None]; img[:, border] = acc[:, None]
        elif name == "bedsheet":                               # check pattern
            m = (np.abs(xx - cx) < 0.4) & (np.abs(yy - cy) < 0.4)
            chk = m & (((xx * 8).astype(int) + (yy * 8).astype(int)) % 2 == 0)
            img[:, m] = fg[:, None]; img[:, chk] = acc[:, None]
        elif name == "kurta":                                  # tall garment with sleeves
            body = (np.abs(xx - cx) < 0.13) & (np.abs(yy - cy) < 0.4)
            sleeves = (np.abs(xx - cx) < 0.3) & (np.abs(yy - (cy - 0.25)) < 0.07)
            img[:, body | sleeves] = fg[:, None]
        elif name == "phone":                                  # dark body, bright screen
            body = (np.abs(xx - cx) < 0.16) & (np.abs(yy - cy) < 0.3)
            screen = (np.abs(xx - cx) < 0.12) & (np.abs(yy - cy) < 0.24)
            img[:, body] = 0.08; img[:, screen] = (0.4 + 0.5 * acc)[:, None]
        elif name == "bangles":                                # rings
            for dx in (-0.15, 0.15):
                r = np.hypot(xx - cx - dx, yy - cy)
                img[:, (r > 0.1) & (r < 0.16)] = fg[:, None]
        elif name == "handbag":                                # trapezoid with a handle
            w = 0.18 + 0.12 * (yy - cy + 0.1) / 0.3
            body = (np.abs(xx - cx) < w) & (yy > cy - 0.1) & (yy < cy + 0.25)
            handle = (np.abs(np.hypot(xx - cx, yy - (cy - 0.1)) - 0.12) < 0.025) & (yy < cy - 0.1)
            img[:, body | handle] = fg[:, None]
        img = img * rng.uniform(*light) + rng.normal(0, 0.06, img.shape)   # lighting and camera noise
        X[i] = np.clip(img, 0, 1)
    return X, y


import time

import torch
from torch import nn

torch.manual_seed(0)
X, y = make_photos(3000, seed=0)
Xte, yte = make_photos(1000, seed=1)
print("photos:", X.shape, "per category:", np.bincount(y).tolist())

# Baseline 1: always the most common category
print(f"{'always most common':24s} accuracy {(yte == np.bincount(y).argmax()).mean():.1%}")

# Baseline 2: nearest average colour (a "rule" a seller might expect to work)
colour = lambda A: A.mean(axis=(2, 3))
centres = np.stack([colour(X[y == c]).mean(0) for c in range(len(CATEGORIES))])
pred = ((colour(Xte)[:, None, :] - centres[None]) ** 2).sum(-1).argmin(1)
print(f"{'nearest average colour':24s} accuracy {(pred == yte).mean():.1%}")


# Model: a small CNN (in Colab, fine-tune a pretrained ResNet-18 on real photos instead; see P2.16)
class SmallCNN(nn.Module):
    def __init__(self, k=len(CATEGORIES)):
        super().__init__()
        self.features = nn.Sequential(
            nn.Conv2d(3, 16, 3, padding=1), nn.BatchNorm2d(16), nn.ReLU(), nn.MaxPool2d(2),
            nn.Conv2d(16, 32, 3, padding=1), nn.BatchNorm2d(32), nn.ReLU(), nn.MaxPool2d(2),
            nn.Conv2d(32, 64, 3, padding=1), nn.BatchNorm2d(64), nn.ReLU(), nn.AdaptiveAvgPool2d(1), nn.Flatten())
        self.head = nn.Linear(64, k)

    def forward(self, x):
        return self.head(self.features(x))


model = SmallCNN()
EPOCHS = 10
opt = torch.optim.AdamW(model.parameters(), lr=3e-3, weight_decay=1e-4)
Xt, yt = torch.tensor(X), torch.tensor(y)
sched = torch.optim.lr_scheduler.OneCycleLR(opt, max_lr=3e-3, total_steps=EPOCHS * ((len(Xt) + 63) // 64))
t0 = time.perf_counter()
for epoch in range(1, EPOCHS + 1):
    model.train()
    for idx in torch.randperm(len(Xt)).split(64):
        loss = nn.functional.cross_entropy(model(Xt[idx]), yt[idx])
        opt.zero_grad(); loss.backward(); opt.step(); sched.step()
    if epoch % 2 == 0:
        model.eval()
        with torch.no_grad():
            acc = (model(torch.tensor(Xte)).argmax(1).numpy() == yte).mean()
        print(f"epoch {epoch}: train loss {loss.item():.3f}, test accuracy {acc:.1%}")
print(f"trained in {time.perf_counter() - t0:.0f} s on CPU")

# Where does it go wrong? Per-category recall and the most confused pair.
with torch.no_grad():
    pred = model(torch.tensor(Xte)).argmax(1).numpy()
cm = np.zeros((len(CATEGORIES),) * 2, int)
np.add.at(cm, (yte, pred), 1)
for c, name in enumerate(CATEGORIES):
    print(f"  {name:9s} recall {cm[c, c] / cm[c].sum():.0%}")
off = cm.copy(); np.fill_diagonal(off, 0)
a, b = np.unravel_index(off.argmax(), off.shape)
print(f"most confused: {CATEGORIES[a]} predicted as {CATEGORIES[b]} ({off[a, b]} photos)")
torch.save(model.state_dict(), "shopsense_cnn_l1.pt")
`;

const L2 = `import numpy as np

CATEGORIES = ["saree", "bedsheet", "kurta", "phone", "bangles", "handbag"]


def make_photos(n=3000, seed=0, size=32, light=(0.7, 1.15), categories=CATEGORIES):
    """Synthetic product photos: one simple visual signature per category, random colour, position, lighting and noise."""
    rng = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:size, 0:size] / size
    X = np.zeros((n, 3, size, size), np.float32)
    y = rng.integers(0, len(categories), n)
    for i, c in enumerate(y):
        name = categories[c]
        bg = rng.uniform(0.75, 0.95, 3)                       # studio-ish background
        fg, acc = rng.uniform(0.1, 0.9, 3), rng.uniform(0.1, 0.9, 3)
        cx, cy = rng.uniform(0.4, 0.6, 2)
        img = np.ones((3, size, size)) * bg[:, None, None]
        if name == "saree":                                    # draped cloth with a striped border
            m = (np.abs(xx - cx) < 0.35) & (np.abs(yy - cy) < 0.4)
            border = m & (xx - cx > 0.22) & ((yy * 16).astype(int) % 2 == 0)
            img[:, m] = fg[:, None]; img[:, border] = acc[:, None]
        elif name == "bedsheet":                               # check pattern
            m = (np.abs(xx - cx) < 0.4) & (np.abs(yy - cy) < 0.4)
            chk = m & (((xx * 8).astype(int) + (yy * 8).astype(int)) % 2 == 0)
            img[:, m] = fg[:, None]; img[:, chk] = acc[:, None]
        elif name == "kurta":                                  # tall garment with sleeves
            body = (np.abs(xx - cx) < 0.13) & (np.abs(yy - cy) < 0.4)
            sleeves = (np.abs(xx - cx) < 0.3) & (np.abs(yy - (cy - 0.25)) < 0.07)
            img[:, body | sleeves] = fg[:, None]
        elif name == "phone":                                  # dark body, bright screen
            body = (np.abs(xx - cx) < 0.16) & (np.abs(yy - cy) < 0.3)
            screen = (np.abs(xx - cx) < 0.12) & (np.abs(yy - cy) < 0.24)
            img[:, body] = 0.08; img[:, screen] = (0.4 + 0.5 * acc)[:, None]
        elif name == "bangles":                                # rings
            for dx in (-0.15, 0.15):
                r = np.hypot(xx - cx - dx, yy - cy)
                img[:, (r > 0.1) & (r < 0.16)] = fg[:, None]
        elif name == "handbag":                                # trapezoid with a handle
            w = 0.18 + 0.12 * (yy - cy + 0.1) / 0.3
            body = (np.abs(xx - cx) < w) & (yy > cy - 0.1) & (yy < cy + 0.25)
            handle = (np.abs(np.hypot(xx - cx, yy - (cy - 0.1)) - 0.12) < 0.025) & (yy < cy - 0.1)
            img[:, body | handle] = fg[:, None]
        elif name == "lamp":                                   # a category the model has never seen
            shade = (np.abs(xx - cx) < 0.08 + 0.5 * (yy - cy + 0.3)) & (yy > cy - 0.3) & (yy < cy)
            stand = (np.abs(xx - cx) < 0.03) & (yy >= cy) & (yy < cy + 0.3)
            img[:, shade | stand] = fg[:, None]
        img = img * rng.uniform(*light) + rng.normal(0, 0.06, img.shape)   # lighting and camera noise
        X[i] = np.clip(img, 0, 1)
    return X, y


import torch
from torch import nn

torch.manual_seed(0)


class SmallCNN(nn.Module):
    def __init__(self, k=len(CATEGORIES)):
        super().__init__()
        self.features = nn.Sequential(
            nn.Conv2d(3, 16, 3, padding=1), nn.BatchNorm2d(16), nn.ReLU(), nn.MaxPool2d(2),
            nn.Conv2d(16, 32, 3, padding=1), nn.BatchNorm2d(32), nn.ReLU(), nn.MaxPool2d(2),
            nn.Conv2d(32, 64, 3, padding=1), nn.BatchNorm2d(64), nn.ReLU(), nn.AdaptiveAvgPool2d(1), nn.Flatten())
        self.head = nn.Linear(64, k)

    def forward(self, x):
        return self.head(self.features(x))


def train(X, y, augment=False, epochs=10, seed=0):
    torch.manual_seed(seed)
    model = SmallCNN()
    opt = torch.optim.AdamW(model.parameters(), lr=3e-3, weight_decay=1e-4)
    Xt, yt = torch.tensor(X), torch.tensor(y)
    sched = torch.optim.lr_scheduler.OneCycleLR(opt, max_lr=3e-3, total_steps=epochs * ((len(Xt) + 63) // 64))
    for _ in range(epochs):
        model.train()
        for idx in torch.randperm(len(Xt)).split(64):
            xb = Xt[idx]
            if augment:                                       # P2.12: flips and lighting changes
                xb = torch.where(torch.rand(len(xb), 1, 1, 1) < 0.5, xb.flip(3), xb)
                xb = (xb * torch.empty(len(xb), 1, 1, 1).uniform_(0.35, 1.2)).clamp(0, 1)
            loss = nn.functional.cross_entropy(model(xb), yt[idx])
            opt.zero_grad(); loss.backward(); opt.step(); sched.step()
    return model.eval()


def logits(model, X):
    with torch.no_grad():
        return model(torch.tensor(X)).numpy()


softmax = lambda z: np.exp(z - z.max(1, keepdims=True)) / np.exp(z - z.max(1, keepdims=True)).sum(1, keepdims=True)
X, y = make_photos(3000, seed=0)
Xval, yval = make_photos(1000, seed=1, light=(0.35, 1.15))           # validation includes poorly lit photos, like production
Xte, yte = make_photos(1000, seed=2)
Xdark, ydark = make_photos(1000, seed=3, light=(0.35, 0.55))          # shop photos taken in poor light

# 1. Poor light: augmentation makes the model robust to it.
plain, aug = train(X, y), train(X, y, augment=True)
for name, m in [("no augmentation", plain), ("with augmentation", aug)]:
    print(f"{name:18s} normal light {(logits(m, Xte).argmax(1) == yte).mean():.1%}   poor light {(logits(m, Xdark).argmax(1) == ydark).mean():.1%}")
model = aug

# 2. Calibration: fit one temperature on validation data (P2.19).
def ece(p, y, bins=10):
    conf, pred, total = p.max(1), p.argmax(1), 0.0
    for lo in np.linspace(0, 1, bins, endpoint=False):
        m = (conf > lo) & (conf <= lo + 1 / bins)
        if m.any():
            total += m.mean() * abs((pred[m] == y[m]).mean() - conf[m].mean())
    return total


zval, zte = logits(model, Xval), logits(model, Xte)
nll = lambda T: -np.log(softmax(zval / T)[np.arange(len(yval)), yval] + 1e-12).mean()
T = min(np.arange(0.2, 4.0, 0.05), key=nll)
print(f"temperature {T:.2f}: ECE {ece(softmax(zte), yte):.3f} -> {ece(softmax(zte / T), yte):.3f}")

# 3. Threshold for 95% precision, chosen on validation, checked on fresh normal and poorly lit photos.
pv = softmax(zval / T)
conf_v, ok_v = pv.max(1), pv.argmax(1) == yval
thr = next(t for t in np.arange(0.3, 1.0, 0.01) if ok_v[conf_v >= t].mean() >= 0.95)
Xchk, ychk = make_photos(2000, seed=6, light=(0.35, 1.15))             # fresh photos, same lighting mix as production
for name, A, Y in [("all photos", Xchk, ychk), ("poorly lit only", Xdark, ydark)]:
    p = softmax(logits(model, A) / T)
    auto = p.max(1) >= thr
    print(f"threshold {thr:.2f}, {name:15s}: auto-assigned {auto.mean():.0%} at precision {(p.argmax(1)[auto] == Y[auto]).mean():.1%}, Meena reviews {(~auto).mean():.0%}")
print("dark photos fall short of 95%: ask the seller to retake them, or use a stricter threshold for that segment")

# 4. A new category (home decor lamps) the model has never seen.
Xlamp, _ = make_photos(300, seed=4, categories=["lamp"])
pl = softmax(logits(model, Xlamp) / T)
print(f"lamps auto-assigned to a wrong category: {(pl.max(1) >= thr).mean():.0%}, mostly as {CATEGORIES[np.bincount(pl.argmax(1)).argmax()]}")
print("confidence alone does not catch look-alike new categories: route by the seller's chosen category instead,")
print("send every photo from a category the model does not know to Meena, and keep her labels for the next retrain")

# 5. Near-duplicate re-uploads: compare small colour fingerprints (8x8 thumbnails, mean removed).
def fingerprint(X):
    g = X.reshape(len(X), 3, 8, 4, 8, 4).mean(axis=(3, 5)).reshape(len(X), -1)
    g = g - g.mean(1, keepdims=True)
    return g / (np.linalg.norm(g, axis=1, keepdims=True) + 1e-8)


orig = Xte[:200]
reup = np.clip(np.roll(orig, 1, axis=3) * 1.08 + np.random.default_rng(5).normal(0, 0.03, orig.shape), 0, 1).astype(np.float32)
F, R = fingerprint(Xte[:600]), fingerprint(reup)
same = (R * F[:200]).sum(1)                                            # re-upload vs its original
others = (R @ F[200:].T)[yte[:200, None] == yte[None, 200:600]]       # re-upload vs other listings in its category
for t in (0.85, 0.9, 0.95):
    print(f"duplicate threshold {t}: re-uploads caught {(same >= t).mean():.0%}, false alarms per 1,000 same-category pairs {1000 * (others >= t).mean():.1f}")
torch.save({"state_dict": model.state_dict(), "temperature": float(T), "threshold": float(thr), "categories": CATEGORIES}, "shopsense_cnn_l2.pt")
`;

const L3 = `import numpy as np

CATEGORIES = ["saree", "bedsheet", "kurta", "phone", "bangles", "handbag"]


def make_photos(n=3000, seed=0, size=32, light=(0.7, 1.15), categories=CATEGORIES):
    """Synthetic product photos: one simple visual signature per category, random colour, position, lighting and noise."""
    rng = np.random.default_rng(seed)
    yy, xx = np.mgrid[0:size, 0:size] / size
    X = np.zeros((n, 3, size, size), np.float32)
    y = rng.integers(0, len(categories), n)
    for i, c in enumerate(y):
        name = categories[c]
        bg = rng.uniform(0.75, 0.95, 3)                       # studio-ish background
        fg, acc = rng.uniform(0.1, 0.9, 3), rng.uniform(0.1, 0.9, 3)
        cx, cy = rng.uniform(0.4, 0.6, 2)
        img = np.ones((3, size, size)) * bg[:, None, None]
        if name == "saree":                                    # draped cloth with a striped border
            m = (np.abs(xx - cx) < 0.35) & (np.abs(yy - cy) < 0.4)
            border = m & (xx - cx > 0.22) & ((yy * 16).astype(int) % 2 == 0)
            img[:, m] = fg[:, None]; img[:, border] = acc[:, None]
        elif name == "bedsheet":                               # check pattern
            m = (np.abs(xx - cx) < 0.4) & (np.abs(yy - cy) < 0.4)
            chk = m & (((xx * 8).astype(int) + (yy * 8).astype(int)) % 2 == 0)
            img[:, m] = fg[:, None]; img[:, chk] = acc[:, None]
        elif name == "kurta":                                  # tall garment with sleeves
            body = (np.abs(xx - cx) < 0.13) & (np.abs(yy - cy) < 0.4)
            sleeves = (np.abs(xx - cx) < 0.3) & (np.abs(yy - (cy - 0.25)) < 0.07)
            img[:, body | sleeves] = fg[:, None]
        elif name == "phone":                                  # dark body, bright screen
            body = (np.abs(xx - cx) < 0.16) & (np.abs(yy - cy) < 0.3)
            screen = (np.abs(xx - cx) < 0.12) & (np.abs(yy - cy) < 0.24)
            img[:, body] = 0.08; img[:, screen] = (0.4 + 0.5 * acc)[:, None]
        elif name == "bangles":                                # rings
            for dx in (-0.15, 0.15):
                r = np.hypot(xx - cx - dx, yy - cy)
                img[:, (r > 0.1) & (r < 0.16)] = fg[:, None]
        elif name == "handbag":                                # trapezoid with a handle
            w = 0.18 + 0.12 * (yy - cy + 0.1) / 0.3
            body = (np.abs(xx - cx) < w) & (yy > cy - 0.1) & (yy < cy + 0.25)
            handle = (np.abs(np.hypot(xx - cx, yy - (cy - 0.1)) - 0.12) < 0.025) & (yy < cy - 0.1)
            img[:, body | handle] = fg[:, None]
        elif name == "lamp":                                   # a category the model has never seen
            shade = (np.abs(xx - cx) < 0.08 + 0.5 * (yy - cy + 0.3)) & (yy > cy - 0.3) & (yy < cy)
            stand = (np.abs(xx - cx) < 0.03) & (yy >= cy) & (yy < cy + 0.3)
            img[:, shade | stand] = fg[:, None]
        img = img * rng.uniform(*light) + rng.normal(0, 0.06, img.shape)   # lighting and camera noise
        X[i] = np.clip(img, 0, 1)
    return X, y


import hashlib
import json
import logging
import os
import tempfile
import time
import warnings

import onnxruntime as ort
import torch
from onnxruntime.quantization import CalibrationDataReader, QuantFormat, QuantType, quantize_static
from torch import nn
from torchvision.models import resnet18

warnings.filterwarnings("ignore"); logging.getLogger().setLevel(logging.ERROR)
class SmallCNN(nn.Module):
    def __init__(self, k=len(CATEGORIES)):
        super().__init__()
        self.features = nn.Sequential(
            nn.Conv2d(3, 16, 3, padding=1), nn.BatchNorm2d(16), nn.ReLU(), nn.MaxPool2d(2),
            nn.Conv2d(16, 32, 3, padding=1), nn.BatchNorm2d(32), nn.ReLU(), nn.MaxPool2d(2),
            nn.Conv2d(32, 64, 3, padding=1), nn.BatchNorm2d(64), nn.ReLU(), nn.AdaptiveAvgPool2d(1), nn.Flatten())
        self.head = nn.Linear(64, k)

    def forward(self, x):
        return self.head(self.features(x))


def train(X, y, augment=False, epochs=10, seed=0):
    torch.manual_seed(seed)
    model = SmallCNN()
    opt = torch.optim.AdamW(model.parameters(), lr=3e-3, weight_decay=1e-4)
    Xt, yt = torch.tensor(X), torch.tensor(y)
    sched = torch.optim.lr_scheduler.OneCycleLR(opt, max_lr=3e-3, total_steps=epochs * ((len(Xt) + 63) // 64))
    for _ in range(epochs):
        model.train()
        for idx in torch.randperm(len(Xt)).split(64):
            xb = Xt[idx]
            if augment:                                       # P2.12: flips and lighting changes
                xb = torch.where(torch.rand(len(xb), 1, 1, 1) < 0.5, xb.flip(3), xb)
                xb = (xb * torch.empty(len(xb), 1, 1, 1).uniform_(0.35, 1.2)).clamp(0, 1)
            loss = nn.functional.cross_entropy(model(xb), yt[idx])
            opt.zero_grad(); loss.backward(); opt.step(); sched.step()
    return model.eval()


X, y = make_photos(3000, seed=0, light=(0.35, 1.15))
Xte, yte = make_photos(1000, seed=2, light=(0.35, 1.15))
model = train(X, y, augment=True)
store = tempfile.mkdtemp()

# 1. Export to ONNX with a version derived from the training settings, plus a model card.
settings = {"data_seed": 0, "photos": len(X), "augment": True, "epochs": 10, "categories": CATEGORIES}
version = hashlib.sha1(json.dumps(settings, sort_keys=True).encode()).hexdigest()[:8]
fp32 = os.path.join(store, f"categoriser-{version}.onnx")
torch.onnx.export(model, torch.tensor(X[:1]), fp32, input_names=["image"], output_names=["scores"],
                  dynamic_axes={"image": {0: "batch"}, "scores": {0: "batch"}}, dynamo=False)


class Calibration(CalibrationDataReader):                 # a few hundred real uploads in practice
    def __init__(self):
        self.it = iter([{"image": X[i:i + 1]} for i in range(0, 200, 2)])
    def get_next(self):
        return next(self.it, None)


int8 = fp32.replace(".onnx", ".int8.onnx")
quantize_static(fp32, int8, Calibration(), quant_format=QuantFormat.QDQ, per_channel=True,
                weight_type=QuantType.QInt8, activation_type=QuantType.QUInt8)

# 2. Same answers? Accuracy and agreement with PyTorch, then p50/p95 latency for one photo at a time.
with torch.no_grad():
    ref = model(torch.tensor(Xte)).argmax(1).numpy()
results = {}
for name, path in [("fp32", fp32), ("int8", int8)]:
    sess = ort.InferenceSession(path, providers=["CPUExecutionProvider"])
    pred = sess.run(None, {"image": Xte})[0].argmax(1)
    times = []
    for i in range(300):
        t0 = time.perf_counter(); sess.run(None, {"image": Xte[i:i + 1]}); times.append((time.perf_counter() - t0) * 1000)
    times.sort()
    results[name] = {"accuracy": float((pred == yte).mean()), "p95_ms": times[284]}
    print(f"{name}: {os.path.getsize(path) / 1024:6.0f} KB, accuracy {(pred == yte).mean():.1%}, agrees with PyTorch {(pred == ref).mean():.1%}, "
          f"p50 {times[149]:.2f} ms, p95 {times[284]:.2f} ms")

# Our 32x32 teaching model is tiny. Measure a real-size backbone too: ResNet-18 on 224x224 photos.
big = os.path.join(store, "resnet18.onnx")
torch.onnx.export(resnet18(weights=None, num_classes=len(CATEGORIES)).eval(), torch.randn(1, 3, 224, 224), big,
                  input_names=["image"], output_names=["scores"], dynamo=False)
sess = ort.InferenceSession(big, providers=["CPUExecutionProvider"])
photo = np.random.rand(1, 3, 224, 224).astype(np.float32)
times = []
for _ in range(40):
    t0 = time.perf_counter(); sess.run(None, {"image": photo}); times.append((time.perf_counter() - t0) * 1000)
times.sort()
print(f"ResNet-18, 224x224, one photo on this CPU: p50 {times[19]:.0f} ms, p95 {times[37]:.0f} ms (budget 100 ms)")

card = {"version": version, "settings": settings, "test_accuracy": results["int8"]["accuracy"],
        "p95_ms_one_photo_cpu": round(results["int8"]["p95_ms"], 2), "budget_ms": 100, "file": os.path.basename(int8)}
json.dump(card, open(os.path.join(store, f"categoriser-{version}.json"), "w"), indent=1)
print("model card:", json.dumps({k: card[k] for k in ("version", "test_accuracy", "p95_ms_one_photo_cpu", "budget_ms")}))

# 3. Monitoring: the review rate is a cheap early warning. Simulate a week where poorly lit uploads creep up.
sess = ort.InferenceSession(int8, providers=["CPUExecutionProvider"])
THRESHOLD, baseline = 0.9, None
for day, dark_share in enumerate([0.1, 0.1, 0.15, 0.3, 0.5], start=1):
    n_dark = int(500 * dark_share)
    A = np.concatenate([make_photos(500 - n_dark, seed=100 + day)[0], make_photos(n_dark, seed=200 + day, light=(0.12, 0.25))[0]])
    s = sess.run(None, {"image": A})[0]
    p = np.exp(s - s.max(1, keepdims=True)); p /= p.sum(1, keepdims=True)
    review = (p.max(1) < THRESHOLD).mean()
    baseline = baseline or review
    alert = "   <- alert: review rate up 50%, check recent uploads" if review > 1.5 * baseline else ""
    print(f"day {day}: dark photos {dark_share:.0%}, sent to Meena {review:.1%}{alert}")
`;

// ---------- stress-lab model (illustrative figures) ----------
const n = (x) => Math.round(x).toLocaleString('en-IN');
const pct = (x) => `${(x * 100).toFixed(x > 0.99 ? 0 : 1).replace('.0', '')}%`;
const CAP = 3000;                                          // photos Meena can review per day
function outcome(on, guarded) {
  const uploads = on.festival ? 60000 : 20000;
  let cover, prec, p95, notes = [];
  if (!guarded) {                                          // ResNet-50 in PyTorch, always assigns, no checks
    cover = 1; prec = 0.96;
    if (on.dark) prec -= 0.25 * 0.4;                       // a quarter of photos are dark, 40% of those go wrong
    if (on.newcat) prec *= 0.94;                           // every home-decor photo gets a wrong category
    p95 = on.festival ? 2800 : 400;
    notes.push('every photo is auto-assigned, right or wrong');
    if (on.festival) notes.push('servers saturate; uploads time out at 2.8 s');
    if (on.dark) notes.push('dark photos are mislabelled');
    if (on.newcat) notes.push('home décor lands in Handbags and Kurtas');
    if (on.dups) notes.push('re-uploads go live as new listings');
  } else {                                                 // ResNet-18 int8, calibrated threshold, routing, fingerprints, autoscaling
    cover = 0.88; prec = 0.955;
    if (on.dark) cover -= 0.25 * 0.3;                      // unsure dark photos go to review, sellers asked to retake
    if (on.newcat) cover -= 0.06;                          // categories the model does not know are routed by the seller's choice
    p95 = on.festival ? 45 : 38;
    notes.push('auto-assign only when calibrated confidence is high');
    if (on.festival) notes.push('autoscaling 2 → 6 servers keeps p95 under 50 ms');
    if (on.dark) notes.push('sellers asked to retake dark photos');
    if (on.newcat) notes.push('home décor goes to Meena and becomes training data');
    if (on.dups) notes.push('92% of re-uploads flagged by fingerprint');
  }
  const auto = uploads * cover;
  const wrong = auto * (1 - prec);
  const dupLive = on.dups ? uploads * 0.08 * (guarded ? 0.08 : 1) : 0;
  const queue = guarded ? uploads * (1 - cover) + (on.dups ? uploads * 0.08 * 0.92 : 0) : 0;
  if (guarded && queue > CAP) notes.push(`queue over Meena’s ${n(CAP)} a day: provisional category shown, reviewed in order of risk`);
  return { uploads, cover, prec, wrong, dupLive, queue, p95, status: notes.join('; ') + '.', bad: !guarded };
}

function stressScene(on, guarded) {
  const r = outcome(on, guarded);
  const s = {
    zone: Z(guarded ? 'upload pipeline with L2/L3 guards' : 'naive upload pipeline', 6.4, 0.3, 15.4, 8.8, { c: guarded ? 'teal' : 'slate' }),
    src: Cy('uploads', 0, 0, { c: 'blue', r: 0.6, h: 0.9, fs: 10, sub: on.festival ? '60,000 a day' : '20,000 a day' }),
    fest: on.festival ? Tl('festival\n× 3', 0, -3.0, { top: 1, c: 'coral', w: 1.8, d: 1.4, fs: 10 }) : null,
    dark: on.dark ? Tl('poor\nlight', 2.6, -3.0, { top: 1, c: 'coral', w: 1.8, d: 1.4, fs: 10 }) : null,
    newc: on.newcat ? Tl('home\ndécor', 5.2, -3.0, { top: 1, c: 'coral', w: 1.8, d: 1.4, fs: 10 }) : null,
    dup: on.dups ? Tl('re-\nuploads', 7.8, -3.0, { top: 1, c: 'coral', w: 1.8, d: 1.4, fs: 10 }) : null,
    chk: B(guarded ? 'fingerprint\n+ category' : 'no checks', 3.2, 0, { c: guarded ? 'teal' : 'slate', w: 1.8, d: 1.4, h: 0.6, fs: 10 }),
    mdl: B(guarded ? 'ResNet-18\nint8' : 'ResNet-50', 6.4, 0, { c: r.p95 > 100 ? 'coral' : 'brand', w: 1.6, d: 1.4, h: 1.0, fs: 10 }),
    thr: B(guarded ? 'confident?' : 'always\nassign', 9.6, 0, { c: guarded ? 'teal' : 'coral', w: 1.7, d: 1.4, h: 0.6, fs: 10 }),
    auto: Tl(`live\n${pct(r.cover)} auto`, 12.8, 0, { top: 1, c: r.bad ? 'coral' : 'green', w: 2.2, d: 1.6, fs: 10 }),
    lat: Tl(`p95\n${r.p95 >= 1000 ? (r.p95 / 1000).toFixed(1) + ' s' : r.p95 + ' ms'}`, 6.4, 3.6, { top: 1, c: r.p95 > 100 ? 'coral' : 'green', w: 1.9, d: 1.6, fs: 10 }),
    rv: guarded ? Tl(`Meena\n${n(r.queue)} / day`, 12.8, 3.6, { top: 1, c: r.queue > CAP ? 'amber' : 'green', w: 2.4, d: 1.6, fs: 10 }) : null,
  };
  const l = {
    a: L('src', 'chk', { flow: 1 }), b: L('chk', 'mdl', { flow: 1 }), c: L('mdl', 'thr', { flow: 1 }),
    d: L('thr', 'auto', { flow: 1, c: r.bad ? 'coral' : 'green' }), e: guarded ? L('thr', 'rv', { flow: 1, c: 'amber' }) : null,
    f: L('mdl', 'lat', { dash: 1, c: r.p95 > 100 ? 'coral' : 'muted' }),
  };
  return { s, l };
}

// ---------- system design sandbox: serving the categoriser under a 100 ms p95 budget ----------
const SVC = {                                              // p95 ms for one photo on one CPU server, by model and runtime
  resnet50: { pytorch: 400, onnx: 260, int8: 150, name: 'ResNet-50', cover: 0.92 },
  resnet18: { pytorch: 120, onnx: 70, int8: 38, name: 'ResNet-18', cover: 0.88 },
  mobilenet: { pytorch: 45, onnx: 28, int8: 18, name: 'MobileNet-v3', cover: 0.74 },
};
const RUNTIME = { pytorch: 'PyTorch', onnx: 'ONNX', int8: 'ONNX int8' };
function sandboxCompute(v) {
  const m = SVC[v.model], s95 = m[v.runtime] * (v.batching === 'on' ? 0.6 : 1);
  const mean = s95 * 0.6, wait = v.batching === 'on' ? 25 : 0;
  const rate = v.traffic === 'festival' ? 90 : 30;                     // peak uploads per second
  const capacity = v.instances * 2 * 1000 / mean;                      // 2 cores per server
  const rho = rate / capacity, over = rho >= 0.9;
  const queueWait = over ? Infinity : mean * rho / (1 - rho) * 1.5;
  const p95 = s95 + wait + queueWait;
  const cover = m.cover - (v.runtime === 'int8' ? 0.01 : 0);
  const daily = v.traffic === 'festival' ? 60000 : 20000;
  const review = daily * (1 - cover);
  const cost = v.instances * 30 * 24;                                  // ₹30 per server-hour
  const fest = v.traffic === 'festival', queueBad = !fest && review > CAP;
  const ok = !over && p95 <= 100 && !queueBad;
  let verdict;
  if (over) verdict = `${v.instances} server${v.instances > 1 ? 's' : ''} can handle about ${Math.round(capacity)} photos a second, but the peak is ${rate}. The queue grows without limit and uploads time out. Add servers or use a faster model or runtime.`;
  else if (p95 > 100) verdict = `p95 is ${Math.round(p95)} ms, over the 100 ms budget. ${s95 > 80 ? `The model itself takes ${Math.round(s95)} ms; choose a faster runtime or a smaller model.` : 'Servers are busy, so photos wait in a queue; add a server.'}`;
  else if (queueBad) verdict = `Fast enough (${Math.round(p95)} ms), but ${m.name} is only confident on ${Math.round(cover * 100)}% of photos, so Meena would get ${n(review)} a day against her ${n(CAP)}. A slightly bigger model pays for itself.`;
  else verdict = `p95 ${Math.round(p95)} ms at the ${v.traffic} peak, ${Math.round(rho * 100)}% busy, ₹${n(cost)} a day. ${fest ? `Meena’s queue grows to ${n(review)} a day during the festival: plan a backlog (provisional categories, extra reviewers).` : `${n(review)} photos a day for Meena.`}`;
  const rows = [
    ['Model time per photo (p95)', `${Math.round(s95)} ms`, `${m.name}, ${RUNTIME[v.runtime]}${v.batching === 'on' ? ', batched' : ''}`, s95 > 100],
    ['Servers busy at peak', over ? 'over 90%: overloaded' : `${Math.round(rho * 100)}%`, `under 90% (peak ${rate} photos a second)`, over],
    ['Latency p95', over ? 'time-outs' : `${Math.round(p95)} ms`, 'under 100 ms', over || p95 > 100],
    ['Auto-assigned at 95% precision', `${Math.round(cover * 100)}%`, 'as high as possible', cover < 0.8],
    ['Photos for Meena per day', n(review), `under ${n(CAP)} on normal days`, queueBad],
    ['Cost per day', `₹${n(cost)}`, '₹30 per server-hour', false],
  ];
  const bad = over || p95 > 100;
  const s = {
    zone: Z(`serving · ${v.traffic === 'festival' ? 'festival peak 90/s' : 'normal peak 30/s'}`, 5.0, 2.6, 13.4, 8.2, { c: ok ? 'teal' : 'slate' }),
    src: Cy('uploads', -0.4, 2.6, { c: 'blue', r: 0.6, h: 0.9, fs: 10 }),
    lb: B('load\nbalancer', 2.4, 2.6, { c: 'teal', w: 1.6, d: 1.4, h: 0.6, fs: 10 }),
    wl: T(`${v.instances} × ${m.name} · ${RUNTIME[v.runtime]}`, 4.2, 7.6, { z: 0.2, fs: 12, b: 1, c: bad ? 'coral' : 'violet' }),
    out: Tl(over ? 'time-outs' : `p95\n${Math.round(p95)} ms`, 10.2, 1.4, { top: 1, c: bad ? 'coral' : 'green', w: 2.0, d: 1.6, fs: 10.5 }),
    mq: Tl(`Meena\n${n(review)} / day`, 10.2, 4.0, { top: 1, c: queueBad ? 'coral' : review > CAP ? 'amber' : 'green', w: 2.2, d: 1.6, fs: 10 }),
  };
  for (let i = 0; i < 8; i++) s['w' + i] = i < v.instances ? B('', 5.4 + (i % 2) * 1.4, 0.2 + Math.floor(i / 2) * 1.6, { c: over ? 'coral' : 'brand', w: 0.9, d: 1.0, h: 0.4 + Math.min(rho, 1) * 0.8, deco: 'server' }) : null;
  const l = { a: L('src', 'lb', { flow: 1 }), b: L('lb', 'w0', { flow: 1, c: over ? 'coral' : 'muted' }), c: L('w0', 'out', { flow: 1, c: bad ? 'coral' : 'green' }), d: L('w0', 'mq', { flow: 1, c: 'amber' }) };
  return { ok, verdict, rows, scene: { s, l } };
}

export default {
  id: 'p2-project', phase: 2, phaseName: 'Deep learning',
  title: 'Project: Product Image Intelligence',
  sub: 'Suggest a category for every product photo while the seller is still uploading, send unsure photos to Meena, and catch duplicate listings, all within 100 ms.',
  time: '16–22 hours across three levels',
  outcomes: ['An image classifier for ShopSense categories that clearly beats simple baselines', 'Calibrated confidence with a review threshold that keeps auto-assigned categories at least 95% correct, plus duplicate detection', 'An exported, versioned model that answers in under 100 ms at p95 on CPU, with monitoring of the review rate'],
  brief: {
    goal: 'Cut the time from upload to live listing from three days to minutes. Sellers like Rohit get a category suggested while they upload; Meena reviews only the photos the model is unsure about; duplicate listings are caught before they go live.',
    users: [['Rohit, saree seller', 'Uploads 200 photos before the festival rush. Wants the right category suggested instantly and his listings live the same day.'], ['Meena, catalogue reviewer', 'Can check about 3,000 photos a day. Wants only the unsure ones, with a reason she can see at a glance.'], ['David, on-call engineer', 'Runs the service. Needs p95 under 100 ms on CPU servers, safe rollbacks, and an alert before things go wrong.']],
    data: 'A provided generator creates small product photos for six categories (saree, bedsheet, kurta, phone, bangles, handbag) with random colours, positions, lighting and noise, plus an unseen "lamp" category and re-uploaded copies. In Colab, repeat the work on a real product-image dataset with a pretrained ResNet-18.',
    metric: 'Accuracy and per-category recall against simple baselines; precision of auto-assigned categories at least 95%, with the share auto-assigned (coverage) as high as possible; expected calibration error; duplicates caught and false alarms; p95 latency under 100 ms.',
    nfr: ['p95 latency under 100 ms per photo on a CPU server.', 'Auto-assigned categories at least 95% correct.', 'Meena’s queue fits her 3,000 photos a day on normal days.', 'Every deployed model has a version and a model card, and can be rolled back in one step.'],
    deliverables: ['Repository with a README', 'Training script (one command) and an exported ONNX model with a model card', 'Evaluation report: baselines, per-category recall, confusion pairs, poor-light results', 'Calibration and threshold analysis: precision and coverage', 'Duplicate-detection analysis with the chosen threshold', 'Latency benchmark: p50 and p95 on the target hardware', 'Decision log: model, threshold and runtime chosen, and why'],
    uses: ['P2.07–P2.11 training, optimisers, regularisation, PyTorch', 'P2.12 image pipelines and augmentation', 'P2.14–P2.16 convolutions, CNNs and transfer learning', 'P2.18 embeddings and similarity', 'P2.19 calibration, thresholds and Grad-CAM', 'P2.21–P2.22 debugging, export and latency'],
  },
  studio: [
    { h: 'Empathise and define', p: 'Read the three interview snippets. What problem do they describe?', quotes: [['Rohit, seller', 'I uploaded 200 sarees on Monday. They went live on Thursday, after the festival weekend had started.'], ['Meena, reviewer', 'I spend most of my day confirming that a phone is a phone. The hard ones get the same two seconds as the easy ones.'], ['A shopper', 'I searched for silk sarees and kept seeing bedsheets, and the same saree three times from the same seller.']], out: '<b>Output:</b> a problem statement: "Suggest a correct category for each new product photo within 100 ms, auto-assign only when it is very likely right, and send the rest, plus likely duplicates, to Meena."' },
    { h: 'Ideate and frame', p: 'Compare three ways to categorise photos before choosing one.', choice: { q: 'Which approach should you start with?', opts: [['Train a big CNN from scratch on our photos', 'Slow, needs far more labelled photos than we have, and it is easy to overfit (P2.16).'], ['Fine-tune a pretrained backbone, calibrate it, and send unsure photos to Meena', 'Correct. Transfer learning works with a few hundred photos per category, and a calibrated threshold lets the model and Meena split the work safely.'], ['Use the words in the seller’s title', 'A useful extra signal, but titles are short, misspelled and sometimes wrong. It cannot replace looking at the photo.']], a: 1 } },
    { h: 'Construction', p: 'Write tests first: preprocessing in serving must match evaluation exactly, the exported model must give the same top category as the PyTorch model, and the threshold function must never auto-assign a category the model was not trained on.', out: '<b>Output:</b> tests such as <code>test_serving_preprocess_matches_eval</code> and <code>test_onnx_agrees_with_pytorch</code> passing.' },
    { h: 'Validate', p: 'Run the four stress scenarios and the two failure drills, in the stress lab and in your pipeline. Choose a model, runtime and number of servers in the system design sandbox.', out: '<b>Output:</b> a report with precision, coverage and Meena’s queue for each scenario, and a serving design that meets 100 ms at the festival peak.' },
    { h: 'Retrospective', p: 'Write down which threshold you chose and why, how you handle categories the model does not know, and what you would watch after launch.', out: '<b>Output:</b> decision-log entries for each choice, with evidence.' },
  ],
  decision: {
    when: 'After the festival weekend',
    q: 'The most accurate model, ResNet-50, is 97% accurate but takes 400 ms per photo. The budget is 100 ms. What do you do?',
    opts: [
      ['Ship ResNet-50: accuracy matters most', 'During the festival rush, uploads queue behind the slow model. p95 climbs past two seconds, uploads time out, and sellers retry, which makes it worse.', 'bad'],
      ['Move ResNet-50 to GPU servers', 'It meets the budget, but serving costs rise several times over, and the team has no GPU on-call experience. It is a valid option to keep, not the first one to try.', 'bad'],
      ['Measure smaller options: ResNet-18, ONNX export and int8, against accuracy and p95', 'ResNet-18 with ONNX and int8 answers in about 38 ms at p95 and keeps 95.5% precision at 88% coverage. The decision log records the 1.5-point accuracy trade-off and why it was worth it.', 'good'],
    ],
  },
  levels: [
    {
      n: 'L1', h: 'Make it work', time: '5–7 hours',
      goal: 'Train an image classifier that clearly beats simple baselines, and understand where it fails.',
      checks: ['Generate the photos and look at a grid of them before training', 'Report two baselines: always the most common category, and nearest average colour', 'Train a small CNN and report test accuracy', 'Report per-category recall and the most confused pair', 'In Colab, fine-tune a pretrained ResNet-18 on real product photos and compare'],
      code: { colab: true, why: 'Starter: the photo generator, two baselines and a small CNN trained in about 10 seconds on CPU.', src: L1 },
      hint: 'Look at the confused pairs, not just overall accuracy. They tell you which categories need more or better photos (P2.21).',
    },
    {
      n: 'L2', h: 'Make it robust', time: '6–8 hours',
      goal: 'Robust to poor light, calibrated, with a review threshold for 95% precision, safe handling of new categories, and duplicate detection.',
      checks: ['Train with augmentation and compare accuracy on poorly lit photos', 'Fit a temperature on validation data and report ECE before and after', 'Choose the threshold for 95% precision on validation; check it on fresh photos and on dark photos separately', 'Show that confidence alone misses a new look-alike category; route unknown seller categories to Meena', 'Flag re-uploads with photo fingerprints and pick a threshold from caught versus false alarms', 'Use Grad-CAM on mistakes to check what the model looks at'],
      code: { colab: true, why: 'Starter: augmentation, temperature scaling, a precision threshold, a new-category check and duplicate fingerprints.', src: L2 },
      hint: 'Choose the threshold on validation data that looks like production, including dark photos (P2.19). A threshold chosen on easy photos will not hold.',
    },
    {
      n: 'L3', h: 'Make it scale', time: '5–7 hours',
      goal: 'Export a versioned model, prove it gives the same answers, meet 100 ms at p95, and monitor it after launch.',
      checks: ['Export to ONNX and quantise to int8; check accuracy and agreement with PyTorch', 'Measure p50 and p95 for one photo at a time on the target CPU', 'Write a model card with the version, data, accuracy and latency', 'Size the service for the festival peak in the sandbox', 'Track the share of photos sent to Meena each day and alert when it jumps', 'Deploy so that the previous version can be restored in one step'],
      code: { colab: true, why: 'Starter: ONNX export, int8 quantisation, a latency benchmark, a model card and a review-rate monitor.', src: L3 },
      hint: 'Benchmark on the hardware you will serve on, with real photo sizes. A 32 × 32 teaching model says nothing about a 224 × 224 ResNet’s latency (P2.22).',
    },
  ],
  stressSub: 'Turn on the hard days and compare a naive pipeline with a guarded one',
  stressCols: ['Naive pipeline', 'With L2/L3 guards'],
  stressDefault: { festival: true },
  stressRows(on) {
    const a = outcome(on, false), b = outcome(on, true);
    return [
      ['Uploads per day', [n(a.uploads)], [n(b.uploads)]],
      ['Auto-assigned', [pct(a.cover)], [pct(b.cover)]],
      ['Precision of auto-assigned', [pct(a.prec), a.prec < 0.95], [pct(b.prec), false, true]],
      ['Wrong categories live per day', [n(a.wrong), true], [n(b.wrong), false, true]],
      ['Duplicate listings live per day', [n(a.dupLive), a.dupLive > 0], [n(b.dupLive), false, b.dupLive >= 0]],
      ['Photos for Meena per day', ['0 (nobody checks)', true], [`${n(b.queue)} (capacity ${n(CAP)})`, b.queue > CAP, b.queue <= CAP]],
      ['Latency p95', [a.p95 >= 1000 ? `${(a.p95 / 1000).toFixed(1)} s` : `${a.p95} ms`, a.p95 > 100], [`${b.p95} ms`, false, true]],
      ['What happened', [a.status, true], [b.status, false, true]],
    ];
  },
  stressScene,
  stress: [
    { id: 'festival', h: 'Festival rush: uploads × 3', p: 'Before Diwali, sellers upload three times as many photos, in bursts.' },
    { id: 'newcat', h: 'New category', p: 'ShopSense launches home décor tomorrow; the model has never seen a lamp.' },
    { id: 'dups', h: 'Near-duplicate uploads', p: 'About 8% of uploads are the same product photographed again or re-uploaded slightly edited.' },
    { id: 'dark', h: 'Poor lighting', p: 'A quarter of this week’s photos were taken in dim shops.' },
  ],
  sandbox: {
    sub: 'Serve the categoriser: p95 under 100 ms at the peak upload rate, with Meena’s queue under 3,000 photos a day',
    aria: 'Serving pipeline for the photo categoriser',
    howto: 'Pick one option in each box. The picture, verdict and table update. Meet both the latency budget and Meena’s capacity at the lowest cost, then switch traffic to the festival peak. Figures are illustrative.',
    controls: [
      { id: 'model', label: 'Model', def: 'resnet50', opts: [['resnet50', 'ResNet-50'], ['resnet18', 'ResNet-18'], ['mobilenet', 'MobileNet-v3']], help: 'Bigger models are confident on more photos, so Meena gets fewer, but they are slower.' },
      { id: 'runtime', label: 'Runtime', def: 'pytorch', opts: [['pytorch', 'PyTorch'], ['onnx', 'ONNX'], ['int8', 'ONNX int8']], help: 'ONNX Runtime is faster on CPU; int8 is faster still and loses about one point of coverage.' },
      { id: 'instances', label: 'Servers', def: 2, opts: [[1, '1'], [2, '2'], [4, '4'], [8, '8']], help: 'Each server has 2 CPU cores and costs ₹30 an hour.' },
      { id: 'batching', label: 'Batching', def: 'off', opts: [['off', 'Off'], ['on', 'On (wait 25 ms)']], help: 'Scoring several photos together is cheaper per photo but each photo waits for the batch to fill.' },
      { id: 'traffic', label: 'Traffic', def: 'normal', opts: [['normal', 'Normal peak'], ['festival', 'Festival peak']], help: 'Peak uploads per second: 30 normally, 90 before festivals.' },
    ],
    compute: sandboxCompute,
    frames: [{ model: 'resnet50', runtime: 'pytorch', instances: 2, batching: 'off', traffic: 'festival' }, { model: 'resnet18', runtime: 'int8', instances: 2, batching: 'off', traffic: 'festival' }],
    note: 'Model: p95 per photo on one server from 18 ms (MobileNet-v3, int8) to 400 ms (ResNet-50, PyTorch); average time 60% of p95; 2 cores per server; waiting time from a simple queue model; coverage at 95% precision 92%, 88% and 74%; 20,000 uploads a day normally, 60,000 at festivals.',
  },
  drills: [
    { h: 'Grad-CAM shows a shortcut', p: 'Spot checks show the model is confident on "saree" because of one big seller’s studio watermark, not the cloth. What now?', a: 'Treat it as a data bug: crop or mask watermarks in training data, add photos of sarees without the watermark and other categories with it, retrain, and confirm with Grad-CAM that the heatmap moves to the product. Add a test set split by seller so the shortcut cannot hide again, and record it in the model card.' },
    { h: 'A new version doubles the review rate', p: 'The morning after a deploy, the share of photos sent to Meena jumps from 12% to 26%. What should happen?', a: 'The review-rate alert fires and David rolls back to the previous version in one step, because every model is versioned. Then compare the two versions on the same recent uploads: a preprocessing mismatch (for example a different resize or normalisation) is the usual cause. Add that case to the tests before redeploying.' },
  ],
  review: [
    ['Why not auto-assign every photo?', 'Raw softmax confidence is overconfident and some photos are genuinely hard. Calibrate, then auto-assign only above the threshold that gives 95% precision on production-like validation data, and send the rest to Meena. Coverage is the share the model handles; it trades off against precision.'],
    ['How do you handle a category the model has never seen?', 'Confidence alone does not catch look-alikes: lamps were assigned to Handbags with high confidence. Use the seller’s chosen category to route photos from unknown categories to review, collect Meena’s labels as training data, and retrain once there are a few hundred examples.'],
    ['How did you meet the 100 ms budget?', 'Measured, not guessed: the most accurate model was 400 ms, so ResNet-18 exported to ONNX with int8 weights was benchmarked at about 38 ms p95 on the target CPU, with the accuracy cost recorded. Servers were sized for the festival peak so queueing does not push p95 over budget.'],
  ],
  side: { h: 'Side lab: factory defect detection (2–3 hours)', p: 'Use a public industrial-inspection dataset with mostly good parts and a few defective ones. Fine-tune a pretrained CNN, compare it with an approach that learns only from good parts (flag photos whose embeddings are far from normal), choose a threshold from the cost of a missed defect versus a false alarm, and show Grad-CAM heatmaps for three flagged parts.' },
  next: 'Phase 3 moves to language: tokens, embeddings, attention and transformers, so ShopSense search understands what shoppers mean.',
};
