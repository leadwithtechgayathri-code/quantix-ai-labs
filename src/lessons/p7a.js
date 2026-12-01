import { B, Tl, T, L, Cy, row, bars, mg } from '../kit.js';
import { EMB7, ST, LLM7, FILES } from './p7shared.js';

const DATA = '#c4cdfb', GOOD = '#c1e4b1', BAD = '#ffc4b1', SIGNAL = '#fddf98', MODEL = '#d9cafb';

// ===================================================================== P7.01
const l01 = {
  id: 'p7-01', title: 'What is RAG?', time: '35 minutes',
  sub: 'Retrieval-augmented generation (RAG) answers a question in two moves: first retrieve the passages from your own documents that are relevant, then let the LLM generate an answer from those passages, citing them. The LLM stops guessing from old training data and starts reading ShopSense’s current policy.',
  plain: 'A new support assistant who has never read ShopSense’s policies will answer from what other shops do. A careful one first pulls out the right page of the policy binder, reads the rule, and then answers, pointing to the page. RAG makes the LLM the careful assistant.',
  terms: [
    ['RAG', 'Retrieval-augmented generation: retrieve relevant text, add it to the prompt, then generate the answer.'],
    ['Retriever', 'The part that finds relevant passages, usually vector search over embeddings (Phase 6).'],
    ['Chunk', 'A piece of a document small enough to retrieve and fit in a prompt.'],
    ['Context', 'The retrieved chunks placed in the prompt.'],
    ['Grounded answer', 'An answer based only on the context, with a citation.'],
    ['Recap', 'Prompts (P5.10), embeddings and vector search (Phase 6).'],
  ],
  learn: ['Explain why an LLM alone answers policy questions wrongly', 'Describe the two halves of RAG: indexing ahead of time and answering at question time', 'Build a minimal RAG loop that answers with citations and hands off when the documents are silent'],
  legend: [[SIGNAL, 'question'], [DATA, 'documents'], [MODEL, 'LLM'], [GOOD, 'grounded answer'], [BAD, 'wrong answer']],
  steps: [
    {
      lv: 'f', t: 'The LLM has never read your documents', b: ['Priya asks "Can I exchange a silk saree?". An LLM on its own answers from patterns in its training data: "within 30 days", the old rule, or another shop’s rule. It sounds sure, and it cites nothing.', 'ShopSense’s policy changed on Tuesday to 7 days for silk. The model cannot know that.'],
      n: 'Coral: a confident answer from old training data.',
      warn: true,
      s: {
        q: Tl('"Can I exchange\na silk saree?"', 0, 1.2, { top: 1, c: 'amber', w: 2.8, d: 1.8, fs: 10 }),
        m: B('LLM\nalone', 4.8, 1.2, { c: 'violet', w: 2.2, d: 1.8, h: 1.0, fs: 10 }),
        a: Tl('"Yes, within\n30 days."\nno source', 9.0, 1.2, { top: 1, c: 'coral', w: 2.6, d: 2.0, fs: 10 }),
      },
      l: { a: L('q', 'm', { flow: 1 }), b: L('m', 'a', { flow: 1, c: 'coral' }) },
    },
    {
      lv: 'f', t: 'Retrieve, then generate', b: ['RAG first searches ShopSense’s documents for the passages that answer the question, puts them in the prompt, and asks the LLM to answer only from them and cite them.', 'Now the answer is "7 days, unworn, with tags [returns-v2#p1]", and Priya or Kavya can check the source.'],
      n: 'Green: the answer comes from a document, with its id.',
      clear: true,
      s: {
        q: Tl('question', 0, 1.6, { top: 1, c: 'amber', w: 2.0, d: 1.4, fs: 10.5 }),
        d: Cy('ShopSense\ndocuments', 3.6, -0.6, { c: 'blue', r: 0.9, h: 1.1, fs: 10 }),
        r: B('retrieve', 3.6, 3.0, { c: 'teal', w: 2.0, d: 1.4, h: 0.6, fs: 10 }),
        p: Tl('prompt +\ncontext', 7.2, 1.6, { top: 1, c: 'blue', w: 2.2, d: 1.6, fs: 10 }),
        m: B('LLM', 10.6, 1.6, { c: 'violet', w: 1.8, d: 1.6, h: 1.0, fs: 10.5 }),
        a: Tl('"7 days, unworn"\n[returns-v2#p1]', 14.2, 1.6, { top: 1, c: 'green', w: 3.0, d: 1.8, fs: 10 }),
      },
      l: { a: L('q', 'r', { flow: 1 }), b: L('d', 'r', { flow: 1 }), c: L('r', 'p', { flow: 1 }), d: L('p', 'm', { flow: 1 }), e: L('m', 'a', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'i', t: 'Two halves: indexing and answering', b: ['<b>Indexing</b> happens ahead of time, whenever documents change: load them, split them into chunks, embed each chunk, store the vectors (P7.03–P7.08).', '<b>Answering</b> happens for every question: embed the question, retrieve the nearest chunks, build the prompt, generate (P7.09–P7.11).'],
      n: 'Top row: offline, when documents change. Bottom row: live, per question.',
      clear: true,
      s: mg(
        row('x', ['load', 'chunk', 'embed', 'store'], { x: 0, y: 0, dx: 2.6, c: 'blue', w: 2.2, d: 1.4, top: 1, fs: 10.5 }),
        row('y', ['question', 'retrieve', 'prompt', 'generate'], { x: 0, y: 3.2, dx: 2.6, c: 'amber', w: 2.2, d: 1.4, top: 1, fs: 10.5 }),
        { x3: { c: 'teal' }, y3: { c: 'violet' } },
      ),
      l: { a: L('x0', 'x1', { flow: 1 }), b: L('x1', 'x2', { flow: 1 }), c: L('x2', 'x3', { flow: 1 }), d: L('y0', 'y1', { flow: 1 }), e: L('y1', 'y2', { flow: 1 }), g: L('y2', 'y3', { flow: 1 }), h: L('x3', 'y1', { dash: 1, c: 'muted' }) },
    },
    {
      lv: 'i', t: 'What the prompt looks like', b: ['A RAG prompt has three parts: instructions ("answer only from the context, cite ids, say so if the answer is not there"), the retrieved chunks each labelled with an id, and the question.', 'The ids make citations possible and let you trace any answer back to a page.'],
      n: 'Instructions, labelled context, question.',
      clear: true,
      s: mg(row('p', ['instructions:\nanswer only from\nthe context, cite', 'context:\n[returns-v2#p1]\nSilk sarees: 7 days…', 'question:\nCan I exchange\na silk saree?'], { x: 0, y: 0, dx: 0, dy: 2.4, c: 'blue', w: 3.4, d: 2.0, top: 1, fs: 10 }), { p0: { c: 'violet' }, p2: { c: 'amber' } }),
    },
    {
      lv: 'a', t: 'When the documents are silent', b: ['"Do you offer gift wrapping?" No document covers it: the best chunk scores 0.02. A good RAG system notices weak retrieval and hands off ("passing to the support team") instead of letting the LLM improvise.', 'Handing off honestly is a feature, not a failure (P7.11).'],
      n: 'Bars: similarity of the top 3 chunks for a covered and an uncovered question.',
      clear: true,
      s: mg(bars('c', [0.66, 0.65, 0.63].map((v) => v * 4), { x: 0, y: 0, dx: 1.2, c: 'green', w: 0.8, d: 0.8 }), bars('u', [0.02, 0.01, 0.01].map((v) => v * 4 + 0.05), { x: 5.2, y: 0, dx: 1.2, c: 'coral', w: 0.8, d: 0.8 }), {
        tc: T('silk exchange: covered', 1.2, 3.0, { z: 0.1, fs: 11.5, b: 1, c: 'green' }), tu: T('gift wrap: hand off', 6.6, 3.0, { z: 0.1, fs: 11.5, b: 1, c: 'coral' }),
      }),
    },
    {
      lv: 'a', t: 'Where RAG is used', b: ['Customer support over policies, internal knowledge bases for staff, help for sellers, answers on top of search results, questions over contracts and manuals, and documentation assistants for developers.', 'Whenever answers must come from specific, changing documents, and people need to check the source, RAG is the default architecture.'],
      n: 'Same pattern, different document sets.',
      clear: true,
      s: mg(row('u', ['customer\nsupport', 'staff\nknowledge base', 'seller\nhelp'], { x: 0, y: 0, dx: 2.8, c: 'teal', w: 2.4, d: 1.6, top: 1, fs: 10 }), row('v', ['answers on\nsearch', 'contracts,\nmanuals', 'developer\ndocs'], { x: 0, y: 2.8, dx: 2.8, c: 'teal', w: 2.4, d: 1.6, top: 1, fs: 10 }), {}),
    },
  ],
  math: {
    blocks: [
      { h: 'Retrieve', f: 'C = top-k { chunks c : sim(e(q), e(c)) }        e: embedding model, k ≈ 3–8' },
      { h: 'Generate', f: 'answer = LLM( instructions + C + q )' },
      { h: 'Hand off', f: 'if max sim < τ: hand off instead of answering        τ chosen on test questions' },
    ],
    example: {
      intro: 'Question: "Can I exchange a silk saree?" Top similarities: care-guide#p1 0.66, returns-v2#p2 0.65, returns-v2#p1 0.63; τ = 0.3.',
      steps: ['Top score 0.66 ≥ τ, so answer; the care guide ranks first, but the rule is in the third chunk', 'Context = all three chunks, each with its id', 'The LLM quotes the 7-day rule and cites <b>[returns-v2#p1]</b>. For "gift wrapping" the top score is 0.02 < τ: <b>hand off</b>.'],
    },
  },
  code: {
    scratch: { why: 'RAG in 15 lines of plain Python: pick the document with most shared words, build the prompt with that context, and show what the LLM receives.', src: `# Retrieval-augmented generation in 15 lines: find the relevant text, put it in the prompt, then ask
documents = {
    "returns-v2": "Silk sarees can be exchanged within 7 days of delivery, if unworn with tags attached.",
    "shipping": "Cash on delivery is available for orders up to Rs 10,000.",
    "care-guide": "Dry clean silk sarees only.",
}
question = "Can I exchange a silk saree after two weeks?"

words = set(question.lower().replace("?", "").split())
best = max(documents, key=lambda d: len(words & set(documents[d].lower().replace(",", "").split())))   # 1. retrieve

prompt = f"Answer only from the context and cite it.\\nContext [{best}]: {documents[best]}\\nQuestion: {question}"   # 2. augment
print(prompt)
print("---")
print("3. generate: the LLM reads the rule (7 days) instead of guessing, and can cite", best)` },
    library: { why: 'Chunk and embed ShopSense’s current documents, then compare the LLM alone with RAG on a covered, a partly covered and an uncovered question (simulated LLM).', src: `${EMB7}
chunks = make_chunks(DOCS, current_only=True)               # indexing: split documents into chunks and embed them once
vectors = embed([c["text"] for c in chunks])
print(f"indexed {len(chunks)} chunks from {len({c['doc'] for c in chunks})} documents")

for q in ["Can I exchange a silk saree?", "Do you ship to Singapore?", "Do you offer gift wrapping?"]:
    hits = retrieve(q, chunks, vectors, k=3)              # question time: retrieve, then generate from the retrieved text
    print(f"\\n{q}")
    print("  LLM alone:", llm(q))
    print("  with RAG :", llm(q, [c for c, s in hits]))
    print("  retrieved:", [f"{c['id']} ({s:.2f})" for c, s in hits])` },
    prod: { colab: true, why: 'The same loop with a real embedding model and a real LLM in Colab (OpenAI with your key; offline stand-ins otherwise; outputs shown here come from the stand-ins).', src: `${EMB7}
${ST}
${LLM7}
import numpy as np

chunks = make_chunks(DOCS, current_only=True)
V = np.asarray(encode([c["text"] for c in chunks]))         # real embeddings in Colab (Phase 6), stand-in offline


def ask(question, k=3):
    scores = V @ np.asarray(encode([question]))[0]
    top = [chunks[i] for i in np.argsort(-scores)[:k]]
    return chat(rag_prompt(question, top)), [c["id"] for c in top]


for q in ["Can I exchange a silk saree?", "Is cash on delivery available for a Rs 15,000 order?", "Do you offer gift wrapping?"]:
    bare = chat(f"Question: {q}", system="You are ShopSense's support assistant.")
    answer, used = ask(q)
    print(f"{q}\\n  LLM alone: {bare}\\n  RAG      : {answer}\\n  sources  : {used}")` },
  },
  industry: {
    when: ['Answers must come from your own, changing documents.', 'Users or auditors need to see where an answer came from.'],
    baseline: 'Chunk and embed the documents, retrieve the top 3–5 chunks per question, prompt the LLM to answer only from them with citations, and hand off when retrieval is weak; measure on a golden question set (P7.12).',
    tools: ['LangChain, LlamaIndex, Haystack (P7.16)', 'Embedding models and vector databases (Phase 6)', 'Any chat LLM API (Phase 5)'],
    tradeoffs: ['More retrieved chunks give more context but cost tokens and can distract the model.', 'RAG adds a retrieval step (latency) but removes most guessing.'],
    failures: ['Retrieving the wrong or outdated chunk and answering confidently from it.', 'Letting the LLM answer when nothing relevant was retrieved.', 'No citations, so wrong answers cannot be traced.'],
    shopsense: 'ShopSense’s support assistant now answers policy questions only from the current documents and shows the policy name and page; questions the documents do not cover go to Kavya’s team.',
    interview: [
      ['What is RAG and why use it?', 'Retrieve relevant passages from a knowledge source and give them to the LLM as context, so answers are grounded, current and citable without retraining the model.'],
      ['What happens when retrieval finds nothing relevant?', 'The system should detect weak retrieval and decline or hand off rather than let the model answer from memory.'],
    ],
  },
  quiz: [
    { q: 'RAG stands for…', opts: ['Rapid answer generation', 'Retrieval-augmented generation', 'Random access grounding', 'Ranked answer graph'], a: 1, why: 'Retrieve, then generate.' },
    { q: 'Why does an LLM alone get ShopSense’s silk rule wrong?', opts: ['It is too small', 'It never saw the current policy', 'It cannot read English', 'Temperature too low'], a: 1, why: 'Training data is old and generic.' },
    { q: 'Which half of RAG runs ahead of time?', opts: ['Generating', 'Indexing: load, chunk, embed, store', 'Asking the question', 'Citing'], a: 1, why: 'When documents change.' },
    { q: 'Why label each chunk with an id in the prompt?', opts: ['To save tokens', 'So answers can cite sources', 'Required by the API', 'To sort chunks'], a: 1, why: 'Traceable citations.' },
    { q: 'The best chunk scores 0.02 for a question. Best action?', opts: ['Answer anyway', 'Hand off to a person', 'Raise temperature', 'Retrieve 100 chunks'], a: 1, why: 'The documents are silent.' },
  ],
  exercise: {
    task: ['Write <code>build_prompt(question, chunks)</code>: <code>chunks</code> is a list of (id, text) pairs. Return a string with an instruction line containing "only from the context", one line per chunk as <code>[id] text</code>, and a last line <code>Question: …</code>.'],
    starter: `def build_prompt(question, chunks):
    pass


print(build_prompt("Can I exchange silk?", [("returns-v2#p1", "Silk sarees: 7 days.")]))`,
    check: `p = build_prompt("Can I exchange silk?", [("returns-v2#p1", "Silk sarees: 7 days."), ("shipping#p2", "COD up to Rs 10,000.")])
lines = p.split("\\n")
assert "only from the context" in lines[0]
assert "[returns-v2#p1] Silk sarees: 7 days." in lines and "[shipping#p2] COD up to Rs 10,000." in lines
assert lines[-1] == "Question: Can I exchange silk?"`,
    solution: `def build_prompt(question, chunks):
    lines = ["Answer only from the context. Cite the source id in square brackets."]
    for i, (cid, text) in enumerate(chunks, 1):
        lines.append(f"[{cid}] {text}")
    lines.append(f"Question: {question}")
    return "\\n".join(lines)


print(build_prompt("Can I exchange silk?", [("returns-v2#p1", "Silk sarees: 7 days.")]))`,
    hint: 'Build a list of lines and join them with "\\n".',
  },
};

// ===================================================================== P7.02
const l02 = {
  id: 'p7-02', title: 'Traditional LLM vs RAG', time: '35 minutes',
  sub: 'A traditional LLM answers from knowledge frozen at training time, without sources. RAG answers from documents you control, updated the day they change, with citations. Long context windows and fine-tuning are the other ways to give a model knowledge; each fits different jobs, and sometimes RAG is the wrong choice.',
  plain: 'Asking a well-read friend about ShopSense’s returns gets you what they remember from last year. Asking someone holding today’s policy binder gets today’s rule and the page number. Handing someone the whole 120-page binder for every question also works, but it is slow and expensive.',
  terms: [
    ['Knowledge cutoff', 'The date after which a model has seen no training data.'],
    ['Hallucination', 'A fluent answer that is not supported by facts or sources.'],
    ['Long context', 'Putting whole documents into a large prompt instead of retrieving pieces.'],
    ['Fine-tuning', 'Further training a model on your examples (P5.05); changes behaviour, poor at storing facts.'],
    ['Freshness', 'How quickly a system reflects a change in the source documents.'],
    ['Citation', 'The id of the chunk or page an answer is based on.'],
  ],
  learn: ['Compare an LLM alone and RAG on correctness, citations and freshness', 'Compare the cost of long context and RAG per 1,000 questions', 'Choose between prompt, long context, fine-tuning, tools and RAG for a given need'],
  legend: [[BAD, 'LLM alone'], [GOOD, 'RAG'], [SIGNAL, 'option'], [DATA, 'documents']],
  steps: [
    {
      lv: 'f', t: 'Knowledge frozen at training time', b: ['A model learns from data up to its knowledge cutoff, then stops. When ShopSense changes the silk rule from 30 to 7 days on Tuesday, the model still "knows" 30 days, until someone retrains it, which nobody does for a policy update.', 'Documents can be updated in minutes; models cannot.'],
      n: 'The documents changed; the model did not.',
      s: {
        a: Tl('2025 training\ndata: "30 days"', 0, 0, { top: 1, c: 'slate', w: 3.0, d: 1.6, fs: 10 }),
        m: B('model\n(frozen)', 4.8, 0, { c: 'violet', w: 2.2, d: 1.6, h: 0.9, fs: 10 }),
        p: Tl('Tuesday 2026:\npolicy says 7 days', 0, 3.2, { top: 1, c: 'amber', w: 3.0, d: 1.6, fs: 10 }),
        d: Cy('documents\n(updated)', 4.8, 3.2, { c: 'blue', r: 0.9, h: 1.0, fs: 10 }),
      },
      l: { a: L('a', 'm', { flow: 1 }), b: L('p', 'd', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'f', t: 'Same question, two answers', b: ['LLM alone: "Yes, ShopSense accepts returns of all sarees within 30 days." Confident, outdated, no source.', 'RAG: "Silk sarees can be exchanged within 7 days of delivery, if unworn with tags attached. [returns-v2#p1]" Current and checkable.'],
      n: 'Coral: from memory. Green: from the current document.',
      clear: true,
      s: mg(row('a', ['LLM alone:\n"all sarees,\n30 days"', 'RAG:\n"silk, 7 days,\nunworn"\n[returns-v2#p1]'], { x: 0, y: 0, dx: 4.0, c: 'coral', w: 3.4, d: 2.2, top: 1, fs: 10 }), { a1: { c: 'green' } }),
    },
    {
      lv: 'i', t: 'A scorecard on six questions', b: ['On six test questions, the LLM alone gets 0 right and cites nothing. RAG gets all 6 right and cites a source 5 times; the sixth is an honest hand-off ("gift cards" are not in any document).', 'This set is small and clean. At scale, RAG breaks on poor chunking (P7.06), stale versions (P7.03, P7.08) and look-alike words (P7.11): the rest of the phase.'],
      n: 'Bars: correct answers and answers with a source, out of 6.',
      clear: true,
      s: mg(bars('b', [0.05, 0.05], { x: 0, y: 0, dx: 1.4, c: 'coral', w: 0.9, d: 0.9, labels: ['correct 0', 'cited 0'] }), bars('r', [6, 5].map((v) => v * 0.5), { x: 5.0, y: 0, dx: 1.4, c: 'green', w: 0.9, d: 0.9, labels: ['correct 6', 'cited 5'] }), {
        tb: T('LLM alone', 0.6, 3.2, { z: 0.1, fs: 12, b: 1, c: 'coral' }), tr: T('RAG', 5.8, 3.2, { z: 0.1, fs: 12, b: 1, c: 'green' }),
      }),
    },
    {
      lv: 'i', t: 'Four ways to give a model knowledge', b: ['<b>Put it in the prompt:</b> fine for a page of stable facts (the Phase 5 project). <b>Long context:</b> send whole documents each time; simple, costly. <b>Fine-tuning:</b> teaches style and behaviour; poor at storing facts that change. <b>RAG:</b> retrieve the few relevant passages each time; current and citable.', 'Many systems combine them: a fine-tuned or prompted model, plus RAG for facts, plus tools for live data.'],
      n: 'Each option fits a different job.',
      clear: true,
      s: mg(row('o', ['prompt:\na page of\nstable facts', 'long context:\nwhole documents\nevery time', 'fine-tuning:\nstyle and\nbehaviour', 'RAG:\nchanging facts,\nwith sources'], { x: 0, y: 0, dx: 3.0, c: 'amber', w: 2.6, d: 2.0, top: 1, fs: 10 }), { o3: { c: 'green' } }),
    },
    {
      lv: 'a', t: 'Cost: long context vs RAG', b: ['ShopSense’s full document set is about 120 pages, roughly 60,000 tokens. Sending it with every question costs about ₹764 per 1,000 questions on a small model; retrieving three chunks (about 1,400 tokens) costs about ₹25, roughly 30× less, and answers faster.', 'Long context still has a place: summarising one long contract, or questions that need a whole document at once.'],
      n: 'Bars: ₹ per 1,000 questions (illustrative prices).',
      clear: true,
      s: mg(bars('c', [764, 25].map((v) => v / 250 + 0.1), { x: 0, y: 0, dx: 3.0, c: 'coral', w: 1.4, d: 1.4, labels: ['long context ₹764', 'RAG ₹25'] }), { c1: { c: 'green' } }),
    },
    {
      lv: 'a', t: 'When RAG is the wrong choice', b: ['<b>Live numbers</b> (order status, stock): call a tool or API instead (P5.13, P7.14). <b>Behaviour and tone:</b> prompt or fine-tune. <b>Tiny, stable knowledge:</b> just put it in the prompt. <b>Whole-document tasks</b> (summarise this contract): long context.', 'And RAG is only as good as its index: a stale index gives stale answers, with a citation that makes them look trustworthy.'],
      n: 'Match the tool to the kind of knowledge.',
      clear: true,
      s: mg(row('w', ['order status:\ntool / API', 'tone:\nprompt or\nfine-tune', 'one page of\nfacts: prompt', 'whole contract:\nlong context'], { x: 0, y: 0, dx: 3.0, c: 'teal', w: 2.6, d: 2.0, top: 1, fs: 10 }), {
        st: Tl('stale index →\nstale answers, with\na convincing citation', 3.0, 3.4, { top: 1, c: 'coral', w: 4.0, d: 2.2, fs: 10 }),
      }),
    },
  ],
  math: {
    blocks: [
      { h: 'Cost per 1,000 questions', f: '1,000 × (prompt tokens × price_in + answer tokens × price_out) / 10⁶' },
      { h: 'Long context', f: 'prompt tokens ≈ all documents (60,000)' },
      { h: 'RAG', f: 'prompt tokens ≈ instructions + k × chunk size (≈ 1,400 for k = 3)' },
    ],
    example: {
      intro: 'Small model: $0.15 per million input tokens, $0.60 per million output tokens; 150-token answers; ₹84 per $.',
      steps: ['Long context: 1,000 × (60,000 × 0.15 + 150 × 0.60) / 10⁶ = $9.09 → <b>₹764</b>', 'RAG: 1,000 × (1,400 × 0.15 + 150 × 0.60) / 10⁶ = $0.30 → <b>₹25</b>', 'About 30× cheaper, plus shorter prompts answer faster.'],
    },
  },
  code: {
    scratch: { why: 'A model’s memory vs a document store: change the policy and see which one follows.', src: `# A model's knowledge is frozen at training time; documents can be updated any day
model_memory = {"silk exchange window": "30 days"}            # learned from the 2025 policy
documents = {"silk exchange window": "30 days"}

print("before the change -> model:", model_memory["silk exchange window"], "| documents:", documents["silk exchange window"])
documents["silk exchange window"] = "7 days"                   # Tuesday: the policy changes
print("after the change  -> model:", model_memory["silk exchange window"], "| documents:", documents["silk exchange window"])
print("the model is now wrong until it is retrained; RAG reads the documents, so it is right the same day")` },
    library: { why: 'Score the LLM alone and RAG on six test questions for correctness and citations, list RAG’s misses, and compare prompt sizes.', src: `${EMB7}
TESTS = [("Can I exchange a silk saree?", "7 days"), ("How long do refunds take?", "5 to 7"),
         ("Do you ship outside India?", "does not ship"), ("How should I wash silk?", "Dry clean"),
         ("Is cash on delivery available for a Rs 15,000 order?", "10,000"), ("Do you sell gift cards?", "support team")]
chunks = make_chunks(DOCS, current_only=True)
V = embed([c["text"] for c in chunks])


def score(answer_fn):
    right = cited = 0
    for q, expect in TESTS:
        a = answer_fn(q)
        right += expect.lower() in a.lower(); cited += "[" in a
    return right, cited


bare = score(lambda q: llm(q))
rag = score(lambda q: llm(q, [c for c, s in retrieve(q, chunks, V)]))
print(f"LLM alone: {bare[0]}/{len(TESTS)} correct, {bare[1]} with a source")
print(f"RAG      : {rag[0]}/{len(TESTS)} correct, {rag[1]} with a source")

for q, expect in TESTS:
    a = llm(q, [c for c, s in retrieve(q, chunks, V)])
    if expect.lower() not in a.lower():
        print(f"  RAG miss: {q!r} -> {a[:60]}")

all_text = " ".join(c["text"] for c in chunks)
per_q_rag = sum(len(c["text"].split()) for c, s in retrieve(TESTS[0][0], chunks, V))
print(f"prompt size: whole document set {len(all_text.split()) * 1.3:.0f} tokens vs RAG top 3 {per_q_rag * 1.3:.0f} tokens")
print("ShopSense's full set is ~120 pages (~60,000 tokens): long context on every question costs about 30x more than RAG")` },
    prod: { colab: true, why: 'Cost per 1,000 questions for long context vs RAG, then the same question answered from the current index and from a stale one (outputs shown here come from the stand-ins).', src: `${EMB7}
${LLM7}
# Cost per 1,000 questions: put everything in the prompt (long context) vs retrieve 3 chunks (RAG)
PRICE_IN, PRICE_OUT = 0.15, 0.60                       # USD per million tokens, a small model (check current prices)
USD_TO_INR = 84


def cost_per_1000(prompt_tokens, answer_tokens=150):
    return 1000 * (prompt_tokens * PRICE_IN + answer_tokens * PRICE_OUT) / 1e6 * USD_TO_INR


for name, tokens_in in [("long context, 120 pages", 60_000), ("RAG, 3 chunks of 400 tokens", 1_400)]:
    print(f"{name:30} {tokens_in:>7,} tokens in -> Rs {cost_per_1000(tokens_in):8.2f} per 1,000 questions")

q = "Can I exchange a silk saree?"
fresh = [c for c in make_chunks(DOCS) if c["doc"] == "returns-v2"]
print("RAG answer with the current policy:", chat(rag_prompt(q, fresh)))
stale = [c for c in make_chunks(DOCS) if c["doc"] == "returns-v1"]
print("same question, stale index        :", chat(rag_prompt(q, stale)))
print("RAG is only as fresh as its index: keep it updated (P7.03, P7.08)")` },
  },
  industry: {
    when: ['Deciding how a product should get its knowledge: prompt, long context, fine-tuning, tools or RAG.', 'Explaining to stakeholders why the chatbot gave an outdated answer.'],
    baseline: 'Facts that change → RAG with citations; live data → tools; style → prompt or fine-tune; whole-document tasks → long context. Measure each option on the same questions.',
    tools: ['RAG frameworks (LangChain, LlamaIndex, Haystack)', 'Long-context models', 'Fine-tuning (P5.05), function calling (P5.13)'],
    tradeoffs: ['Long context is simplest but costs far more per question and can miss details in the middle.', 'RAG is cheaper and citable but adds an indexing pipeline to maintain.'],
    failures: ['Fine-tuning on policy documents and expecting it to remember exact rules.', 'Using RAG for live data like stock levels.', 'Trusting a citation from a stale index.'],
    shopsense: 'ShopSense uses RAG for policies and guides, the order tool for order status, and a short system prompt for tone; the full document set is never sent in one prompt.',
    interview: [
      ['RAG or fine-tuning for a company knowledge base?', 'RAG: facts change and need citations; fine-tuning shapes behaviour and format but is unreliable for storing and updating facts.'],
      ['Why not just use a long-context model?', 'It works for small sets or whole-document tasks, but costs far more per question, is slower, and long prompts can bury details; RAG sends only what is relevant.'],
    ],
  },
  quiz: [
    { q: 'The policy changed yesterday. Which answers correctly today?', opts: ['LLM alone', 'RAG with an updated index', 'Both', 'Neither'], a: 1, why: 'Documents update; weights do not.' },
    { q: 'Fine-tuning is best for…', opts: ['Changing facts', 'Style and behaviour', 'Order status', 'Citations'], a: 1, why: 'Not a fact store.' },
    { q: 'Order status should come from…', opts: ['RAG', 'A tool or API', 'Fine-tuning', 'Long context'], a: 1, why: 'Live data.' },
    { q: 'Long context vs RAG on 60,000 vs 1,400 tokens: roughly how much cheaper is RAG?', opts: ['2×', '30×', 'The same', '1,000×'], a: 1, why: 'About ₹764 vs ₹25.' },
    { q: 'A stale index produces…', opts: ['Errors', 'Outdated answers with citations', 'No answers', 'Better answers'], a: 1, why: 'Freshness matters.' },
  ],
  exercise: {
    task: ['Write <code>cost_per_1000(prompt_tokens, answer_tokens, price_in, price_out)</code>: the cost of 1,000 questions, with prices per million tokens.'],
    starter: `def cost_per_1000(prompt_tokens, answer_tokens, price_in, price_out):
    pass


print(cost_per_1000(1000, 100, 0.15, 0.60), cost_per_1000(60000, 100, 0.15, 0.60))`,
    check: `assert abs(cost_per_1000(1000, 100, 0.15, 0.60) - 0.21) < 1e-9
assert abs(cost_per_1000(60000, 100, 0.15, 0.60) - 9.06) < 1e-9
assert cost_per_1000(0, 0, 1, 1) == 0`,
    solution: `def cost_per_1000(prompt_tokens, answer_tokens, price_in, price_out):
    return 1000 * (prompt_tokens * price_in + answer_tokens * price_out) / 1e6


print(cost_per_1000(1000, 100, 0.15, 0.60), cost_per_1000(60000, 100, 0.15, 0.60))`,
    hint: '1000 × (prompt × price_in + answer × price_out) / 1e6.',
  },
};

// ===================================================================== P7.03
const l03 = {
  id: 'p7-03', title: 'Document ingestion', time: '40 minutes',
  sub: 'Ingestion turns files from many sources into clean records with text and metadata: source, page, version, effective date, status, audience and language. Good ingestion knows which version of each policy is current, skips files that have not changed, and runs every time a document is updated, because RAG can only answer from what was ingested.',
  plain: 'Before a librarian can help readers, every new book must be catalogued: title, edition, date, which shelf, whether it replaces an older edition. A book that was never catalogued cannot be found; an old edition left on the shelf gets handed out by mistake.',
  terms: [
    ['Loader / reader', 'Code that reads one file type (PDF, DOCX, HTML) into text plus metadata.'],
    ['Metadata', 'Facts about a document: source, page, version, date, status, audience, language.'],
    ['Content hash', 'A fingerprint of the file’s contents (SHA-256); it changes when the content changes.'],
    ['Incremental ingestion', 'Re-processing only new or changed documents.'],
    ['Superseded', 'An old version replaced by a newer one; kept for audit, never retrieved.'],
    ['LlamaIndex SimpleDirectoryReader', 'A LlamaIndex reader that loads a folder of mixed files into Documents.'],
  ],
  learn: ['Load files of different types into records with useful metadata', 'Keep exactly one current version of each policy', 'Ingest incrementally using content hashes'],
  legend: [[DATA, 'source file'], [MODEL, 'loader'], [GOOD, 'current record'], [BAD, 'superseded / skipped']],
  steps: [
    {
      lv: 'f', t: 'Where the documents come from', b: ['ShopSense’s knowledge lives in PDFs from the legal team, Word files from support, FAQ web pages, help-desk articles and a few database tables.', 'Ingestion collects them into one place, in one format, so the rest of the pipeline does not care where each came from.'],
      n: 'Many sources, one ingestion step.',
      s: mg(row('s', ['policy\nPDFs', 'Word\nguides', 'FAQ web\npages', 'help-desk\narticles'], { x: 0, y: 0, dx: 0, dy: 2.0, c: 'blue', w: 2.4, d: 1.5, top: 1, fs: 10 }), {
        i: B('ingestion', 5.0, 3.0, { c: 'violet', w: 2.4, d: 2.0, h: 1.0, fs: 10.5 }),
        r: Cy('records:\ntext +\nmetadata', 9.4, 3.0, { c: 'green', r: 1.0, h: 1.2, fs: 10 }),
      }),
      l: { a: L('s0', 'i', { flow: 1 }), b: L('s1', 'i', { flow: 1 }), c: L('s2', 'i', { flow: 1 }), d: L('s3', 'i', { flow: 1 }), e: L('i', 'r', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'f', t: 'Loaders: files in, text and metadata out', b: ['Each file type needs a loader that knows its format: a PDF loader extracts page text, a DOCX loader reads paragraphs and tables, an HTML loader strips menus and scripts.', 'Every loader returns the same shape: text plus a metadata dictionary.'],
      n: 'One loader per file type, one output shape.',
      clear: true,
      s: {
        f: Tl('returns-v2.pdf', 0, 1.2, { top: 1, c: 'blue', w: 2.6, d: 1.4, fs: 10 }),
        l: B('PDF\nloader', 4.4, 1.2, { c: 'violet', w: 2.0, d: 1.6, h: 0.8, fs: 10 }),
        r: Tl('text: "Silk sarees can be\nexchanged within 7 days…"\nmetadata: source, page 1', 8.8, 1.2, { top: 1, c: 'green', w: 4.2, d: 2.2, fs: 10 }),
      },
      l: { a: L('f', 'l', { flow: 1 }), b: L('l', 'r', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'i', t: 'Metadata that matters later', b: ['Record what you will need for retrieval and trust: <b>source</b> and <b>page</b> (citations), <b>version</b>, <b>effective date</b> and <b>status</b> (freshness), <b>audience</b> (customer or seller: access, P7.08), <b>language</b> (Tamil FAQ), and a <b>content hash</b> (change detection).', 'Metadata added now becomes filters in P7.09 and citations in P7.11.'],
      n: 'Each field earns its place later in the pipeline.',
      clear: true,
      s: mg(row('m', ['source,\npage', 'version,\neffective date,\nstatus', 'audience', 'language', 'sha256'], { x: 0, y: 0, dx: 2.6, c: 'amber', w: 2.2, d: 1.8, top: 1, fs: 10 }), {
        u: T('→ citations · freshness · access · filters · change detection', -0.6, 6.2, { z: 0.1, fs: 11.5, b: 1, c: 'teal' }),
      }),
    },
    {
      lv: 'i', t: 'One current version per policy', b: ['Both the 2025 policy (30 days) and the 2026 policy (7 days) are in the folder. If both are indexed, retrieval may return the old one, which is exactly the story’s failure.', 'Mark each version current or superseded; index only current versions, and keep superseded ones for audit.'],
      n: 'Grey: superseded, kept but never retrieved.',
      clear: true,
      s: {
        a: Tl('returns-v1\n30 days · 2025\nsuperseded', 0, 0, { top: 1, c: 'slate', w: 2.8, d: 2.0, fs: 10 }),
        b: Tl('returns-v2\n7 days · 2026-11-24\ncurrent', 0, 3.2, { top: 1, c: 'green', w: 2.8, d: 2.0, fs: 10 }),
        ix: Cy('index', 5.6, 3.2, { c: 'teal', r: 0.9, h: 1.0, fs: 10.5 }),
        au: Cy('audit\narchive', 5.6, 0, { c: 'slate', r: 0.9, h: 1.0, fs: 10 }),
      },
      l: { a: L('b', 'ix', { flow: 1, c: 'green' }), b: L('a', 'au', { dash: 1, c: 'muted' }) },
    },
    {
      lv: 'a', t: 'Ingest only what changed', b: ['Store a SHA-256 hash of each file. On the next run, compare: identical hash → skip; new or different → ingest again (and replace its old chunks, P7.08).', 'With six documents and one edit (a COD fee added to the shipping policy), the second run re-processes one file and skips five. At thousands of documents, that is minutes instead of hours.'],
      n: 'Green: re-ingested. Grey: unchanged, skipped.',
      clear: true,
      s: mg(row('d', ['returns-v1', 'returns-v2', 'shipping\n(edited)', 'care-guide', 'seller-terms', 'faq-ta'], { x: 0, y: 0, dx: 2.3, c: 'slate', w: 2.0, d: 1.4, top: 1, fs: 10 }), { d2: { c: 'green' } }),
    },
    {
      lv: 'a', t: 'An ingestion pipeline in production', b: ['Trigger on change (Meena uploads a new policy) or on a schedule; load; clean (P7.05); chunk (P7.06); embed (P7.07); upsert into the vector store (P7.08); log what was processed and alert on failures.', 'Track "time from document change to answerable": ShopSense’s target is under one hour.'],
      n: 'Each stage is a later lesson in this phase.',
      clear: true,
      s: mg(row('p', ['trigger', 'load', 'clean', 'chunk', 'embed', 'upsert'], { x: 0, y: 0, dx: 2.3, c: 'teal', w: 1.9, d: 1.4, top: 1, fs: 10 }), {
        t: T('target: change → answerable in under 1 hour', 0.4, 4.6, { z: 0.1, fs: 12, b: 1, c: 'amber' }),
      }),
      l: { a: L('p0', 'p1', { flow: 1 }), b: L('p1', 'p2', { flow: 1 }), c: L('p2', 'p3', { flow: 1 }), d: L('p3', 'p4', { flow: 1 }), e: L('p4', 'p5', { flow: 1 }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Change detection', f: 'ingest(d) ⇔ hash(d) ≠ stored_hash(d.id)' },
      { h: 'Current version', f: 'current(title) = the version with the latest effective date that has started' },
      { h: 'Work saved', f: 'documents processed = new + changed, not all' },
    ],
    example: {
      intro: '2,000 policy and guide pages; 25 change in a week; processing takes 1.5 s per page.',
      steps: ['Full re-ingestion: 2,000 × 1.5 s = <b>50 minutes</b>', 'Incremental: 25 × 1.5 s ≈ <b>38 seconds</b>', 'Same index, a fraction of the work, so updates can run every few minutes.'],
    },
  },
  code: {
    scratch: { why: 'Pick a loader by file extension, skip files whose hash has not changed, and build a record with metadata.', src: `import hashlib

LOADERS = {".pdf": "PDF loader", ".docx": "DOCX loader", ".html": "HTML loader", ".md": "text loader"}
files = {"returns-v2.pdf": "Silk sarees: 7 days...", "faq-ta.docx": "பட்டு புடவைகளை 7 நாட்களுக்குள்...", "notes.xlsx": "?"}
seen = {"returns-v2.pdf": hashlib.sha256("Silk sarees: 7 days...".encode()).hexdigest()}   # from yesterday's run

for name, content in files.items():
    ext = name[name.rfind("."):]
    if ext not in LOADERS:
        print(f"skip {name}: no loader for {ext}")
        continue
    digest = hashlib.sha256(content.encode()).hexdigest()
    if seen.get(name) == digest:
        print(f"skip {name}: unchanged since the last run")
        continue
    record = {"source": name, "loader": LOADERS[ext], "sha256": digest[:12], "chars": len(content)}
    print("ingest", record)` },
    library: { why: 'Ingest the ShopSense document set with metadata and hashes, edit one document and re-run (only it is re-ingested), then list the current and superseded versions.', src: `${EMB7}
import hashlib


def ingest(docs, seen):
    records, skipped = [], 0
    for d in docs:
        text = "\\n".join(d["pages"])
        h = hashlib.sha256(text.encode()).hexdigest()
        if seen.get(d["id"]) == h:
            skipped += 1
            continue
        seen[d["id"]] = h
        records.append({"id": d["id"], "title": d["title"], "version": d["version"], "effective": d["effective"],
                        "status": d["status"], "audience": d["audience"], "lang": d["lang"], "pages": len(d["pages"]), "sha256": h[:10]})
    return records, skipped


seen = {}
recs, skipped = ingest(DOCS, seen)
print(f"first run: ingested {len(recs)}, skipped {skipped}")
for r in recs[:3]:
    print("  ", r)

DOCS[2]["pages"][1] += "\\nCash on delivery has a Rs 40 fee."               # one document is edited
recs, skipped = ingest(DOCS, seen)
print(f"second run: ingested {[r['id'] for r in recs]}, skipped {skipped} unchanged")

current = {}
for d in DOCS:                                                          # keep one current version per title
    if d["status"] == "current":
        current[d["title"]] = d["id"]
print("current version per policy:", current)
print("superseded (keep for audit, never retrieve):", [d["id"] for d in DOCS if d["status"] == "superseded"])` },
    prod: { colab: true, why: 'Write the documents as real PDF and DOCX files, then load the folder with LlamaIndex’s SimpleDirectoryReader, attaching version, status, language and hash metadata to every document.', src: `${EMB7}
${FILES}
import hashlib, os
from llama_index.core import SimpleDirectoryReader

folder = "shopsense_docs"
print("files:", make_files(folder))
META = {d["id"]: d for d in DOCS}


def file_meta(path):                                     # metadata attached to every document LlamaIndex loads
    d = META[os.path.splitext(os.path.basename(path))[0]]
    return {"doc_id": d["id"], "version": d["version"], "effective": d["effective"], "status": d["status"],
            "audience": d["audience"], "lang": d["lang"], "sha256": hashlib.sha256(open(path, "rb").read()).hexdigest()[:10]}


docs = SimpleDirectoryReader(folder, file_metadata=file_meta).load_data()
print(f"LlamaIndex loaded {len(docs)} documents (one per file) with our metadata attached")
print("example metadata:", {k: docs[0].metadata[k] for k in ["doc_id", "version", "effective", "status", "lang", "sha256"]})
current = [d for d in docs if d.metadata["status"] == "current"]
print(f"current documents to index: {len(current)}; superseded skipped: {len(docs) - len(current)}")` },
  },
  industry: {
    when: ['Building or maintaining any RAG system: ingestion quality limits answer quality.', 'Documents change regularly and must be answerable quickly.'],
    baseline: 'One loader per file type, a metadata schema (source, page, version, effective date, status, audience, language, hash), incremental runs triggered on change, and a log of what was ingested.',
    tools: ['LlamaIndex readers (SimpleDirectoryReader, LlamaHub connectors)', 'LangChain document loaders (partner packages)', 'Haystack converters (P7.05)'],
    tradeoffs: ['Rich metadata costs effort up front but enables filters, citations and access control later.', 'Frequent ingestion keeps answers fresh but must be cheap: incremental by hash.'],
    failures: ['Indexing every version of a policy, so the old rule is retrieved.', 'Losing the page number, so citations are vague.', 'A silent ingestion failure: the new policy never reaches the index.'],
    shopsense: 'When Meena uploads a policy, ShopSense marks the previous version superseded, ingests only the new file, and alerts if it is not answerable within an hour.',
    interview: [
      ['What metadata would you store for RAG documents?', 'Source, page or section, version, effective date, status, audience or permissions, language, and a content hash for change detection.'],
      ['How do you keep a RAG index up to date?', 'Trigger ingestion on document changes, detect changes with content hashes, replace old chunks, and retire superseded versions from retrieval.'],
    ],
  },
  quiz: [
    { q: 'What does a loader produce?', opts: ['Embeddings', 'Text plus metadata', 'Answers', 'Chunks only'], a: 1, why: 'Same shape for every type.' },
    { q: 'Why store a content hash?', opts: ['Security only', 'To detect changed files', 'For citations', 'To compress'], a: 1, why: 'Skip unchanged files.' },
    { q: 'Both 2025 and 2026 policies are indexed. Risk?', opts: ['None', 'The old rule can be retrieved', 'Slower embedding', 'Too few chunks'], a: 1, why: 'Index only current versions.' },
    { q: 'Which metadata enables citations?', opts: ['Language', 'Source and page', 'Hash', 'Audience'], a: 1, why: 'Trace answers to pages.' },
    { q: 'One of 2,000 documents changed. Incremental ingestion processes…', opts: ['2,000', '1', '0', '1,000'], a: 1, why: 'Only the changed one.' },
  ],
  exercise: {
    task: ['Write <code>changed(seen, docs)</code>: <code>seen</code> maps id → SHA-256 hex digest from the last run; <code>docs</code> maps id → text now. Return the ids (in input order) that are new or whose text hash differs.'],
    starter: `import hashlib


def changed(seen, docs):
    pass


seen = {"a": hashlib.sha256(b"old").hexdigest()}
print(changed(seen, {"a": "old", "b": "new"}), changed(seen, {"a": "edited"}))`,
    check: `import hashlib
seen = {"a": hashlib.sha256(b"old").hexdigest(), "b": hashlib.sha256(b"same").hexdigest()}
assert changed(seen, {"a": "old", "b": "same"}) == []
assert changed(seen, {"a": "edited", "b": "same", "c": "new"}) == ["a", "c"]`,
    solution: `import hashlib


def changed(seen, docs):
    out = []
    for doc_id, text in docs.items():
        h = hashlib.sha256(text.encode()).hexdigest()
        if seen.get(doc_id) != h:
            out.append(doc_id)
    return out


seen = {"a": hashlib.sha256(b"old").hexdigest()}
print(changed(seen, {"a": "old", "b": "new"}), changed(seen, {"a": "edited"}))`,
    hint: 'hashlib.sha256(text.encode()).hexdigest(), compared with seen.get(doc_id).',
  },
};

// ===================================================================== P7.04
const l04 = {
  id: 'p7-04', title: 'PDF and DOCX processing', time: '40 minutes',
  sub: 'A PDF stores characters at positions on a page, with no paragraphs, columns or tables; a DOCX stores paragraphs with styles and real tables. Good processing recovers reading order, headings, lists and tables, ideally as Markdown, because that structure decides how well documents can be chunked and cited.',
  plain: 'A PDF is like a photograph of a printed page: you can see the heading and the table, but the computer sees only letters scattered at coordinates. A Word file is like the typist’s original: it knows which line is a heading and which cells form a table.',
  terms: [
    ['Text layer', 'The characters and positions stored in a PDF; scanned PDFs have none (OCR, P7.05).'],
    ['Reading order', 'The sequence a person reads text in; must be reconstructed for PDFs, especially with columns.'],
    ['Layout-aware parsing', 'Using font sizes, positions and lines to recover headings, lists and tables.'],
    ['Styles (DOCX)', 'Named paragraph types such as Heading 1, stored in the file.'],
    ['Markdown', 'Plain text with light structure (# headings, - lists, | tables), ideal input for chunking.'],
    ['pypdf / python-docx', 'Python libraries that read PDF and DOCX files.'],
  ],
  learn: ['Explain how PDFs and DOCX files store text differently', 'Reconstruct reading order and recover headings, lists and tables', 'Use pypdf, python-docx and a layout-aware LangChain loader to produce structured text'],
  legend: [[DATA, 'file content'], [GOOD, 'recovered structure'], [BAD, 'lost structure'], [MODEL, 'parser']],
  steps: [
    {
      lv: 'f', t: 'Positions vs structure', b: ['A PDF says "draw ‘Delivery times’ at (40, 120) in 16-point bold". It does not say "this is a heading". A DOCX says "paragraph, style Heading 1: Delivery times".', 'So DOCX structure can be read directly, while PDF structure must be inferred.'],
      n: 'Left: what a PDF stores. Right: what a DOCX stores.',
      s: {
        p: Tl('PDF:\n"Delivery times"\nat (40, 120), 16 pt', 0, 0, { top: 1, c: 'blue', w: 3.2, d: 2.0, fs: 10 }),
        d: Tl('DOCX:\nHeading 1:\n"Delivery times"', 5.2, 0, { top: 1, c: 'green', w: 3.2, d: 2.0, fs: 10 }),
        tp: T('structure must be inferred', 0.8, 3.0, { z: 0.1, fs: 11.5, b: 1, c: 'blue' }), td: T('structure is stored', 6.0, 3.0, { z: 0.1, fs: 11.5, b: 1, c: 'green' }),
      },
    },
    {
      lv: 'f', t: 'Reading order', b: ['Read row by row, a two-column page mixes topics: "Delivery times Payments Dispatched within 2 days. UPI and cards accepted…". Chunks built from that text mix shipping and payment rules.', 'Detecting the columns first keeps each topic together.'],
      n: 'Coral: row by row. Green: column by column.',
      warn: true,
      clear: true,
      s: mg(row('c', ['Delivery\ntimes', 'Payments'], { x: 0, y: 0, dx: 4.0, c: 'blue', w: 2.6, d: 1.4, top: 1, fs: 10 }), {
        bad: Tl('row by row:\n"Delivery times\nPayments…"', 0, 2.8, { top: 1, c: 'coral', w: 3.4, d: 2.2, fs: 10 }),
        good: Tl('by column:\ndelivery rules,\nthen payment rules', 4.6, 2.8, { top: 1, c: 'green', w: 3.4, d: 2.2, fs: 10 }),
      }),
    },
    {
      lv: 'i', t: 'Recover headings, lists and tables', b: ['Rules recover most structure from a PDF: large or bold text is a heading; lines starting with "-" or "•" are list items; text aligned in columns with separators is a table row; text near the top and bottom edge on every page is a header or footer.', 'The result can be written as Markdown: # for headings, - for lists, | for tables.'],
      n: 'Each span classified, then written as Markdown.',
      clear: true,
      s: mg(row('b', ['16 pt →\nheading', '"- " →\nlist item', 'a | b | c →\ntable row', 'top / bottom →\nheader, footer'], { x: 0, y: 0, dx: 3.0, c: 'amber', w: 2.6, d: 1.8, top: 1, fs: 10 }), { b3: { c: 'slate' },
        md: Tl('# Delivery times\n- Tamil Nadu:\n  2 to 4 days', 3.0, 3.2, { top: 1, c: 'green', w: 3.6, d: 2.2, fs: 10 }) }),
    },
    {
      lv: 'i', t: 'DOCX: styles and tables survive', b: ['python-docx gives each paragraph with its style name (Heading 1, List Bullet) and each table as rows and cells: ShopSense’s care table comes out as [Fabric, Washing, Ironing], [Silk, Dry clean only, Low heat].', 'Simple text extractors flatten tables into a column of words; keep the rows (P7.05 turns them into sentences).'],
      n: 'Green: rows kept. Coral: a flattened table.',
      clear: true,
      s: {
        t: Tl('Silk |\nDry clean only |\nLow heat', 0, 0, { top: 1, c: 'green', w: 3.2, d: 2.2, fs: 10 }),
        f: Tl('Silk\nDry clean only\nLow heat…\nCotton…', 0, 3.0, { top: 1, c: 'coral', w: 2.8, d: 2.2, fs: 10 }),
        tg: T('python-docx table', 5.0, 0.4, { z: 0.1, fs: 11.5, b: 1, c: 'green' }), tf: T('plain text extract', 4.2, 3.6, { z: 0.1, fs: 11.5, b: 1, c: 'coral' }),
      },
    },
    {
      lv: 'a', t: 'Layout-aware parsers write Markdown', b: ['Instead of writing rules yourself, layout-aware parsers do it: LangChain’s maintained <code>PyMuPDF4LLMLoader</code> (package langchain-pymupdf4llm), Docling and Unstructured turn PDFs into Markdown with headings, lists and tables.', 'Note: the classic loaders in langchain-community (PyPDFLoader and others) are no longer maintained; LangChain now points to partner packages. Plain pypdf plus a LangChain <code>Document</code> also works for simple files.'],
      n: 'Markdown keeps the structure that chunking needs.',
      clear: true,
      s: {
        p: Tl('returns-v2.pdf', 0, 1.2, { top: 1, c: 'blue', w: 2.6, d: 1.4, fs: 10 }),
        l: B('layout-aware\nparser', 4.4, 1.2, { c: 'violet', w: 2.6, d: 1.8, h: 0.9, fs: 10 }),
        m: Tl('# Returns and Exchanges\nSilk sarees can be\nexchanged within 7 days…', 9.0, 1.2, { top: 1, c: 'green', w: 4.0, d: 2.2, fs: 10 }),
      },
      l: { a: L('p', 'l', { flow: 1 }), b: L('l', 'm', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'a', t: 'Difficult files', b: ['Scanned pages have no text layer and need OCR (P7.05). Repeating headers and footers pollute every chunk (P7.05). Forms, rotated pages, multi-column brochures and password-protected PDFs each need handling.', 'Check each page: is there a text layer, how many columns, is it mostly a table? Then route it to the right parser, and log pages that failed.'],
      n: 'Route each page to the parser it needs.',
      clear: true,
      s: mg(row('h', ['scanned:\nno text layer', 'headers,\nfooters', 'multi-\ncolumn', 'forms,\ntables', 'password\nprotected'], { x: 0, y: 0, dx: 2.6, c: 'coral', w: 2.2, d: 1.8, top: 1, fs: 10 }), {
        r: Tl('check each page →\nroute → log failures', 2.6, 3.2, { top: 1, c: 'teal', w: 4.0, d: 1.8, fs: 10 }),
      }),
    },
  ],
  math: {
    blocks: [
      { h: 'Reading order (one column)', f: 'sort spans by (y, x)' },
      { h: 'Reading order (two columns)', f: 'sort spans by (column, y, x)        column = x ≥ page_width / 2' },
      { h: 'Heading rule', f: 'heading ⇔ font size ≥ body size + 4 pt (or bold and short)' },
    ],
    example: {
      intro: 'Spans: (300, 120, "Payments"), (40, 120, "Delivery times"), (40, 140, "Dispatched…"), (300, 140, "UPI…"); page width 600.',
      steps: ['By (y, x): Delivery times, Payments, Dispatched…, UPI… → topics mixed', 'Columns: x < 300 → left; x ≥ 300 → right', 'By (column, y, x): <b>Delivery times, Dispatched…</b> then <b>Payments, UPI…</b>'],
    },
  },
  code: {
    scratch: { why: 'Text spans with positions from a two-column page: read row by row (mixed) and column by column (correct).', src: `# Inside a PDF, text is placed at positions; there are no "paragraphs" or "columns", only (x, y) spans.
spans = [  # (x, y, text): y grows down the page; a two-column page
    (300, 120, "Payments"), (40, 120, "Delivery times"),
    (40, 140, "Dispatched within 2 days."), (300, 140, "UPI and cards accepted."),
    (40, 160, "2-4 days in Tamil Nadu."), (300, 160, "COD up to Rs 10,000."),
]
naive = " ".join(t for x, y, t in sorted(spans, key=lambda s: (s[1], s[0])))
print("row by row :", naive)
left = [t for x, y, t in sorted(spans, key=lambda s: s[1]) if x < 200]
right = [t for x, y, t in sorted(spans, key=lambda s: s[1]) if x >= 200]
print("by column  :", " ".join(left), "|", " ".join(right))
print("reading row by row mixes the two columns; detecting columns first keeps each topic together")` },
    library: { why: 'Classify the spans of a simplified PDF page into headings, list items, table rows and headers or footers by font size and position, then write the page as Markdown.', src: `${EMB7}
# A simplified page as a PDF parser sees it: text spans with font size and position
page = [
    {"y": 40, "size": 8, "text": "ShopSense - Shipping and Payments (v3)"},
    {"y": 70, "size": 16, "text": "Delivery times"},
    {"y": 95, "size": 11, "text": "Orders are dispatched within 2 days."},
    {"y": 112, "size": 11, "text": "- Tamil Nadu: 2 to 4 days"},
    {"y": 129, "size": 11, "text": "- Elsewhere in India: 4 to 7 days"},
    {"y": 160, "size": 16, "text": "Payments"},
    {"y": 185, "size": 11, "text": "Method | Limit | Fee"},
    {"y": 202, "size": 11, "text": "Cash on delivery | Rs 10,000 | none"},
    {"y": 800, "size": 8, "text": "Page 1 - Effective 2026-06-01"},
]


def classify(span, body=11):
    if span["y"] < 50 or span["y"] > 780:
        return "header/footer"
    if span["size"] >= body + 4:
        return "heading"
    if span["text"].startswith("- "):
        return "list item"
    if span["text"].count("|") >= 2:
        return "table row"
    return "paragraph"


blocks = [(classify(s), s["text"]) for s in page]
for kind, text in blocks:
    print(f"{kind:14} {text}")
markdown = "\\n".join(("# " + t) if k == "heading" else t for k, t in blocks if k != "header/footer")
print("--- as Markdown for chunking ---")
print(markdown)` },
    prod: { colab: true, why: 'Real files: pypdf page text, python-docx headings and table rows, LangChain Documents with page metadata, and Markdown from LangChain’s layout-aware PyMuPDF4LLMLoader.', src: `${EMB7}
${FILES}
from pypdf import PdfReader
from docx import Document as DocxDocument
from langchain_core.documents import Document

folder = "shopsense_docs"
make_files(folder)

reader = PdfReader(f"{folder}/shipping.pdf")              # 1. pypdf: plain text per page
print(f"pypdf: {len(reader.pages)} pages | page 1 starts:", repr(reader.pages[0].extract_text()[:70]))

docx = DocxDocument(f"{folder}/care-guide.docx")          # 2. python-docx: styles and tables survive
print("DOCX headings:", [p.text for p in docx.paragraphs if p.style.name.startswith("Heading")])
table = docx.tables[0]
print("DOCX table rows:", [[c.text for c in r.cells] for r in table.rows][:3])

# 3. LangChain Documents: one per page with metadata (built from pypdf, no extra loader package needed)
lc_docs = [Document(page_content=p.extract_text(), metadata={"source": "shipping.pdf", "page": i + 1})
           for i, p in enumerate(reader.pages)]
print("LangChain:", len(lc_docs), "Documents |", lc_docs[1].metadata)

# 4. Layout-aware parsing to Markdown with LangChain's maintained PDF loader (langchain-pymupdf4llm)
try:
    from langchain_pymupdf4llm import PyMuPDF4LLMLoader
    md = PyMuPDF4LLMLoader(f"{folder}/returns-v2.pdf", mode="page", use_ocr=False).load()   # OCR: P7.05
    print("PyMuPDF4LLM keeps headings as Markdown:", repr(md[0].page_content[:90]))
except ImportError:
    print("pip install langchain-pymupdf4llm for layout-aware Markdown output")` },
  },
  industry: {
    when: ['Any RAG system over PDFs or Word files, which is most of them.', 'Documents with tables, columns, headers or scans.'],
    baseline: 'Use a layout-aware parser that outputs Markdown for PDFs, python-docx (or a DOCX converter) for Word files, keep page numbers, and inspect a sample of parsed pages by eye.',
    tools: ['pypdf, python-docx', 'langchain-pymupdf4llm (PyMuPDF4LLMLoader), Docling, Unstructured', 'Haystack converters (PyPDFToDocument, DOCXToDocument)'],
    tradeoffs: ['Simple extractors are fast but lose structure; layout-aware parsers keep it but are slower and heavier.', 'Markdown output enables heading-based chunking (P7.06) at the cost of an extra parsing step.'],
    failures: ['Two-column pages read row by row, mixing topics in every chunk.', 'Tables flattened into lists of words.', 'Never looking at the parsed text before indexing it.'],
    shopsense: 'ShopSense parses policy PDFs to Markdown, keeps page numbers for citations, and samples ten parsed pages per new document for a quick visual check.',
    interview: [
      ['Why is PDF text extraction hard?', 'PDFs store positioned glyphs, not paragraphs or tables, so reading order, headings and tables must be inferred; scanned PDFs have no text at all.'],
      ['Why convert documents to Markdown before chunking?', 'Markdown keeps headings, lists and tables, so chunks can follow the document’s structure and carry section titles.'],
    ],
  },
  quiz: [
    { q: 'What does a PDF store?', opts: ['Paragraph styles', 'Characters at positions', 'Markdown', 'HTML'], a: 1, why: 'Structure must be inferred.' },
    { q: 'A two-column page read row by row…', opts: ['Is fine', 'Mixes the two topics', 'Loses numbers', 'Doubles the text'], a: 1, why: 'Detect columns first.' },
    { q: 'Which keeps table rows from a DOCX?', opts: ['Plain text extract', 'python-docx tables', 'OCR', 'Embeddings'], a: 1, why: 'Rows and cells.' },
    { q: 'Why Markdown output?', opts: ['Smaller files', 'Keeps headings, lists and tables for chunking', 'Required by LLMs', 'Faster OCR'], a: 1, why: 'Structure for P7.06.' },
    { q: 'A scanned PDF page has no text layer. You need…', opts: ['pypdf', 'OCR', 'python-docx', 'A bigger model'], a: 1, why: 'P7.05.' },
  ],
  exercise: {
    task: ['Write <code>reading_order(spans)</code>: spans are (x, y, text) on a page 400 wide with two columns split at x = 200. Return the texts joined by spaces: the whole left column top to bottom, then the right column.'],
    starter: `def reading_order(spans):
    pass


print(reading_order([(300, 10, "B1"), (40, 10, "A1"), (40, 20, "A2"), (300, 20, "B2")]))`,
    check: `assert reading_order([(300, 10, "B1"), (40, 10, "A1"), (40, 20, "A2"), (300, 20, "B2")]) == "A1 A2 B1 B2"
assert reading_order([(250, 5, "R"), (10, 50, "L")]) == "L R"
assert reading_order([]) == ""`,
    solution: `def reading_order(spans):
    return " ".join(t for x, y, t in sorted(spans, key=lambda s: (s[0] >= 200, s[1], s[0])))


print(reading_order([(300, 10, "B1"), (40, 10, "A1"), (40, 20, "A2"), (300, 20, "B2")]))`,
    hint: 'Sort by (x >= 200, y, x).',
  },
};

export default [l01, l02, l03, l04];
