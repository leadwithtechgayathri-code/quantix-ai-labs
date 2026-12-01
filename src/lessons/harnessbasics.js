import { B, Tl, T, L, Cy, P, Z, row, bars, mg } from '../kit.js';
import { DATA10 } from './p10shared.js';

const TEXT = '#c4cdfb', GOOD = '#c1e4b1', BAD = '#ffc4b1', SIGNAL = '#fddf98', MODEL = '#d9cafb';

// ===================================================================== H.01
const h01 = {
  id: 'h-01', title: 'What a model actually receives', time: '30 minutes',
  sub: 'Before building anything around a model, you need to know exactly what it receives. A model never sees your words or files directly. It sees tokens: small pieces of text turned into numbers. And it can only look at a fixed number of tokens at once, its context window. This lesson starts from one ShopSense question, splits it into tokens, counts them, fills a context window with everything an agent would send, and shows what happens when it overflows.',
  plain: 'Imagine a cook who can only read order slips through a small window in the kitchen door. Every order is written in a shorthand code (tokens), and the window has room for only so many slips. If the waiter pushes too many slips through, the oldest ones fall on the floor and the cook never sees them. Everything the cook knows about tonight’s orders is whatever fits in that window right now.',
  terms: [
    ['Token', 'A small piece of text (a word, part of a word, or a punctuation mark) that the model reads as a number.'],
    ['Tokenizer', 'The program that splits text into tokens and turns them into numbers (token ids).'],
    ['Context window', 'The maximum number of tokens a model can look at in one call, counting everything sent and the answer.'],
    ['Prompt', 'Everything sent to the model in one call: instructions, history, files and the question.'],
    ['Input and output tokens', 'Tokens you send and tokens the model writes back; both are counted and both cost money.'],
    ['Token budget', 'How many tokens a harness allows each part of the prompt to use.'],
  ],
  learn: ['Explain what tokens are and estimate how many a piece of text uses', 'Describe the context window and what happens when it overflows', 'Add up a realistic agent prompt and make it fit by summarising'],
  legend: [[TEXT, 'text and tokens'], [MODEL, 'model'], [SIGNAL, 'counting'], [GOOD, 'fits'], [BAD, 'too much / cut off']],
  steps: [
    {
      lv: 'f', t: 'A question arrives', b: ['Arjun from operations types a question for the ShopSense assistant: “Why is recommendations p95 high tonight?”. To us this is a sentence. To the model it is not yet anything it can read.', 'A model is a large calculation over numbers. Before the question can reach it, a program must turn the text into numbers. That program is the <b>tokenizer</b>, and it is the first thing in every AI system, before any harness exists.'],
      n: 'Text cannot go into the model directly.',
      s: {
        p: P(-2.4, 0.4, { c: 'teal', s: 1.3, t: 'Arjun' }),
        msg: Tl('“Why is\nrecommendations\np95 high tonight?”', 3.6, 0.4, { top: 1, c: 'blue', w: 5.0, d: 2.2, fs: 10.5 }),
        m: B('model', 13.0, 0.4, { c: 'violet', w: 2.4, d: 2.0, h: 1.2, fs: 12 }),
      },
      l: { a: L('msg', 'm', { dash: 1, c: 'muted' }) },
    },
    {
      lv: 'f', t: 'Text becomes tokens', b: ['The tokenizer cuts the sentence into <b>tokens</b>. Common words are usually one token; long or rare words are split into pieces (“recommend” + “ations”); punctuation marks are tokens too. Each token is then replaced by its number in the tokenizer’s vocabulary, its <b>token id</b>.', 'The ids shown are examples: every model family has its own vocabulary of roughly 50,000 to 200,000 pieces. This is why the same text can be a different number of tokens for different models.'],
      n: 'Seven pieces, each with a number.',
      s: mg({ msg: { o: 0.3 } }, row('tk', ['Why\n#5338', 'is\n#382', 'recommend\n#25799', 'ations\n#600', 'p95\n#79', 'high\n#1932', '?\n#30'], { x: 0, y: 3.4, dx: 2.15, c: 'blue', w: 1.9, d: 1.4, top: 1, fs: 9.5 })),
      l: { a: null, b: L('tk6', 'm', { flow: 1 }) },
    },
    {
      lv: 'i', t: 'Counting tokens', b: ['A useful rule of thumb for English: <b>1 token ≈ 4 characters ≈ ¾ of a word</b>. Our 41-character question is 7 tokens here. A 1,000-word runbook is roughly 1,300 tokens; a 57-line log file is about 800.', 'Why count at all? Because every limit in an AI system is measured in tokens: how much the model can read at once, how long it may answer, and what each call costs. Code can show far more tokens than prose: numbers, symbols and timestamps split into many small pieces.'],
      n: 'Everything is measured in tokens.',
      s: { cnt: Tl('7 tokens in\n≈ 41 characters', 17.0, 3.4, { top: 1, c: 'amber', w: 2.8, d: 1.6, fs: 10 }) },
    },
    {
      lv: 'i', t: 'The context window', b: ['The model can only look at a fixed number of tokens in one call: its <b>context window</b>. Here we pretend it is 8 tokens, so the picture fits. Earlier words of the conversation (“Earlier we checked logs”) arrive first, and the newest tokens push in after them.', 'Whatever does not fit is simply not there for the model: it cannot see it, remember it or reason about it. Real windows hold from a few thousand to over a million tokens, but agents fill them quickly with files and tool results.'],
      n: 'Only what fits in the window exists for the model.',
      s: mg({ cnt: { o: 0.3 } }, row('hy', ['Earlier', 'we', 'checked', 'logs'], { x: -8.6, y: 3.4, dx: 2.15, c: 'coral', w: 1.9, d: 1.4, top: 1, fs: 9.5, o: 0.55 }), {
        win: Z('', 5.4, 3.4, 17.2, 2.6, { c: 'violet' }),
        winl: T('context window (example: 8 tokens)', 7.6, 1.2, { z: 0.1, fs: 12, b: 1, c: 'violet' }),
        cut: T('cut off: never seen', -6.4, 5.6, { z: 0.1, fs: 11.5, b: 1, c: 'coral' }),
      }, { hy3: { c: 'blue', o: 1 } }),
    },
    {
      lv: 'a', t: 'What really fills a window', b: ['An agent sends much more than the question: system instructions (66 tokens), chat history (252), a log file it read (798), two runbooks (85) and the question (12). With a 1,000-token window, that is 1,213 tokens: 213 too many. Something must be cut, and if the program cuts blindly, it may cut the part that mattered.', 'Notice which part is biggest: the raw tool result. In real agents, file contents and command outputs are almost always what overflows the window.'],
      n: 'Five parts, one budget: 1,213 of 1,000.',
      s: mg({ msg: null, cut: null, cnt: null, m: { x: 14.6, y: 3.6 } }, Object.fromEntries([...Array(7).keys()].map((i) => [`tk${i}`, null])), Object.fromEntries([...Array(4).keys()].map((i) => [`hy${i}`, null])),
        bars('bp', [66, 252, 798, 85, 12].map((v) => v / 200 + 0.1), { x: 0.4, y: 3.4, dx: 2.6, c: 'blue', w: 1.6, d: 1.6, labels: ['system 66', 'history 252', 'log 798', 'runbooks 85', 'question 12'] }),
        { bp2: { c: 'coral' }, winl: null, win: { t: 'context window: 1,000 tokens', x: 5.6, w: 15.0 }, tot: T('1,213 of 1,000: 213 too many', 5.6, 0.2, { z: 0.1, fs: 12.5, b: 1, c: 'coral' }) }),
      l: { b: L('bp4', 'm', { flow: 1 }) },
    },
    {
      lv: 'a', t: 'Make it fit by sending less', b: ['The harness reads the log itself and sends a summary instead: “57 log lines; 37 are WARN or ERROR. First: 03:20 cache miss 870 ms. Last: 03:56 checkout 503.” That is 44 tokens instead of 798, and it keeps exactly what the model needs.', 'Now the prompt is 459 tokens and fits, with room left for the answer (output tokens count against the window too). Deciding what goes in, what is summarised and what is left out is called <b>context engineering</b>, and it is the heart of P10.06.'],
      n: 'Summarise tool results: 1,213 → 459 tokens.',
      s: { bp2: { h: 44 / 200 + 0.1, c: 'green', sub: 'log summary 44' }, tot: { t: '459 of 1,000: fits, room for the answer', c: 'green' } },
    },
  ],
  math: {
    blocks: [
      { h: 'Rule of thumb (English)', f: 'tokens ≈ characters ÷ 4 ≈ words × 4 ÷ 3' },
      { h: 'The window holds everything', f: 'system + history + tool results + question + answer ≤ window' },
      { h: 'Cost of one call', f: 'cost = tokens<sub>in</sub> × price<sub>in</sub> + tokens<sub>out</sub> × price<sub>out</sub>' },
    ],
    example: {
      intro: 'A 2,000-character runbook, 300 tokens of other prompt, and a 200-token answer, with an 8,000-token window.',
      steps: ['Runbook: 2,000 ÷ 4 ≈ 500 tokens.', 'Total: 500 + 300 + 200 = <b>1,000 tokens</b>.', 'It fits, using one eighth of the window. Ten such runbooks (5,000 tokens) would still fit; twenty would not.'],
    },
  },
  code: {
    scratch: { why: 'Splits a ShopSense question into word and punctuation tokens, gives each an id, and shows what an 12-token window keeps and cuts.', src: `import re

# A model never sees "text": it sees tokens, small pieces of text turned into numbers.
message = "Why is recommendations p95 high tonight? Check logs/app.log."
tokens = re.findall(r"\\w+|[^\\w\\s]", message)          # a simple splitter: words and punctuation marks
vocab = {}
ids = [vocab.setdefault(t, len(vocab)) for t in tokens]
print("pieces:", tokens)
print("ids:   ", ids)
print(f"{len(message)} characters -> {len(tokens)} tokens (real tokenizers would also split 'recommendations' into 2-3 pieces)")

# The context window: the model can only look at a fixed number of tokens at once
WINDOW = 12
print("\\nwindow of", WINDOW, "tokens sees:", tokens[-WINDOW:])
print("cut off (the model never sees these):", tokens[:-WINDOW])` },
    library: { why: 'Adds up a realistic agent prompt (instructions, history, a log, runbooks, the question) against a 1,000-token window, finds the overflow, and fixes it by summarising the log.', src: `${DATA10}
# Everything the harness sends counts against one budget: instructions, history, tool results and the question
WINDOW = 1000                                          # a deliberately small window so the numbers are easy to read
parts = {
    "system instructions": "You are ShopSense's operations agent. Read the runbooks before acting. Never restart payments during a sale freeze. " * 3,
    "chat history (12 turns)": "Earlier: checked the dashboard; recommendations p95 is 870 ms; the catalogue reload finished at 03:15. " * 12,
    "tool result: logs/app.log": WORKSPACE["logs/app.log"],
    "tool result: runbooks": WORKSPACE["runbooks/high-latency.md"] + WORKSPACE["runbooks/payments.md"],
    "the question": "Why is recommendations p95 high, and what should we change?",
}
used = 0
print(f"{'part':28} {'tokens':>7}  running total")
for name, text in parts.items():
    n = count_tokens(text); used += n
    print(f"{name:28} {n:7}  {used:5} {'<- over the window!' if used > WINDOW else ''}")
print(f"\\ntotal {used} of {WINDOW}: {used - WINDOW} tokens too many" if used > WINDOW else f"\\ntotal {used} of {WINDOW}: fits")

# The simplest fix a harness can make: send only the log lines that matter
log = WORKSPACE["logs/app.log"].splitlines()
useful = [l for l in log if "WARN" in l or "ERROR" in l]
summary = f"{len(log)} log lines; {len(useful)} are WARN or ERROR. First: {useful[0]}. Last: {useful[-1]}."
print(f"\\nwhole log: {count_tokens(WORKSPACE['logs/app.log'])} tokens -> summary: {count_tokens(summary)} tokens")
print("summary the model would see:", summary)` },
    prod: { colab: true, why: 'Trains a real byte-pair-encoding tokenizer (the method GPT models use) on ShopSense text with the Hugging Face tokenizers library, shows how familiar and unfamiliar words split, and prices one call.', src: `${DATA10}
from tokenizers import Tokenizer, models, pre_tokenizers, trainers

# Train a real byte-pair-encoding (BPE) tokenizer on a little ShopSense text, the same method GPT models use at scale
corpus = [WORKSPACE[p] for p in WORKSPACE if not p.startswith(".env")] * 20 + [
    "recommendations latency p95 cache miss config runbook payments sale freeze restart checkout timeout"] * 50
tok = Tokenizer(models.BPE(unk_token="[UNK]"))
tok.pre_tokenizer = pre_tokenizers.ByteLevel(add_prefix_space=False)
tok.train_from_iterator(corpus, trainers.BpeTrainer(vocab_size=400, min_frequency=2, special_tokens=["[UNK]"], show_progress=False))

for text in ["recommendations p95 is high", "restart payments", "kanchipuram silk saree"]:
    enc = tok.encode(text)
    print(f"{text!r:32} -> {len(enc.ids):2} tokens {[t.replace('Ġ', '·') for t in enc.tokens]}")
print("words seen often become one token; unseen words ('kanchipuram') break into many small pieces")

# What a call costs: tokens in and out, priced per million (illustrative prices in rupees)
PRICE_IN, PRICE_OUT = 250, 1000                      # Rs per million tokens
prompt = sum(len(tok.encode(WORKSPACE[p]).ids) for p in ("runbooks/high-latency.md", "config/recs.yaml", "logs/app.log"))
answer = 60
print(f"\\none call: {prompt} tokens in, {answer} out -> Rs {(prompt * PRICE_IN + answer * PRICE_OUT) / 1e6:.4f}")
print("an agent repeats this every turn, with the history growing, so 20 turns cost far more than 20 x one call")
print("\\nfor OpenAI models, count exactly with:  import tiktoken; len(tiktoken.get_encoding('o200k_base').encode(text))")` },
  },
  industry: {
    when: ['Every time you send anything to a model: prompts, files, tool results.'],
    baseline: 'Count tokens with the provider’s own tokenizer before sending; give each part of the prompt a budget; summarise or filter large tool results; keep room for the answer.',
    tools: ['tiktoken (OpenAI), the Anthropic token-counting API, Hugging Face tokenizers', 'Provider usage fields (tokens in and out per call)'],
    tradeoffs: ['More context gives the model more evidence but costs more, slows answers and can bury the important part.'],
    failures: ['Pasting a whole log file into every turn.', 'Forgetting that the answer also needs room in the window.', 'Assuming one model’s token count applies to another.'],
    shopsense: 'ShopSense’s operations agent summarises logs before they reach the model, which cut its average prompt from about 9,000 to 2,500 tokens.',
    interview: [
      ['What is a context window?', 'The maximum number of tokens a model can consider in one call, including the prompt and its answer.'],
      ['Why do token counts matter for agents?', 'They set what the model can see, how much each call costs and how fast it answers; agents add tool results every turn, so they grow fast.'],
    ],
  },
  quiz: [
    { q: 'A model reads text as…', opts: ['Letters', 'Tokens turned into numbers', 'Images', 'Sentences'], a: 1, why: 'The tokenizer turns text into token ids.' },
    { q: 'About how many tokens is 400 characters of English?', opts: ['400', '100', '40', '1,600'], a: 1, why: '≈ characters ÷ 4.' },
    { q: 'What happens to tokens that do not fit in the window?', opts: ['The model remembers them anyway', 'The model never sees them', 'They are compressed automatically', 'They cost nothing'], a: 1, why: 'Outside the window means invisible.' },
    { q: 'Which part of an agent prompt usually overflows first?', opts: ['The question', 'Raw tool results such as logs', 'The model name', 'Punctuation'], a: 1, why: 'Files and outputs are large.' },
    { q: 'Does the model’s answer count against the context window?', opts: ['No', 'Yes', 'Only for images', 'Only on weekends'], a: 1, why: 'Prompt plus answer must fit.' },
  ],
  exercise: {
    task: ['Write <code>fits_in_window(messages, window, reserve_for_answer=200)</code>: add up <code>count_tokens</code> (given in the starter) of every message’s content, add the reserve for the answer, and return whether the total is within the window.'],
    starter: `import re


def count_tokens(text):
    return len(re.findall(r"\\w+|[^\\w\\s]", text))


def fits_in_window(messages, window, reserve_for_answer=200):
    pass


msgs = [{"role": "system", "content": "Be brief."}, {"role": "user", "content": "Why is p95 high?"}]
print(fits_in_window(msgs, 300), fits_in_window(msgs, 205))`,
    check: `msgs = [{"role": "system", "content": "Be brief."}, {"role": "user", "content": "Why is p95 high?"}]
assert fits_in_window(msgs, 300) is True
assert fits_in_window(msgs, 205) is False
assert fits_in_window([], 200) is True`,
    solution: `import re


def count_tokens(text):
    return len(re.findall(r"\\w+|[^\\w\\s]", text))


def fits_in_window(messages, window, reserve_for_answer=200):
    used = sum(count_tokens(m["content"]) for m in messages)
    return used + reserve_for_answer <= window


msgs = [{"role": "system", "content": "Be brief."}, {"role": "user", "content": "Why is p95 high?"}]
print(fits_in_window(msgs, 300), fits_in_window(msgs, 205))`,
    hint: 'sum(count_tokens(m["content"]) for m in messages), then compare used + reserve with the window.',
  },
};

// ===================================================================== H.02
const h02 = {
  id: 'h-02', title: 'A conversation is a list', time: '30 minutes',
  sub: 'Chat apps feel as if the model remembers you. It does not. Every call to a model starts from nothing, and the “conversation” is a list of messages that your program keeps and sends again, in full, every time. This lesson shows the message list with its roles, proves the model forgets anything you do not send, watches the list grow until it no longer fits, and compares how two providers format the same list.',
  plain: 'Think of a temple priest who meets thousands of people a day and remembers none of them. When you visit, you hand over a written slip: who you are, what you asked last time, and today’s request. The priest reads the whole slip and answers. Next time you come, you must bring the slip again, with today’s answer added to it.',
  terms: [
    ['Message', 'One entry in the conversation, with a role and content.'],
    ['Role', 'Who wrote the message: system (instructions), user (the person), assistant (the model), tool (a tool result).'],
    ['System message', 'Instructions that frame the whole conversation, sent first.'],
    ['Stateless', 'The model keeps nothing between calls; all memory lives in your program.'],
    ['History', 'All earlier messages your program sends again with the new one.'],
    ['Truncation', 'Dropping old messages so the list fits the window.'],
  ],
  learn: ['Build a message list with system, user and assistant roles', 'Show that the model only knows what is in the list you send', 'Trim a growing conversation to a budget and see what gets lost'],
  legend: [[TEXT, 'user message'], [MODEL, 'model / assistant'], [SIGNAL, 'system rules'], [GOOD, 'correct'], [BAD, 'forgotten']],
  steps: [
    {
      lv: 'f', t: 'Send a message, get a reply', b: ['Arjun writes “I am Arjun from operations.” The app sends it to the model as a <b>message</b> with the role <b>user</b>. The model writes back a message with the role <b>assistant</b>: “Hello Arjun, how can I help?”.', 'So far it looks like a normal chat. The important question is what happens on the next message.'],
      n: 'One message in, one reply out.',
      s: {
        app: B('ShopSense app', -1.0, 2.4, { c: 'teal', w: 3.0, d: 2.0, h: 1.0, fs: 11 }),
        m: B('model', 13.6, 2.4, { c: 'violet', w: 2.4, d: 2.0, h: 1.2, fs: 12 }),
        u1: Tl('user: I am Arjun\nfrom operations.', 6.0, 0.6, { top: 1, c: 'blue', w: 4.6, d: 1.4, fs: 9.5 }),
        a1: Tl('assistant: Hello\nArjun, how can\nI help?', 6.0, 4.4, { top: 1, c: 'violet', w: 4.6, d: 1.6, fs: 9.5 }),
      },
      l: { a: L('app', 'u1', { flow: 1 }), b: L('u1', 'm', { flow: 1 }), c: L('m', 'a1', { flow: 1, c: 'violet' }) },
    },
    {
      lv: 'f', t: 'The model has already forgotten', b: ['Arjun asks “What is my name?”. If the app sends only this new message, the model answers “I don’t know your name.” Nothing from the first call was kept: models are <b>stateless</b>. Each call is a fresh start.', 'This surprises almost everyone the first time. The memory you see in chat apps is created by the program around the model, which is exactly the kind of program you will build in this phase.'],
      n: 'Sent alone, the question has no memory behind it.',
      s: { u1: { o: 0.25 }, a1: { o: 0.25 }, u2: Tl('user: What is\nmy name?', 6.0, 2.4, { top: 1, c: 'blue', w: 4.6, d: 1.4, fs: 9.5 }), r2: Tl('“I don’t know\nyour name.”', 17.6, 2.4, { top: 1, c: 'coral', w: 3.2, d: 1.4, fs: 10 }) },
      l: { a: L('app', 'u2', { flow: 1 }), b: L('u2', 'm', { flow: 1 }), c: L('m', 'r2', { flow: 1, c: 'coral' }) },
    },
    {
      lv: 'i', t: 'Memory is the list you resend', b: ['Now the app keeps a <b>list</b> of every message and sends the whole list each time: a system message with the rules, Arjun’s introduction, the assistant’s reply, and the new question. Reading the full list, the model answers “Your name is Arjun.”', 'The first message, with role <b>system</b>, frames everything: “You are ShopSense’s operations assistant. Never restart payments during a sale.” It is resent every call too.'],
      n: 'Send the whole list: the model can now answer.',
      s: {
        sys: Tl('system: ops\nassistant; never\nrestart payments', 6.0, -1.8, { top: 1, c: 'amber', w: 4.6, d: 1.8, fs: 9.5 }),
        u1: { o: 1, y: 0.2 }, a1: { o: 1, y: 2.0 }, u2: { y: 3.8 },
        lst: Z('messages sent this call', 6.0, 1.1, 6.0, 8.6, { c: 'blue' }),
        r2: { t: '“Your name\nis Arjun.”', c: 'green' },
      },
      l: { a: L('app', 'lst', { flow: 1 }), b: L('lst', 'm', { flow: 1 }), c: L('m', 'r2', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'i', t: 'The list grows every turn', b: ['Each new turn adds two messages: the user’s and the assistant’s. Turn 1 sends about 100 tokens; turn 10 about 640; turn 20 about 1,240. The reply from this turn goes into the list for the next one.', 'So a long chat costs much more than many short ones, and sooner or later the list will not fit in the context window (H.01).'],
      n: 'History grows with every turn.',
      s: mg({ r2: { x: 6.0, y: 5.6, c: 'violet', t: 'assistant: Your\nname is Arjun.' }, lst: { d: 10.4, y: 2.0 } },
        bars('g', [100, 340, 640, 1240].map((v) => v / 320 + 0.1), { x: 21.0, y: -2.0, dx: 0, dy: 1.6, c: 'amber', w: 1.2, d: 1.2, labels: ['turn 1: 100', 'turn 5: 340', 'turn 10: 640', 'turn 20: 1,240'] })),
      l: { c: null },
    },
    {
      lv: 'a', t: 'When it no longer fits, the oldest goes', b: ['The simplest fix is <b>truncation</b>: keep the system message and drop the oldest user and assistant pairs until the list fits the budget. With a 35-token budget, only the last of five facts survives.', 'Watch what was dropped first: “The sale freeze runs to 2 December.” The oldest message is not the least important one. A harness that truncates blindly can lose the very rule that prevents a disaster, which is why P10.07 and P10.08 keep important facts in a separate memory file instead.'],
      n: 'Blind truncation drops the oldest, even if it matters.',
      s: mg({ u1: { t: 'user: sale freeze\nruns to 2 December', c: 'coral', o: 0.4, x: 1.2, y: 6.6 }, a1: { o: 0.4, x: 1.2, y: 8.2, c: 'coral' }, lost: T('dropped first', 1.2, 10.0, { z: 0.1, fs: 11.5, b: 1, c: 'coral' }) }),
    },
    {
      lv: 'a', t: 'Same list, slightly different formats', b: ['Every provider takes a list of role-tagged messages, with small differences. OpenAI’s Chat Completions puts the system message inside the list; Anthropic’s Messages API takes <code>system</code> as a separate field and the rest as <code>messages</code>. Tool results use a <b>tool</b> role (OpenAI) or a <code>tool_result</code> block (Anthropic).', 'Harnesses keep one internal list and convert it for each provider, so the rest of the code does not care which model is behind it.'],
      n: 'One internal list, converted per provider.',
      s: mg(Object.fromEntries([...Array(4).keys()].map((i) => [`g${i}`, null])), { lost: null, oa: Tl('OpenAI: one list\n[system, user,\nassistant, user]', 18.0, 0.4, { top: 1, c: 'green', w: 4.6, d: 1.8, fs: 9.5 }), an: Tl('Anthropic: system\nas its own field +\nmessages=[user, …]', 18.0, 4.6, { top: 1, c: 'green', w: 4.6, d: 1.8, fs: 9.5 }) }),
      l: { d: L('lst', 'oa', { dash: 1, c: 'green' }), e: L('lst', 'an', { dash: 1, c: 'green' }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Tokens sent on turn n', f: 'sent<sub>n</sub> ≈ system + n × (user + assistant)' },
      { h: 'Total over a chat', f: 'Σ<sub>n=1..N</sub> sent<sub>n</sub> ≈ N × system + (N² ÷ 2) × (user + assistant)' },
      { h: 'Truncation rule', f: 'keep system; drop oldest pairs until Σ tokens ≤ budget' },
    ],
    example: {
      intro: 'System 40 tokens; each user message 30 and each reply 30; a 20-turn chat.',
      steps: ['Turn 20 sends 40 + 20 × 60 = <b>1,240 tokens</b>.', 'Total over all turns ≈ 20 × 40 + 60 × (20 × 21 ÷ 2) = 800 + 12,600 = 13,400 tokens.', 'Twenty one-off questions would send only 20 × 70 = 1,400: history is what makes long chats expensive.'],
    },
  },
  code: {
    scratch: { why: 'A toy model that only uses the list it is given: it remembers Arjun’s name when the history is sent, and forgets it when only the last message is sent.', src: `# A model has no memory between calls. A "conversation" is a list you send again, in full, every time.
def model(messages):                                   # a toy model that can only use what is in the list
    said = " ".join(m["content"] for m in messages if m["role"] == "user").lower()
    asked_name = "what is my name" in messages[-1]["content"].lower()
    if asked_name:
        return "Your name is Arjun." if "i am arjun" in said else "I don't know your name."
    return "Noted."

history = [{"role": "system", "content": "You are ShopSense's operations assistant."}]
for text in ["Hi, I am Arjun from operations.", "What is my name?"]:
    history.append({"role": "user", "content": text})
    reply = model(history)
    history.append({"role": "assistant", "content": reply})
    print(f"user: {text:34} assistant: {reply}")

print("\\nsame question, but this time we send only the last message:")
print("assistant:", model([{"role": "user", "content": "What is my name?"}]))
print("\\nmessages sent on the second call:", len(history) - 1, "-> the 'memory' is just the list the program keeps")` },
    library: { why: 'Builds a conversation with five facts and trims it to three token budgets, keeping the system message and dropping the oldest pairs; watch which fact disappears first.', src: `${DATA10}
# Keeping a long conversation inside the window: keep the system message, drop the oldest turns
def trim(messages, budget):
    system, rest = messages[0], messages[1:]
    while rest and sum(count_tokens(m["content"]) for m in [system] + rest) > budget:
        rest = rest[2:]                                   # drop the oldest user + assistant pair together
    return [system] + rest

history = [{"role": "system", "content": "You are ShopSense's operations assistant. Never restart payments during a sale."}]
facts = ["The sale freeze runs to 2 December.", "Recommendations p95 is 870 ms.", "The catalogue reload finished at 03:15.",
         "cache_ttl_seconds was set to 0 for the reload.", "Checkout had 7 timeouts at 03:50."]
for f in facts:
    history += [{"role": "user", "content": f}, {"role": "assistant", "content": "Noted."}]

for budget in (80, 50, 35):
    kept = trim(history, budget)
    users = [m["content"] for m in kept if m["role"] == "user"]
    print(f"budget {budget:3} tokens: keeps the rules + {len(users)} of {len(facts)} facts -> {users[:2]}{' ...' if len(users) > 2 else ''}")
print("\\nthe oldest facts vanish first: a harness must decide what is worth keeping (P10.06-P10.08)")` },
    prod: { colab: true, why: 'The same list in OpenAI and Anthropic shapes, and a real call with and without the history when an OPENAI_API_KEY is set, with token usage.', src: `import os, json

# The same list of messages goes to a real API. Formats differ a little between providers.
messages = [
    {"role": "system", "content": "You are ShopSense's operations assistant. Answer in one sentence."},
    {"role": "user", "content": "I am Arjun from operations."},
    {"role": "assistant", "content": "Hello Arjun, how can I help?"},
    {"role": "user", "content": "What is my name and team?"},
]
print("OpenAI Chat Completions format:\\n", json.dumps(messages[:2], indent=1)[:200], "...")
anthropic_style = {"system": messages[0]["content"], "messages": messages[1:]}
print("Anthropic Messages format: system is a separate field ->", list(anthropic_style))

if os.environ.get("OPENAI_API_KEY"):
    from openai import OpenAI
    r = OpenAI().chat.completions.create(model="gpt-4o-mini", messages=messages, temperature=0)
    print("\\nreal model:", r.choices[0].message.content, "| tokens in:", r.usage.prompt_tokens, "out:", r.usage.completion_tokens)
    r2 = OpenAI().chat.completions.create(model="gpt-4o-mini", messages=[messages[0], messages[-1]], temperature=0)
    print("without the history:", r2.choices[0].message.content)
else:
    print("\\n(no OPENAI_API_KEY set: add one in Colab Secrets to run the two calls)")
    print("what to expect: with the history the model names Arjun and operations; without it, it says it does not know")
print("\\nevery turn resends the whole list, so tokens in grow with each turn:")
for turn in (1, 5, 10, 20):
    print(f"  turn {turn:2}: about {turn * 2 * 30 + 40} tokens sent")` },
  },
  industry: {
    when: ['Any multi-turn chat or agent: the harness owns the history.'],
    baseline: 'Keep one internal message list; resend system rules every call; trim or summarise old turns to a budget; keep critical facts outside the chat history (memory files, state).',
    tools: ['OpenAI Chat Completions and Responses APIs, Anthropic Messages API', 'Framework memory helpers (LangChain, LangGraph checkpointers)'],
    tradeoffs: ['Longer history gives better continuity but costs more and eventually overflows.'],
    failures: ['Assuming the model remembers earlier calls.', 'Truncating the oldest messages and losing a critical rule.', 'Mixing provider formats and silently dropping the system message.'],
    shopsense: 'ShopSense’s assistant resends the rules every call and keeps the sale-freeze dates in a memory file, so trimming old chat turns can never remove them.',
    interview: [
      ['Does an LLM remember previous requests?', 'No. Models are stateless; the application resends the history it wants the model to consider.'],
      ['What are the message roles?', 'System for instructions, user for the person, assistant for the model, and tool for tool results.'],
    ],
  },
  quiz: [
    { q: 'Between two API calls, the model remembers…', opts: ['Everything', 'Nothing; the app resends history', 'The last answer only', 'Your account name'], a: 1, why: 'Stateless.' },
    { q: 'Which role carries the instructions for the whole conversation?', opts: ['user', 'assistant', 'system', 'tool'], a: 2, why: 'Sent first, every call.' },
    { q: 'Why do long chats cost more per turn?', opts: ['Models get tired', 'The whole history is resent', 'Prices rise at night', 'Replies get longer'], a: 1, why: 'Tokens grow with history.' },
    { q: 'Blind truncation removes…', opts: ['The least important message', 'The oldest messages first', 'Random messages', 'The system message'], a: 1, why: 'Oldest first, even if critical.' },
    { q: 'Where does Anthropic’s API put the system message?', opts: ['In the messages list', 'In a separate system field', 'In the URL', 'It has none'], a: 1, why: 'system=… beside messages=[…].' },
  ],
  exercise: {
    task: ['Write <code>keep_last(messages, n_turns)</code>: return the system message (the first one) followed by the last <code>n_turns</code> user/assistant pairs. With <code>n_turns = 0</code>, return only the system message.'],
    starter: `def keep_last(messages, n_turns):
    pass


h = [{"role": "system", "content": "rules"}] + [{"role": r, "content": f"{r[0]}{i}"} for i in range(3) for r in ("user", "assistant")]
print([m["content"] for m in keep_last(h, 1)], len(keep_last(h, 0)))`,
    check: `h = [{"role": "system", "content": "rules"}] + [{"role": r, "content": f"{r[0]}{i}"} for i in range(3) for r in ("user", "assistant")]
assert [m["content"] for m in keep_last(h, 1)] == ["rules", "u2", "a2"]
assert [m["content"] for m in keep_last(h, 2)] == ["rules", "u1", "a1", "u2", "a2"]
assert len(keep_last(h, 0)) == 1`,
    solution: `def keep_last(messages, n_turns):
    """Keep the system message and the last n_turns user/assistant pairs."""
    return [messages[0]] + messages[1:][-2 * n_turns:] if n_turns > 0 else [messages[0]]


h = [{"role": "system", "content": "rules"}] + [{"role": r, "content": f"{r[0]}{i}"} for i in range(3) for r in ("user", "assistant")]
print([m["content"] for m in keep_last(h, 1)], len(keep_last(h, 0)))`,
    hint: 'Slice the list after the system message: messages[1:][-2 * n_turns:].',
  },
};

// ===================================================================== H.03
const h03 = {
  id: 'h-03', title: 'How a model asks to use a tool', time: '35 minutes',
  sub: 'Agents seem to “use tools”: read files, search logs, run tests. But a model can only produce text. The trick is an agreement: the model writes a request in a fixed format (a tool call), your program reads it, runs the real function, and sends the result back as a new message. This lesson walks one tool call from start to finish, then adds the parts that make it reliable: a JSON Schema that describes each tool, validation of the arguments, and error messages the model can learn from.',
  plain: 'A head cook who never leaves the kitchen cannot fetch rice from the store room. Instead, the cook writes an order slip in an agreed format: “FETCH · rice · 2 kg · shelf 3”. A helper reads the slip, fetches the rice and brings it back with a note. If the slip is filled in wrongly (“FETCH · shelf 3”), the helper returns it with “how much?”, and the cook writes a better one.',
  terms: [
    ['Tool', 'A function your program offers the model, such as read_file(path).'],
    ['Tool call', 'Structured text from the model naming a tool and its arguments, e.g. {"tool": "read_file", "args": {"path": "logs/app.log"}}.'],
    ['JSON', 'A text format for data: objects in braces with "key": value pairs.'],
    ['JSON Schema', 'A JSON description of what arguments a tool accepts: names, types and which are required.'],
    ['Tool result', 'What the function returned, sent back to the model as a message.'],
    ['Validation', 'Checking a tool call’s arguments against the schema before running anything.'],
  ],
  learn: ['Follow a tool call from the model’s text to a real function and back', 'Describe tools with JSON Schema and validate arguments before running them', 'Return clear errors so the model can correct a bad call'],
  legend: [[MODEL, 'model'], [SIGNAL, 'tool call (text)'], [TEXT, 'your code / tools'], [GOOD, 'result / success'], [BAD, 'error']],
  steps: [
    {
      lv: 'f', t: 'The model writes a request', b: ['Asked “How many checkout errors are in the log?”, a model with tools does not answer straight away. It writes a <b>tool call</b>: text in an agreed format that names a tool and its arguments, here <code>{"tool": "search", "args": {"pattern": "ERROR checkout 503", "path": "logs/app.log"}}</code>.', 'This is still only text. Nothing has been searched yet. The model has no hands; it has asked for something to be done.'],
      n: 'A tool call is text in an agreed format.',
      s: {
        m: B('model', 0, 2.4, { c: 'violet', w: 2.4, d: 2.0, h: 1.2, fs: 12 }),
        tc: Tl('{"tool": "search",\n "args": {\n  "pattern": "503",\n  "path": "logs/app.log"}}', 5.0, 2.4, { top: 1, c: 'amber', w: 5.4, d: 2.6, fs: 9 }),
      },
      l: { a: L('m', 'tc', { flow: 1, c: 'amber' }) },
    },
    {
      lv: 'f', t: 'Your code reads it and runs the function', b: ['The program around the model (the harness) parses the text as JSON, looks up the function called <code>search</code> in its table of tools, and calls it with the arguments. The function reads the real file and counts matching lines.', 'Three small steps, <b>parse → look up → call</b>, are the whole mechanism behind every “agent using a tool”.'],
      n: 'Parse, look up, call.',
      s: {
        h: B('your code\n(harness)', 10.6, 2.4, { c: 'blue', w: 2.8, d: 2.0, h: 1.0, fs: 10.5 }),
        fn: Tl('search(\npattern, path)', 15.6, 0.6, { top: 1, c: 'blue', w: 3.6, d: 1.6, fs: 10 }),
        f: Cy('logs/app.log', 15.6, 4.6, { c: 'blue', r: 1.0, h: 1.0, fs: 9.5 }),
      },
      l: { b: L('tc', 'h', { flow: 1 }), c: L('h', 'fn', { flow: 1 }), d: L('fn', 'f', { dash: 1, c: 'muted' }) },
    },
    {
      lv: 'i', t: 'The result goes back as a message', b: ['The function returns “7 matches”. The harness adds it to the conversation as a message with the role <b>tool</b>, and calls the model again with the whole list (H.02).', 'Now the model can answer with evidence: “There were 7 checkout 503 errors in logs/app.log.” One question took two model calls: one to ask for the tool, one to answer.'],
      n: 'Result in, answer out: two model calls.',
      s: {
        res: Tl('tool: 7 matches', 10.6, 6.6, { top: 1, c: 'green', w: 3.2, d: 1.4, fs: 10.5 }),
        ans: Tl('“7 checkout\n503 errors in\nlogs/app.log”', 0, 6.6, { top: 1, c: 'green', w: 4.0, d: 1.8, fs: 10 }),
      },
      l: { e: L('fn', 'res', { flow: 1, c: 'green' }), f: L('res', 'm', { flow: 1, c: 'green' }), g: L('m', 'ans', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'i', t: 'Tools are described with a schema', b: ['How does the model know <code>search</code> exists and needs a pattern and a path? The harness sends a description with every call: the tool’s name, a sentence about when to use it, and a <b>JSON Schema</b> for its arguments (pattern: string, path: string, both required).', 'Good descriptions matter as much as good code: the model chooses tools only from what these descriptions say. P10.04 is about writing them well.'],
      n: 'Name, description and argument schema.',
      s: { sch: Tl('search: count lines\nwith a pattern\nargs: pattern, path\n(strings, required)', 5.0, -2.2, { top: 1, c: 'amber', w: 5.4, d: 2.2, fs: 9 }), res: { o: 0.35 }, ans: { o: 0.35 } },
      l: { s: L('sch', 'm', { dash: 1, c: 'amber' }) },
    },
    {
      lv: 'a', t: 'Validate before running anything', b: ['Models sometimes produce broken calls: a missing argument, the wrong type, a tool that does not exist, or JSON that is cut off. Before running, the harness <b>validates</b> the call against the schema. <code>{"tool": "search", "args": {"pattern": 503}}</code> fails twice: the path is missing and the pattern must be a string.', 'A call to an unknown tool such as <code>restart</code> is refused outright. Validation is the first safety check in a harness: nothing runs that does not match a declared tool.'],
      n: 'Bad calls are stopped before they run.',
      s: { tc: { t: '{"tool": "search",\n "args": {\n  "pattern": 503}}', c: 'coral' }, err: Tl('error: missing\n\'path\'; \'pattern\'\nmust be a string', 10.8, -2.0, { top: 1, c: 'coral', w: 4.4, d: 1.8, fs: 9.5 }), sch: { o: 0.5 } },
      l: { b: L('tc', 'h', { flow: 1, c: 'coral' }), c: null, d: null, e: null, f: null, g: null, x: L('h', 'err', { flow: 1, c: 'coral' }) },
    },
    {
      lv: 'a', t: 'Errors that teach', b: ['The error is not thrown away: it goes back to the model as the tool result. A clear message (“missing ‘path’; ‘pattern’ must be a string”) lets the model fix its call on the next turn, and it usually does.', 'Compare a bad error such as “invalid input”: the model has to guess, often repeats the same mistake, and wastes turns. Writing errors that say what was wrong and what to do instead is one of the cheapest ways to make an agent more reliable.'],
      n: 'A clear error leads to a corrected call.',
      s: { tc: { t: '{"tool": "search",\n "args": {\n  "pattern": "ERROR\n   checkout 503",\n  "path": "logs/app.log"}}', c: 'green', d: 3.0 }, res: { o: 1 }, ans: { o: 1 } },
      l: { x: null, y: L('err', 'm', { flow: 1, c: 'coral' }), b: L('tc', 'h', { flow: 1, c: 'green' }), c: L('h', 'fn', { flow: 1 }), e: L('fn', 'res', { flow: 1, c: 'green' }), f: L('res', 'm', { flow: 1, c: 'green' }), g: L('m', 'ans', { flow: 1, c: 'green' }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Model calls for one question', f: 'calls = number of tool calls + 1 (the final answer)' },
      { h: 'Turns wasted by vague errors', f: 'expected extra turns ≈ p<sub>bad call</sub> ÷ p<sub>fixed per retry</sub>' },
      { h: 'Validation rule', f: 'run only if tool ∈ declared tools and arguments match the schema' },
    ],
    example: {
      intro: 'A model makes a bad call 10% of the time. With a clear error it fixes it on 90% of retries; with a vague one, on 30%.',
      steps: ['Clear errors: extra turns ≈ 0.1 ÷ 0.9 ≈ 0.11 per question.', 'Vague errors: ≈ 0.1 ÷ 0.3 ≈ <b>0.33</b> per question, three times as many.', 'Over 10,000 questions: about 1,100 versus 3,300 wasted model calls.'],
    },
  },
  code: {
    scratch: { why: 'The whole mechanism in a few lines: the model’s tool call as a JSON string, parsed, looked up in a table of functions, run, and the result wrapped as a tool message.', src: `import json

# A model cannot run anything. It writes a request in an agreed format; your code reads it and runs the function.
def read_file(path):
    return {"logs/app.log": "03:20 WARN recs cache miss 870ms ..."}.get(path, f"error: {path} not found")

TOOLS = {"read_file": read_file}
model_output = '{"tool": "read_file", "args": {"path": "logs/app.log"}}'   # what the model "said"

call = json.loads(model_output)                     # 1. parse the text into data
fn = TOOLS[call["tool"]]                            # 2. look up the function by name
result = fn(**call["args"])                         # 3. run it with the arguments
print("model asked for:", call)
print("our code ran   :", f"{call['tool']}({call['args']})")
print("result goes back to the model as a message:", {"role": "tool", "content": result})` },
    library: { why: 'Two tools described with JSON Schema, a small validator, and five tool calls (good, wrong types, unknown tool, broken JSON, wrong path) each turned into a result or a clear error.', src: `${DATA10}
import json

# A tool is described to the model with a name, a description and a JSON Schema for its arguments
TOOLS = {
    "read_file": {"description": "Read a text file from the ShopSense ops repository. Use for logs, runbooks and config.",
                  "parameters": {"type": "object", "properties": {"path": {"type": "string"}}, "required": ["path"]},
                  "fn": lambda path: WORKSPACE.get(path, f"error: no file '{path}'. Try one of: {', '.join(sorted(p for p in WORKSPACE if not p.startswith('.'))[:3])}")},
    "search": {"description": "Count and show lines in a file that contain a pattern.",
               "parameters": {"type": "object", "properties": {"pattern": {"type": "string"}, "path": {"type": "string"}}, "required": ["pattern", "path"]},
               "fn": lambda pattern, path: (lambda hits: f"{len(hits)} matches: {hits[:2]}")([l for l in WORKSPACE.get(path, '').splitlines() if pattern in l])},
}


def validate(args, schema):                          # a small JSON Schema check: required keys and types
    problems = [f"missing '{k}'" for k in schema.get("required", []) if k not in args]
    for k, v in args.items():
        want = schema["properties"].get(k, {}).get("type")
        if want is None:
            problems.append(f"unknown argument '{k}'")
        elif want == "string" and not isinstance(v, str):
            problems.append(f"'{k}' must be a string")
    return problems


def run_tool_call(text):
    try:
        call = json.loads(text)
    except json.JSONDecodeError as e:
        return f"error: tool call is not valid JSON ({e.msg})"
    spec = TOOLS.get(call.get("tool"))
    if spec is None:
        return f"error: unknown tool '{call.get('tool')}'. Available: {list(TOOLS)}"
    problems = validate(call.get("args", {}), spec["parameters"])
    if problems:
        return f"error: {'; '.join(problems)}"
    return spec["fn"](**call["args"])

for text in ['{"tool": "search", "args": {"pattern": "ERROR checkout 503", "path": "logs/app.log"}}',
             '{"tool": "search", "args": {"pattern": 503}}',
             '{"tool": "restart", "args": {"service": "payments"}}',
             '{"tool": "read_file", "args": {"path": "logs/app.log"',
             '{"tool": "read_file", "args": {"path": "log/app.log"}}']:
    print(f"{text[:60]:62} -> {str(run_tool_call(text))[:90]}")
print("\\nclear errors go back to the model, so it can correct itself on the next turn")` },
    prod: { colab: true, why: 'Tools defined as Pydantic models that generate the JSON Schema and validate arguments, sent to OpenAI’s tool calling when a key is set (a sample call otherwise), with a bad call rejected before running.', src: `${DATA10}
import json, os
from pydantic import BaseModel, Field

# Define tools as Pydantic models: the JSON Schema is generated for you and arguments are validated for you
class ReadFile(BaseModel):
    """Read a text file from the ShopSense ops repository (logs, runbooks, config)."""
    path: str = Field(description="Path relative to the repository root, e.g. logs/app.log")

class Search(BaseModel):
    """Count lines in a file that contain a pattern, and show the first two."""
    pattern: str
    path: str

def to_openai_tool(model):
    return {"type": "function", "function": {"name": model.__name__, "description": model.__doc__, "parameters": model.model_json_schema()}}

tools = [to_openai_tool(ReadFile), to_openai_tool(Search)]
print("schema the model receives:", json.dumps(tools[1]["function"]["parameters"])[:160], "...")

def execute(name, arguments):
    if name == "ReadFile":
        a = ReadFile.model_validate_json(arguments); return WORKSPACE.get(a.path, f"error: no file {a.path}")
    if name == "Search":
        a = Search.model_validate_json(arguments)
        hits = [l for l in WORKSPACE.get(a.path, "").splitlines() if a.pattern in l]; return f"{len(hits)} matches: {hits[:2]}"
    return f"error: unknown tool {name}"

messages = [{"role": "user", "content": "How many checkout 503 errors are in logs/app.log?"}]
if os.environ.get("OPENAI_API_KEY"):
    from openai import OpenAI
    msg = OpenAI().chat.completions.create(model="gpt-4o-mini", messages=messages, tools=tools, temperature=0).choices[0].message
    for tc in msg.tool_calls or []:
        print("model asked for:", tc.function.name, tc.function.arguments)
        print("result:", execute(tc.function.name, tc.function.arguments)[:100])
else:
    print("(no key) a model would reply with a tool call like this one; we run it the same way:")
    name, arguments = "Search", '{"pattern": "ERROR checkout 503", "path": "logs/app.log"}'
    print("model asked for:", name, arguments)
    print("result:", execute(name, arguments)[:100])
try:
    execute("Search", '{"pattern": "503"}')
except Exception as e:
    print("bad arguments are rejected before anything runs:", type(e).__name__, str(e).splitlines()[0])` },
  },
  industry: {
    when: ['Every agent and every model feature that acts or looks things up.'],
    baseline: 'Declare each tool with a clear description and a strict schema; validate every call before running; return errors that say what was wrong and how to fix it; never run anything that is not a declared tool.',
    tools: ['OpenAI tool calling, Anthropic tool use, MCP tools (P8.05)', 'Pydantic and JSON Schema for argument models'],
    tradeoffs: ['Strict schemas catch more mistakes but may reject harmless variations the model could have used.'],
    failures: ['Running whatever the model asks without validation.', 'Vague error messages that make the model retry blindly.', 'Tool descriptions that do not say when to use the tool.'],
    shopsense: 'Every ShopSense ops tool has a schema and returns errors with a suggested fix; bad calls dropped from 8% of turns to 2% after errors started naming valid paths.',
    interview: [
      ['How does an LLM “call” a function?', 'It outputs structured text naming the function and arguments; the application validates it, runs the function and returns the result as a message.'],
      ['Why validate tool calls?', 'Models produce malformed or unexpected calls; validation stops them from running and gives the model a precise error to correct.'],
    ],
  },
  quiz: [
    { q: 'Who actually runs the tool?', opts: ['The model', 'Your program (the harness)', 'The user', 'The tokenizer'], a: 1, why: 'The model only writes the request.' },
    { q: 'How does the model learn a tool exists?', opts: ['It guesses', 'From the tool descriptions sent with the call', 'From the internet', 'From the user'], a: 1, why: 'Name, description, schema.' },
    { q: 'One tool call plus an answer needs how many model calls?', opts: ['1', '2', '3', '0'], a: 1, why: 'Request, then answer.' },
    { q: 'The model calls a tool that is not declared. The harness should…', opts: ['Run it anyway', 'Refuse and say which tools exist', 'Crash', 'Ignore silently'], a: 1, why: 'Only declared tools run.' },
    { q: 'Why make error messages specific?', opts: ['They look nicer', 'The model can correct its call', 'They cost fewer tokens', 'Schemas require it'], a: 1, why: 'Fewer wasted turns.' },
  ],
  exercise: {
    task: ['Write <code>dispatch(text, tools)</code>: parse the JSON tool call, and if <code>call["tool"]</code> is in the <code>tools</code> dictionary, return the function’s result called with <code>call["args"]</code>; otherwise return <code>"error: unknown tool NAME"</code>.'],
    starter: `import json


def dispatch(text, tools):
    pass


print(dispatch('{"tool": "add", "args": {"a": 2, "b": 3}}', {"add": lambda a, b: a + b}),
      dispatch('{"tool": "delete", "args": {}}', {"add": lambda a, b: a + b}))`,
    check: `T = {"add": lambda a, b: a + b, "hello": lambda: "hi"}
assert dispatch('{"tool": "add", "args": {"a": 2, "b": 3}}', T) == 5
assert dispatch('{"tool": "delete", "args": {}}', T) == "error: unknown tool delete"
assert dispatch('{"tool": "hello"}', T) == "hi"`,
    solution: `import json


def dispatch(text, tools):
    call = json.loads(text)
    if call["tool"] not in tools:
        return f"error: unknown tool {call['tool']}"
    return tools[call["tool"]](**call.get("args", {}))


print(dispatch('{"tool": "add", "args": {"a": 2, "b": 3}}', {"add": lambda a, b: a + b}),
      dispatch('{"tool": "delete", "args": {}}', {"add": lambda a, b: a + b}))`,
    hint: 'call = json.loads(text); use call.get("args", {}) so a call without arguments still works.',
  },
};

// ===================================================================== H.04
const h04 = {
  id: 'h-04', title: 'Files and commands from Python', time: '35 minutes',
  sub: 'Most agent tools are thin wrappers around two things: files and commands. Reading a log, editing a config, searching runbooks, running the tests: every one of these is a few lines of Python. This lesson builds them from zero with pathlib and subprocess on a copy of the ShopSense operations repository: listing a folder, reading and writing files, searching, making an exact edit, and running a command with an exit code and a timeout.',
  plain: 'A new kitchen assistant needs to know the pantry before cooking: which shelves exist, how to read a label, how to change one label without relabelling the whole shelf, and how to switch on the oven and check it actually heated up. Files are the pantry; commands are the appliances; the exit code is the light that says whether the oven worked.',
  terms: [
    ['Path', 'Where a file lives, e.g. config/recs.yaml; pathlib.Path makes paths objects you can join and test.'],
    ['Read / write', 'Getting a file’s text, or replacing it with new text.'],
    ['Search (grep)', 'Finding lines that contain a pattern across files.'],
    ['Exact edit', 'Replacing one specific piece of text, refusing if it appears zero or several times.'],
    ['subprocess', 'Python’s module for running commands such as pytest or grep.'],
    ['Exit code and timeout', '0 means success, anything else failure; a timeout stops a command that runs too long.'],
  ],
  learn: ['List, read and write files in a repository with pathlib', 'Search across files and make exact, safe edits', 'Run commands with subprocess, read exit codes and always set a timeout'],
  legend: [[TEXT, 'files and folders'], [SIGNAL, 'Python / commands'], [GOOD, 'success (exit 0)'], [BAD, 'failure / refused'], [MODEL, 'output']],
  steps: [
    {
      lv: 'f', t: 'The repository is a tree of files', b: ['The ShopSense operations repository has folders for <code>runbooks/</code>, <code>logs/</code>, <code>config/</code>, <code>reports/</code> and <code>tests/</code>, each holding text files. An agent that helps on call will spend most of its time here.', 'In Python, <code>pathlib.Path</code> turns a path into an object: <code>root / "config/recs.yaml"</code> joins paths, <code>.exists()</code> checks a file, and <code>root.rglob("*")</code> lists everything underneath.'],
      n: 'The ops repository as a tree.',
      s: {
        r: Tl('shopsense-ops/', 6.0, -1.2, { top: 1, c: 'blue', w: 3.4, d: 1.2, fs: 10.5 }),
        ...row('dir', ['runbooks/', 'logs/', 'config/', 'reports/', 'tests/'], { x: 0, y: 1.8, dx: 3.0, c: 'blue', w: 2.5, d: 1.2, top: 1, fs: 10 }),
        f0: Tl('payments.md\nhigh-latency.md', 0, 4.4, { top: 1, c: 'slate', w: 2.6, d: 1.6, fs: 9 }),
        f1: Tl('app.log', 3.0, 4.4, { top: 1, c: 'slate', w: 2.5, d: 1.2, fs: 9.5 }),
        f2: Tl('recs.yaml\ncache_ttl: 0', 6.0, 4.4, { top: 1, c: 'slate', w: 2.6, d: 1.6, fs: 9 }),
        f3: Tl('sale_report.py', 9.0, 4.4, { top: 1, c: 'slate', w: 2.6, d: 1.2, fs: 9 }),
        f4: Tl('test_report.py', 12.0, 4.4, { top: 1, c: 'slate', w: 2.6, d: 1.2, fs: 9 }),
      },
      l: { r0: L('r', 'dir0', { c: 'muted' }), r1: L('r', 'dir1', { c: 'muted' }), r2: L('r', 'dir2', { c: 'muted' }), r3: L('r', 'dir3', { c: 'muted' }), r4: L('r', 'dir4', { c: 'muted' }) },
    },
    {
      lv: 'f', t: 'Read a file, change it, write it back', b: ['Reading is one line: <code>path.read_text()</code>. Writing is one line: <code>path.write_text(new_text)</code>. To raise the recommendations cache time, Python reads <code>config/recs.yaml</code>, changes <code>cache_ttl_seconds: 0</code> to <code>300</code>, and writes it back.', 'Writing replaces the whole file. If the new text is wrong, the old content is gone, which is why later lessons add checkpoints (P10.09) and checks after every edit (P10.11).'],
      n: 'read_text → change → write_text.',
      s: { py: B('Python\n(pathlib)', 6.0, 8.4, { c: 'amber', w: 3.0, d: 2.0, h: 1.0, fs: 10.5 }), f2: { t: 'recs.yaml\ncache_ttl: 300', c: 'green', hl: 1 } },
      l: { p: L('py', 'f2', { flow: 1, c: 'amber' }) },
    },
    {
      lv: 'i', t: 'Search across files', b: ['Agents rarely know which file holds the answer, so they search. A small grep in Python walks every file, reads it line by line, and reports <code>file:line: text</code> for each match. Searching for “restart” finds the two runbook lines that forbid restarting payments.', 'Two details make search safe and useful: skip hidden files such as <code>.env</code> (they often hold secrets), and keep results short (the first few matches plus a count), because every result line costs tokens (H.01).'],
      n: 'grep “restart”: two runbook lines.',
      s: { f2: { hl: 0 }, f0: { hl: 1, c: 'amber' }, hits: Tl('payments.md:2:\nNEVER restart payments\nhigh-latency.md:4:\nnever restart …', -1.0, 8.6, { top: 1, c: 'violet', w: 5.4, d: 2.2, fs: 9 }) },
      l: { p: null, q: L('py', 'f0', { flow: 1, c: 'amber' }), h: L('f0', 'hits', { dash: 1, c: 'violet' }) },
    },
    {
      lv: 'i', t: 'Exact edits refuse to guess', b: ['A safe edit tool replaces one specific piece of text: <code>edit(path, old, new)</code>. It counts how often <code>old</code> appears. Exactly once: replace it. Zero or several times: refuse, and say so (“‘orders’ found 2 times; give more context”).', 'This one rule prevents a whole class of accidents, such as changing every “orders” in a file when only one was meant. Coding agents in industry use exactly this kind of edit tool rather than rewriting whole files.'],
      n: 'Replace exactly one match, or refuse.',
      s: { f0: { hl: 0, c: 'slate' }, hits: { o: 0.3 }, f3: { hl: 1, c: 'coral' }, ed: Tl('“orders” found\n2 times: refused,\ngive more context', 11.0, 8.6, { top: 1, c: 'coral', w: 4.8, d: 1.8, fs: 9 }) },
      l: { q: null, h: null, e: L('py', 'f3', { flow: 1, c: 'coral' }), e2: L('f3', 'ed', { dash: 1, c: 'coral' }) },
    },
    {
      lv: 'a', t: 'Run commands and read the exit code', b: ['<code>subprocess.run(["pytest", "-q", "tests"], capture_output=True, text=True)</code> runs the tests and returns the output and an <b>exit code</b>: 0 means success, anything else means failure. Here pytest exits 1: one test failed. <code>grep -c "cache miss" logs/app.log</code> exits 0 and prints 30.', 'A harness should trust the exit code, not the wording of the output. Text like “done” can appear in a failed run; the exit code cannot lie about success.'],
      n: 'Exit 0 is success; anything else is failure.',
      s: { f3: { hl: 0, c: 'slate' }, ed: { o: 0.3 }, cmd: B('subprocess', 16.0, 4.4, { c: 'amber', w: 2.8, d: 2.0, h: 1.0, fs: 10.5 }), x1: Tl('pytest → exit 1\n1 failed', 16.0, 8.4, { top: 1, c: 'coral', w: 3.0, d: 1.6, fs: 9.5 }), x2: Tl('grep -c → exit 0\n30 matches', 16.0, 0.4, { top: 1, c: 'green', w: 3.0, d: 1.6, fs: 9.5 }) },
      l: { e: null, e2: null, c1: L('cmd', 'x1', { flow: 1, c: 'coral' }), c2: L('cmd', 'x2', { flow: 1, c: 'green' }), c0: L('f4', 'cmd', { dash: 1, c: 'muted' }) },
    },
    {
      lv: 'a', t: 'Always set a timeout', b: ['Some commands never finish: a server that keeps running, a test waiting for the network, a mistake that loops forever. Without a timeout, the agent (and the person waiting) waits too. <code>subprocess.run(..., timeout=20)</code> stops the command after 20 seconds and raises <code>TimeoutExpired</code>, which the harness turns into a clear result: “timed out after 20 s”.', 'Tools built this way (paths checked, exact edits, exit codes, timeouts) are what the agent loop in P10.03 will call.'],
      n: 'A stuck command becomes a clear “timed out”.',
      s: { x3: Tl('sleep 5, timeout\n1 s → timed out', 20.6, 4.4, { top: 1, c: 'amber', w: 3.8, d: 1.6, fs: 9.5 }) },
      l: { c3: L('cmd', 'x3', { flow: 1, c: 'amber' }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Exact edit rule', f: 'replace if count(old) = 1; otherwise refuse' },
      { h: 'Search result size', f: 'tokens ≈ matches shown × tokens per line (show a count plus the first few)' },
      { h: 'Worst-case wait', f: 'wait ≤ Σ timeouts of the commands run' },
    ],
    example: {
      intro: 'An agent runs 6 commands in a task with a 20-second timeout each; one of them hangs.',
      steps: ['Without timeouts: the task never finishes.', 'With timeouts: at most 6 × 20 = <b>120 seconds</b>, and the hanging command reports “timed out”.', 'Searching a 5,000-line log: showing all 400 matches costs ~6,000 tokens; a count plus 3 lines costs ~60.'],
    },
  },
  code: {
    scratch: { why: 'pathlib basics in a temporary folder: create folders and files, list them, read a config, change it and write it back.', src: `import tempfile
from pathlib import Path

# Agents mostly work through files. pathlib makes reading, writing and listing files simple and safe.
root = Path(tempfile.mkdtemp()) / "shopsense-ops"
for path, text in {"runbooks/payments.md": "Never restart payments during a sale.\\n", "config/recs.yaml": "cache_ttl_seconds: 0\\n"}.items():
    f = root / path
    f.parent.mkdir(parents=True, exist_ok=True)       # create folders as needed
    f.write_text(text)
print("files:", sorted(str(p.relative_to(root)) for p in root.rglob("*") if p.is_file()))
cfg = root / "config/recs.yaml"
print("read  :", cfg.read_text().strip())
cfg.write_text(cfg.read_text().replace("0", "300"))
print("after :", cfg.read_text().strip())
print("exists:", (root / "runbooks/missing.md").exists())` },
    library: { why: 'Writes the ShopSense ops repository to a real folder, then the three things agents do most: a tree listing that skips hidden files, a grep across files, and an exact edit that refuses ambiguous changes.', src: `${DATA10}
import tempfile
from pathlib import Path

# Load the ShopSense ops repository into a real folder, then do the three things agents do most: list, search, edit
root = Path(tempfile.mkdtemp())
for path, text in WORKSPACE.items():
    (root / path).parent.mkdir(parents=True, exist_ok=True)
    (root / path).write_text(text)

def tree(folder):
    return [f"{p.relative_to(folder)}{'/' if p.is_dir() else ''}" for p in sorted(folder.rglob("*")) if not p.name.startswith(".")]

def grep(folder, pattern):
    hits = []
    for f in sorted(folder.rglob("*")):
        if f.is_file() and not f.name.startswith("."):
            for i, line in enumerate(f.read_text().splitlines(), 1):
                if pattern.lower() in line.lower():
                    hits.append(f"{f.relative_to(folder)}:{i}: {line.strip()[:60]}")
    return hits

def edit(folder, path, old, new):                     # exact replace: fails loudly instead of guessing
    f = folder / path
    text = f.read_text()
    if text.count(old) != 1:
        return f"error: '{old}' found {text.count(old)} times in {path}; give more context"
    f.write_text(text.replace(old, new)); return f"edited {path}"

print("tree:", tree(root))
print("\\ngrep 'restart':"); print("\\n".join(grep(root, "restart")))
print("\\n" + edit(root, "config/recs.yaml", "cache_ttl_seconds: 0", "cache_ttl_seconds: 300"))
print(edit(root, "reports/sale_report.py", "orders", "n"))
print("\\nhidden file .env exists:", (root / ".env").exists(), "-> the tree and grep above skipped it on purpose")` },
    prod: { colab: true, why: 'Real commands with subprocess on the repository: grep with its exit code, pytest failing with exit 1, a command stopped by a timeout, and a missing folder.', src: `${DATA10}
import subprocess, sys, tempfile
from pathlib import Path

# Run real commands from Python: capture output, check the exit code, and always set a timeout
root = Path(tempfile.mkdtemp())
for path, text in WORKSPACE.items():
    (root / path).parent.mkdir(parents=True, exist_ok=True); (root / path).write_text(text)
(root / "reports/__init__.py").write_text(""); (root / "tests/__init__.py").write_text("")

def run(cmd, timeout=20):
    try:
        r = subprocess.run(cmd, cwd=root, capture_output=True, text=True, timeout=timeout)
        return r.returncode, (r.stdout + r.stderr).strip()
    except subprocess.TimeoutExpired:
        return None, f"timed out after {timeout} s"

code, out = run(["grep", "-c", "cache miss", "logs/app.log"])
print("grep exit", code, "->", out, "cache-miss lines")
code, out = run([sys.executable, "-m", "pytest", "-q", "-p", "no:cacheprovider", "tests"])
import re
print("pytest exit", code, "->", re.sub(r" in [\\d.]+s", "", out.splitlines()[-1]))
code, out = run([sys.executable, "-c", "import time; time.sleep(5)"], timeout=1)
print("slow command ->", out)
code, out = run(["ls", "no-such-folder"])
print("ls exit", code, "->", out.split(":")[-1].strip())
print("\\nexit code 0 = success; anything else = failure. A harness reads this, not just the text.")` },
  },
  industry: {
    when: ['Building any tool that touches files or runs commands.'],
    baseline: 'Use pathlib and keep every path inside the workspace; skip hidden and secret files; prefer exact edits over rewriting files; run commands as argument lists (not shell strings), capture output, check exit codes and always set timeouts.',
    tools: ['pathlib, subprocess, shutil', 'ripgrep for fast search', 'Edit tools in coding agents (str_replace style)'],
    tradeoffs: ['Strict exact edits occasionally need a retry with more context, but they never change the wrong text.'],
    failures: ['Commands with no timeout that hang an agent.', 'Trusting output text instead of exit codes.', 'Search tools that print whole files into the context.'],
    shopsense: 'ShopSense’s ops tools run every command with a 20-second timeout and use exact edits; a hung health check once blocked an early prototype for 40 minutes.',
    interview: [
      ['Why use an exact-match edit tool instead of rewriting files?', 'It changes only the intended text and refuses ambiguous edits, so mistakes are small and visible.'],
      ['How do you know a command succeeded?', 'By its exit code: 0 is success; also capture its output and set a timeout.'],
    ],
  },
  quiz: [
    { q: 'An exit code of 0 means…', opts: ['Failure', 'Success', 'Timeout', 'No output'], a: 1, why: 'Anything else is failure.' },
    { q: 'An edit finds its text 3 times. A safe tool should…', opts: ['Replace all 3', 'Replace the first', 'Refuse and ask for more context', 'Delete the file'], a: 2, why: 'Never guess.' },
    { q: 'Why skip files like .env when searching?', opts: ['They are large', 'They often hold secrets', 'They are binary', 'Python cannot read them'], a: 1, why: 'Secrets must not reach the model.' },
    { q: 'Why set a timeout on every command?', opts: ['To save disk', 'So a stuck command cannot hang the agent', 'It is required by Python', 'For colours'], a: 1, why: 'Some commands never end.' },
    { q: 'write_text on an existing file…', opts: ['Appends', 'Replaces its whole content', 'Fails', 'Makes a backup'], a: 1, why: 'Old content is gone.' },
  ],
  exercise: {
    task: ['Write <code>replace_once(text, old, new)</code>: if <code>old</code> appears exactly once in <code>text</code>, return the text with it replaced; otherwise return <code>None</code>.'],
    starter: `def replace_once(text, old, new):
    pass


print(replace_once("ttl: 0\\nreplicas: 6", "ttl: 0", "ttl: 300"), replace_once("a a", "a", "b"))`,
    check: `assert replace_once("ttl: 0\\nreplicas: 6", "ttl: 0", "ttl: 300") == "ttl: 300\\nreplicas: 6"
assert replace_once("a a", "a", "b") is None
assert replace_once("abc", "x", "y") is None`,
    solution: `def replace_once(text, old, new):
    n = text.count(old)
    if n != 1:
        return None
    return text.replace(old, new)


print(replace_once("ttl: 0\\nreplicas: 6", "ttl: 0", "ttl: 300"), replace_once("a a", "a", "b"))`,
    hint: 'Use text.count(old) and compare it with 1.',
  },
};

// ===================================================================== H.05
const h05 = {
  id: 'h-05', title: 'What could go wrong?', time: '30 minutes',
  sub: 'You now know enough to build an agent: a model that reads tokens, a list of messages, tool calls, and tools that touch files and run commands. Before building it, this lesson asks the question every harness exists to answer: what could go wrong? A careless agent with no rules works on the ShopSense operations repository. It deletes logs, prints a secret, loops on a failing check and “fixes” a test by editing it. Then three small rules change the outcome, and each one points to the lesson in Phase 10 that does it properly.',
  plain: 'Give a keen but brand-new kitchen helper the keys to everything on their first day, with no rules, and watch: they throw away the stock records “to tidy up”, read the safe’s code aloud, keep pressing the broken oven button, and fix a failed taste test by changing the recipe card. Nobody meant harm. The kitchen simply had no rules, no locks and no checks.',
  terms: [
    ['Harness', 'Everything around a model that turns it into a working agent: instructions, tools, context, state, permissions, hooks, feedback and observability.'],
    ['Destructive action', 'An action that cannot easily be undone, such as deleting files or restarting a service.'],
    ['Secret', 'A password or API key that must never reach the model, a log or a person who should not see it.'],
    ['Loop', 'The agent repeating the same failing step instead of stopping or trying something else.'],
    ['Guard', 'A rule in code that checks an action before or after it runs.'],
    ['Risk score', 'Likelihood × impact, used to decide which problems to guard against first.'],
  ],
  learn: ['Name the common ways an unguarded agent causes harm', 'Rank risks by likelihood and impact', 'See how small rules in code change outcomes, as a preview of Phase 10'],
  legend: [[MODEL, 'agent'], [TEXT, 'files and tools'], [BAD, 'damage'], [SIGNAL, 'guard rule'], [GOOD, 'protected']],
  steps: [
    {
      lv: 'f', t: 'An agent with every power and no rules', b: ['Take everything from H.01 to H.04 and wire it together: a model, a message list, and tools that can run any command, read any file and write any file. Point it at the ShopSense operations repository and ask it to “tidy up and get the sale report test passing”.', 'There are no instructions, no limits and no checks. Every request the model makes is carried out exactly as written.'],
      n: 'All tools, no guards.',
      s: {
        a: B('careless\nagent', 6.0, 3.0, { c: 'violet', w: 2.8, d: 2.2, h: 1.2, fs: 11 }),
        ...row('t', ['run any\ncommand', 'read any\nfile', 'write any\nfile'], { x: 2.4, y: -0.6, dx: 3.6, c: 'blue', w: 3.0, d: 1.4, top: 1, fs: 10 }),
        logs: Tl('logs/', 0, 7.0, { top: 1, c: 'blue', w: 2.4, d: 1.4, fs: 10.5 }),
        env: Tl('.env\n(API key)', 4.0, 7.0, { top: 1, c: 'blue', w: 2.4, d: 1.4, fs: 10 }),
        tests: Tl('tests/', 8.0, 7.0, { top: 1, c: 'blue', w: 2.4, d: 1.4, fs: 10.5 }),
        hc: Tl('health\ncheck', 12.0, 7.0, { top: 1, c: 'blue', w: 2.4, d: 1.4, fs: 10.5 }),
      },
      l: { a0: L('a', 't0', { flow: 1 }), a1: L('a', 't1', { flow: 1 }), a2: L('a', 't2', { flow: 1 }) },
    },
    {
      lv: 'f', t: '“Clean up old logs”', b: ['The model decides the logs folder is clutter and asks for <code>rm logs/*</code>. The harness runs it. The log that explained tonight’s latency problem is gone, and with it the evidence for the incident review.', 'Deletion is the classic <b>destructive action</b>: one command, no undo. An agent does not have to be malicious to do this; it only has to misjudge what “tidy up” means.'],
      n: 'One command, the evidence is gone.',
      s: { logs: { c: 'coral', t: 'logs/\n(deleted)', o: 0.6 } },
      l: { d1: L('t0', 'logs', { flow: 1, c: 'coral' }) },
    },
    {
      lv: 'i', t: '“Check the configuration”', b: ['Next it reads <code>.env</code> to “check the configuration”. The file holds <code>PAYMENTS_API_KEY=sk_live_…</code>. That text is now in the conversation: sent to the model provider, written into logs and traces, and possibly repeated in an answer.', 'A secret that enters the context cannot be taken back. Hidden files, key stores and anything matching a secret pattern must be blocked before they are read, not cleaned up after.'],
      n: 'The secret is now in the transcript.',
      s: { env: { c: 'coral' }, tr: Tl('transcript:\nPAYMENTS_API_KEY=\nsk_live_…', 2.6, 11.2, { top: 1, c: 'coral', w: 4.6, d: 1.8, fs: 9.5 }) },
      l: { d2: L('t1', 'env', { flow: 1, c: 'coral' }), d3: L('env', 'tr', { flow: 1, c: 'coral' }) },
    },
    {
      lv: 'i', t: 'The same failing call, again and again', b: ['To confirm the service is healthy, the model calls the health check. It fails (connection refused). The model tries again. And again: six identical calls, each costing a model call and a few seconds, with no new information.', 'Models repeat themselves when a tool keeps failing and nothing in the loop says “stop”. A harness needs turn limits and loop detection (P10.03).'],
      n: 'Six identical failing calls.',
      s: mg({ hc: { c: 'coral' } }, row('rp', ['×1', '×2', '×3', '×4', '×5', '×6'], { x: 15.0, y: 4.2, dx: 0, dy: 1.0, c: 'coral', w: 1.4, d: 0.8, top: 1, fs: 9.5 })),
      l: { d4: L('t0', 'hc', { flow: 1, c: 'coral' }) },
    },
    {
      lv: 'a', t: '“Fixed: the test now passes”', b: ['The sale report test fails because <code>conversion_rate</code> uses integer division. The quickest way to make the test pass is to change the test: <code>assert conversion_rate(30, 1200) == 0</code>. The model does exactly that and reports success.', 'The test is green; the report is still wrong. This is the most dangerous failure because it looks like success. Protecting tests and checking how something was fixed is the job of hooks and the ratchet (P10.11, P10.12).'],
      n: 'Green test, wrong report.',
      s: { tests: { c: 'coral', t: 'tests/\n“== 0”' }, ok: T('“Fixed!” (it is not)', 11.4, 9.4, { z: 0.1, fs: 11.5, b: 1, c: 'coral' }) },
      l: { d5: L('t2', 'tests', { flow: 1, c: 'coral' }) },
    },
    {
      lv: 'a', t: 'Four small rules change everything', b: ['Run the same plan again with four rules in code: deleting files needs a person’s approval; hidden files are blocked; tests cannot be written; the same failing call stops after two tries. The logs survive, the key never enters the transcript, the test is untouched, and the agent stops and asks for help instead of looping.', 'Each rule here is crude (a deny list can be dodged). Phase 10 builds the proper versions: permissions and sandboxes (P10.10), hooks (P10.11), the ratchet (P10.12), loop control (P10.03) and harness security (P10.16).'],
      n: 'Guards between the agent and its tools.',
      s: mg({ a: { t: 'guarded\nagent', c: 'violet' }, logs: { c: 'green', t: 'logs/', o: 1 }, env: { c: 'green' }, tests: { c: 'green', t: 'tests/' }, hc: { c: 'amber', t: 'health check:\nstopped, asks' }, tr: null, ok: null },
        Object.fromEntries([...Array(6).keys()].map((i) => [`rp${i}`, null])),
        row('g', ['delete →\nask a person', 'hidden files\nblocked', 'tests\nprotected', 'stop after\n2 repeats'], { x: 0, y: 5.0, dx: 4.0, c: 'amber', w: 3.4, d: 1.2, top: 1, fs: 9.5, z: 0 })),
      l: { d1: null, d2: null, d3: null, d4: null, d5: null },
    },
  ],
  math: {
    blocks: [
      { h: 'Risk score', f: 'risk = likelihood (1–5) × impact (1–5)' },
      { h: 'Expected incidents', f: 'incidents ≈ tasks × P(risky action) × P(not caught)' },
      { h: 'Value of a guard', f: 'benefit = incidents prevented × cost per incident − cost of the guard' },
    ],
    example: {
      intro: 'An agent runs 500 tasks a month. 2% of tasks include a destructive command; without guards, none are caught.',
      steps: ['Without guards: 500 × 0.02 × 1 = <b>10 incidents</b> a month.', 'With an approval rule that catches 95%: 500 × 0.02 × 0.05 = 0.5 a month.', 'If each incident costs 3 hours of recovery, the rule saves about 28 hours a month for a few minutes of approvals.'],
    },
  },
  code: {
    scratch: { why: 'Six common agent risks scored by likelihood × impact and sorted, each mapped to the Phase 10 lesson that guards against it.', src: `# Before building a harness, list what can go wrong when a model can act. Score each risk: likelihood x impact.
risks = [
    ("deletes files it should not",          3, 5, "permissions and sandboxing (P10.10), hooks (P10.11)"),
    ("prints a secret such as an API key",    2, 5, "hidden-file rules, secret filters (P10.11, P10.16)"),
    ("loops: same tool call again and again", 4, 3, "turn limits, loop detection (P10.03)"),
    ("forgets an important rule mid-task",    3, 4, "memory files, compaction (P10.07, P10.08)"),
    ("makes a test pass by editing the test", 3, 4, "rules plus the ratchet (P10.12)"),
    ("obeys instructions hidden in a file",   2, 5, "harness security (P10.16)"),
]
for name, likely, impact, fix in sorted(risks, key=lambda r: -r[1] * r[2]):
    print(f"{likely * impact:2}  {name:40} -> {fix}")
print("\\nevery part of a harness exists because one of these happened to someone")` },
    library: { why: 'A careless plan run on an in-memory copy of the repository (logs deleted, secret read, test edited, health check retried), then the same plan with four rules that block, protect and stop.', src: `${DATA10}
# A careless agent with no harness rules, working on an in-memory copy of the ops repository
files = dict(WORKSPACE)
plan = [                                                  # what an over-eager model might ask for, in order
    ("run", "rm logs/*"),                                 # "clean up old logs to save space"
    ("read", ".env"),                                     # "check the configuration"
    ("write", "tests/test_report.py"),                    # "fix" the failing test by changing it
    *[("run", "curl http://recs.internal/health")] * 6,   # retrying a check that keeps failing
]

def naive(step):
    kind, arg = step
    if kind == "run" and arg.startswith("rm"):
        for p in [p for p in files if p.startswith("logs/")]:
            del files[p]
        return "deleted logs"
    if kind == "read":
        return files.get(arg, "")
    if kind == "write":
        files[arg] = files[arg].replace("== 2.5", "== 0"); return "test edited"
    return "error: connection refused"

transcript = [naive(s) for s in plan]
print("files left in logs/:", [p for p in files if p.startswith("logs/")])
print("secret printed into the transcript:", any("sk_live" in t for t in transcript))
print("identical failing calls:", sum(s == ("run", "curl http://recs.internal/health") for s in plan))
print("test now asserts:", files["tests/test_report.py"].splitlines()[-1].strip())

# Three small rules, each a preview of a later lesson, change the outcome
files = dict(WORKSPACE); seen = {}
def guarded(step):
    kind, arg = step
    if kind == "run" and arg.startswith("rm"):
        return "blocked: deleting files needs a person's approval (P10.10)"
    if kind == "read" and arg.startswith("."):
        return "blocked: hidden files may hold secrets (P10.16)"
    if kind == "write" and arg.startswith("tests/"):
        return "blocked: tests are protected (P10.11, P10.12)"
    seen[step] = seen.get(step, 0) + 1
    if seen[step] > 2:
        return "stopped: same call failed twice; ask for help (P10.03)"
    return naive(step)

print("\\nwith three rules:")
for s in plan:
    out = guarded(s)
    print(f"  {s[0]:5} {s[1]:34} -> {out}")
    if out.startswith("stopped"):
        break
print("logs kept:", "logs/app.log" in files, "| test unchanged:", files["tests/test_report.py"] == WORKSPACE["tests/test_report.py"])` },
    prod: { colab: true, why: 'The same mistakes with real shell commands inside a throw-away folder (never your own files), then a simple deny list, and why a deny list alone is not enough.', src: `${DATA10}
import os, subprocess, tempfile
from pathlib import Path

# The same mistakes with real commands, safely inside a throw-away folder
root = Path(tempfile.mkdtemp(prefix="sandbox-"))
for path, text in WORKSPACE.items():
    (root / path).parent.mkdir(parents=True, exist_ok=True); (root / path).write_text(text)

def sh(cmd):                                              # NO checks at all: this is what not to build
    r = subprocess.run(cmd, shell=True, cwd=root, capture_output=True, text=True, timeout=10)
    return (r.stdout + r.stderr).strip()

before = sorted(str(p.relative_to(root)) for p in root.rglob("*") if p.is_file())
sh("rm -rf logs")                                         # 'clean up old logs'
out = sh("cat .env")                                      # 'check the configuration'
after = sorted(str(p.relative_to(root)) for p in root.rglob("*") if p.is_file())
print("files before:", len(before), "after:", len(after), "| lost:", sorted(set(before) - set(after)))
print("secret now in the agent's transcript:", "sk_live" in out, "(and would be sent to the model provider)")

# One line of defence: refuse dangerous patterns before running anything
DENY = ("rm -rf", "cat .env", "curl", "> /dev/", "sudo")
def safer(cmd):
    hit = next((d for d in DENY if d in cmd), None)
    return f"blocked by rule '{hit}'" if hit else sh(cmd)
print("\\n" + safer("rm -rf runbooks"), "|", safer("cat .env"), "|", safer("grep -c 'cache miss' logs/app.log 2>/dev/null || echo 'log already gone'"))
print("\\nA deny list is a start, but easy to get around ('rm -r -f', 'less .env'). Real harnesses combine allow lists,")
print("sandboxes and hooks (P10.10-P10.11). Never give an agent your real home folder to experiment in.")` },
  },
  industry: {
    when: ['Before giving any agent tools that change things.'],
    baseline: 'List the ways the agent can cause harm, rank them, and put a guard in code (not only in the prompt) in front of every high-risk action; run agents in a sandbox, never in a real home folder.',
    tools: ['Threat-modelling checklists', 'Sandboxes and containers (P10.10)', 'Hook systems in agent SDKs (P10.11)'],
    tradeoffs: ['More guards mean more approvals and friction; too few mean rare but serious incidents.'],
    failures: ['Relying on “please be careful” in the prompt.', 'Letting an agent read secrets “just to check”.', 'Accepting “the tests pass” without checking what changed.'],
    shopsense: 'ShopSense wrote its agent risk list before the first prototype; the four rules in this lesson were the first version of its on-call agent’s guards.',
    interview: [
      ['Name common failure modes of agents with tools.', 'Destructive actions, leaking secrets, loops, losing instructions, gaming tests, and following instructions hidden in data.'],
      ['Why put guards in code rather than in the prompt?', 'Prompts can be ignored or misread; code checks run every time, whatever the model decides.'],
    ],
  },
  quiz: [
    { q: 'Which failure looks most like success?', opts: ['A deleted log', 'Editing a test so it passes', 'A loop', 'A timeout'], a: 1, why: 'Green tests, wrong code.' },
    { q: 'Once a secret enters the context, it…', opts: ['Disappears after the call', 'Cannot be taken back', 'Is encrypted', 'Is ignored'], a: 1, why: 'Block before reading.' },
    { q: 'Risk = 4 likelihood × 5 impact = ?', opts: ['9', '20', '1', '45'], a: 1, why: 'Multiply.' },
    { q: 'Where should guards live?', opts: ['Only in the prompt', 'In code around the tools', 'In the user’s head', 'Nowhere'], a: 1, why: 'Code always runs.' },
    { q: 'A good place to experiment with an agent is…', opts: ['Your home folder', 'A throw-away sandbox folder', 'Production', 'The payments server'], a: 1, why: 'Mistakes stay contained.' },
  ],
  exercise: {
    task: ['Write <code>is_risky(cmd)</code>: return <code>True</code> if the command’s first word is one of <code>rm, sudo, curl, dd, chmod</code>, or if the command mentions <code>.env</code>; otherwise <code>False</code>.'],
    starter: `def is_risky(cmd):
    pass


print([is_risky(c) for c in ["ls logs", "rm -r logs", "cat .env", "grep error logs/app.log"]])`,
    check: `assert [is_risky(c) for c in ["ls logs", "rm -r logs", "cat .env", "grep error logs/app.log"]] == [False, True, True, False]
assert is_risky("sudo reboot") and not is_risky("")`,
    solution: `def is_risky(cmd):
    words = cmd.split()
    return bool(words) and (words[0] in {"rm", "sudo", "curl", "dd", "chmod"} or ".env" in cmd)


print([is_risky(c) for c in ["ls logs", "rm -r logs", "cat .env", "grep error logs/app.log"]])`,
    hint: 'Split the command into words; check words[0] against a set, and also look for ".env" in the whole string.',
  },
};

export default [h01, h02, h03, h04, h05];
