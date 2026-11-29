import { B, Tl, O, T, L, row, bars, mg } from '../kit.js';

const DATA = '#c4cdfb', GOOD = '#c1e4b1', BAD = '#ffc4b1', SIGNAL = '#fddf98', MODEL = '#d9cafb';

// ===================================================================== G.01
const g01 = {
  id: 'g-01', title: 'How a computer rolls dice: distributions and sampling', time: '30 minutes',
  sub: 'A generative model never "knows" the next word. It holds a list of chances for every possible word and makes a weighted lucky draw. This lesson is about those chances and those draws.',
  plain: 'Imagine a jar with 60 saree chits, 25 fabric chits and 15 border chits. Shake it and pick one without looking: "saree" comes out most often, but not always. A language model works the same way. Its jar is a list of chances for every word, and every time it writes, it picks one chit.',
  terms: [
    ['Probability', 'How likely something is, from 0 (never) to 1 (always).'],
    ['Probability distribution', 'A list of chances for every possible outcome that adds up to 1.'],
    ['Sampling', 'Picking an outcome at random according to its chance, like drawing a chit from a jar.'],
    ['Cumulative sum', 'Running total of chances: 0.6, 0.85, 1.0. Used to turn one random number into a choice.'],
    ['Random seed', 'A starting number for the random generator, so the same draws can be repeated.'],
  ],
  learn: ['Read a probability distribution over next words', 'Sample from it by hand with a random number and a cumulative sum', 'Explain why repeated sampling gives different but sensible results'],
  legend: [[SIGNAL, 'chance'], [DATA, 'word'], [GOOD, 'picked'], [MODEL, 'random number']],
  steps: [
    {
      t: 'A jar of chances', b: ['After "soft silk", the next word could be saree (60%), fabric (25%) or border (15%). These chances add up to 100%.', 'A list like this, covering every outcome and adding to 1, is a <b>probability distribution</b>.'],
      n: 'Bar height: chance of each next word.',
      s: mg(bars('p', [1.8, 0.75, 0.45], { x: 0, y: 0, dx: 0, dy: -1.6, w: 0.9, d: 0.9, c: 'amber', labels: ['saree 60%', 'fabric 25%', 'border 15%'] }), {}),
    },
    {
      t: 'Line the chances up', b: ['Put the chances end to end on a ruler from 0 to 1: saree covers 0 to 0.60, fabric 0.60 to 0.85, border 0.85 to 1.', 'These running totals are the <b>cumulative sum</b>.'],
      n: 'Each slab’s length is its chance.',
      clear: true,
      s: { a: Tl('saree\n0 – 0.60', 0, 0, { top: 1, c: 'amber', w: 4.2, d: 1.5, fs: 11 }), b: Tl('fabric\n0.60 – 0.85', 4.0, 0, { top: 1, c: 'blue', w: 1.8, d: 1.5, fs: 10 }), c: Tl('border\n0.85 – 1', 6.0, 0, { top: 1, c: 'violet', w: 1.6, d: 1.5, fs: 10 }) },
    },
    {
      t: 'One random number picks the word', b: ['The computer draws a random number between 0 and 1, say 0.72. It lands in the fabric slab, so the next word is <b>fabric</b>.', 'Draw 0.31 and you get saree; draw 0.93 and you get border.'],
      n: 'The pin shows where the random number 0.72 lands.',
      s: { pin: O(4.0, 2.2, { r: 0.35, c: 'coral', sub: '0.72' }), b: { hl: 1, c: 'green' } },
      l: { a: L('pin', 'b', { flow: 1, c: 'coral' }) },
    },
    {
      t: 'Many draws match the chances', b: ['Draw 1,000 times and count: about 600 saree, 250 fabric, 150 border. Any single draw is a surprise; the totals follow the chances.', 'This is why the same prompt can give different sentences, all of them sensible.'],
      n: 'Counts from 1,000 draws, close to 60 / 25 / 15.',
      clear: true,
      s: mg(bars('n', [1.81, 0.74, 0.45], { x: 0, y: 0, dx: 0, dy: -1.6, w: 0.9, d: 0.9, c: 'green', labels: ['603', '247', '150'] }), {}),
    },
  ],
  math: {
    blocks: [
      { h: 'A distribution', f: 'p₁ + p₂ + … + pₙ = 1,   every pᵢ ≥ 0' },
      { h: 'Sampling with a cumulative sum', f: 'c_k = p₁ + … + p_k\ndraw u ~ Uniform(0, 1)\npick the first k with u < c_k' },
      { h: 'Expected counts', f: 'in N draws, outcome i appears about N · pᵢ times' },
    ],
    example: {
      intro: 'Chances: saree 0.60, fabric 0.25, border 0.15. Random numbers 0.31, 0.72, 0.93.',
      steps: ['Cumulative sums: 0.60, 0.85, 1.00.', '0.31 < 0.60 → <b>saree</b>.', '0.60 ≤ 0.72 < 0.85 → <b>fabric</b>.', '0.93 ≥ 0.85 → <b>border</b>. In 1,000 draws expect about 600, 250 and 150.'],
    },
  },
  code: {
    scratch: { why: 'Sampling by hand with a cumulative sum.', src: `import random

words = ["saree", "fabric", "border"]
chances = [0.60, 0.25, 0.15]


def sample(u):
    total = 0.0
    for word, p in zip(words, chances):
        total += p
        if u < total:
            return word
    return words[-1]


for u in [0.31, 0.72, 0.93]:
    print(f"random number {u} -> {sample(u)}")
random.seed(0)
counts = {w: 0 for w in words}
for _ in range(1000):
    counts[sample(random.random())] += 1
print("1,000 draws:", counts)` },
    library: { why: 'The same with NumPy: one line to sample, and a check that counts match the chances.', src: `import numpy as np

rng = np.random.default_rng(0)
words = np.array(["saree", "fabric", "border"])
p = np.array([0.60, 0.25, 0.15])
draws = rng.choice(words, size=10_000, p=p)
values, counts = np.unique(draws, return_counts=True)
for w, c in zip(values, counts):
    print(f"{w:7s} {c / len(draws):.3f}  (chance {p[list(words).index(w)]:.2f})")
print("same seed, same draws:", list(np.random.default_rng(7).choice(words, 5, p=p)) == list(np.random.default_rng(7).choice(words, 5, p=p)))` },
    prod: { why: 'Generating short phrases by sampling word after word, with a fixed seed so results can be reproduced.', src: `import numpy as np

next_word = {
    "<start>": {"soft": 0.5, "rich": 0.3, "light": 0.2},
    "soft": {"silk": 0.7, "cotton": 0.3}, "rich": {"silk": 0.8, "maroon": 0.2}, "light": {"cotton": 0.6, "pink": 0.4},
    "silk": {"saree": 0.8, "dupatta": 0.2}, "cotton": {"saree": 0.6, "kurta": 0.4}, "maroon": {"saree": 1.0}, "pink": {"saree": 1.0},
}


def generate(rng):
    word, out = "<start>", []
    while word in next_word:
        options = next_word[word]
        word = rng.choice(list(options), p=list(options.values()))
        out.append(str(word))
    return " ".join(out)


rng = np.random.default_rng(42)
for _ in range(5):
    print(generate(rng))
print("seed 42 again ->", generate(np.random.default_rng(42)))` },
  },
  industry: {
    when: ['Every time a generative model writes a word or paints a pixel.', 'Simulations, A/B test planning and data augmentation.'],
    baseline: 'Fix the random seed in experiments so results can be repeated; vary it to check results are not luck.',
    tools: ['numpy.random.Generator', 'torch.multinomial', 'Generation settings in LLM APIs (seed, temperature)'],
    tradeoffs: ['Sampling gives variety; always taking the top choice gives repeatable but dull output (P4.03–P4.04).'],
    failures: ['Chances that do not add to 1 because of a bug.', 'Reporting one lucky run as the result.', 'Forgetting to set a seed, so nobody can reproduce a bug.'],
    shopsense: 'ShopSense generates three draft descriptions per listing by sampling with different seeds, and lets the seller pick one.',
    interview: [
      ['How do you sample from a discrete distribution?', 'Draw a uniform random number and pick the first outcome whose cumulative probability exceeds it.'],
      ['Why set a random seed?', 'So experiments and bugs can be reproduced exactly.'],
    ],
  },
  quiz: [
    { q: 'A distribution’s chances must add up to…', opts: ['0', '1', '100 words', 'Any number'], a: 1, why: 'Every outcome is covered.' },
    { q: 'Chances 0.60, 0.25, 0.15 and random number 0.72 picks…', opts: ['saree', 'fabric', 'border', 'nothing'], a: 1, why: '0.60 ≤ 0.72 < 0.85.' },
    { q: 'In 1,000 draws, about how many "border"?', opts: ['15', '150', '600', '1,000'], a: 1, why: '1,000 × 0.15.' },
    { q: 'Why can the same prompt give different sentences?', opts: ['A bug', 'Each word is sampled at random by its chance', 'The model forgets', 'The internet changes'], a: 1, why: 'Sampling.' },
    { q: 'A random seed lets you…', opts: ['Make the model smarter', 'Repeat the same draws', 'Remove randomness forever', 'Add words'], a: 1, why: 'Reproducibility.' },
  ],
  exercise: {
    task: ['Write <code>sample(words, chances, u)</code> that returns the word chosen by random number <code>u</code> (0 ≤ u < 1) using a cumulative sum.'],
    starter: `def sample(words, chances, u):
    pass


print(sample(["saree", "fabric", "border"], [0.6, 0.25, 0.15], 0.72))`,
    check: `w, p = ["saree", "fabric", "border"], [0.6, 0.25, 0.15]
assert sample(w, p, 0.31) == "saree" and sample(w, p, 0.72) == "fabric" and sample(w, p, 0.93) == "border"
assert sample(w, p, 0.0) == "saree"`,
    solution: `def sample(words, chances, u):
    total = 0.0
    for word, p in zip(words, chances):
        total += p
        if u < total:
            return word
    return words[-1]


print(sample(["saree", "fabric", "border"], [0.6, 0.25, 0.15], 0.72))`,
    hint: 'Keep a running total and return the first word where u is below it.',
  },
};

// ===================================================================== G.02
const g02 = {
  id: 'g-02', title: 'Noise and the bell curve: the normal distribution', time: '30 minutes',
  sub: 'Image generators start from pure random noise, and VAEs describe images with a "middle" and a "spread". Both rest on the bell-shaped normal distribution.',
  plain: 'Measure the length of 1,000 sarees from one loom: most are close to 5.5 metres, a few a little longer or shorter, almost none far off. Plot the counts and you get a bell shape. Random "noise" in images works the same way: small wobbles are common, big ones are rare.',
  terms: [
    ['Normal distribution', 'A bell-shaped spread of values around a middle value. Also called Gaussian.'],
    ['Mean (μ)', 'The middle of the bell: the average value.'],
    ['Standard deviation (σ)', 'How wide the bell is: a typical distance from the mean.'],
    ['Noise', 'Small random changes added to data, usually drawn from a normal distribution.'],
    ['Standard normal', 'The normal distribution with mean 0 and standard deviation 1.'],
  ],
  learn: ['Describe a normal distribution by its mean and standard deviation', 'Use the 68–95–99.7 rule', 'Add noise to data and rescale standard normal samples'],
  legend: [[SIGNAL, 'count'], [DATA, 'value'], [GOOD, 'within 1σ'], [BAD, 'far from the middle']],
  steps: [
    {
      t: 'Most values sit near the middle', b: ['Lengths of 1,000 sarees: most within a few centimetres of 5.5 m, fewer further away. The counts form a bell.', 'The middle is the <b>mean</b>; the width is the <b>standard deviation</b>.'],
      n: 'Bars: how many sarees fall at each length.',
      s: mg(bars('h', [0.1, 0.5, 1.4, 2.4, 1.4, 0.5, 0.1], { x: 0, y: 0, dx: 0, dy: -1.0, w: 0.7, d: 0.7, c: 'amber', labels: ['5.35', '', '', '5.50', '', '', '5.65'] }), { h3: { c: 'green' } }),
    },
    {
      t: 'The 68–95–99.7 rule', b: ['About 68% of values lie within 1 standard deviation of the mean, 95% within 2, and 99.7% within 3.', 'With mean 5.5 m and σ = 0.05 m: 68% of sarees are between 5.45 and 5.55 m.'],
      n: 'Green: within one standard deviation. Coral: rare values far from the middle.',
      s: { h2: { c: 'green' }, h4: { c: 'green' }, h0: { c: 'coral' }, h6: { c: 'coral' } },
    },
    {
      t: 'Noise is bell-shaped wobble', b: ['Add a small normal random number to every pixel of a photo and it looks grainy. Add bigger noise and the picture disappears into static.', 'Diffusion models (P4.17) learn to run this backwards: from static to a picture.'],
      n: 'Left to right: more noise added.',
      clear: true,
      s: mg(row('n', ['clear photo', 'a little noise', 'lots of noise', 'pure noise'], { x: 0, y: 0, dx: 2.6, c: 'blue', w: 2.2, d: 1.8, top: 1, fs: 10.5 }), { n1: { c: 'violet' }, n2: { c: 'amber' }, n3: { c: 'slate' } }),
    },
    {
      t: 'Any bell from the standard one', b: ['Draw z from the standard normal (mean 0, σ 1). Then x = μ + σ · z has mean μ and spread σ.', 'VAEs use exactly this trick to sample (P4.15).'],
      n: 'Scale by σ, then shift by μ.',
      clear: true,
      s: { z: Tl('z ~ N(0, 1)', 0, 0, { top: 1, c: 'slate', w: 2.4, d: 1.5, fs: 11 }), op: B('× σ, + μ', 3.6, 0, { c: 'violet', w: 1.8, d: 1.4, h: 0.6, fs: 11 }), x: Tl('x ~ N(μ, σ²)', 7.0, 0, { top: 1, c: 'green', w: 2.4, d: 1.5, fs: 11 }) },
      l: { a: L('z', 'op', { flow: 1 }), b: L('op', 'x', { flow: 1 }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Normal density', f: 'p(x) = 1 / (σ √(2π)) · exp(−(x − μ)² / (2σ²))' },
      { h: 'Rescaling', f: 'z ~ N(0, 1)   →   x = μ + σ z ~ N(μ, σ²)' },
      { h: 'Adding noise', f: 'noisy = clean + σ · z        larger σ, more noise' },
    ],
    example: {
      intro: 'Saree lengths: μ = 5.5 m, σ = 0.05 m.',
      steps: ['Within 1σ: 5.45 to 5.55 m, about <b>68%</b>.', 'Within 2σ: 5.40 to 5.60 m, about 95%.', 'z = 1.2 gives x = 5.5 + 0.05 × 1.2 = <b>5.56 m</b>.', 'z = −2 gives 5.40 m: unusual but possible.'],
    },
  },
  code: {
    scratch: { why: 'Rescaling standard normal draws and checking the 68–95–99.7 rule, in plain Python.', src: `import random

random.seed(0)
mu, sigma = 5.5, 0.05
lengths = [mu + sigma * random.gauss(0, 1) for _ in range(10_000)]
mean = sum(lengths) / len(lengths)
sd = (sum((x - mean) ** 2 for x in lengths) / len(lengths)) ** 0.5
print(f"mean {mean:.3f} m, standard deviation {sd:.3f} m")
for k in (1, 2, 3):
    share = sum(abs(x - mu) < k * sigma for x in lengths) / len(lengths)
    print(f"within {k} sigma: {share:.1%}")` },
    library: { why: 'Adding noise of increasing strength to a tiny "image" with NumPy, and measuring how much signal is left.', src: `import numpy as np

rng = np.random.default_rng(0)
image = np.zeros((8, 8)); image[2:6, 2:6] = 1.0          # a bright square on black
for sigma in [0.0, 0.2, 0.5, 1.0, 3.0]:
    noisy = image + sigma * rng.standard_normal(image.shape)
    corr = np.corrcoef(image.ravel(), noisy.ravel())[0, 1]
    print(f"noise sigma {sigma:3.1f}: similarity to the clean image {corr:.2f}")
print("at large sigma the picture is gone: that is where a diffusion model starts")` },
    prod: { why: 'The reparameterisation trick used by VAEs: sampling as mean + spread × standard noise, in NumPy.', src: `import numpy as np

rng = np.random.default_rng(1)
mu = np.array([0.5, -1.0])            # a VAE encoder outputs a middle ...
log_var = np.array([-2.0, 0.0])       # ... and a log-variance for each latent number
sigma = np.exp(0.5 * log_var)
z = mu + sigma * rng.standard_normal((5000, 2))
print("means:", z.mean(0).round(2), "spreads:", z.std(0).round(2), "(expected", sigma.round(2), ")")
print("writing sampling this way lets gradients flow through mu and sigma (P4.15)")` },
  },
  industry: {
    when: ['Noise schedules in diffusion models.', 'VAEs and other latent-variable models.', 'Measurement error, A/B tests and anomaly thresholds.'],
    baseline: 'Standardise data (subtract the mean, divide by the standard deviation) before training; draw noise from the standard normal and rescale.',
    tools: ['numpy random.Generator.normal / standard_normal', 'torch.randn'],
    tradeoffs: ['The normal distribution is convenient but real data can have heavier tails (more extreme values).'],
    failures: ['Assuming data is bell-shaped when it is skewed (prices, wait times).', 'Mixing up variance (σ²) and standard deviation (σ).'],
    shopsense: 'ShopSense’s lifestyle-photo generator starts every image from standard normal noise, and its anomaly alerts flag days more than 3σ from normal.',
    interview: [
      ['What does the 68–95–99.7 rule say?', 'For a normal distribution, about 68%, 95% and 99.7% of values lie within 1, 2 and 3 standard deviations of the mean.'],
      ['How do you sample from N(μ, σ²) with a standard normal generator?', 'Draw z ~ N(0, 1) and compute μ + σ z.'],
    ],
  },
  quiz: [
    { q: 'The mean of a normal distribution is…', opts: ['Its width', 'Its middle', 'Its highest value', 'Always 0'], a: 1, why: 'Centre of the bell.' },
    { q: 'Share of values within 2σ of the mean?', opts: ['50%', '68%', '95%', '100%'], a: 2, why: '68–95–99.7.' },
    { q: 'μ = 5.5, σ = 0.05, z = 1.2. x =', opts: ['5.56', '6.7', '5.44', '5.5'], a: 0, why: '5.5 + 0.06.' },
    { q: 'Adding noise with larger σ makes a photo…', opts: ['Clearer', 'More grainy, eventually static', 'Brighter', 'Smaller'], a: 1, why: 'More random wobble.' },
    { q: 'Variance is…', opts: ['σ', 'σ²', 'μ', '1/σ'], a: 1, why: 'The square of the standard deviation.' },
  ],
  exercise: {
    task: ['Write <code>rescale(zs, mu, sigma)</code> returning μ + σ·z for each z, and <code>share_within(xs, mu, sigma, k)</code> returning the share of values within k·σ of μ.'],
    starter: `def rescale(zs, mu, sigma):
    pass


def share_within(xs, mu, sigma, k):
    pass


print(rescale([0, 1.2, -2], 5.5, 0.05))`,
    check: `r = rescale([0, 1.2, -2], 5.5, 0.05)
assert [round(x, 2) for x in r] == [5.5, 5.56, 5.4]
assert share_within([5.5, 5.52, 5.6, 5.3], 5.5, 0.05, 1) == 0.5`,
    solution: `def rescale(zs, mu, sigma):
    return [mu + sigma * z for z in zs]


def share_within(xs, mu, sigma, k):
    return sum(abs(x - mu) < k * sigma for x in xs) / len(xs)


print(rescale([0, 1.2, -2], 5.5, 0.05))`,
    hint: 'Count values whose distance from mu is less than k times sigma.',
  },
};

export default [g01, g02];
