import { B, Tl, T, L, row, bars, mg } from '../kit.js';

const DATA = '#c4cdfb', GOOD = '#c1e4b1', BAD = '#ffc4b1', SIGNAL = '#fddf98', MODEL = '#d9cafb', NEUTRAL = '#dde1ea';

const QUIET = `import os, warnings
os.environ["HF_HUB_DISABLE_PROGRESS_BARS"] = "1"
warnings.filterwarnings("ignore")
from transformers.utils import logging
logging.set_verbosity_error()`;

// Tiny 8 x 8 "saree border" images: two vertical or horizontal stripes, four positions each.
const STRIPES_NP = `import numpy as np


def stripes(kind, shift):
    x = np.zeros((8, 8))
    cols = [shift % 8, (shift + 1) % 8, (shift + 4) % 8, (shift + 5) % 8]
    if kind == "vertical":
        x[:, cols] = 1
    else:
        x[cols, :] = 1
    return x


def show(x):
    return "\\n".join("".join("#" if v > 0.5 else "." for v in r) for r in x)`;

// Two clusters of 2-D points: "green" saree colours near (-2, 0), "maroon" near (2, 0).
const DIFFUSION = `import torch

torch.manual_seed(0)
T = 50
beta = torch.linspace(1e-4, 0.2, T)                # how much noise each step adds
alpha_bar = torch.cumprod(1 - beta, 0)             # share of the original signal left after t steps
CENTRES = torch.tensor([[-2.0, 0.0], [2.0, 0.0]])  # class 0 "green", class 1 "maroon"


def real_points(n):
    label = torch.randint(0, 2, (n,))
    return CENTRES[label] + 0.3 * torch.randn(n, 2), label`;

// ===================================================================== P4.15
const l15 = {
  id: 'p4-15', title: 'Squeeze and rebuild: latent spaces, autoencoders and VAEs', time: '40 minutes',
  sub: 'An autoencoder squeezes an image into a few numbers and rebuilds it. Those few numbers form a latent space, where similar images sit close together. A variational autoencoder (VAE) shapes that space like a bell curve, so you can pick a random point and decode a brand-new image. Image generators, including diffusion models, work in such latent spaces.',
  plain: 'Describing a saree to a tailor over the phone, you don’t list every thread: you say "green, two thin vertical stripes, near the edge". A few words carry the whole picture, and the tailor rebuilds it. An autoencoder learns its own short description (the latent code) and a way to rebuild from it. A VAE also keeps the descriptions tidy, so any new description you make up still rebuilds into a sensible picture.',
  terms: [
    ['Encoder', 'The part that turns an input (an image) into a short vector of numbers.'],
    ['Latent space', 'The space of those short vectors; nearby points mean similar inputs.'],
    ['Decoder', 'The part that rebuilds the input from a latent vector.'],
    ['Reconstruction loss', 'How different the rebuilt input is from the original.'],
    ['VAE', 'A variational autoencoder: the encoder outputs a mean and spread, and training keeps codes close to a standard bell curve (G.02).'],
    ['KL divergence', 'A measure of how far the encoder’s bell curves are from the standard one; the VAE’s second loss.'],
  ],
  learn: ['Explain encoder, latent space and decoder with a compression example', 'Compute a VAE’s KL term and the reparameterisation trick', 'Train a small VAE and generate new images by sampling the latent space'],
  legend: [[DATA, 'image'], [MODEL, 'encoder / decoder'], [SIGNAL, 'latent code'], [GOOD, 'rebuilt / new']],
  steps: [
    {
      t: 'Squeeze, then rebuild', b: ['An 8 × 8 border pattern has 64 pixels. The encoder squeezes it to just 2 numbers; the decoder rebuilds 64 pixels from those 2.', 'Training compares the rebuilt image with the original and adjusts both halves until the rebuild is close.'],
      n: 'Amber: the 2-number code in the middle.',
      s: { x: Tl('image\n64 pixels', 0, 0, { top: 1, c: 'blue', w: 2.6, d: 2.0, fs: 11 }), e: B('encoder', 3.6, 0, { c: 'violet', w: 1.8, d: 1.6, h: 0.9, fs: 10 }), z: Tl('code\n2 numbers', 6.4, 0, { top: 1, c: 'amber', w: 1.8, d: 1.4, fs: 11 }), d: B('decoder', 9.2, 0, { c: 'violet', w: 1.8, d: 1.6, h: 0.9, fs: 10 }), r: Tl('rebuilt\n64 pixels', 12.0, 0, { top: 1, c: 'green', w: 2.6, d: 2.0, fs: 11 }) },
      l: { a: L('x', 'e', { flow: 1 }), b: L('e', 'z', { flow: 1 }), c: L('z', 'd', { flow: 1 }), d: L('d', 'r', { flow: 1, c: 'green' }) },
    },
    {
      t: 'A map of similar things', b: ['Codes of similar images land close together: vertical stripes in one region, horizontal in another. This map is the latent space.', 'Moving smoothly across the map changes the rebuilt image smoothly, for example sliding stripes along.'],
      n: 'Blue: vertical-stripe codes. Green: horizontal-stripe codes.',
      clear: true,
      s: mg(row('v', ['v1', 'v2', 'v3'], { x: 0, y: 0, dx: 1.5, c: 'blue', w: 1.1, d: 1.1, top: 1, fs: 11 }), row('h', ['h1', 'h2', 'h3'], { x: 5.4, y: 3.0, dx: 1.5, c: 'green', w: 1.1, d: 1.1, top: 1, fs: 11 })),
    },
    {
      t: 'VAE: codes as bell curves', b: ['A plain autoencoder leaves gaps in the map: a random point may decode into a mess. A VAE’s encoder outputs a mean μ and spread σ for each image and samples z = μ + σ·ε, with ε from a standard bell curve.', 'A second loss, the KL term, pulls every (μ, σ) toward (0, 1), so the whole map is filled with sensible codes.'],
      n: 'Reconstruction loss + KL loss: rebuild well, keep the map tidy.',
      clear: true,
      s: { mu: Tl('mean μ', 0, 0, { top: 1, c: 'amber', w: 2.0, d: 1.4, fs: 11 }), sg: Tl('spread σ', 0, 2.4, { top: 1, c: 'amber', w: 2.0, d: 1.4, fs: 11 }), ep: Tl('noise ε\n~ N(0, 1)', 0, 4.8, { top: 1, c: 'slate', w: 2.0, d: 1.6, fs: 11 }), z: B('z = μ + σ·ε', 4.0, 2.4, { c: 'violet', w: 2.6, d: 1.6, h: 0.8, fs: 10 }) },
      l: { a: L('mu', 'z', { flow: 1 }), b: L('sg', 'z', { flow: 1 }), c: L('ep', 'z', { flow: 1 }) },
    },
    {
      t: 'Pick a point, get a new image', b: ['Draw a random z from the bell curve and decode it: out comes a new border pattern. In this lesson’s code, about three quarters of random draws decode into a perfectly clean stripe pattern; the rest are blends between patterns.', 'Stable Diffusion uses a VAE the same way: it squeezes a 512 × 512 photo into a 64 × 64 latent, generates there, then decodes.'],
      n: 'Green: a brand-new image from a random point.',
      clear: true,
      s: { r: Tl('random z\nfrom N(0, 1)', 0, 0, { top: 1, c: 'amber', w: 2.6, d: 1.6, fs: 11 }), d: B('decoder', 3.8, 0, { c: 'violet', w: 1.8, d: 1.6, h: 0.9, fs: 10 }), n: Tl('new border\npattern', 6.8, 0, { top: 1, c: 'green', w: 2.6, d: 1.8, fs: 11 }) },
      l: { a: L('r', 'd', { flow: 1 }), b: L('d', 'n', { flow: 1, c: 'green' }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Autoencoder', f: 'z = enc(x),   x̂ = dec(z),   loss = ‖x − x̂‖²' },
      { h: 'Reparameterisation (G.02)', f: 'z = μ + σ · ε,   ε ~ N(0, 1)        lets gradients flow through μ and σ' },
      { h: 'VAE loss', f: 'loss = reconstruction(x, x̂) + KL\nKL = ½ Σⱼ (μⱼ² + σⱼ² − ln σⱼ² − 1)' },
    ],
    example: {
      intro: 'One latent dimension with μ = 0.5 and σ = 0.8.',
      steps: ['μ² = 0.25, σ² = 0.64, ln σ² = ln 0.64 = −0.446.', 'KL = ½ (0.25 + 0.64 + 0.446 − 1) = ½ × 0.336 = <b>0.168</b>.', 'If μ = 0 and σ = 1, KL = ½ (0 + 1 − 0 − 1) = <b>0</b>: exactly the standard bell curve.', 'With ε = 1.2: z = 0.5 + 0.8 × 1.2 = <b>1.46</b>.'],
    },
  },
  code: {
    scratch: { why: 'The KL term and the reparameterisation trick by hand, and how much smaller a latent is than its image.', src: `from math import log
import random


def kl(mu, sigma):
    return 0.5 * sum(m * m + s * s - log(s * s) - 1 for m, s in zip(mu, sigma))


print("KL for mu 0.5, sigma 0.8:", round(kl([0.5], [0.8]), 3))
print("KL for mu 0, sigma 1:    ", kl([0.0], [1.0]))
print("KL far from the bell curve (mu 3, sigma 0.1):", round(kl([3.0], [0.1]), 2))

random.seed(0)
mu, sigma = 0.5, 0.8
zs = [mu + sigma * random.gauss(0, 1) for _ in range(5)]
print("samples z = mu + sigma * eps:", [round(z, 2) for z in zs])
print(f"Stable Diffusion latent: 512*512*3 = {512 * 512 * 3:,} numbers -> 64*64*4 = {64 * 64 * 4:,} ({512 * 512 * 3 / (64 * 64 * 4):.0f}x smaller)")` },
    library: { why: 'A linear autoencoder learns the same compression as PCA (P2.15). With NumPy’s SVD, squeeze 8 × 8 border patterns into 1, 2, 4 or 8 numbers and measure how well they rebuild.', src: `${STRIPES_NP}

images = np.array([stripes(k, s).ravel() for k in ("vertical", "horizontal") for s in range(4)])
mean = images.mean(0)
U, S, Vt = np.linalg.svd(images - mean, full_matrices=False)

for k in [1, 2, 4, 8]:
    codes = (images - mean) @ Vt[:k].T              # encoder: 64 numbers -> k numbers
    rebuilt = codes @ Vt[:k] + mean                 # decoder: k numbers -> 64 numbers
    err = np.mean((images - rebuilt) ** 2)
    print(f"code size {k}: rebuild error {err:.4f}")
codes = (images - mean) @ Vt[:2].T
print("2-number codes (vertical first, then horizontal):")
print(np.round(codes, 2))
print("original:\\n" + show(images[0].reshape(8, 8)))` },
    prod: { colab: true, why: 'A small VAE in PyTorch on the border patterns: reconstruction plus KL loss, then brand-new patterns decoded from random points of the latent space.', src: `import torch
import torch.nn.functional as F

torch.manual_seed(0)


def stripes(kind, shift):
    x = torch.zeros(8, 8)
    cols = [shift % 8, (shift + 1) % 8, (shift + 4) % 8, (shift + 5) % 8]
    if kind == 0:
        x[:, cols] = 1
    else:
        x[cols, :] = 1
    return x.flatten()


patterns = torch.stack([stripes(k, s) for k in (0, 1) for s in range(4)])
data = patterns.repeat(32, 1)
enc = torch.nn.Sequential(torch.nn.Linear(64, 32), torch.nn.ReLU(), torch.nn.Linear(32, 4))   # mu (2), log variance (2)
dec = torch.nn.Sequential(torch.nn.Linear(2, 32), torch.nn.ReLU(), torch.nn.Linear(32, 64))
opt = torch.optim.Adam([*enc.parameters(), *dec.parameters()], lr=3e-3)

for step in range(1501):
    h = enc(data); mu, logvar = h[:, :2], h[:, 2:]
    z = mu + torch.randn_like(mu) * (0.5 * logvar).exp()          # reparameterisation
    recon = F.binary_cross_entropy_with_logits(dec(z), data, reduction="sum") / len(data)
    kl = 0.5 * (mu ** 2 + logvar.exp() - logvar - 1).sum(1).mean()
    loss = recon + kl
    opt.zero_grad(); loss.backward(); opt.step()
    if step % 500 == 0:
        print(f"step {step:4d}: reconstruction {recon.item():6.2f}, KL {kl.item():.2f}")

with torch.no_grad():
    new = (torch.sigmoid(dec(torch.randn(500, 2))) > 0.5).float()   # decode random points
    is_clean = torch.cdist(new, patterns).min(1).values == 0
    print(f"random points that decode to a clean border pattern: {is_clean.float().mean():.0%}")
    for name, i in [("a clean one", int(is_clean.nonzero()[0])), ("a blend", int((~is_clean).nonzero()[0]))]:
        print(name + ":")
        print("\\n".join("".join("#" if v else "." for v in r) for r in new[i].view(8, 8).bool()))` },
  },
  industry: {
    when: ['Compressing images or audio so a generator can work in a small latent space (Stable Diffusion, many audio and video models).', 'Anomaly detection: inputs that rebuild badly are unusual.', 'Learning compact features for search and clustering.'],
    baseline: 'For generation, use a pretrained VAE that comes with the diffusion model; train your own only for unusual data.',
    tools: ['PyTorch', 'diffusers AutoencoderKL', 'scikit-learn PCA for linear compression'],
    tradeoffs: ['Smaller latents are cheaper to generate in but lose fine detail.', 'Plain VAEs give slightly blurry samples; they are usually paired with diffusion or GANs for sharp images.'],
    failures: ['KL weight too high: codes ignore the input ("posterior collapse").', 'KL weight too low: gaps in the latent space and messy samples.', 'Expecting a VAE alone to produce photo-quality product images.'],
    shopsense: 'ShopSense flags product photos that its image VAE rebuilds badly; most turn out to be screenshots, collages or wrong uploads rather than product photos.',
    interview: [
      ['What is the reparameterisation trick?', 'Writing z = μ + σ·ε with ε ~ N(0, 1), so sampling becomes a differentiable function of μ and σ and gradients can flow to the encoder.'],
      ['Why does Stable Diffusion use a VAE?', 'Diffusing in a small latent (for example 64 × 64 × 4 instead of 512 × 512 × 3) is far cheaper; the VAE decoder turns the final latent into pixels.'],
    ],
  },
  quiz: [
    { q: 'The latent space is…', opts: ['The output image', 'The space of short codes where similar inputs sit close', 'The training data', 'The loss'], a: 1, why: 'Compressed representation.' },
    { q: 'KL for μ = 0, σ = 1 is…', opts: ['1', '0', '0.5', 'Infinite'], a: 1, why: 'Already the standard bell curve.' },
    { q: 'z = μ + σ·ε exists so that…', opts: ['Images are larger', 'Gradients flow through sampling', 'Training is skipped', 'KL is zero'], a: 1, why: 'Reparameterisation.' },
    { q: 'A VAE can generate new images because…', opts: ['It memorises all images', 'Its latent space is shaped like a bell curve you can sample', 'It uses a discriminator', 'It adds noise to pixels'], a: 1, why: 'Sample, then decode.' },
    { q: '512 × 512 × 3 to 64 × 64 × 4 is about…', opts: ['4× smaller', '48× smaller', '512× smaller', 'Same size'], a: 1, why: '786,432 / 16,384.' },
  ],
  exercise: {
    task: ['Write <code>kl(mu, sigma)</code> for lists of means and spreads, and <code>reparam(mu, sigma, eps)</code> returning the list of μ + σ·ε.'],
    starter: `from math import log


def kl(mu, sigma):
    pass


def reparam(mu, sigma, eps):
    pass


print(round(kl([0.5], [0.8]), 3), reparam([0.5], [0.8], [1.2]))`,
    check: `assert kl([0.0, 0.0], [1.0, 1.0]) == 0
assert abs(kl([0.5], [0.8]) - 0.5 * (0.25 + 0.64 - log(0.64) - 1)) < 1e-12
assert [round(z, 6) for z in reparam([0.5, -1.0], [0.8, 2.0], [1.2, 0.5])] == [1.46, 0.0]`,
    solution: `from math import log


def kl(mu, sigma):
    return 0.5 * sum(m * m + s * s - log(s * s) - 1 for m, s in zip(mu, sigma))


def reparam(mu, sigma, eps):
    return [m + s * e for m, s, e in zip(mu, sigma, eps)]


print(round(kl([0.5], [0.8]), 3), reparam([0.5], [0.8], [1.2]))`,
    hint: 'Loop over the dimensions with zip; sum the KL terms.',
  },
};

// ===================================================================== P4.16
const l16 = {
  id: 'p4-16', title: 'Forger vs inspector: GANs', time: '35 minutes',
  sub: 'A generative adversarial network trains two models against each other: a generator that makes fakes from random noise and a discriminator that tries to tell fakes from real examples. Each improves by beating the other. GANs made the first photo-realistic faces; today they are known as fast but hard to train.',
  plain: 'A forger paints fake sarees and an inspector checks each one against real ones. Every time the inspector catches a fake, the forger learns what gave it away. Every time a fake slips through, the inspector learns to look closer. After many rounds the fakes look real. The forger is the generator; the inspector is the discriminator.',
  terms: [
    ['Generator (G)', 'A network that turns random noise into a sample, such as an image.'],
    ['Discriminator (D)', 'A classifier that outputs the probability that its input is real.'],
    ['Adversarial training', 'Training G and D in turns, each trying to beat the other.'],
    ['Mode collapse', 'The generator produces only a few kinds of output, ignoring the variety in real data.'],
    ['Equilibrium', 'The ideal end point: fakes match real data and D outputs 0.5 for everything.'],
  ],
  learn: ['Describe the generator–discriminator game and its two losses', 'Compute discriminator and generator losses from D’s outputs', 'Train a small GAN and recognise mode collapse and instability'],
  legend: [[MODEL, 'generator'], [SIGNAL, 'discriminator'], [GOOD, 'real'], [BAD, 'fake']],
  steps: [
    {
      t: 'The forger and the inspector', b: ['The generator takes random noise and produces a fake sample. The discriminator sees a mix of real and fake samples and outputs "probability real".', 'Green arrows: real examples. Coral: fakes.'],
      n: 'Two networks, one game.',
      s: { nz: Tl('random\nnoise', 0, 0, { top: 1, c: 'slate', w: 2.0, d: 1.6, fs: 11 }), g: B('generator', 3.2, 0, { c: 'violet', w: 2.0, d: 1.6, h: 1.0, fs: 10 }), f: Tl('fake', 6.4, 0, { top: 1, c: 'coral', w: 1.6, d: 1.4, fs: 11 }), r: Tl('real', 6.4, 3.0, { top: 1, c: 'green', w: 1.6, d: 1.4, fs: 11 }), d: B('discrim-\ninator', 9.4, 1.5, { c: 'amber', w: 2.0, d: 1.6, h: 1.0, fs: 10 }) },
      l: { a: L('nz', 'g', { flow: 1 }), b: L('g', 'f', { flow: 1 }), c: L('f', 'd', { flow: 1, c: 'coral' }), e: L('r', 'd', { flow: 1, c: 'green' }) },
    },
    {
      t: 'Two opposite goals', b: ['D is trained to output near 1 for real and near 0 for fake: its loss is −log D(real) − log(1 − D(fake)).', 'G is trained to make D output near 1 for its fakes: its loss is −log D(fake). If D says 0.1 for a fake, G’s loss is 2.30; at 0.5 it falls to 0.69.'],
      n: 'Bars: the generator’s loss as D is fooled more often.',
      clear: true,
      s: mg(bars('g', [2.30, 1.20, 0.69].map((v) => v * 1.6), { x: 0, y: 0, dx: 0, dy: -1.6, w: 0.9, d: 0.9, c: 'violet', labels: ['D(fake) 0.1', 'D(fake) 0.3', 'D(fake) 0.5'] }), {}),
    },
    {
      t: 'Taking turns until they match', b: ['In this lesson’s code, real values follow a bell curve around 4 (spread 1.25). The generator starts producing values near 0, then quickly learns to centre on 4.', 'At balance D outputs about 0.5 for everything: it can no longer tell.'],
      n: 'Bars: average of generated values over training (target 4).',
      clear: true,
      s: mg(bars('m', [0.1, 4.0, 4.0], { x: 0, y: 0, dx: 0, dy: -1.6, w: 0.9, d: 0.9, c: 'violet', labels: ['start 0.0', 'step 1,000: 4.0', 'step 2,000: 4.0'] }), { m1: { c: 'green' }, m2: { c: 'green' } }),
    },
    {
      t: 'Fast, but fragile', b: ['The average is right, but the spread keeps swinging (between about 0.5 and 1.8) instead of settling at 1.25: for long stretches the generator covers only part of the real variety. Taken to the extreme, this is <b>mode collapse</b>: every fake saree looks the same.', 'GANs generate in one fast step, but training is unstable. Diffusion (P4.17) is slower to sample but far more stable, which is why it took over image generation.'],
      n: 'Coral: problems GANs are known for.',
      warn: true,
      clear: true,
      s: mg(row('p', ['mode collapse', 'unstable training', 'hard to measure'], { x: 0, y: 0, dx: 0, dy: 2.2, c: 'coral', w: 3.2, d: 1.6, top: 1, fs: 11 }), { ok: Tl('one fast step\nper image', 4.6, 2.2, { top: 1, c: 'green', w: 2.8, d: 1.6, fs: 11 }) }),
    },
  ],
  math: {
    blocks: [
      { h: 'The game', f: 'min_G max_D  E[log D(x)] + E[log(1 − D(G(z)))]' },
      { h: 'Losses used in practice', f: 'L_D = −log D(x_real) − log(1 − D(x_fake))\nL_G = −log D(x_fake)        ("non-saturating" generator loss)' },
      { h: 'At equilibrium', f: 'p_fake = p_real   →   D(x) = 0.5 everywhere   →   L_D = 2 ln 2 ≈ 1.386' },
    ],
    example: {
      intro: 'D outputs 0.9 for a real sample and 0.2 for a fake.',
      steps: ['L_D = −ln 0.9 − ln(1 − 0.2) = 0.105 + 0.223 = <b>0.33</b>: D is doing well.', 'L_G = −ln 0.2 = <b>1.61</b>: G is being caught.', 'At balance both outputs are 0.5: L_D = 2 × 0.693 = <b>1.386</b>, L_G = 0.693.'],
    },
  },
  code: {
    scratch: { why: 'Discriminator and generator losses from D’s outputs.', src: `from math import log


def d_loss(d_real, d_fake):
    return -log(d_real) - log(1 - d_fake)


def g_loss(d_fake):
    return -log(d_fake)


for d_real, d_fake in [(0.9, 0.2), (0.7, 0.4), (0.5, 0.5)]:
    print(f"D(real) {d_real}, D(fake) {d_fake}: D loss {d_loss(d_real, d_fake):.3f}, G loss {g_loss(d_fake):.3f}")
print(f"balance value of the D loss: 2 ln 2 = {2 * log(2):.3f}")` },
    library: { why: 'The best possible discriminator, computed exactly with NumPy for a real and a fake bell curve. As the fake curve moves onto the real one, the inspector’s best guess drops to 0.5 everywhere and its loss rises to 2 ln 2.', src: `import numpy as np

x = np.linspace(-4, 10, 2001); dx = x[1] - x[0]


def bell(mu, sd):
    return np.exp(-0.5 * ((x - mu) / sd) ** 2) / (sd * np.sqrt(2 * np.pi))


p_real = bell(4, 1.25)
for fake_mu in [0, 2, 3.5, 4]:
    p_fake = bell(fake_mu, 1.25)
    d_best = p_real / (p_real + p_fake + 1e-300)        # optimal discriminator
    loss = -(p_real * np.log(d_best + 1e-12) + p_fake * np.log(1 - d_best + 1e-12)).sum() * dx
    print(f"fake centred at {fake_mu:3.1f}: best D at x=4 is {d_best[np.argmin(abs(x - 4))]:.2f}, best D loss {loss:.3f}")
print(f"2 ln 2 = {2 * np.log(2):.3f}: the inspector can no longer tell")` },
    prod: { colab: true, why: 'A GAN in PyTorch learning to produce numbers that look like real data (a bell curve around 4 with spread 1.25). Watch the average lock on quickly while the spread keeps swinging: the instability GANs are known for.', src: `import torch

torch.manual_seed(0)
G = torch.nn.Sequential(torch.nn.Linear(1, 16), torch.nn.ReLU(), torch.nn.Linear(16, 1))
D = torch.nn.Sequential(torch.nn.Linear(1, 32), torch.nn.LeakyReLU(0.2), torch.nn.Linear(32, 1))
opt_g = torch.optim.Adam(G.parameters(), lr=2e-3, betas=(0.5, 0.999))
opt_d = torch.optim.Adam(D.parameters(), lr=2e-3, betas=(0.5, 0.999))
bce = torch.nn.BCEWithLogitsLoss()
ones, zeros = torch.ones(128, 1), torch.zeros(128, 1)

for step in range(3001):
    real = 4 + 1.25 * torch.randn(128, 1)
    fake = G(torch.randn(128, 1))
    loss_d = bce(D(real), ones) + bce(D(fake.detach()), zeros)     # inspector's turn
    opt_d.zero_grad(); loss_d.backward(); opt_d.step()
    loss_g = bce(D(fake), ones)                                     # forger's turn: fool D
    opt_g.zero_grad(); loss_g.backward(); opt_g.step()
    if step % 500 == 0:
        with torch.no_grad():
            s = G(torch.randn(5000, 1))
        print(f"step {step:4d}: fake mean {s.mean().item():5.2f} (target 4.00), spread {s.std().item():.2f} (target 1.25), D loss {loss_d.item():.3f}")
print(f"D loss near 2 ln 2 = 1.386 means the inspector is guessing")` },
  },
  industry: {
    when: ['Fast image generation and image-to-image tasks (super-resolution, style transfer, face editing).', 'Distilling a slow diffusion model into a one-step generator.', 'Synthetic data where speed matters more than variety.'],
    baseline: 'For new image-generation work, start from a pretrained diffusion model; use GANs for speed-critical or image-to-image tasks.',
    tools: ['StyleGAN family', 'Real-ESRGAN for upscaling', 'PyTorch'],
    tradeoffs: ['GANs sample in one step (fast) but train unstably and may miss variety.', 'Diffusion is slower to sample but more stable and diverse.'],
    failures: ['Mode collapse: all outputs look alike.', 'Discriminator too strong: the generator gets no useful gradient.', 'Judging progress by loss values, which do not show image quality.'],
    shopsense: 'ShopSense uses a GAN-based upscaler to sharpen small seller photos to listing size. New images are generated with diffusion, not GANs.',
    interview: [
      ['What is mode collapse?', 'The generator produces a narrow set of outputs that fool the discriminator, ignoring much of the real data’s variety.'],
      ['Why did diffusion overtake GANs for image generation?', 'Diffusion trains stably with a simple loss and covers the data’s variety better; GANs are faster but harder to train.'],
    ],
  },
  quiz: [
    { q: 'The discriminator outputs…', opts: ['An image', 'The probability its input is real', 'Noise', 'A latent code'], a: 1, why: 'Real vs fake classifier.' },
    { q: 'G’s loss when D(fake) = 0.5?', opts: ['0', '0.69', '1.39', '2.30'], a: 1, why: '−ln 0.5.' },
    { q: 'At balance, D outputs…', opts: ['1 for all', '0 for all', 'About 0.5 for all', 'Random'], a: 2, why: 'Cannot tell.' },
    { q: 'Every generated saree looks the same: this is…', opts: ['Overfitting the discriminator', 'Mode collapse', 'Posterior collapse', 'Good training'], a: 1, why: 'Lost variety.' },
    { q: 'Main advantage of GANs over diffusion?', opts: ['More stable', 'One-step, fast sampling', 'Better variety', 'No training'], a: 1, why: 'Speed.' },
  ],
  exercise: {
    task: ['Write <code>d_loss(d_real, d_fake)</code> and <code>g_loss(d_fake)</code> using natural logs.'],
    starter: `from math import log


def d_loss(d_real, d_fake):
    pass


def g_loss(d_fake):
    pass


print(round(d_loss(0.9, 0.2), 3), round(g_loss(0.2), 3))`,
    check: `assert abs(d_loss(0.9, 0.2) - (-log(0.9) - log(0.8))) < 1e-12
assert abs(d_loss(0.5, 0.5) - 2 * log(2)) < 1e-12
assert abs(g_loss(0.5) - log(2)) < 1e-12`,
    solution: `from math import log


def d_loss(d_real, d_fake):
    return -log(d_real) - log(1 - d_fake)


def g_loss(d_fake):
    return -log(d_fake)


print(round(d_loss(0.9, 0.2), 3), round(g_loss(0.2), 3))`,
    hint: 'D wants D(real) near 1 and D(fake) near 0; G wants D(fake) near 1.',
  },
};

// ===================================================================== P4.17
const l17 = {
  id: 'p4-17', title: 'Wiping away noise: diffusion', time: '45 minutes',
  sub: 'A diffusion model learns to remove noise. During training, real images are blurred with more and more random noise, and the model learns to predict that noise. To generate, start from pure noise and remove a little at a time. Stable Diffusion, DALL·E 3, Imagen and Midjourney all work this way.',
  plain: 'Think of a photo slowly covered in static, like an old TV, until nothing is left but snow. If you could learn exactly how to remove a little of that static at each step, you could start from pure snow and, step by step, uncover a brand-new photo. A diffusion model is trained to be that static remover.',
  terms: [
    ['Forward process', 'Adding a little Gaussian noise (G.02) to an image at each of T steps, until only noise is left.'],
    ['Noise schedule', 'How much noise each step adds (β_t); ᾱ_t is the share of the original left after t steps.'],
    ['Noise prediction', 'The model ε_θ(x_t, t) guesses the noise that was added; training compares the guess with the real noise.'],
    ['Reverse process (sampling)', 'Starting from pure noise and repeatedly subtracting the predicted noise to reach a clean sample.'],
    ['Sampling steps', 'How many denoising steps generation uses; more steps cost more time.'],
  ],
  learn: ['Describe the forward (noising) and reverse (denoising) processes', 'Compute x_t from x₀ and noise with the closed-form formula', 'Train a small diffusion model and sample new data from noise'],
  legend: [[DATA, 'clean data'], [NEUTRAL, 'noise'], [MODEL, 'denoiser'], [GOOD, 'generated']],
  steps: [
    {
      t: 'Forward: add noise step by step', b: ['Take a real image and add a little random noise, again and again. After enough steps (often 1,000; 50 in this lesson’s code) it is pure noise.', 'This process needs no learning: it is just adding random numbers.'],
      n: 'Left to right: clean image to pure noise.',
      s: mg(row('f', ['clean', 'a little\nnoise', 'mostly\nnoise', 'pure\nnoise'], { x: 0, y: 0, dx: 2.4, c: 'blue', w: 2.0, d: 1.6, top: 1, fs: 11 }), { f1: { c: 'slate' }, f2: { c: 'slate' }, f3: { c: 'slate' } }),
      l: { a: L('f0', 'f1', { flow: 1 }), b: L('f1', 'f2', { flow: 1 }), c: L('f2', 'f3', { flow: 1 }) },
    },
    {
      t: 'Jump to any step in one go', b: ['You don’t need to loop: x_t = √ᾱ_t · x₀ + √(1 − ᾱ_t) · ε. ᾱ_t is the share of the original signal left after t steps.', 'In this lesson’s 50-step schedule, ᾱ is 1.00 at the start, 0.80 at step 10, 0.41 at step 20 and 0.005 at the last step.'],
      n: 'Bars: share of the original image left (ᾱ_t) at four points.',
      clear: true,
      s: mg(bars('a', [1.0, 0.8, 0.41, 0.005].map((v) => v * 4), { x: 0, y: 0, dx: 0, dy: -1.6, w: 0.9, d: 0.9, c: 'blue', labels: ['t = 0: 1.00', 't = 10: 0.80', 't = 20: 0.41', 't = 49: 0.005'] }), { a3: { c: 'slate' } }),
    },
    {
      t: 'Train: guess the noise', b: ['Pick a real image, a random step t and random noise ε. Make x_t. Ask the model "what noise was added?" and compare its guess with ε (squared error).', 'That is the whole training loss: simple and stable, unlike a GAN’s two-player game.'],
      n: 'The model only ever learns to spot noise.',
      clear: true,
      s: { x: Tl('noisy image x_t\n+ step t', 0, 0, { top: 1, c: 'slate', w: 3.0, d: 1.8, fs: 11 }), m: B('denoiser', 4.2, 0, { c: 'violet', w: 2.2, d: 1.6, h: 1.0, fs: 10 }), g: Tl('guessed\nnoise', 7.6, 0, { top: 1, c: 'amber', w: 2.2, d: 1.6, fs: 11 }), e: Tl('true noise ε', 7.6, 3.0, { top: 1, c: 'slate', w: 2.2, d: 1.4, fs: 11 }) },
      l: { a: L('x', 'm', { flow: 1 }), b: L('m', 'g', { flow: 1 }), c: L('e', 'g', { c: 'coral' }) },
    },
    {
      t: 'Generate: start from noise, wipe it away', b: ['Start with pure noise. At each step, subtract part of the predicted noise and add a little fresh noise. After all steps, a new sample appears.', 'In this lesson’s code, 50 steps turn random points into points on the two real clusters ("green" and "maroon"), with no copying of training points.'],
      n: 'Green: a brand-new sample.',
      clear: true,
      s: mg(row('r', ['pure\nnoise', 'less\nnoise', 'almost\nclean', 'new\nsample'], { x: 0, y: 0, dx: 2.4, c: 'slate', w: 2.0, d: 1.6, top: 1, fs: 11 }), { r3: { c: 'green' } }),
      l: { a: L('r0', 'r1', { flow: 1 }), b: L('r1', 'r2', { flow: 1 }), c: L('r2', 'r3', { flow: 1, c: 'green' }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Forward process in one jump', f: 'x_t = √ᾱ_t · x₀ + √(1 − ᾱ_t) · ε,   ε ~ N(0, I),   ᾱ_t = Π_{s ≤ t} (1 − β_s)' },
      { h: 'Training loss', f: 'L = ‖ε − ε_θ(x_t, t)‖²' },
      { h: 'One reverse step (DDPM)', f: 'x_{t−1} = (x_t − β_t / √(1 − ᾱ_t) · ε_θ(x_t, t)) / √(1 − β_t)  +  √β_t · z' },
    ],
    example: {
      intro: 'A pixel with x₀ = 0.8, at a step where ᾱ_t = 0.64, with noise ε = −0.5.',
      steps: ['√ᾱ = 0.8 and √(1 − ᾱ) = 0.6.', 'x_t = 0.8 × 0.8 + 0.6 × (−0.5) = 0.64 − 0.30 = <b>0.34</b>.', 'If the model guesses the noise exactly, x₀ = (x_t − 0.6 × (−0.5)) / 0.8 = (0.34 + 0.30) / 0.8 = <b>0.8</b>: the original comes back.'],
    },
  },
  code: {
    scratch: { why: 'The noise schedule, the share of signal left, and one noising and un-noising of a pixel by hand.', src: `from math import sqrt

T = 50
betas = [1e-4 + (0.2 - 1e-4) * i / (T - 1) for i in range(T)]
alpha_bar, a = [], 1.0
for b in betas:
    a *= 1 - b
    alpha_bar.append(a)
for t in [0, 10, 20, 30, 49]:
    print(f"step {t:2d}: signal left {alpha_bar[t]:.3f}, noise share {1 - alpha_bar[t]:.3f}")

x0, ab, eps = 0.8, 0.64, -0.5
xt = sqrt(ab) * x0 + sqrt(1 - ab) * eps
back = (xt - sqrt(1 - ab) * eps) / sqrt(ab)
print(f"x0 {x0} -> x_t {xt:.2f}; removing the exact noise gives back {back:.2f}")` },
    library: { why: 'The forward process on an 8 × 8 border pattern in NumPy: how quickly the image is lost, and how a better noise guess recovers more of it.', src: `${STRIPES_NP}

rng = np.random.default_rng(0)
x0 = stripes("vertical", 1) * 2 - 1                   # scale pixels to -1 .. 1
T = 50
alpha_bar = np.cumprod(1 - np.linspace(1e-4, 0.2, T))
for t in [0, 5, 15, 30, 49]:
    eps = rng.normal(size=x0.shape)
    xt = np.sqrt(alpha_bar[t]) * x0 + np.sqrt(1 - alpha_bar[t]) * eps
    corr = np.corrcoef(xt.ravel(), x0.ravel())[0, 1]
    print(f"step {t:2d}: similarity to the original {corr:.2f}")

t = 15
eps = rng.normal(size=x0.shape)
xt = np.sqrt(alpha_bar[t]) * x0 + np.sqrt(1 - alpha_bar[t]) * eps
for name, guess in [("perfect guess", eps), ("good guess", eps + 0.3 * rng.normal(size=x0.shape)), ("poor guess", rng.normal(size=x0.shape))]:
    x0_hat = (xt - np.sqrt(1 - alpha_bar[t]) * guess) / np.sqrt(alpha_bar[t])
    print(f"{name:13s}: pixels right {np.mean(np.sign(x0_hat) == np.sign(x0)):.0%}")
print(show((xt > 0).astype(float)))` },
    prod: { colab: true, why: 'A complete diffusion model in PyTorch on 2-D points from two clusters: train a small network to predict noise, then generate 1,000 new points from pure noise in 50 steps.', src: `${DIFFUSION}

net = torch.nn.Sequential(torch.nn.Linear(3, 128), torch.nn.SiLU(), torch.nn.Linear(128, 128), torch.nn.SiLU(), torch.nn.Linear(128, 2))
opt = torch.optim.Adam(net.parameters(), lr=2e-3)
predict_noise = lambda x, t: net(torch.cat([x, (t.float() / T)[:, None]], 1))

for step in range(3001):
    x0, _ = real_points(256)
    t = torch.randint(0, T, (256,)); eps = torch.randn_like(x0)
    xt = alpha_bar[t].sqrt()[:, None] * x0 + (1 - alpha_bar[t]).sqrt()[:, None] * eps   # noise in one jump
    loss = ((predict_noise(xt, t) - eps) ** 2).mean()                                   # guess the noise
    opt.zero_grad(); loss.backward(); opt.step()
    if step % 1000 == 0:
        print(f"step {step:4d}: noise-prediction loss {loss.item():.3f}")

with torch.no_grad():
    x = torch.randn(1000, 2)                                   # start from pure noise
    for t in reversed(range(T)):
        e = predict_noise(x, torch.full((1000,), t))
        x = (x - beta[t] / (1 - alpha_bar[t]).sqrt() * e) / (1 - beta[t]).sqrt()
        if t > 0:
            x = x + beta[t].sqrt() * torch.randn_like(x)
        if t in (49, 25, 0):
            near = ((x[:, None] - CENTRES).norm(dim=2).min(1).values < 0.9).float().mean()
            print(f"reverse step {t:2d}: points on a real cluster {near:.0%}")
print(f"green cluster {(x[:, 0] < 0).float().mean():.0%}, maroon cluster {(x[:, 0] > 0).float().mean():.0%}")` },
  },
  industry: {
    when: ['Image, video, audio and 3-D generation; image editing and inpainting.', 'Any task where variety and quality matter more than generation speed.'],
    baseline: 'Use a pretrained diffusion model through diffusers or a hosted API; fine-tune with LoRA (P4.13) for a style or product.',
    tools: ['Hugging Face diffusers', 'Stable Diffusion XL, FLUX and similar open models', 'Hosted image APIs'],
    tradeoffs: ['More sampling steps give better quality but cost more time; faster samplers and distilled models need 1–8 steps.', 'Latent diffusion (P4.18) is much cheaper than diffusing pixels directly.'],
    failures: ['Too few steps with a sampler not designed for it: blurry or broken images.', 'Generating product photos that change the actual product: colour, pattern or border.', 'Training on images without the right to use them.'],
    shopsense: 'ShopSense lifestyle photos keep the seller’s real product photo and use diffusion only for the background (inpainting), so the saree itself is never invented.',
    interview: [
      ['What does a diffusion model learn?', 'To predict the noise added to a sample at a given step; generation repeatedly subtracts predicted noise starting from pure noise.'],
      ['Why can you jump straight to step t in training?', 'Because adding Gaussian noise repeatedly is itself Gaussian: x_t = √ᾱ_t x₀ + √(1 − ᾱ_t) ε.'],
    ],
  },
  quiz: [
    { q: 'The forward process…', opts: ['Is learned', 'Adds noise; no learning needed', 'Removes noise', 'Encodes text'], a: 1, why: 'Fixed noising.' },
    { q: 'x₀ = 0.8, ᾱ = 0.64, ε = −0.5 gives x_t =', opts: ['0.34', '0.8', '0.64', '−0.5'], a: 0, why: '0.64 − 0.30.' },
    { q: 'The model is trained to predict…', opts: ['The final image directly', 'The noise that was added', 'The text prompt', 'The step count'], a: 1, why: 'Noise prediction.' },
    { q: 'Generation starts from…', opts: ['A training image', 'Pure noise', 'A blank image', 'The prompt'], a: 1, why: 'Then denoise.' },
    { q: 'Compared with GANs, diffusion is…', opts: ['Faster and less stable', 'Slower to sample but more stable', 'Identical', 'Unable to make images'], a: 1, why: 'Many steps, simple loss.' },
  ],
  exercise: {
    task: ['Write <code>noisy(x0, alpha_bar, eps)</code> = √ᾱ·x₀ + √(1−ᾱ)·ε and <code>recover(xt, alpha_bar, eps_hat)</code> that inverts it using a noise guess.'],
    starter: `from math import sqrt


def noisy(x0, alpha_bar, eps):
    pass


def recover(xt, alpha_bar, eps_hat):
    pass


xt = noisy(0.8, 0.64, -0.5)
print(round(xt, 3), round(recover(xt, 0.64, -0.5), 3))`,
    check: `assert abs(noisy(0.8, 0.64, -0.5) - 0.34) < 1e-12
assert abs(recover(noisy(0.3, 0.2, 1.1), 0.2, 1.1) - 0.3) < 1e-12
assert noisy(1.0, 1.0, 5.0) == 1.0`,
    solution: `from math import sqrt


def noisy(x0, alpha_bar, eps):
    return sqrt(alpha_bar) * x0 + sqrt(1 - alpha_bar) * eps


def recover(xt, alpha_bar, eps_hat):
    return (xt - sqrt(1 - alpha_bar) * eps_hat) / sqrt(alpha_bar)


xt = noisy(0.8, 0.64, -0.5)
print(round(xt, 3), round(recover(xt, 0.64, -0.5), 3))`,
    hint: 'Recovering is solving the first formula for x₀.',
  },
};

// ===================================================================== P4.18
const l18 = {
  id: 'p4-18', title: 'Drawing from words: text-to-image', time: '40 minutes',
  sub: 'Text-to-image models are diffusion models that also listen to a prompt. A text encoder turns the prompt into vectors; the denoiser uses them at every step; the work happens in a small latent space (P4.15); and classifier-free guidance controls how strongly the image follows the words.',
  plain: 'Imagine the static-remover from the last lesson, but now someone whispers "a maroon silk saree on a wooden table" at every step. Each time it wipes away a little static, it nudges the picture toward those words. A "guidance" dial decides how hard it listens: too low and it ignores you, too high and the picture becomes harsh and strange.',
  terms: [
    ['Text encoder', 'A model (often CLIP’s, P4.19, or T5) that turns the prompt into vectors the denoiser can use.'],
    ['Conditioning', 'Feeding extra information (the prompt) to the denoiser so it guesses noise for "this kind of image".'],
    ['Latent diffusion', 'Running diffusion in a VAE’s small latent space and decoding to pixels only at the end.'],
    ['Classifier-free guidance (CFG)', 'Mixing the model’s guesses with and without the prompt to push harder toward the prompt.'],
    ['Negative prompt', 'Text describing what to avoid; it replaces the "no prompt" guess in guidance.'],
    ['Seed', 'The number that fixes the starting noise, so the same settings give the same image.'],
  ],
  learn: ['Trace a prompt through text encoder, latent denoiser and VAE decoder', 'Apply the classifier-free guidance formula and choose a guidance scale', 'Use seeds, steps and negative prompts responsibly for product imagery'],
  legend: [[DATA, 'prompt'], [MODEL, 'model'], [SIGNAL, 'latent'], [GOOD, 'image']],
  steps: [
    {
      t: 'Three models in a row', b: ['The <b>text encoder</b> turns "maroon silk saree on a wooden table" into vectors. The <b>denoiser</b> (a U-Net or transformer) removes noise from a 64 × 64 × 4 latent, step by step, reading those vectors. The <b>VAE decoder</b> turns the final latent into a 512 × 512 image.'],
      n: 'Prompt in, picture out: three models working together.',
      s: { p: Tl('prompt', 0, 0, { top: 1, c: 'blue', w: 2.0, d: 1.4, fs: 11 }), te: B('text\nencoder', 3.0, 0, { c: 'violet', w: 1.8, d: 1.6, h: 0.9, fs: 10 }), dn: B('denoiser', 6.0, 0, { c: 'violet', w: 2.0, d: 1.8, h: 1.1, fs: 10 }), nz: Tl('noise latent\n64 × 64 × 4', 6.0, 3.2, { top: 1, c: 'amber', w: 2.6, d: 1.6, fs: 11 }), vd: B('VAE\ndecoder', 9.2, 0, { c: 'violet', w: 1.8, d: 1.6, h: 0.9, fs: 10 }), im: Tl('image', 12.0, 0, { top: 1, c: 'green', w: 2.0, d: 1.6, fs: 11 }) },
      l: { a: L('p', 'te', { flow: 1 }), b: L('te', 'dn', { flow: 1 }), c: L('nz', 'dn', { flow: 1 }), d: L('dn', 'vd', { flow: 1 }), e: L('vd', 'im', { flow: 1, c: 'green' }) },
    },
    {
      t: 'Two guesses, then push', b: ['At each step the denoiser guesses the noise twice: once with the prompt and once without. Guidance takes the difference and pushes further in the prompt’s direction: ε = ε_none + w · (ε_prompt − ε_none).', 'w = 1 is the plain prompt guess; typical image models use w ≈ 5–8.'],
      n: 'The difference between the two guesses is "what the prompt adds".',
      clear: true,
      s: { u: Tl('guess without\nprompt', 0, 0, { top: 1, c: 'slate', w: 2.8, d: 1.6, fs: 11 }), c: Tl('guess with\nprompt', 0, 2.8, { top: 1, c: 'blue', w: 2.8, d: 1.6, fs: 11 }), g: B('push by w', 4.4, 1.4, { c: 'violet', w: 2.2, d: 1.6, h: 0.9, fs: 10 }), o: Tl('guided\nguess', 8.0, 1.4, { top: 1, c: 'green', w: 2.2, d: 1.6, fs: 11 }) },
      l: { a: L('u', 'g', { flow: 1 }), b: L('c', 'g', { flow: 1 }), c: L('g', 'o', { flow: 1, c: 'green' }) },
    },
    {
      t: 'Turn the guidance dial', b: ['In this lesson’s code, a small model asked for "maroon" points lands on the maroon cluster only about half the time with no guidance (it ignores the request), 99% at w = 1 and 98% at w = 3, where a few points are pushed past the cluster.', 'Real images behave the same way: too little guidance ignores the prompt, too much looks harsh and over-saturated.'],
      n: 'Bars: share of samples matching the request.',
      clear: true,
      s: mg(bars('w', [0.5, 0.99, 0.98].map((v) => v * 4), { x: 0, y: 0, dx: 0, dy: -1.6, w: 0.9, d: 0.9, c: 'green', labels: ['w = 0: 50%', 'w = 1: 99%', 'w = 3: 98%'] }), { w0: { c: 'coral' } }),
    },
    {
      t: 'For products: never change the product', b: ['A generated saree may change the border, colour or weave: that is a false listing. ShopSense keeps the real product photo and generates only the background (inpainting), then checks the product pixels did not change.', 'Fix the seed to reproduce a good image; record prompt, seed, steps and guidance with every generated photo.'],
      n: 'Coral: never generate the product itself for a listing.',
      warn: true,
      clear: true,
      s: { real: Tl('real photo\n(kept)', 0, 0, { top: 1, c: 'green', w: 4.2, d: 2.6, fs: 13 }), bg: Tl('generated\nbackground', 5.6, 0, { top: 1, c: 'violet', w: 4.2, d: 2.6, fs: 13 }), bad: Tl('generated saree:\nfalse listing', 2.8, 4.2, { top: 1, c: 'coral', w: 4.4, d: 2.6, fs: 13 }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Classifier-free guidance', f: 'ε̂ = ε_θ(x_t, ∅) + w · (ε_θ(x_t, c) − ε_θ(x_t, ∅))\nw = 0: ignore prompt   w = 1: plain conditional   w > 1: push harder' },
      { h: 'Negative prompt', f: 'replace ∅ with the negative prompt n:  ε̂ = ε_θ(x_t, n) + w · (ε_θ(x_t, c) − ε_θ(x_t, n))' },
      { h: 'Cost', f: 'cost ≈ steps × 2 denoiser calls (with and without prompt) + 1 VAE decode' },
    ],
    example: {
      intro: 'For one latent value: guess without prompt 0.20, with prompt 0.50, w = 7.',
      steps: ['Difference: 0.50 − 0.20 = 0.30.', 'Guided guess: 0.20 + 7 × 0.30 = <b>2.30</b>: far past the plain prompt guess.', 'With w = 1: 0.20 + 0.30 = 0.50, the plain prompt guess.', '30 steps with guidance = <b>60</b> denoiser calls per image.'],
    },
  },
  code: {
    scratch: { why: 'The guidance formula, the latent-space saving and the cost of steps, by hand.', src: `def guide(e_none, e_prompt, w):
    return e_none + w * (e_prompt - e_none)


for w in [0, 1, 3, 7]:
    print(f"w = {w}: guided noise guess {guide(0.20, 0.50, w):.2f}")

pixels, latent = 512 * 512 * 3, 64 * 64 * 4
print(f"latent is {pixels / latent:.0f}x smaller than the image")
for steps in [50, 30, 8, 1]:
    print(f"{steps:2d} steps with guidance: {2 * steps} denoiser calls per image")` },
    library: { why: 'Guidance on vectors in NumPy: the guided guess moves further along the prompt’s direction as w grows, and a negative prompt pushes away from what you do not want.', src: `import numpy as np

e_none = np.array([0.2, 0.1, -0.3])        # denoiser guess with no prompt
e_prompt = np.array([0.5, 0.4, -0.1])      # guess with "maroon silk saree"
e_negative = np.array([0.1, 0.3, -0.6])    # guess with "blurry, watermark"


def guide(base, cond, w):
    return base + w * (cond - base)


direction = (e_prompt - e_none) / np.linalg.norm(e_prompt - e_none)
for w in [0, 1, 3, 7]:
    g = guide(e_none, e_prompt, w)
    print(f"w = {w}: guess {np.round(g, 2)}, distance along the prompt direction {(g - e_none) @ direction:.2f}")
g_neg = guide(e_negative, e_prompt, 3)
print("with a negative prompt instead of 'no prompt':", np.round(g_neg, 2))` },
    prod: { colab: true, why: 'Text-conditioned diffusion with classifier-free guidance in PyTorch, on the two clusters. The label is dropped 20% of the time in training so one model learns both guesses. Then sample "maroon" with guidance 0, 1 and 3. The diffusers equivalent is printed at the end.', src: `${DIFFUSION}
import torch.nn.functional as F

NONE = 2                                            # label 2 means "no prompt"
net = torch.nn.Sequential(torch.nn.Linear(6, 128), torch.nn.SiLU(), torch.nn.Linear(128, 128), torch.nn.SiLU(), torch.nn.Linear(128, 2))
opt = torch.optim.Adam(net.parameters(), lr=2e-3)
predict_noise = lambda x, t, c: net(torch.cat([x, (t.float() / T)[:, None], F.one_hot(c, 3).float()], 1))

for step in range(3000):
    x0, label = real_points(256)
    t = torch.randint(0, T, (256,)); eps = torch.randn_like(x0)
    xt = alpha_bar[t].sqrt()[:, None] * x0 + (1 - alpha_bar[t]).sqrt()[:, None] * eps
    label = torch.where(torch.rand(256) < 0.2, torch.full_like(label, NONE), label)   # sometimes hide the prompt
    loss = ((predict_noise(xt, t, label) - eps) ** 2).mean()
    opt.zero_grad(); loss.backward(); opt.step()


@torch.no_grad()
def sample(n, cls, w):
    x = torch.randn(n, 2); c = torch.full((n,), cls); u = torch.full((n,), NONE)
    for t in reversed(range(T)):
        tt = torch.full((n,), t)
        e_none, e_prompt = predict_noise(x, tt, u), predict_noise(x, tt, c)
        e = e_none + w * (e_prompt - e_none)                       # classifier-free guidance
        x = (x - beta[t] / (1 - alpha_bar[t]).sqrt() * e) / (1 - beta[t]).sqrt()
        if t > 0:
            x = x + beta[t].sqrt() * torch.randn_like(x)
    return x


for w in [0, 1, 3]:
    s = sample(1000, 1, w)                                          # ask for "maroon" (class 1)
    print(f"guidance {w}: in the maroon half {(s[:, 0] > 0).float().mean():.0%}, on the maroon cluster {((s - CENTRES[1]).norm(dim=1) < 0.9).float().mean():.0%}")
print('diffusers in Colab: pipe = StableDiffusionXLPipeline.from_pretrained(...); '
      'pipe(prompt, negative_prompt="blurry, watermark", guidance_scale=6.0, num_inference_steps=30, generator=torch.Generator().manual_seed(7))')` },
  },
  industry: {
    when: ['Marketing images, lifestyle backgrounds, ad variations, concept art.', 'Editing: inpainting, outpainting, background replacement.'],
    baseline: 'A hosted image API or an open model through diffusers with guidance 5–7, 25–30 steps, fixed seeds, and human review before publishing.',
    tools: ['diffusers (Stable Diffusion XL, FLUX)', 'ControlNet and IP-Adapter to keep layout or product appearance', 'LoRA for a brand style'],
    tradeoffs: ['Higher guidance follows the prompt more closely but can look harsh.', 'More steps: better detail, more cost. Distilled models: very fast, slightly less control.'],
    failures: ['Generated products that differ from the real item.', 'Text in images coming out garbled.', 'Copying a living artist’s style or a brand’s logo; licence terms of the model.'],
    shopsense: 'ShopSense generates only backgrounds around the real saree photo, records prompt, seed, steps and guidance for every image, and rejects outputs where product pixels changed by more than a small threshold.',
    interview: [
      ['What is classifier-free guidance?', 'Combining conditional and unconditional noise predictions, ε_u + w(ε_c − ε_u), to strengthen the effect of the prompt; the model is trained with the prompt randomly dropped.'],
      ['Why latent diffusion?', 'Running the many denoising steps in a small VAE latent instead of full-resolution pixels makes generation far cheaper.'],
    ],
  },
  quiz: [
    { q: 'Guidance with e_none 0.2, e_prompt 0.5, w = 7 gives…', opts: ['0.5', '2.3', '3.5', '0.2'], a: 1, why: '0.2 + 7 × 0.3.' },
    { q: 'w = 0 means…', opts: ['Follow the prompt strongly', 'Ignore the prompt', 'No noise', 'One step'], a: 1, why: 'Only the unconditional guess.' },
    { q: 'The VAE decoder’s job here is…', opts: ['Encode the prompt', 'Turn the final latent into pixels', 'Predict noise', 'Choose the seed'], a: 1, why: 'Latent to image.' },
    { q: 'Why drop the prompt 20% of the time in training?', opts: ['Save time', 'So one model learns both guesses for guidance', 'Prevent overfitting only', 'Required by the VAE'], a: 1, why: 'Unconditional guess needed.' },
    { q: 'Safe use for product listings?', opts: ['Generate the whole saree', 'Keep the real product photo, generate only the background', 'Change colours to look nicer', 'Remove the border'], a: 1, why: 'Never invent the product.' },
  ],
  exercise: {
    task: ['Write <code>guide(e_none, e_prompt, w)</code> for lists, and <code>calls_per_image(steps, guidance=True)</code> (2 calls per step with guidance, 1 without).'],
    starter: `def guide(e_none, e_prompt, w):
    pass


def calls_per_image(steps, guidance=True):
    pass


print(guide([0.2], [0.5], 7), calls_per_image(30))`,
    check: `assert [round(v, 6) for v in guide([0.2, 0.0], [0.5, 1.0], 7)] == [2.3, 7.0]
assert guide([1.0], [3.0], 0) == [1.0]
assert calls_per_image(30) == 60 and calls_per_image(30, guidance=False) == 30`,
    solution: `def guide(e_none, e_prompt, w):
    return [u + w * (c - u) for u, c in zip(e_none, e_prompt)]


def calls_per_image(steps, guidance=True):
    return steps * (2 if guidance else 1)


print(guide([0.2], [0.5], 7), calls_per_image(30))`,
    hint: 'Apply the formula element by element.',
  },
};

// ===================================================================== P4.19
const l19 = {
  id: 'p4-19', title: 'Photos and text together: multimodal models', time: '40 minutes',
  sub: 'Multimodal models handle more than one kind of input. CLIP learns a shared space where a photo and a caption that match land close together, which powers image search, zero-shot labelling and text-to-image prompts. Vision-language models go further: they turn image patches into tokens an LLM can read, so it can describe or answer questions about a photo.',
  plain: 'Imagine a room where every photo and every caption has a seat. Training moves each photo next to its own caption and away from the others. Afterwards, a new photo of a green cotton saree sits right next to the words "green cotton saree", even if that photo was never seen before. Search, tagging and photo descriptions all come from sitting the right things together.',
  terms: [
    ['Modality', 'A kind of data: text, image, audio, video.'],
    ['Shared embedding space', 'One vector space where items of different modalities can be compared (P3.05).'],
    ['CLIP', 'A pair of encoders (image and text) trained so matching pairs have high cosine similarity.'],
    ['Contrastive loss (InfoNCE)', 'A loss that raises the similarity of true pairs and lowers it for all other pairs in a batch.'],
    ['Zero-shot classification', 'Labelling an image by comparing it with text prompts such as "a photo of a silk saree", with no extra training.'],
    ['Vision-language model (VLM)', 'An LLM that also takes image tokens as input, such as GPT-4o, Gemini, Claude, LLaVA or Qwen-VL.'],
  ],
  learn: ['Compute an image–text similarity matrix and the contrastive loss', 'Use a shared space for search and zero-shot labelling', 'Explain how a VLM feeds image patches to an LLM'],
  legend: [[DATA, 'text'], [SIGNAL, 'image'], [MODEL, 'encoder'], [GOOD, 'match']],
  steps: [
    {
      t: 'Two encoders, one space', b: ['An image encoder turns a photo into a vector; a text encoder turns a caption into a vector of the same size.', 'Both are trained together so a photo and its own caption point in the same direction.'],
      n: 'Amber: image side. Blue: text side.',
      s: { im: Tl('photo', 0, 0, { top: 1, c: 'amber', w: 2.0, d: 1.6, fs: 11 }), ie: B('image\nencoder', 3.2, 0, { c: 'violet', w: 2.0, d: 1.6, h: 0.9, fs: 10 }), tx: Tl('"green cotton\nsaree"', 0, 3.2, { top: 1, c: 'blue', w: 2.6, d: 1.6, fs: 11 }), te: B('text\nencoder', 3.2, 3.2, { c: 'violet', w: 2.0, d: 1.6, h: 0.9, fs: 10 }), sp: Tl('shared space:\nclose together', 6.8, 1.6, { top: 1, c: 'green', w: 2.8, d: 1.8, fs: 11 }) },
      l: { a: L('im', 'ie', { flow: 1 }), b: L('tx', 'te', { flow: 1 }), c: L('ie', 'sp', { flow: 1 }), d: L('te', 'sp', { flow: 1 }) },
    },
    {
      t: 'Contrastive training: match the diagonal', b: ['Take a batch of N photo–caption pairs and compute every photo-vs-caption similarity: an N × N grid. True pairs are on the diagonal.', 'The loss raises the diagonal and lowers everything else, in both directions (photo → caption and caption → photo).'],
      n: 'Green: true pairs. Grey: everything else.',
      clear: true,
      s: Object.fromEntries([0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => [`c${i}${j}`, Tl(i === j ? 'match' : '', j * 1.7, i * 1.7, { top: 1, c: i === j ? 'green' : 'slate', w: 1.5, d: 1.5, fs: 10 })]))),
    },
    {
      t: 'Zero-shot: label with words', b: ['To tag a new photo, compare it with prompts: "a photo of a green saree", "… maroon saree", "… blue saree". Softmax over similarities gives the label, with no task-specific training.', 'The same space powers search: type "maroon silk with gold border" and find matching photos.'],
      n: 'Bars: similarity of one new photo to three label prompts.',
      clear: true,
      s: mg(bars('z', [0.82, 0.21, 0.30].map((v) => v * 4), { x: 0, y: 0, dx: 0, dy: -1.6, w: 0.9, d: 0.9, c: 'slate', labels: ['green 0.82', 'maroon 0.21', 'blue 0.30'] }), { z0: { c: 'green' } }),
    },
    {
      t: 'VLMs: image patches as tokens', b: ['A vision-language model cuts the photo into patches, encodes them (often with a CLIP-style encoder), projects them to the LLM’s token size and puts them before the text.', 'The LLM then reads "image tokens + question" like any prompt: "Describe this saree’s border" or "Is there a watermark?".'],
      n: 'The LLM sees the photo as a few hundred extra tokens.',
      clear: true,
      s: { ph: Tl('photo →\npatches', 0, 0, { top: 1, c: 'amber', w: 2.4, d: 1.6, fs: 11 }), ve: B('vision\nencoder', 3.4, 0, { c: 'violet', w: 1.8, d: 1.6, h: 0.9, fs: 10 }), pj: Tl('image\ntokens', 6.2, 0, { top: 1, c: 'amber', w: 2.0, d: 1.4, fs: 11 }), q: Tl('question\ntokens', 6.2, 3.0, { top: 1, c: 'blue', w: 2.0, d: 1.4, fs: 11 }), llm: B('LLM', 9.2, 1.5, { c: 'violet', w: 1.8, d: 1.8, h: 1.1, fs: 10 }) },
      l: { a: L('ph', 've', { flow: 1 }), b: L('ve', 'pj', { flow: 1 }), c: L('pj', 'llm', { flow: 1 }), d: L('q', 'llm', { flow: 1 }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Similarity matrix', f: 'Sᵢⱼ = cos(imageᵢ, textⱼ) / τ        τ: temperature (P4.03), learned' },
      { h: 'Contrastive (InfoNCE) loss', f: 'L = ½ [ CE(rows of S, diagonal) + CE(columns of S, diagonal) ]\nCE for row i = −log ( e^{Sᵢᵢ} / Σⱼ e^{Sᵢⱼ} )' },
      { h: 'Zero-shot label', f: 'label = argmaxₖ cos(image, text("a photo of a {k} saree"))' },
    ],
    example: {
      intro: 'Two photos and two captions, τ = 0.1. Cosines: photo 1 with captions (0.8, 0.3); photo 2 with captions (0.2, 0.7).',
      steps: ['Scaled: row 1 (8, 3), row 2 (2, 7).', 'Row 1: e⁸ / (e⁸ + e³) = 1 / (1 + e⁻⁵) = 0.993, loss −ln 0.993 = <b>0.0067</b>.', 'Row 2: 1 / (1 + e⁻⁵) = 0.993, same loss. Columns give the same here.', 'Total loss ≈ <b>0.0067</b>: both pairs are well matched.'],
    },
  },
  code: {
    scratch: { why: 'Cosine similarity matrix, contrastive loss and zero-shot labels by hand for two photos and two captions.', src: `from math import exp, log, sqrt


def cos(a, b):
    return sum(x * y for x, y in zip(a, b)) / (sqrt(sum(x * x for x in a)) * sqrt(sum(y * y for y in b)))


photos = {"photo of green cotton": [0.9, 0.1, 0.2], "photo of maroon silk": [0.1, 0.8, 0.5]}
captions = {"green cotton saree": [0.8, 0.2, 0.1], "maroon silk saree": [0.2, 0.9, 0.4]}
tau = 0.1
S = [[cos(p, c) / tau for c in captions.values()] for p in photos.values()]
loss = 0
for i, row in enumerate(S):
    loss += -log(exp(row[i]) / sum(exp(v) for v in row))
    best = max(range(len(row)), key=lambda j: row[j])
    print(f"{list(photos)[i]:22s} -> '{list(captions)[best]}' (similarities {[round(v * tau, 2) for v in row]})")
print(f"contrastive loss (image -> text side): {loss / len(S):.4f}")` },
    library: { why: 'Contrastive training in NumPy: learn two linear projections that align 50 synthetic photo features with their caption features. Retrieval (photo → its own caption) goes from chance to almost perfect.', src: `import numpy as np

rng = np.random.default_rng(0)
n, k, d_img, d_txt, d = 50, 6, 20, 12, 8
concept = rng.normal(size=(n, k))                      # what each product really is
images = concept @ rng.normal(size=(k, d_img)) + 0.3 * rng.normal(size=(n, d_img))
texts = concept @ rng.normal(size=(k, d_txt)) + 0.3 * rng.normal(size=(n, d_txt))
Wi = rng.normal(size=(d_img, d)) * 0.1; Wt = rng.normal(size=(d_txt, d)) * 0.1


def retrieval():
    return np.mean((images @ Wi @ (texts @ Wt).T).argmax(1) == np.arange(n))


print(f"before training: photo finds its own caption {retrieval():.0%} (chance {1 / n:.0%})")
for step in range(3001):
    zi, zt = images @ Wi, texts @ Wt
    S = zi @ zt.T
    P = np.exp(S - S.max(1, keepdims=True)); P /= P.sum(1, keepdims=True)
    loss = -np.log(np.diag(P)).mean()
    G = (P - np.eye(n)) / n                            # gradient of the loss with respect to S
    Wi -= 0.01 * images.T @ (G @ zt); Wt -= 0.01 * texts.T @ (G.T @ zi)
    if step % 1000 == 0:
        print(f"step {step:4d}: loss {loss:.3f}, retrieval {retrieval():.0%}")` },
    prod: { colab: true, why: 'A small CLIP model built from its Hugging Face config, trained contrastively on synthetic coloured saree images and captions, then used for zero-shot labelling of new images. In Colab, load "openai/clip-vit-base-patch32" with from_pretrained and the same zero-shot code works on real photos.', src: `${QUIET}
import torch
from transformers import CLIPConfig, CLIPModel, CLIPTextConfig, CLIPVisionConfig

torch.manual_seed(0)
COLOURS = {"green": (0.1, 0.6, 0.2), "maroon": (0.5, 0.0, 0.1), "blue": (0.1, 0.2, 0.8)}
words = ["<s>", "</s>", "a", "photo", "of", "saree"] + list(COLOURS)
vocab = {w: i for i, w in enumerate(words)}
caption = lambda c: torch.tensor([vocab[w] for w in ["<s>", "a", "photo", "of", "a", c, "saree", "</s>"]])


def photo(c):                                       # a 32 x 32 "photo": colour + border stripes + noise
    x = torch.tensor(COLOURS[c]).view(3, 1, 1) * torch.ones(3, 32, 32) + 0.15 * torch.randn(3, 32, 32)
    x[:, :, ::6] *= 0.6
    return x


cfg = CLIPConfig(
    text_config=CLIPTextConfig(vocab_size=len(vocab), hidden_size=64, intermediate_size=128, num_hidden_layers=2, num_attention_heads=2,
                               max_position_embeddings=16, bos_token_id=0, eos_token_id=1, pad_token_id=1).to_dict(),
    vision_config=CLIPVisionConfig(hidden_size=64, intermediate_size=128, num_hidden_layers=2, num_attention_heads=2, image_size=32, patch_size=8).to_dict(),
    projection_dim=32)
model = CLIPModel(cfg)
print(f"CLIP from config: {model.num_parameters():,} parameters; each photo becomes {(32 // 8) ** 2} patches")
opt = torch.optim.AdamW(model.parameters(), lr=1e-3)
names = list(COLOURS)
for step in range(151):
    batch = [names[i] for i in torch.randperm(3).tolist()]
    out = model(input_ids=torch.stack([caption(c) for c in batch]), pixel_values=torch.stack([photo(c) for c in batch]), return_loss=True)
    opt.zero_grad(); out.loss.backward(); opt.step()
    if step % 50 == 0:
        print(f"step {step:3d}: contrastive loss {out.loss.item():.3f}")

model.eval(); prompts = torch.stack([caption(c) for c in names]); right = 0
with torch.no_grad():
    for i in range(60):                              # 60 brand-new photos
        c = names[i % 3]
        probs = model(input_ids=prompts, pixel_values=photo(c)[None]).logits_per_image.softmax(-1)[0]
        right += names[int(probs.argmax())] == c
print(f"zero-shot labels correct on new photos: {right}/60")` },
  },
  industry: {
    when: ['Image search by text, duplicate and near-duplicate photo detection, auto-tagging.', 'Describing or checking photos: alt text, attribute extraction, policy checks.', 'Conditioning image generators on text.'],
    baseline: 'A pretrained CLIP or SigLIP model for search and tags; a hosted or open VLM for descriptions and questions about images, with structured output (P5.05).',
    tools: ['CLIP, SigLIP, OpenCLIP', 'VLMs: GPT-4o, Gemini, Claude, LLaVA, Qwen-VL', 'Vector databases for image search (P5.08)'],
    tradeoffs: ['CLIP is fast and cheap but only matches; VLMs reason and describe but cost more per image.', 'Zero-shot works well for common concepts; local ones (kasavu, ikat, Kanchipuram borders) may need fine-tuning.'],
    failures: ['VLMs confidently describing details that are not in the photo (hallucination).', 'Bias from web training data in tags.', 'Trusting colour names from photos taken in poor light.'],
    shopsense: 'ShopSense uses a CLIP-style model to suggest colour and pattern tags when a seller uploads a photo, and a VLM to draft attribute fields such as border type. Both are suggestions the seller confirms; they also feed the description model as facts only after confirmation.',
    interview: [
      ['How is CLIP trained?', 'With a symmetric contrastive loss over a batch of image–text pairs, maximising cosine similarity of true pairs and minimising it for mismatched pairs.'],
      ['How does a VLM take an image?', 'A vision encoder turns patches into embeddings, a projector maps them to the LLM’s embedding size, and they are inserted as tokens before the text.'],
    ],
  },
  quiz: [
    { q: 'In the similarity matrix, true pairs lie…', opts: ['In the first row', 'On the diagonal', 'In the last column', 'Everywhere'], a: 1, why: 'Pair i with caption i.' },
    { q: 'Zero-shot classification means…', opts: ['No images needed', 'Labelling with text prompts and no task training', 'Training from zero', 'Random labels'], a: 1, why: 'Compare with label prompts.' },
    { q: 'A VLM reads an image as…', opts: ['Pixels in the prompt text', 'Extra tokens from image patches', 'A file path', 'A caption only'], a: 1, why: 'Patch tokens.' },
    { q: 'Scaled similarities 8 and 3 in one row give probability for the true pair ≈', opts: ['0.73', '0.993', '0.5', '0.27'], a: 1, why: '1/(1+e⁻⁵).' },
    { q: 'Tags suggested by a vision model should…', opts: ['Go straight into the description', 'Be confirmed by the seller first', 'Be ignored', 'Replace the title'], a: 1, why: 'Models can be wrong.' },
  ],
  exercise: {
    task: ['Write <code>cosine(a, b)</code> and <code>zero_shot(image_vec, label_vecs)</code> returning the label (dict key) with the highest cosine similarity.'],
    starter: `from math import sqrt


def cosine(a, b):
    pass


def zero_shot(image_vec, label_vecs):
    pass


print(zero_shot([0.9, 0.1, 0.2], {"green": [0.8, 0.2, 0.1], "maroon": [0.2, 0.9, 0.4]}))`,
    check: `assert abs(cosine([1, 0], [0, 1])) < 1e-12 and abs(cosine([1, 1], [2, 2]) - 1) < 1e-12
assert zero_shot([0.9, 0.1, 0.2], {"green": [0.8, 0.2, 0.1], "maroon": [0.2, 0.9, 0.4]}) == "green"
assert zero_shot([0.1, 0.8, 0.5], {"green": [0.8, 0.2, 0.1], "maroon": [0.2, 0.9, 0.4]}) == "maroon"`,
    solution: `from math import sqrt


def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    return dot / (sqrt(sum(x * x for x in a)) * sqrt(sum(y * y for y in b)))


def zero_shot(image_vec, label_vecs):
    return max(label_vecs, key=lambda k: cosine(image_vec, label_vecs[k]))


print(zero_shot([0.9, 0.1, 0.2], {"green": [0.8, 0.2, 0.1], "maroon": [0.2, 0.9, 0.4]}))`,
    hint: 'max over the dict keys with a key function.',
  },
};

// ===================================================================== P4.20
const l20 = {
  id: 'p4-20', title: 'Is it good? Evaluating generated output', time: '45 minutes',
  sub: 'Generated text and images have no single right answer, so "accuracy" does not work. Teams combine checks: facts against the input, overlap with good references, variety, an LLM judge with a clear rubric, image metrics like FID, and real human review. Together they become a gate that every model change must pass.',
  plain: 'To judge a description you ask several questions: Is every fact true? Does it sound like the shop? Is it different from the last fifty? Would a shopper find it useful? No single score answers all of these, so you use a small set of checks, some automatic and some by people, and a new model only goes live if it does at least as well on all of them.',
  terms: [
    ['Reference-based metric', 'Compares output with a human-written reference, for example ROUGE (word overlap).'],
    ['Fact precision', 'The share of claims in the output that are supported by the input facts.'],
    ['Distinct-n', 'The share of unique n-word sequences across many outputs: a measure of variety.'],
    ['LLM-as-judge', 'Using a strong model with a written rubric to score or compare outputs.'],
    ['Position bias', 'A judge preferring whichever answer is shown first; checked by swapping the order.'],
    ['FID', 'Fréchet Inception Distance: compares feature statistics of real and generated images; lower is better.'],
    ['Evaluation gate', 'A fixed test set and thresholds that a new model or prompt must meet before release.'],
  ],
  learn: ['Compute fact precision, ROUGE-1 and distinct-2 for generated descriptions', 'Design an LLM-as-judge rubric and check it for position bias', 'Combine metrics into a release gate, and know when humans must decide'],
  legend: [[GOOD, 'pass'], [BAD, 'fail'], [SIGNAL, 'score'], [MODEL, 'judge']],
  steps: [
    {
      t: 'No single right answer', b: ['"Soft breathable cotton for long days" and "Easy-care cotton you can wear all day" are both good descriptions of the same saree. Word-matching one reference would mark the second as poor.', 'So evaluation uses several checks, each answering one question.'],
      n: 'Two good answers, very little word overlap.',
      s: { a: Tl('"Soft, breathable,\nfor long days"', 0, 0, { top: 1, c: 'green', w: 4.2, d: 1.8, fs: 11 }), b2: Tl('"Easy-care, wear\nit all day"', 0, 2.8, { top: 1, c: 'green', w: 4.2, d: 1.8, fs: 11 }), q: Tl('both good', 5.4, 1.4, { top: 1, c: 'amber', w: 2.2, d: 1.4, fs: 11 }) },
    },
    {
      t: 'Automatic checks', b: ['<b>Fact precision:</b> every fabric, length or care claim must appear in the listing facts. <b>Variety:</b> distinct-2 across 100 drafts shows whether they all sound alike. <b>Overlap:</b> ROUGE against seller-written references, used only as a rough signal.', 'These run in seconds on every change.'],
      n: 'Bars: example scores for one model version.',
      clear: true,
      s: mg(bars('m', [0.98, 0.71, 0.34].map((v) => v * 4), { x: 0, y: 0, dx: 0, dy: -1.6, w: 0.9, d: 0.9, c: 'green', labels: ['fact precision 0.98', 'distinct-2 0.71', 'ROUGE-1 0.34'] }), { m2: { c: 'amber' } }),
    },
    {
      t: 'An LLM judge with a rubric', b: ['A strong model compares two drafts against a written rubric: facts only, warm shop voice, useful to a shopper, under 70 words. It explains, then picks.', 'Check its biases: show each pair in both orders and keep only consistent verdicts; compare it with human labels on a sample.'],
      n: 'Swap the order: a fair judge gives the same answer.',
      clear: true,
      s: { r: Tl('rubric', 0, 0, { top: 1, c: 'blue', w: 2.0, d: 1.4, fs: 11 }), j: B('LLM judge', 3.2, 1.4, { c: 'violet', w: 2.2, d: 1.6, h: 1.0, fs: 10 }), ab: Tl('A then B', 0, 2.8, { top: 1, c: 'slate', w: 2.0, d: 1.4, fs: 11 }), ba: Tl('B then A', 0, 5.0, { top: 1, c: 'slate', w: 2.0, d: 1.4, fs: 11 }), v: Tl('same winner?\nkeep it', 6.8, 1.4, { top: 1, c: 'green', w: 2.6, d: 1.6, fs: 11 }) },
      l: { a: L('r', 'j', { flow: 1 }), b: L('ab', 'j', { flow: 1 }), c: L('ba', 'j', { flow: 1 }), d: L('j', 'v', { flow: 1, c: 'green' }) },
    },
    {
      t: 'A gate for every release', b: ['A fixed test set of 500 listings, never trained on. A new model ships only if fact precision ≥ 0.98, judge win-rate vs the current model ≥ 50%, distinct-2 does not drop, cost per draft stays in budget, and a weekly human sample of 50 drafts is approved.', 'For images: FID or CLIP score as a trend, plus human review of every published photo.'],
      n: 'Green: all checks pass, so the change can ship.',
      clear: true,
      s: mg(row('g', ['facts ≥ 0.98', 'judge win ≥ 50%', 'variety kept', 'cost in budget', 'human sample OK'], { x: 0, y: 0, dx: 0, dy: 1.9, c: 'green', w: 3.2, d: 1.4, top: 1, fs: 11 }), { ship: Tl('ship', 4.8, 3.8, { top: 1, c: 'green', w: 1.8, d: 1.4, fs: 12 }) }),
    },
  ],
  math: {
    blocks: [
      { h: 'Fact precision', f: 'precision = supported claims / all claims        (target close to 1)' },
      { h: 'ROUGE-1 F1', f: 'P = overlap / words in output,  R = overlap / words in reference,  F1 = 2PR / (P + R)' },
      { h: 'Distinct-2', f: 'distinct-2 = unique word pairs / total word pairs, across all outputs' },
      { h: 'FID', f: 'FID = ‖μ_r − μ_g‖² + Tr(Σ_r + Σ_g − 2 (Σ_r Σ_g)^{½})        on image features' },
    ],
    example: {
      intro: 'Output "soft cotton saree for daily wear" (6 words); reference "soft breathable cotton saree for long days" (7 words).',
      steps: ['Shared words: soft, cotton, saree, for = 4.', 'P = 4/6 = 0.667, R = 4/7 = 0.571, ROUGE-1 F1 = 2 × 0.667 × 0.571 / 1.238 = <b>0.615</b>.', 'Claims: "cotton" (in facts), "daily wear" (not a fact claim). Fact precision = 1/1 = <b>1.0</b>.', 'Judge picks A in both orders: keep. Picks A, then B after swapping: position bias, discard.'],
    },
  },
  code: {
    scratch: { why: 'Fact precision, ROUGE-1 and distinct-2 by hand.', src: `FACT_WORDS = {"cotton", "silk", "linen", "georgette", "5.5", "6", "zari", "handloom", "printed"}


def fact_precision(text, facts):
    claims = FACT_WORDS & set(text.lower().split())
    return 1.0 if not claims else len(claims & set(facts.lower().split())) / len(claims)


def rouge1(out, ref):
    o, r = out.lower().split(), ref.lower().split()
    overlap = sum(min(o.count(w), r.count(w)) for w in set(o))
    p, rec = overlap / len(o), overlap / len(r)
    return 0 if overlap == 0 else 2 * p * rec / (p + rec)


def distinct2(texts):
    pairs = [tuple(t.split()[i:i + 2]) for t in texts for i in range(len(t.split()) - 1)]
    return len(set(pairs)) / len(pairs)


facts = "green cotton saree 5.5 m woven border"
print("fact precision:", fact_precision("soft cotton saree for daily wear", facts), fact_precision("pure silk saree with zari", facts))
print("ROUGE-1:", round(rouge1("soft cotton saree for daily wear", "soft breathable cotton saree for long days"), 3))
same = ["an elegant and timeless saree"] * 5
varied = ["soft cotton for long days", "rich silk with zari", "light linen for summer", "easy care printed cotton", "classic kasavu border"]
print("distinct-2 generic:", round(distinct2(same), 2), "| varied:", round(distinct2(varied), 2))` },
    library: { why: 'FID in NumPy: compare the mean and covariance of "real" and "generated" image features. A generator that copies the real distribution scores near 0; one that drifts or loses variety scores higher.', src: `import numpy as np

rng = np.random.default_rng(0)


def fid(a, b):
    mu_a, mu_b = a.mean(0), b.mean(0)
    ca, cb = np.cov(a, rowvar=False), np.cov(b, rowvar=False)
    eig = np.linalg.eigvals(ca @ cb)
    tr_sqrt = np.sqrt(np.clip(eig.real, 0, None)).sum()          # trace of (ca cb)^(1/2)
    return float(((mu_a - mu_b) ** 2).sum() + np.trace(ca) + np.trace(cb) - 2 * tr_sqrt)


d = 16
real = rng.normal(0, 1, size=(2000, d))
tests = {"same distribution": rng.normal(0, 1, size=(2000, d)),
         "shifted colours (mean +0.5)": rng.normal(0.5, 1, size=(2000, d)),
         "low variety (spread 0.3)": rng.normal(0, 0.3, size=(2000, d)),
         "mode collapse (one image)": np.tile(rng.normal(0, 1, size=(1, d)), (2000, 1)) + 0.01 * rng.normal(size=(2000, d))}
for name, gen in tests.items():
    print(f"{name:30s} FID {fid(real, gen):6.2f}")` },
    prod: { why: 'A small evaluation harness for description drafts: fact precision, length, distinct-2, a rubric judge (a simple rule-based stand-in for an LLM judge) checked in both orders, and a release gate comparing a new model with the current one.', src: `import itertools

FACT_WORDS = {"cotton", "silk", "linen", "georgette", "zari", "handloom", "printed", "kasavu"}
GENERIC = {"elegant", "timeless", "stunning", "perfect", "every"}
listings = [("green cotton saree woven border", "Soft breathable cotton for long days, with a neat woven border."),
            ("maroon silk saree zari", "Rich maroon silk with real zari, made for festival evenings."),
            ("blue linen saree", "Light blue linen that stays cool through summer afternoons."),
            ("white cotton saree kasavu border", "Classic white cotton with a kasavu border for Onam mornings.")]
current = ["An elegant and timeless saree, perfect for every occasion."] * 3 + ["Pure silk saree with a kasavu border, stunning."]
new = [ref for _, ref in listings[:3]] + ["Classic white cotton with a kasavu border for Onam."]


def fact_precision(text, facts):
    claims = FACT_WORDS & set(text.lower().replace(",", "").replace(".", "").split())
    return 1.0 if not claims else len(claims & set(facts.split())) / len(claims)


def distinct2(texts):
    pairs = [tuple(t.lower().split()[i:i + 2]) for t in texts for i in range(len(t.split()) - 1)]
    return len(set(pairs)) / len(pairs)


def judge(first, second, facts):                    # stand-in for an LLM judge with a rubric
    def score(t):
        words = set(t.lower().replace(",", "").replace(".", "").split())
        return 2 * fact_precision(t, facts) + len(words & set(facts.split())) - len(words & GENERIC) - 0.1 * max(0, len(t.split()) - 70)
    return "first" if score(first) >= score(second) else "second"


def report(name, drafts):
    fp = sum(fact_precision(d, f) for (f, _), d in zip(listings, drafts)) / len(drafts)
    print(f"{name:8s} fact precision {fp:.2f} | distinct-2 {distinct2(drafts):.2f} | avg words {sum(len(d.split()) for d in drafts) / len(drafts):.1f}")
    return fp, distinct2(drafts)


fp_cur, d2_cur = report("current", current)
fp_new, d2_new = report("new", new)
wins = consistent = 0
for (facts, _), a, b in zip(listings, new, current):
    v1, v2 = judge(a, b, facts), judge(b, a, facts)        # same pair, both orders
    if (v1 == "first") == (v2 == "second"):
        consistent += 1; wins += v1 == "first"
print(f"judge: consistent on {consistent}/{len(listings)} pairs, new model wins {wins}/{consistent}")
gate = {"facts >= 0.98": fp_new >= 0.98, "variety not lower": d2_new >= d2_cur, "judge win-rate >= 50%": consistent and wins / consistent >= 0.5}
for check, ok in gate.items():
    print(f"  {'PASS' if ok else 'FAIL'}  {check}")
print("decision:", "ship after the human sample review" if all(gate.values()) else "do not ship")` },
  },
  industry: {
    when: ['Every change to a model, prompt, retrieval setup or decoding settings.', 'Choosing between models or vendors.', 'Monitoring quality in production (Phase 6).'],
    baseline: 'A frozen test set of real inputs, three to five automatic metrics tied to real risks, an LLM judge validated against human labels, and a regular human sample.',
    tools: ['Custom checks in Python', 'LLM-as-judge with rubrics (OpenAI evals, promptfoo, Ragas, DeepEval)', 'torchmetrics FID and CLIP score', 'Annotation tools for human review'],
    tradeoffs: ['Automatic metrics are cheap and fast but narrow; human review is reliable but slow and costly.', 'LLM judges scale well but have biases (position, length, their own style).'],
    failures: ['Optimising a single metric (for example ROUGE) until outputs get worse for people.', 'Testing on examples that were in training or prompt examples.', 'Trusting an unvalidated LLM judge.', 'No variety check: every draft converges to the same safe sentence.'],
    shopsense: 'Every ShopSense description change runs a 500-listing gate in CI: fact precision, banned-claim check, distinct-2, cost per draft and a pairwise LLM judge in both orders. A weekly sample of 50 published drafts is reviewed by Meena’s team, and its results recalibrate the judge.',
    interview: [
      ['How would you evaluate an LLM that writes product descriptions?', 'A frozen test set; fact precision against the input; banned-claim and length checks; diversity; a pairwise LLM judge with a rubric checked for position bias; cost and latency; and periodic human review.'],
      ['What is FID?', 'The Fréchet distance between Gaussian fits of feature embeddings of real and generated images; it rises with both quality drift and lost variety.'],
    ],
  },
  quiz: [
    { q: 'ROUGE-1 with P = 0.667 and R = 0.571 is about…', opts: ['0.62', '0.38', '1.24', '0.57'], a: 0, why: '2PR / (P + R).' },
    { q: 'Five identical drafts give distinct-2…', opts: ['High', 'Low', 'Exactly 1', 'Undefined'], a: 1, why: 'Few unique pairs.' },
    { q: 'A judge picks A, then B after swapping order. This shows…', opts: ['A is better', 'Position bias; discard the verdict', 'B is better', 'Length bias'], a: 1, why: 'Inconsistent.' },
    { q: 'Mode collapse in an image generator makes FID…', opts: ['Lower', 'Higher', 'Zero', 'Unchanged'], a: 1, why: 'Covariance mismatch.' },
    { q: 'Which belongs in a release gate for descriptions?', opts: ['Only ROUGE', 'Fact precision, variety, judge win-rate, cost and human sample', 'Only human review', 'Training loss'], a: 1, why: 'Several checks.' },
  ],
  exercise: {
    task: ['Write <code>rouge1(out, ref)</code> (F1 of word overlap, counting repeats with min) and <code>distinct2(texts)</code>.'],
    starter: `def rouge1(out, ref):
    pass


def distinct2(texts):
    pass


print(round(rouge1("soft cotton saree for daily wear", "soft breathable cotton saree for long days"), 3), distinct2(["a b c", "a b d"]))`,
    check: `assert abs(rouge1("soft cotton saree for daily wear", "soft breathable cotton saree for long days") - 2 * (4 / 6) * (4 / 7) / (4 / 6 + 4 / 7)) < 1e-12
assert rouge1("a b", "c d") == 0 and rouge1("a b", "a b") == 1
assert distinct2(["a b c", "a b d"]) == 3 / 4`,
    solution: `def rouge1(out, ref):
    o, r = out.lower().split(), ref.lower().split()
    overlap = sum(min(o.count(w), r.count(w)) for w in set(o))
    if overlap == 0:
        return 0
    p, rec = overlap / len(o), overlap / len(r)
    return 2 * p * rec / (p + rec)


def distinct2(texts):
    pairs = [tuple(t.split()[i:i + 2]) for t in texts for i in range(len(t.split()) - 1)]
    return len(set(pairs)) / len(pairs)


print(round(rouge1("soft cotton saree for daily wear", "soft breathable cotton saree for long days"), 3), distinct2(["a b c", "a b d"]))`,
    hint: 'Overlap counts each word at most as often as it appears in both texts.',
  },
};

export default [l15, l16, l17, l18, l19, l20];
