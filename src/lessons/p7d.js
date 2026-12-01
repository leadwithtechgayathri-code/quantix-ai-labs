import { B, Tl, T, L, Cy, row, bars, mg } from '../kit.js';
import { EMB7, ST, LLM7 } from './p7shared.js';

const DATA = '#c4cdfb', GOOD = '#c1e4b1', BAD = '#ffc4b1', SIGNAL = '#fddf98', MODEL = '#d9cafb';

// ===================================================================== P7.13
const l13 = {
  id: 'p7-13', title: 'Advanced RAG', time: '45 minutes',
  sub: 'Basic RAG fails in predictable ways: the right chunk is retrieved but the answer quotes the wrong sentence, a matched sentence lacks its surrounding conditions, or a question needs facts spread over many chunks. Advanced patterns fix specific failures: small-to-big retrieval, reranking, sentence windows, knowledge graphs (GraphRAG), handling tables and images, and choosing long context instead when it fits. Each adds cost and latency, so add them only where the golden set shows the failure.',
  plain: 'A good librarian who keeps handing over the right book but the wrong page learns to bookmark exact paragraphs, to read the paragraph before and after, and to keep a summary sheet for questions like "which items have a 30-day window?". Each trick costs a little time, so she uses each only for the kind of question that needs it.',
  terms: [
    ['Small-to-big', 'Match on small chunks (sentences), then give the LLM the larger parent section.'],
    ['Sentence window', 'Retrieve a sentence and pass it with its neighbouring sentences.'],
    ['Reranker', 'A second, more careful scorer over the retrieved candidates (P6.11).'],
    ['GraphRAG', 'Extracting entities and relations into a knowledge graph to answer questions that span many chunks.'],
    ['Multimodal RAG', 'Retrieving tables, images or diagrams, often via captions or vision models.'],
    ['Long context', 'Sending whole documents when they are few and short enough (P7.02).'],
  ],
  learn: ['Diagnose a RAG failure from the golden set and pick the pattern that fixes it', 'Apply small-to-big retrieval, sentence windows and reranking', 'Explain GraphRAG, multimodal RAG and the cost of each stage'],
  legend: [[BAD, 'failure'], [GOOD, 'fix'], [DATA, 'chunk'], [SIGNAL, 'cost']],
  steps: [
    {
      lv: 'f', t: 'Common ways RAG fails', b: ['From the golden set (P7.12): the right chunk was retrieved, but the answer quoted another sentence in it ("Final sale…" for the exchange fee). Other common failures: the matched sentence lacks its conditions; the question needs facts from many chunks; the answer is in a table or image.', 'Name the failure first; then choose the fix.'],
      n: 'Four failures, four different fixes.',
      warn: true,
      s: mg(row('f', ['right chunk,\nwrong sentence', 'sentence without\nits conditions', 'facts spread\nover many chunks', 'answer in a\ntable or image'], { x: 0, y: 0, dx: 3.0, c: 'coral', w: 2.6, d: 1.8, top: 1, fs: 10 }), {}),
    },
    {
      lv: 'f', t: 'Small chunks plus a reranker', b: ['Retrieve 8 single-sentence chunks instead of 3 two-sentence ones, then let a reranker pick the one that best covers the question. On the 8 hard questions, answers correct rise from 6/8 to 8/8: the exchange fee (Rs 79) and express delivery (next day) are now answered correctly.', 'A reranker reads the question and each candidate together (P6.11), so it notices "second exchange" and "express".'],
      n: 'Bars: answers correct out of 8.',
      clear: true,
      s: mg(bars('a', [6, 8].map((v) => v * 0.4), { x: 0, y: 0, dx: 3.2, c: 'amber', w: 1.4, d: 1.4, labels: ['2-sentence top 3: 6/8', 'sentences + rerank: 8/8'] }), { a1: { c: 'green' } }),
    },
    {
      lv: 'i', t: 'Small to big, and sentence windows', b: ['A single sentence matches precisely but can lose its conditions ("If the pickup fails twice, drop the parcel at India Post" without "start the return in the app"). Small-to-big retrieves the sentence and passes its parent section; a sentence window passes the sentence with one or two neighbours.', 'In LlamaIndex: <code>SentenceWindowNodeParser</code> plus <code>MetadataReplacementPostProcessor</code>.'],
      n: 'Match small, read bigger.',
      clear: true,
      s: {
        s: Tl('matched sentence:\n"If the pickup fails\ntwice…"', 0, 1.2, { top: 1, c: 'amber', w: 3.0, d: 2.0, fs: 10 }),
        w: Tl('window: previous +\nmatched + next\nsentence', 5.0, 1.2, { top: 1, c: 'blue', w: 3.0, d: 2.0, fs: 10 }),
        m: B('LLM reads\nthe window', 9.8, 1.2, { c: 'violet', w: 2.4, d: 1.6, h: 0.8, fs: 10 }),
      },
      l: { a: L('s', 'w', { flow: 1 }), b: L('w', 'm', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'i', t: 'Cost and latency of each stage', b: ['Every addition costs time: rewriting a follow-up (~300 ms, an LLM call), embedding the query (~20 ms), retrieval (a few ms), reranking 20 candidates (~60 ms), generation (first tokens after ~700 ms). Streaming hides much of the generation time.', 'Budget per stage, measure p95, and remove stages that do not move the golden-set metrics.'],
      n: 'Bars: milliseconds per stage (illustrative).',
      clear: true,
      s: mg(bars('l', [300, 20, 5, 60, 700].map((v) => v / 200 + 0.1), { x: 0, y: 0, dx: 2.0, c: 'amber', w: 1.0, d: 1.0, labels: ['rewrite 300', 'embed 20', 'retrieve 5', 'rerank 60', 'generate 700'] }), { l4: { c: 'coral' } }),
    },
    {
      lv: 'a', t: 'GraphRAG: facts that span chunks', b: ['"Which items have a 30-day window?" needs every rule, not the top 3 chunks. GraphRAG extracts entities and relations (cotton sarees → 30 days, kurtas → 30 days, silk sarees → 7 days) into a graph, then answers by querying it: here cotton sarees, kurtas and veshtis.', 'Microsoft’s GraphRAG and LlamaIndex property graphs do this at scale with an LLM extracting the graph. It costs extra indexing, and pays off for "list", "compare" and "how many" questions.'],
      n: 'A tiny graph built from the returns policy.',
      clear: true,
      s: {
        c: Cy('30 days', 5.0, 2.0, { c: 'green', r: 0.8, h: 0.9, fs: 10.5 }), s7: Cy('7 days', 5.0, -1.2, { c: 'amber', r: 0.8, h: 0.9, fs: 10.5 }),
        a: Tl('silk sarees', 0, -1.2, { top: 1, c: 'blue', w: 2.4, d: 1.2, fs: 10 }), b: Tl('cotton sarees', 0, 0.8, { top: 1, c: 'blue', w: 2.4, d: 1.2, fs: 10 }),
        k: Tl('kurtas', 0, 2.6, { top: 1, c: 'blue', w: 2.4, d: 1.2, fs: 10 }), v: Tl('veshtis', 0, 4.4, { top: 1, c: 'blue', w: 2.4, d: 1.2, fs: 10 }),
      },
      l: { a: L('a', 's7', { flow: 1 }), b: L('b', 'c', { flow: 1, c: 'green' }), c: L('k', 'c', { flow: 1, c: 'green' }), d: L('v', 'c', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'a', t: 'Tables, images and long context', b: ['<b>Tables:</b> keep them as Markdown or one sentence per row (P7.05), or store the table separately and query it. <b>Images and scanned diagrams:</b> caption them with a vision model, or use multimodal embeddings. <b>Long context:</b> when the relevant document set is small (a single contract), sending it whole can beat RAG on simplicity.', 'Choose per question type, measured on the golden set.'],
      n: 'Pick the representation that keeps the answer findable.',
      clear: true,
      s: mg(row('m', ['tables:\nMarkdown or\nrow sentences', 'images:\ncaptions or\nmultimodal', 'small sets:\nlong context'], { x: 0, y: 0, dx: 3.2, c: 'teal', w: 2.8, d: 2.0, top: 1, fs: 10 }), {}),
    },
  ],
  math: {
    blocks: [
      { h: 'Rerank pipeline', f: 'C = top-n by embedding (n ≈ 8–50) → top-m by reranker (m ≈ 1–5) → LLM' },
      { h: 'Latency', f: 'p95 ≈ Σ stage p95s (sequential stages)' },
      { h: 'When to add a stage', f: 'add if Δ metric on the golden set > 0 and latency/cost stay within budget' },
    ],
    example: {
      intro: 'Baseline: 6/8 correct, 0.9 s. Small chunks + reranker: 8/8 correct, +60 ms.',
      steps: ['Gain: +2 questions (+25 points) on the hard set', 'Cost: +60 ms (~7% latency), no extra LLM call', 'Keep it. A query-rewriting step that added 300 ms but no gain on single-turn questions would be enabled only for follow-ups.'],
    },
  },
  code: {
    scratch: { why: 'Small-to-big by hand: a matched sentence, and the parent section that is sent to the LLM instead.', src: `# Small-to-big: match on a small chunk (precise), answer from its parent section (complete)
parents = {"returns#p2": "Conditions: Custom-stitched blouses and clearance items cannot be returned. A blouse piece attached "
                         "to a saree must be returned with the saree. To start a return, open the order in the app; a courier "
                         "collects the item within 3 days. If the pickup fails twice, drop the parcel at any India Post office."}
children = {"returns#p2.c3": ("returns#p2", "If the pickup fails twice, drop the parcel at any India Post office.")}
question = "What if the courier never comes?"
child_id, (parent_id, text) = next(iter(children.items()))
print("matched child :", text)
print("sent to LLM   :", parents[parent_id][:110], "...")
print("the parent adds the conditions around the matched sentence (how to start a return, the 3-day pickup)")` },
    library: { why: 'The two golden-set failures from P7.12, fixed: single-sentence chunks, top 8, a stand-in reranker keeping the best one; then a tiny knowledge graph built from the returns policy answering "which items have 30 days?".', src: `${EMB7}
import re
GOLDEN = [("Can I exchange a silk saree?", "7 days"), ("How long do refunds take?", "5 to 7"),
          ("What does a second exchange cost?", "Rs 79"), ("How fast is express delivery?", "next day"),
          ("Is cash on delivery available for a Rs 15,000 order?", "10,000"), ("Do you ship outside India?", "outside India"),
          ("How should I wash silk?", "Dry clean"), ("Do you sell gift cards?", "support team")]
docs = [d for d in DOCS if d["status"] == "current" and d["audience"] == "customer" and d["lang"] == "en"]
sections = section_chunks(docs)                               # P7.12 baseline: 2-sentence chunks
SV = embed([c["text"] for c in sections])
sentences = section_chunks(docs, n=1)                         # small chunks for matching
TV = embed([c["text"] for c in sentences])


def rerank(q, cands):                                         # a stand-in reranker: does the chunk cover what was asked?
    qc = {WORD2C.get(w) for w in tokens(q)} - {None}
    qw = {w for w in tokens(q) if len(w) > 3}
    def score(c):
        cc = {WORD2C.get(w) for w in tokens(c["text"])} - {None}
        return len(qc & cc) + 0.5 * len(qw & set(tokens(c["text"]))) + 0.3 * float(embed_one(c["text"]) @ embed_one(q))
    return sorted(cands, key=score, reverse=True)


def baseline(q):
    return llm(q, [sections[i] for i in np.argsort(-(SV @ embed_one(q)))[:3]])


def advanced(q):
    small = [sentences[i] for i in np.argsort(-(TV @ embed_one(q)))[:8]]      # retrieve 8 small chunks
    best = rerank(q, small)[:1]                                                # rerank, keep the best one
    return llm(q, best)


for name, fn in [("2-sentence chunks, top 3", baseline), ("sentences, top 8 + rerank", advanced)]:
    ok = sum(p.lower() in fn(q).lower() for q, p in GOLDEN)
    print(f"{name:26} answers correct {ok}/{len(GOLDEN)}")

# GraphRAG idea: facts as a small graph answer "which / how many" questions that chunks scatter
graph = {}
for s in split_sentences(DOCS[1]["pages"][0]):
    m = re.search(r"(.+?) can be (?:returned or )?exchanged within (\\d+) days", s)
    if m:
        for item in re.split(r",\\s*| and ", m.group(1).replace("Silk sarees", "silk sarees")):
            graph[item.strip().lower()] = int(m.group(2))
print("graph:", graph)
print("items with a 30-day window:", [k for k, v in graph.items() if v == 30])` },
    prod: { colab: true, why: 'LlamaIndex SentenceWindowNodeParser and MetadataReplacementPostProcessor: match one sentence, read its window; plus a per-stage latency budget (with a key, a real LLM answers from the windows).', src: `${EMB7}
${ST}
${LLM7}
import time
import numpy as np
from llama_index.core import Document as LIDocument, VectorStoreIndex, Settings
from llama_index.core.node_parser import SentenceWindowNodeParser
from llama_index.core.postprocessor import MetadataReplacementPostProcessor
from llama_index.core.embeddings import BaseEmbedding


class LIEmb(BaseEmbedding):
    def _get_text_embedding(self, text): return np.asarray(encode([text]))[0].tolist()
    def _get_query_embedding(self, query): return self._get_text_embedding(query)
    async def _aget_query_embedding(self, query): return self._get_query_embedding(query)


Settings.embed_model = LIEmb(model_name=MODEL)
docs = [LIDocument(text="\\n".join(split_sentences(p)), metadata={"doc_id": d["id"], "page": i + 1})
        for d in DOCS if d["status"] == "current" and d["audience"] == "customer" and d["lang"] == "en"
        for i, p in enumerate(d["pages"])]
parser = SentenceWindowNodeParser.from_defaults(window_size=1)        # one sentence per node + 1 neighbour each side
nodes = parser.get_nodes_from_documents(docs)
index = VectorStoreIndex(nodes)
retriever = index.as_retriever(similarity_top_k=2)
swap = MetadataReplacementPostProcessor(target_metadata_key="window")  # small to match, window to read

q = "What does a second exchange cost?"
t = time.perf_counter(); hits = retriever.retrieve(q); t_ret = (time.perf_counter() - t) * 1000
print(f"{len(nodes)} sentence nodes | matched: {hits[0].node.get_content()[:70]!r}")
print("LLM reads  :", repr(swap.postprocess_nodes(hits)[0].node.get_content()[:140]))
if LLM.startswith("OpenAI"):                                          # a real LLM reads the windows and answers
    ctx = [{"id": f"{h.node.metadata['doc_id']}#p{h.node.metadata['page']}", "text": h.node.metadata["window"]} for h in hits]
    print("answer     :", chat(rag_prompt(q, ctx)))
else:
    print("answer     : (set OPENAI_API_KEY to let a real LLM answer from these windows)")

budget = {"rewrite follow-up": 300, "embed query": 20, "retrieve": t_ret, "rerank 20": 60, "generate (stream starts)": 700}
print("latency budget (ms):", {k: round(v) for k, v in budget.items()}, "| total", round(sum(budget.values())))` },
  },
  industry: {
    when: ['The golden set shows a specific failure that basic RAG cannot fix.', 'Questions that aggregate, compare or depend on tables and images.'],
    baseline: 'Start simple; add reranking and small-to-big/sentence windows first (cheap, large gains); consider GraphRAG for aggregation-heavy questions and multimodal handling for visual documents; measure every addition.',
    tools: ['Rerankers (cross-encoders, rerank APIs)', 'LlamaIndex node parsers and postprocessors, LangChain parent-document retriever', 'Microsoft GraphRAG, LlamaIndex property graphs, Neo4j'],
    tradeoffs: ['Each stage adds latency, cost and things to maintain.', 'GraphRAG is powerful for global questions but expensive to build and keep current.'],
    failures: ['Adding every advanced technique at once, so no one knows which one helped.', 'Reranking a pool that never contained the answer.', 'A stale knowledge graph after documents change.'],
    shopsense: 'ShopSense retrieves 20 single-sentence chunks, reranks to the best 3 with a small cross-encoder, expands each to its sentence window, and keeps a small graph of "item → return window" rules rebuilt whenever the returns policy changes.',
    interview: [
      ['Your RAG retrieves the right document but answers wrongly. What do you try?', 'Smaller chunks or sentence windows so the context is focused, a reranker, clearer prompts, or a stronger model; confirm with the golden set.'],
      ['When would you use GraphRAG?', 'For questions that need facts from many places (list, compare, count, summarise themes), where top-k chunks cannot hold all the evidence.'],
    ],
  },
  quiz: [
    { q: 'Right chunk retrieved, wrong sentence quoted. A good fix?', opts: ['More documents', 'Smaller chunks + a reranker', 'Higher temperature', 'Delete the chunk'], a: 1, why: '6/8 → 8/8.' },
    { q: 'Small-to-big means…', opts: ['Big chunks only', 'Match small chunks, pass their parent', 'Summaries only', 'Compress context'], a: 1, why: 'Precision and context.' },
    { q: '"Which items have a 30-day window?" suits…', opts: ['Top-3 retrieval', 'A knowledge graph (GraphRAG)', 'HyDE', 'Streaming'], a: 1, why: 'Facts across chunks.' },
    { q: 'Why not add every advanced technique?', opts: ['They are illegal', 'Each adds latency and cost; measure each', 'Frameworks forbid it', 'They reduce recall'], a: 1, why: 'Add on evidence.' },
    { q: 'A scanned diagram holds the answer. Option?', opts: ['Ignore it', 'Caption it with a vision model or use multimodal embeddings', 'BM25', 'Bigger chunks'], a: 1, why: 'Multimodal RAG.' },
  ],
  exercise: {
    task: ['Write <code>small_to_big(child_hits, parents, child_parent)</code>: map each retrieved child id to its parent id, keep the first occurrence of each parent in order, and return the parents’ texts.'],
    starter: `def small_to_big(child_hits, parents, child_parent):
    pass


print(small_to_big(["c1", "c2", "c3"], {"P1": "section one", "P2": "section two"}, {"c1": "P1", "c2": "P1", "c3": "P2"}))`,
    check: `P = {"P1": "one", "P2": "two"}
M = {"c1": "P1", "c2": "P1", "c3": "P2"}
assert small_to_big(["c1", "c2", "c3"], P, M) == ["one", "two"]
assert small_to_big(["c3", "c1"], P, M) == ["two", "one"]
assert small_to_big([], P, M) == []`,
    solution: `def small_to_big(child_hits, parents, child_parent):
    out = []
    for c in child_hits:
        p = child_parent[c]
        if p not in out:
            out.append(p)
    return [parents[p] for p in out]


print(small_to_big(["c1", "c2", "c3"], {"P1": "section one", "P2": "section two"}, {"c1": "P1", "c2": "P1", "c3": "P2"}))`,
    hint: 'Collect parent ids in order without duplicates, then look up their texts.',
  },
};

// ===================================================================== P7.14
const l14 = {
  id: 'p7-14', title: 'Hybrid RAG', time: '40 minutes',
  sub: 'Hybrid RAG combines retrieval methods and data sources. Keyword search (BM25) finds exact terms such as "Final sale", "EMI" or "Nilgiris" that embeddings blur; vector search finds paraphrases; reciprocal rank fusion merges them. And many questions need structured data too: "Can I still exchange order SS-2210?" needs the order’s delivery date from the database and the exchange rule from the policy, combined by code.',
  plain: 'One assistant remembers exact phrases, another understands what people mean, and a third can look up any order in the system. A good answer to "Can I still exchange my order?" uses the order system for the date and the policy binder for the rule, and does the date arithmetic itself.',
  terms: [
    ['Hybrid search', 'Keyword (BM25) and vector retrieval run together and fused (P6.10).'],
    ['Reciprocal rank fusion (RRF)', 'Merging rankings by adding 1 / (k + rank) from each.'],
    ['Structured data', 'Rows in a database: orders, prices, stock; queried, not retrieved.'],
    ['Text-to-SQL', 'An LLM writing a database query from a question; needs strict guardrails.'],
    ['DocumentJoiner', 'A Haystack component that merges results from several retrievers, for example with RRF.'],
    ['Recap', 'BM25 and fusion (P6.10), function calling (P5.13).'],
  ],
  learn: ['Explain which questions keyword search finds and vector search misses', 'Build a hybrid retriever with RRF in Python and in Haystack', 'Combine policy retrieval with order data to answer questions about a specific order'],
  legend: [[DATA, 'keyword result'], [MODEL, 'vector result'], [GOOD, 'fused / answer'], [SIGNAL, 'structured data']],
  steps: [
    {
      lv: 'f', t: 'Exact words still matter', b: ['"Is delivery to the Nilgiris slower?" and "Can I return a saree bought as Final sale?" hinge on exact terms. Vector search drifts to general delivery and return rules; BM25 finds the sentences that contain "Nilgiris" and "Final sale".', 'In the code below, vector search misses 2 of 4 test questions in its top 3; BM25 and hybrid find all 4.'],
      n: 'Answer chunk in the top 3, by method.',
      s: mg(row('h', ['vector:\n2 of 4', 'BM25:\n4 of 4', 'hybrid:\n4 of 4'], { x: 0, y: 0, dx: 3.0, c: 'green', w: 2.6, d: 1.8, top: 1, fs: 11 }), { h0: { c: 'coral' } }),
    },
    {
      lv: 'f', t: 'Fuse with reciprocal rank fusion', b: ['Run both retrievers, take each one’s top 10, and give every chunk 1 / (60 + rank) from each list. Chunks that both like rise to the top; chunks only one found still get a place.', 'RRF needs no score normalisation, which is why it is the default in many tools.'],
      n: 'Two rankings, one fused list.',
      clear: true,
      s: {
        q: Tl('question', 0, 1.6, { top: 1, c: 'amber', w: 2.0, d: 1.4, fs: 10.5 }),
        k: B('BM25\ntop 10', 3.8, 0, { c: 'blue', w: 2.0, d: 1.6, h: 0.8, fs: 10 }), v: B('vector\ntop 10', 3.8, 3.2, { c: 'violet', w: 2.0, d: 1.6, h: 0.8, fs: 10 }),
        f: B('RRF', 7.6, 1.6, { c: 'amber', w: 1.8, d: 1.6, h: 0.6, fs: 10.5 }),
        r: Tl('top 3\nfor the LLM', 11.0, 1.6, { top: 1, c: 'green', w: 2.4, d: 1.6, fs: 10 }),
      },
      l: { a: L('q', 'k', { flow: 1 }), b: L('q', 'v', { flow: 1 }), c: L('k', 'f', { flow: 1 }), d: L('v', 'f', { flow: 1 }), e: L('f', 'r', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'i', t: 'Hybrid retrieval in Haystack', b: ['A Haystack pipeline connects <code>InMemoryBM25Retriever</code> and <code>InMemoryEmbeddingRetriever</code> to a <code>DocumentJoiner(join_mode="reciprocal_rank_fusion")</code>. The same pattern runs on Elasticsearch, OpenSearch, Qdrant or Weaviate, which offer built-in hybrid search.', 'Filters (status, audience) apply to both retrievers.'],
      n: 'Two retrievers, one joiner.',
      clear: true,
      s: mg(row('h', ['BM25\nretriever', 'embedding\nretriever'], { x: 0, y: 0, dx: 0, dy: 3.0, c: 'blue', w: 2.6, d: 1.6, top: 1, fs: 10 }), { h1: { c: 'violet' },
        j: B('DocumentJoiner\n(RRF)', 5.0, 1.5, { c: 'amber', w: 2.8, d: 1.8, h: 0.8, fs: 10 }) }),
      l: { a: L('h0', 'j', { flow: 1 }), b: L('h1', 'j', { flow: 1 }) },
    },
    {
      lv: 'i', t: 'Documents plus structured data', b: ['"Can I still exchange order SS-2210?" needs two kinds of knowledge: the order (green silk saree, delivered 2026-11-26) from the database, and the rule (silk: 7 days) from the policy. Code combines them: last day = delivery date + 7 days = 2026-12-03.', 'Never ask an LLM to "remember" order data or to do the date arithmetic in its head.'],
      n: 'Order from the database, rule from the documents, arithmetic in code.',
      clear: true,
      s: {
        o: Cy('orders DB:\nSS-2210, silk,\ndelivered 26 Nov', 0, -0.6, { c: 'amber', r: 1.0, h: 1.1, fs: 10 }),
        p: Cy('policy:\nsilk 7 days', 0, 3.4, { c: 'blue', r: 1.0, h: 1.1, fs: 10 }),
        c: B('code:\n26 Nov + 7 days', 5.0, 1.4, { c: 'violet', w: 2.6, d: 1.8, h: 0.8, fs: 10 }),
        a: Tl('"Exchange possible\nuntil 3 December"\n[returns-v2#p1s0]', 9.8, 1.4, { top: 1, c: 'green', w: 3.2, d: 2.2, fs: 10 }),
      },
      l: { a: L('o', 'c', { flow: 1 }), b: L('p', 'c', { flow: 1 }), d: L('c', 'a', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'a', t: 'Getting at structured data safely', b: ['Three options: a <b>tool</b> with fixed parameters (get_order(order_id), P5.13), safest; <b>text-to-SQL</b>, where an LLM writes queries, flexible but needs read-only access, allowed tables and row-level limits; or <b>indexing rows as text</b> for search, fine for catalogues, wrong for live data.', 'ShopSense uses tools for orders and stock; the LLM never writes SQL against the production database.'],
      n: 'Safest on the left.',
      clear: true,
      s: mg(row('s', ['tool with fixed\nparameters', 'text-to-SQL\n(read-only, limited)', 'rows as text\n(not for live data)'], { x: 0, y: 0, dx: 3.4, c: 'green', w: 3.0, d: 2.0, top: 1, fs: 10 }), { s1: { c: 'amber' }, s2: { c: 'coral' } }),
    },
    {
      lv: 'a', t: 'Weighting and when to skip vectors', b: ['Fusion can be weighted when one retriever is usually better for a query type; tune on the golden set. Queries that are only a code ("SS-2210", "L00042") skip vector search entirely and go to an exact lookup.', 'Keep BM25 and vector indexes in sync: the same chunks, ids, metadata and update pipeline (P7.08).'],
      n: 'Route by query shape.',
      clear: true,
      s: mg(row('w', ['codes only:\nexact lookup', 'rare terms:\nBM25 weight up', 'descriptive:\nvector weight up'], { x: 0, y: 0, dx: 3.2, c: 'teal', w: 2.8, d: 1.8, top: 1, fs: 10 }), {}),
    },
  ],
  math: {
    blocks: [
      { h: 'Reciprocal rank fusion', f: 'RRF(c) = Σ_retrievers 1 / (60 + rank(c))' },
      { h: 'Weighted fusion', f: 's(c) = α ŝ_vec(c) + (1 − α) ŝ_bm25(c)        ŝ: normalised to 0–1' },
      { h: 'Order + policy', f: 'last day = delivered + window(fabric)' },
    ],
    example: {
      intro: 'Order SS-3105: cotton kurta, delivered 2026-11-10; today 2026-11-30.',
      steps: ['Policy (retrieved): cotton sarees, kurtas and veshtis: 30 days', 'Last day = 10 Nov + 30 days = <b>10 December</b>', 'Today ≤ 10 Dec → <b>yes</b>, with the citation [returns-v2#p1s0].'],
    },
  },
  code: {
    scratch: { why: 'RRF by hand on a BM25 ranking and a vector ranking for "Can I return a Final sale item?".', src: `# Keyword search and vector search each find something the other misses; fuse them with RRF
bm25 = ["returns-v2#p1s3 (Final sale)", "returns-v2#p2s0 (clearance)", "shipping#p2s2"]
vector = ["returns-v2#p2s0 (clearance)", "returns-v2#p1s0 (silk 7 days)", "returns-v2#p1s3 (Final sale)"]
score = {}
for ranking in (bm25, vector):
    for rank, cid in enumerate(ranking, 1):
        score[cid] = score.get(cid, 0) + 1 / (60 + rank)
for cid, s in sorted(score.items(), key=lambda x: -x[1]):
    print(f"{s:.4f}  {cid}")
print('query: "Can I return a Final sale item?" -> both exact-phrase and meaning matches rise to the top')` },
    library: { why: 'BM25 written out, vector search and RRF compared on four questions; then an order question answered by combining the orders table, a retrieved rule and date arithmetic.', src: `${EMB7}
import math, re
from datetime import date, timedelta
chunks = section_chunks([d for d in DOCS if d["status"] == "current" and d["audience"] == "customer" and d["lang"] == "en"], n=1)
V = embed([c["text"] for c in chunks])
toks = [tokens(c["text"]) for c in chunks]
avg = sum(map(len, toks)) / len(toks)


def bm25(q, k1=1.5, b=0.75):
    s = np.zeros(len(chunks))
    for w in set(tokens(q)):
        df = sum(w in t for t in toks)
        if not df:
            continue
        idf = math.log(1 + (len(toks) - df + 0.5) / (df + 0.5))
        for i, t in enumerate(toks):
            tf = t.count(w)
            s[i] += idf * tf * (k1 + 1) / (tf + k1 * (1 - b + b * len(t) / avg)) if tf else 0
    return s


def hybrid(q, k=3):
    fused = {}
    for scores in (bm25(q), V @ embed_one(q)):
        for r, i in enumerate(np.argsort(-scores)[:10], 1):
            fused[i] = fused.get(i, 0) + 1 / (60 + r)
    return [chunks[i] for i in sorted(fused, key=lambda i: -fused[i])[:k]]


TESTS = [("Can I pay for my order with EMI on a credit card?", "shipping#p2s2"), ("Is delivery to the Nilgiris slower?", "shipping#p1s5"),
         ("Can I return a saree bought as Final sale?", "returns-v2#p1s3"), ("How long do refunds take?", "returns-v2#p1s6")]
print(f"{'question':50} vector  BM25  hybrid   (answer chunk in the top 3?)")
for q, gold in TESTS:
    v = gold in [chunks[i]["id"] for i in np.argsort(-(V @ embed_one(q)))[:3]]
    k = gold in [chunks[i]["id"] for i in np.argsort(-bm25(q))[:3]]
    h = gold in [c["id"] for c in hybrid(q)]
    print(f"{q:50} {'yes' if v else 'no':6} {'yes' if k else 'no':5} {'yes' if h else 'no'}")

# documents + structured data: the order comes from the database, the rule from the documents
q = "Can I still exchange order SS-2210?"
order_id = re.search(r"SS-\\d{4}", q).group(0)
order = ORDERS[order_id]
rule_q = f"Can I exchange a {order['fabric']} saree?"
rule = llm(rule_q, hybrid(rule_q))
days = int(re.search(r"within (\\d+) days", rule).group(1))
last = date.fromisoformat(order["delivered"]) + timedelta(days=days)
print(f"\\n{q}\\n  order : {order['item']}, delivered {order['delivered']}\\n  rule  : {rule}\\n  answer: exchange possible until {last.isoformat()} ({days} days from delivery)")` },
    prod: { colab: true, why: 'A Haystack hybrid pipeline: InMemoryBM25Retriever and InMemoryEmbeddingRetriever joined with DocumentJoiner using reciprocal rank fusion (outputs shown here come from the offline stand-in embeddings).', src: `${EMB7}
${ST}
import numpy as np
from haystack import Pipeline, Document as HDoc
from haystack.document_stores.in_memory import InMemoryDocumentStore
from haystack.components.retrievers.in_memory import InMemoryBM25Retriever, InMemoryEmbeddingRetriever
from haystack.components.joiners import DocumentJoiner

chunks = section_chunks([d for d in DOCS if d["status"] == "current" and d["audience"] == "customer" and d["lang"] == "en"], n=1)
store = InMemoryDocumentStore()
store.write_documents([HDoc(id=c["id"], content=c["text"], meta={"doc": c["doc"]}, embedding=np.asarray(encode([c["text"]]))[0].tolist())
                       for c in chunks])

hybrid = Pipeline()                                                      # Haystack hybrid retrieval: BM25 + vectors, fused with RRF
hybrid.add_component("bm25", InMemoryBM25Retriever(document_store=store, top_k=10))
hybrid.add_component("vector", InMemoryEmbeddingRetriever(document_store=store, top_k=10))
hybrid.add_component("join", DocumentJoiner(join_mode="reciprocal_rank_fusion", top_k=3))
hybrid.connect("bm25", "join")
hybrid.connect("vector", "join")

for q in ["Is delivery to the Nilgiris slower?", "Can I return a saree bought as Final sale?", "How long do refunds take?"]:
    out = hybrid.run({"bm25": {"query": q}, "vector": {"query_embedding": np.asarray(encode([q]))[0].tolist()}})
    print(f"{q!r:34} ->", [d.id for d in out["join"]["documents"]])` },
  },
  industry: {
    when: ['Documents full of codes, product names, place names or legal phrases.', 'Questions that need both documents and live data.'],
    baseline: 'BM25 + vector retrieval fused with RRF over the same chunks; code-like queries routed to exact lookup; live data via tools with fixed parameters; final answer assembled by code with citations.',
    tools: ['Haystack (BM25 + embedding retrievers, DocumentJoiner)', 'Elasticsearch/OpenSearch, Qdrant, Weaviate hybrid search', 'Function calling for databases (P5.13)'],
    tradeoffs: ['Two retrievers mean two indexes to keep in sync.', 'Text-to-SQL is flexible but risky; tools are safe but need one per data need.'],
    failures: ['Vector-only search missing exact terms like "Final sale".', 'Asking the LLM to recall order dates or compute deadlines.', 'Giving an LLM write access to a production database.'],
    shopsense: 'ShopSense fuses PostgreSQL full-text search and pgvector results with RRF, sends order ids to the order tool, and computes exchange deadlines in code before the LLM phrases the reply.',
    interview: [
      ['Why use hybrid retrieval in RAG?', 'Dense retrieval misses exact terms and identifiers; BM25 misses paraphrases; fusing both improves recall across query types.'],
      ['How do you combine RAG with a database?', 'Query structured data through tools (or carefully guarded text-to-SQL), retrieve the relevant policy text, and combine them in code with citations.'],
    ],
  },
  quiz: [
    { q: '"Final sale" questions are best found by…', opts: ['Vector only', 'BM25 (keywords), fused with vectors', 'HyDE', 'Long context'], a: 1, why: 'Exact phrase.' },
    { q: 'RRF needs scores to be normalised?', opts: ['Yes', 'No: it uses ranks', 'Only for BM25', 'Only for vectors'], a: 1, why: 'Rank-based.' },
    { q: 'Where should the delivery date of order SS-2210 come from?', opts: ['The LLM', 'The orders database via a tool', 'The policy PDF', 'BM25'], a: 1, why: 'Live data.' },
    { q: 'Who computes "delivery + 7 days"?', opts: ['The LLM in its head', 'Code', 'The vector store', 'The customer'], a: 1, why: 'Exact arithmetic.' },
    { q: 'Safest way to give an LLM order data?', opts: ['Text-to-SQL with write access', 'A tool with fixed parameters', 'Index all orders as text', 'Put the database in the prompt'], a: 1, why: 'P5.13.' },
  ],
  exercise: {
    task: ['Write <code>rrf(rankings, k=60)</code>: fuse lists of ids by Σ 1/(k + rank) (rank from 1) and return ids best first, ties broken by id.'],
    starter: `def rrf(rankings, k=60):
    pass


print(rrf([["a", "b"], ["b", "c"]]))`,
    check: `assert rrf([["a", "b"], ["b", "c"]]) == ["b", "a", "c"]
assert rrf([["x"], ["y"]]) == ["x", "y"]
assert rrf([["p", "q", "r"], ["r", "q", "p"]]) == ["p", "r", "q"]`,
    solution: `def rrf(rankings, k=60):
    score = {}
    for ranking in rankings:
        for rank, item in enumerate(ranking, 1):
            score[item] = score.get(item, 0) + 1 / (k + rank)
    return sorted(score, key=lambda i: (-score[i], i))


print(rrf([["a", "b"], ["b", "c"]]))`,
    hint: 'Same as P6.10: enumerate(ranking, 1), then sort by (−score, id).',
  },
};

// ===================================================================== P7.15
const l15 = {
  id: 'p7-15', title: 'Agentic RAG', time: '45 minutes',
  sub: 'In agentic RAG, the system decides what to do for each question instead of always running one fixed pipeline: route to policy retrieval, an order tool, a direct reply or a hand-off; grade what was retrieved and retry with a rewritten query (corrective RAG); and chain steps for multi-part questions. LangGraph expresses this as a graph of nodes and conditional edges. Phase 8 goes deeper into agents in general.',
  plain: 'A fixed pipeline is a clerk who always opens the policy binder, whatever you ask. An agent is a senior assistant who first thinks "is this about an order, a policy, or neither?", checks the order system when needed, looks again if the first page did not help, and passes the call on when it should.',
  terms: [
    ['Router', 'A step that chooses the next action from the question (retrieve, tool, reply, hand off).'],
    ['Tool', 'A function the agent can call, such as get_order(order_id) (P5.13).'],
    ['Grader', 'A check on retrieved chunks (score or LLM judgement): good enough to answer?'],
    ['Corrective RAG', 'If retrieval is weak, rewrite the query and retry; if still weak, hand off.'],
    ['LangGraph', 'A library for building agent workflows as graphs of nodes with shared state and conditional edges.'],
    ['Loop limit', 'A maximum number of retries or steps, so an agent cannot loop forever.'],
  ],
  learn: ['Route questions to retrieval, tools, direct replies or hand-offs', 'Implement corrective RAG with grading, retry and a loop limit', 'Build a small agentic RAG graph with LangGraph'],
  legend: [[SIGNAL, 'decision'], [DATA, 'action'], [GOOD, 'answer'], [BAD, 'hand-off / stop']],
  steps: [
    {
      lv: 'f', t: 'Not every question needs retrieval', b: ['"Where is my order SS-4400?" needs the order tool. "Can I exchange a silk saree?" needs the policy. "Thanks!" needs a short reply. "Can you recommend a lawyer?" needs a polite hand-off.', 'A router reads the question and picks the path, by rules, a small classifier or an LLM call.'],
      n: 'One question, one route.',
      s: {
        q: Tl('question', 0, 2.4, { top: 1, c: 'amber', w: 2.0, d: 1.4, fs: 10.5 }),
        r: B('router', 3.6, 2.4, { c: 'violet', w: 2.0, d: 1.6, h: 0.9, fs: 10.5 }),
        a: Tl('order tool', 8.0, -0.6, { top: 1, c: 'blue', w: 2.4, d: 1.2, fs: 10 }), b: Tl('retrieve policy', 8.0, 1.4, { top: 1, c: 'blue', w: 2.6, d: 1.2, fs: 10 }),
        c: Tl('reply directly', 8.0, 3.4, { top: 1, c: 'green', w: 2.6, d: 1.2, fs: 10 }), d: Tl('hand off', 8.0, 5.4, { top: 1, c: 'coral', w: 2.4, d: 1.2, fs: 10 }),
      },
      l: { a: L('q', 'r', { flow: 1 }), b: L('r', 'a', { flow: 1 }), c: L('r', 'b', { flow: 1 }), d: L('r', 'c', { flow: 1 }), e: L('r', 'd', { dash: 1, c: 'coral' }) },
    },
    {
      lv: 'f', t: 'Tools and retrieval in one answer', b: ['"Can I still exchange my order SS-2210?": the agent calls get_order (green silk saree, delivered 26 Nov), turns that into a policy question ("Can I exchange a silk saree?"), retrieves the 7-day rule, computes the last day (3 December) and answers with a citation.', 'Each step is logged, so Kavya’s team can see why the agent answered as it did.'],
      n: 'Tool → rewrite → retrieve → compute → answer.',
      clear: true,
      s: mg(row('s', ['get_order\n(SS-2210)', 'rewrite:\n"silk saree?"', 'retrieve\n7-day rule', 'compute:\n26 Nov + 7', 'answer:\n"until 3 Dec"'], { x: 0, y: 0, dx: 2.6, c: 'blue', w: 2.2, d: 1.6, top: 1, fs: 10 }), { s4: { c: 'green' } }),
      l: { a: L('s0', 's1', { flow: 1 }), b: L('s1', 's2', { flow: 1 }), c: L('s2', 's3', { flow: 1 }), d: L('s3', 's4', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'i', t: 'Corrective RAG: grade, retry, hand off', b: ['After retrieving, grade the result: is the best score above a threshold (or does an LLM judge the chunks relevant)? If not, rewrite the query and try again; after a set number of tries, hand off.', '"Do you offer gift wrapping?" scores 0.05 twice and is handed off, instead of producing an invented answer.'],
      n: 'A loop with an exit.',
      clear: true,
      s: {
        r: B('retrieve', 0, 1.4, { c: 'blue', w: 2.0, d: 1.6, h: 0.8, fs: 10 }),
        g: B('grade:\nscore ≥ 0.45?', 4.0, 1.4, { c: 'amber', w: 2.4, d: 1.8, h: 0.8, fs: 10 }),
        a: Tl('generate', 8.4, -0.4, { top: 1, c: 'green', w: 2.2, d: 1.4, fs: 10 }),
        w: Tl('rewrite +\nretry (max 2)', 8.4, 1.6, { top: 1, c: 'amber', w: 2.4, d: 1.6, fs: 10 }),
        h: Tl('hand off', 8.4, 3.8, { top: 1, c: 'coral', w: 2.2, d: 1.4, fs: 10 }),
      },
      l: { a: L('r', 'g', { flow: 1 }), b: L('g', 'a', { flow: 1, c: 'green' }), c: L('g', 'w', { flow: 1, c: 'amber' }), d: L('w', 'r', { dash: 1, c: 'amber' }), e: L('g', 'h', { dash: 1, c: 'coral' }) },
    },
    {
      lv: 'i', t: 'Multi-step questions', b: ['Some questions need several retrievals or tools in sequence: "Compare the exchange windows for my two orders", "What does it cost to exchange SS-2210 a second time?". The agent plans the steps, runs each, and combines the results.', 'Every extra step costs latency and money and can add errors, so keep plans short and verify the final answer (P7.11).'],
      n: 'Plan, act, observe, repeat, answer.',
      clear: true,
      s: mg(row('p', ['plan', 'act\n(tool or retrieve)', 'observe', 'enough?', 'answer'], { x: 0, y: 0, dx: 2.6, c: 'violet', w: 2.2, d: 1.6, top: 1, fs: 10 }), { p4: { c: 'green' } }),
      l: { a: L('p0', 'p1', { flow: 1 }), b: L('p1', 'p2', { flow: 1 }), c: L('p2', 'p3', { flow: 1 }), d: L('p3', 'p4', { flow: 1, c: 'green' }), e: L('p3', 'p1', { dash: 1, c: 'amber' }) },
    },
    {
      lv: 'a', t: 'The graph in LangGraph', b: ['LangGraph builds the agent as a <code>StateGraph</code>: a shared state (question, order, context, score, tries, answer), nodes (route, get_order, retrieve, generate, handoff) and conditional edges (route → order or policy; retrieve → generate, retry or hand off). <code>graph.compile()</code> returns an app you call with <code>invoke</code>.', 'The graph makes the possible paths explicit, testable and visible, unlike a free-running loop.'],
      n: 'Nodes and conditional edges.',
      clear: true,
      s: {
        s: Tl('START', 0, 1.6, { top: 1, c: 'slate', w: 1.6, d: 1.2, fs: 10 }),
        r: B('route', 2.8, 1.6, { c: 'violet', w: 1.8, d: 1.4, h: 0.7, fs: 10 }),
        o: B('get_order', 6.0, -0.4, { c: 'blue', w: 2.0, d: 1.4, h: 0.7, fs: 10 }),
        t: B('retrieve', 6.0, 3.0, { c: 'blue', w: 2.0, d: 1.4, h: 0.7, fs: 10 }),
        g: B('generate', 9.6, 1.0, { c: 'green', w: 2.0, d: 1.4, h: 0.7, fs: 10 }),
        h: B('handoff', 9.6, 4.4, { c: 'coral', w: 2.0, d: 1.4, h: 0.7, fs: 10 }),
      },
      l: { a: L('s', 'r', { flow: 1 }), b: L('r', 'o', { flow: 1 }), c: L('r', 't', { flow: 1 }), d: L('o', 't', { flow: 1 }), e: L('t', 'g', { flow: 1, c: 'green' }), g: L('t', 'h', { dash: 1, c: 'coral' }) },
    },
    {
      lv: 'a', t: 'Guardrails for agents', b: ['Limit steps and retries; allow only listed tools with validated arguments; never give tools that approve refunds or change orders without a person; log every step; set time and cost budgets per question; and keep the same output checks as plain RAG.', 'Agentic RAG pays off when questions are varied; for a narrow FAQ bot, a fixed pipeline is simpler and more predictable.'],
      n: 'Freedom inside fences.',
      clear: true,
      s: mg(row('g', ['max steps\nand retries', 'allowed tools,\nvalidated args', 'no money\nactions', 'time and cost\nbudget', 'output\nchecks'], { x: 0, y: 0, dx: 2.6, c: 'teal', w: 2.2, d: 1.6, top: 1, fs: 10 }), {}),
    },
  ],
  math: {
    blocks: [
      { h: 'Corrective loop', f: 'repeat: retrieve(q) → if score ≥ τ: generate; else q ← rewrite(q); stop after N tries → hand off' },
      { h: 'Cost', f: 'cost = Σ over steps (LLM calls + tool calls)        bounded by the step limit' },
      { h: 'Latency', f: 'p95 grows with the number of sequential steps' },
    ],
    example: {
      intro: 'τ = 0.45, N = 2. "Do you offer gift wrapping?" scores 0.05; "Can I exchange my order SS-3105?" calls the tool, then scores 0.68.',
      steps: ['Gift wrapping: try 1 = 0.05 < τ, try 2 = 0.05 < τ → <b>hand off</b> (2 retrievals, 0 generations)', 'SS-3105: tool → cotton kurta, delivered 10 Nov → retrieve 0.68 ≥ τ → generate', 'Answer: <b>yes, until 10 December</b> (10 Nov + 30 days), with the citation.'],
    },
  },
  code: {
    scratch: { why: 'A rule-based router sending four questions to the order tool, policy retrieval, a direct reply or a hand-off.', src: `import re


def route(question):
    q = question.lower()
    if re.search(r"ss-\\d{4}", q):
        return "order tool"                      # live data: never from documents
    if any(w in q for w in ["return", "exchange", "refund", "deliver", "ship", "pay", "wash", "cod"]):
        return "retrieve policy"
    if q.strip(" !.") in {"hi", "hello", "thanks", "thank you"}:
        return "reply directly"
    return "hand off"


for q in ["Where is my order SS-4400?", "Can I exchange a silk saree?", "Thanks!", "Can you recommend a lawyer?"]:
    print(f"{route(q):16} <- {q}")` },
    library: { why: 'An agent loop with a step log: order tool → policy question → corrective retrieval (grade, retry once, hand off) → generation → deadline computed in code, for four questions.', src: `${EMB7}
import re
from datetime import date, timedelta
chunks = section_chunks([d for d in DOCS if d["status"] == "current" and d["audience"] == "customer" and d["lang"] == "en"])
V = embed([c["text"] for c in chunks])
TODAY = date(2026, 11, 30)


def retrieve_scored(q, k=3):
    s = V @ embed_one(q)
    return [(chunks[i], float(s[i])) for i in np.argsort(-s)[:k]]


def order_tool(order_id):
    return ORDERS.get(order_id.upper())


def agent(question, log):
    order_id = re.search(r"SS-\\d{4}", question, re.I)
    if order_id:                                                        # step 1: live data from the tool
        order = order_tool(order_id.group(0))
        log.append(f"tool get_order({order_id.group(0)}) -> {order}")
        if order is None:
            return "I can't find that order; passing you to the support team."
        if order["status"] != "delivered":
            return f"Your {order['item']} is {order['status']}, expected {order['eta']}."
        question = f"Can I exchange a {order['fabric']} {order['item'].split()[-1]}?"   # step 2: a policy question
        log.append(f"rewrite -> {question!r}")
    for attempt in range(2):                                            # corrective RAG: grade, retry once, else hand off
        hits = retrieve_scored(question)
        log.append(f"retrieve (try {attempt + 1}) best score {hits[0][1]:.2f}")
        if hits[0][1] >= 0.45:
            break
        question = rewrite(question, question)
    else:
        return "I can't find this in our documents; passing you to the support team."
    rule = llm(question, [c for c, s in hits])
    log.append(f"generate -> {rule[:50]}...")
    if order_id and order and re.search(r"within (\\d+) days", rule):
        days = int(re.search(r"within (\\d+) days", rule).group(1))
        last = date.fromisoformat(order["delivered"]) + timedelta(days=days)
        verdict = "yes" if TODAY <= last else "no"
        return f"{verdict.capitalize()}: your {order['item']} was delivered on {order['delivered']}; {rule.split(' [')[0]} Last day: {last}. [{rule.split('[')[1]}"
    return rule


for q in ["Can I still exchange my order SS-2210?", "Can I exchange my order SS-3105?", "Where is SS-4400?", "Do you offer gift wrapping?"]:
    log = []
    print(f"\\n{q}\\n  answer: {agent(q, log)}")
    for line in log:
        print("   .", line)` },
    prod: { colab: true, why: 'The same agent as a LangGraph StateGraph with route, get_order, retrieve, generate and handoff nodes and conditional edges, including a retry limit (outputs shown here come from the offline stand-ins).', src: `${EMB7}
${ST}
${LLM7}
import re
import numpy as np
from typing import TypedDict
from langgraph.graph import StateGraph, START, END

chunks = section_chunks([d for d in DOCS if d["status"] == "current" and d["audience"] == "customer" and d["lang"] == "en"])
V = np.asarray(encode([c["text"] for c in chunks]))


class State(TypedDict, total=False):
    question: str
    route: str
    order: dict
    context: list
    score: float
    tries: int
    answer: str


def route(s):
    if re.search(r"SS-\\d{4}", s["question"]):
        return {"route": "order"}
    return {"route": "policy", "tries": 0}


def get_order(s):
    oid = re.search(r"SS-\\d{4}", s["question"]).group(0)
    o = ORDERS.get(oid)
    if o is None or o["status"] != "delivered":
        return {"order": o, "answer": f"Order {oid}: " + (f"{o['status']}, expected {o['eta']}." if o else "not found; passing to the team.")}
    return {"order": o, "question": f"Can I exchange a {o['fabric']} {o['item'].split()[-1]}?", "tries": 0}


def retrieve(s):
    sc = V @ np.asarray(encode([s["question"]]))[0]
    top = np.argsort(-sc)[:3]
    return {"context": [chunks[i] for i in top], "score": float(sc[top[0]]), "tries": s.get("tries", 0) + 1}


def generate(s):
    a = chat(rag_prompt(s["question"], s["context"]))
    if s.get("order"):
        a = f"Your {s['order']['item']} was delivered on {s['order']['delivered']}. " + a
    return {"answer": a}


def handoff(s):
    return {"answer": "I can't find this in our documents; passing you to the support team."}


g = StateGraph(State)
for name, fn in [("route", route), ("get_order", get_order), ("retrieve", retrieve), ("generate", generate), ("handoff", handoff)]:
    g.add_node(name, fn)
g.add_edge(START, "route")
g.add_conditional_edges("route", lambda s: s["route"], {"order": "get_order", "policy": "retrieve"})
g.add_conditional_edges("get_order", lambda s: "done" if s.get("answer") else "retrieve", {"done": END, "retrieve": "retrieve"})
g.add_conditional_edges("retrieve", lambda s: "generate" if s["score"] >= 0.45 else ("retrieve" if s["tries"] < 2 else "handoff"),
                        {"generate": "generate", "retrieve": "retrieve", "handoff": "handoff"})
g.add_edge("generate", END)
g.add_edge("handoff", END)
app = g.compile()

for q in ["Can I still exchange order SS-2210?", "Where is SS-4400?", "Do you offer gift wrapping?"]:
    print(f"{q}\\n  -> {app.invoke({'question': q})['answer']}")` },
  },
  industry: {
    when: ['Questions vary: policies, orders, chit-chat, out-of-scope.', 'Answers need several tools or retrievals in sequence.'],
    baseline: 'A routed graph (LangGraph or similar) with a small set of nodes, corrective retrieval with a retry limit, read-only tools, step logs and the same output checks as plain RAG.',
    tools: ['LangGraph', 'LlamaIndex agents and workflows', 'Haystack agents; function calling (P5.13)'],
    tradeoffs: ['More flexibility and coverage vs more latency, cost and unpredictability.', 'LLM routing handles varied phrasing; rules are cheaper and easier to test.'],
    failures: ['Unbounded loops that burn tokens.', 'Tools with side effects (refunds, cancellations) available to the agent.', 'Agentic complexity for a problem a fixed pipeline solves.'],
    shopsense: 'ShopSense’s assistant routes order questions to read-only order tools, policy questions to corrective RAG (two tries), small talk to a short reply and everything else to Kavya’s team, with every step logged.',
    interview: [
      ['What is corrective RAG?', 'A loop that grades retrieved context, rewrites and retries when it is weak, and falls back (web search or hand-off) after a limit.'],
      ['When would you not use an agent?', 'When questions are narrow and a fixed pipeline meets the targets; agents add latency, cost and unpredictability.'],
    ],
  },
  quiz: [
    { q: '"Where is my order SS-4400?" should go to…', opts: ['Policy retrieval', 'The order tool', 'A hand-off', 'HyDE'], a: 1, why: 'Live data.' },
    { q: 'Corrective RAG retries when…', opts: ['The answer is long', 'Retrieval is graded too weak', 'The user says thanks', 'Always'], a: 1, why: 'Grade, then retry.' },
    { q: 'Why a loop limit?', opts: ['Style', 'To stop endless retries and cost', 'Required by Python', 'To raise recall'], a: 1, why: 'Bounded cost.' },
    { q: 'In LangGraph, paths are chosen by…', opts: ['Random', 'Conditional edges on the state', 'The vector store', 'The user only'], a: 1, why: 'Explicit graph.' },
    { q: 'Which tool should an agent NOT have without a person?', opts: ['get_order', 'approve_refund', 'search_policy', 'get_delivery_eta'], a: 1, why: 'Money actions.' },
  ],
  exercise: {
    task: ['Write <code>route(question)</code>: return "order" if it contains an order id like SS-1234 (any case), "policy" if it mentions return, exchange, refund, delivery, ship, pay or wash, otherwise "handoff".'],
    starter: `import re


def route(question):
    pass


print(route("Where is SS-4400?"), route("Can I return this?"), route("Tell me a joke"))`,
    check: `assert route("Where is SS-4400?") == "order"
assert route("where is ss-1234") == "order"
assert route("Can I return this?") == "policy"
assert route("How do I wash silk?") == "policy"
assert route("Tell me a joke") == "handoff"`,
    solution: `import re


def route(question):
    q = question.lower()
    if re.search(r"ss-\\d{4}", q):
        return "order"
    if any(w in q for w in ["return", "exchange", "refund", "delivery", "ship", "pay", "wash"]):
        return "policy"
    return "handoff"


print(route("Where is SS-4400?"), route("Can I return this?"), route("Tell me a joke"))`,
    hint: 'Check the order-id regex first, then the keyword list.',
  },
};

// ===================================================================== P7.16
const l16 = {
  id: 'p7-16', title: 'LangChain vs LlamaIndex vs Haystack', time: '40 minutes',
  sub: 'All three frameworks build the same RAG pipeline from the same parts: load, split, embed, store, retrieve, prompt, generate, evaluate. They differ in style and strengths: LangChain composes components and agents (with LangGraph), LlamaIndex centres on indexing and querying documents, and Haystack builds explicit, production-oriented pipelines. Knowing the concepts lets you use any of them, or mix them.',
  plain: 'Three kitchens can cook the same dish. One has every gadget and lets you chain them freely, one is organised around the pantry and finding ingredients fast, and one runs like a production line where every station and handover is written down. The recipe (RAG) is the same; the kitchen changes how you work.',
  terms: [
    ['LangChain', 'A framework of composable components (prompts, models, retrievers) joined with LCEL; LangGraph adds agent graphs.'],
    ['LlamaIndex', 'A framework centred on ingesting, indexing and querying data: readers, node parsers, indexes, query engines, workflows.'],
    ['Haystack', 'A framework of components connected into explicit pipeline graphs, with built-in evaluators.'],
    ['LCEL', 'LangChain Expression Language: composing runnables with the | operator.'],
    ['Integration package', 'A separate package for one provider (langchain-openai, llama-index-vector-stores-chroma).'],
    ['Lock-in', 'How hard it is to leave a framework once your code depends on it.'],
  ],
  learn: ['Map RAG concepts to each framework’s components', 'Build the same pipeline in LangChain, LlamaIndex and Haystack', 'Choose a framework (or plain Python) for a given team and problem'],
  legend: [[DATA, 'concept'], [MODEL, 'LangChain'], [GOOD, 'LlamaIndex'], [SIGNAL, 'Haystack']],
  steps: [
    {
      lv: 'f', t: 'Same pipeline, different names', b: ['Loading is "loaders" (LangChain), "readers" (LlamaIndex), "converters" (Haystack); splitting is splitters, node parsers, DocumentSplitter; storage is vector stores, indexes, document stores; composition is LCEL chains or LangGraph, query engines or workflows, Pipelines.', 'Learn the concepts from P7.03–P7.15 and the names follow.'],
      n: 'One concept per row, three names.',
      s: mg(row('c', ['load', 'split', 'store', 'retrieve', 'compose'], { x: 0, y: 0, dx: 0, dy: 1.6, c: 'blue', w: 2.0, d: 1.2, top: 1, fs: 10 }), {
        a: Tl('LangChain:\nloaders, splitters,\nLCEL, LangGraph', 5.6, 0.0, { top: 1, c: 'violet', w: 3.6, d: 2.0, fs: 10 }),
        b: Tl('LlamaIndex:\nreaders, node\nparsers, engines', 5.6, 2.8, { top: 1, c: 'green', w: 3.6, d: 2.0, fs: 10 }),
        h: Tl('Haystack:\nconverters,\nsplitter, Pipeline', 5.6, 5.6, { top: 1, c: 'amber', w: 3.6, d: 2.0, fs: 10 }),
      }),
    },
    {
      lv: 'f', t: 'One answer from all three', b: ['Built over the same chunks with the same embedding model and LLM, all three return the same answer to "How long do refunds take?": "Refunds are paid to the original payment method within 5 to 7 business days. [returns-v2#p1s6]".', 'RAG quality comes from your documents, chunking, retrieval and prompts, not from the framework’s name.'],
      n: 'Same inputs, same answer.',
      clear: true,
      s: mg(row('f', ['LangChain', 'LlamaIndex', 'Haystack'], { x: 0, y: 0, dx: 0, dy: 2.2, c: 'violet', w: 2.6, d: 1.6, top: 1, fs: 10.5 }), { f1: { c: 'green' }, f2: { c: 'amber' },
        a: Tl('"…within 5 to 7\nbusiness days."\n[returns-v2#p1s6]', 6.0, 2.2, { top: 1, c: 'green', w: 3.2, d: 2.2, fs: 10 }) }),
      l: { a: L('f0', 'a', { flow: 1 }), b: L('f1', 'a', { flow: 1 }), c: L('f2', 'a', { flow: 1 }) },
    },
    {
      lv: 'i', t: 'Different styles', b: ['<b>LangChain:</b> pipe runnables together (<code>retriever | prompt | model | parser</code>); flexible, huge integration list, LangGraph for agents. <b>LlamaIndex:</b> build an index from documents and ask it (<code>index.as_query_engine()</code>); strong ingestion, node parsing and advanced retrieval. <b>Haystack:</b> declare components and connect them (<code>pipe.connect("retriever", "generator")</code>); explicit, serialisable pipelines with evaluators.', 'All three are open source with commercial platforms around them.'],
      n: 'Chain, index, pipeline.',
      clear: true,
      s: mg(row('s', ['chain:\nr | p | m | parser', 'index:\nindex.query(q)', 'pipeline:\nconnect(a, b)'], { x: 0, y: 0, dx: 3.4, c: 'violet', w: 3.0, d: 1.8, top: 1, fs: 10 }), { s1: { c: 'green' }, s2: { c: 'amber' } }),
    },
    {
      lv: 'i', t: 'Strengths at a glance', b: ['<b>LangChain + LangGraph:</b> agents and tool use, broadest integrations, large community. <b>LlamaIndex:</b> document ingestion (LlamaHub readers), node parsers, sentence-window and hierarchical retrieval, property graphs. <b>Haystack:</b> clear production pipelines, hybrid retrieval out of the box, built-in evaluation, serialisable YAML pipelines.', 'APIs change quickly: pin versions, and read the migration notes (for example, LangChain’s classic community loaders are no longer maintained).'],
      n: 'Pick by your hardest problem.',
      clear: true,
      s: mg(row('g', ['agents,\nintegrations', 'ingestion,\nadvanced retrieval', 'pipelines,\nevaluation'], { x: 0, y: 0, dx: 3.2, c: 'violet', w: 2.8, d: 1.8, top: 1, fs: 10 }), { g1: { c: 'green' }, g2: { c: 'amber' } }),
    },
    {
      lv: 'a', t: 'Mixing, or no framework', b: ['Mixing is common: LlamaIndex for ingestion and indexing, LangGraph for the agent, Haystack evaluators or RAGAS for testing. And for small, well-understood pipelines, plain Python with a vector database client is often clearest and easiest to debug.', 'Wrap framework calls behind your own small interfaces (retrieve, generate) so you can switch later.'],
      n: 'Your interfaces in the middle, frameworks at the edges.',
      clear: true,
      s: {
        y: B('your interfaces:\nretrieve(), generate()', 4.0, 1.6, { c: 'teal', w: 3.4, d: 2.0, h: 0.8, fs: 10 }),
        a: Tl('LlamaIndex\ningestion', 0, -0.2, { top: 1, c: 'green', w: 2.4, d: 1.4, fs: 10 }), b: Tl('LangGraph\nagent', 0, 3.4, { top: 1, c: 'violet', w: 2.4, d: 1.4, fs: 10 }),
        c: Tl('Haystack / RAGAS\nevaluation', 9.0, 1.6, { top: 1, c: 'amber', w: 3.0, d: 1.6, fs: 10 }),
      },
      l: { a: L('a', 'y', { flow: 1 }), b: L('b', 'y', { flow: 1 }), c: L('y', 'c', { flow: 1 }) },
    },
    {
      lv: 'a', t: 'Choosing for a team', b: ['Ask: Is the hard part agents and tools (LangChain/LangGraph), document ingestion and retrieval quality (LlamaIndex), or reliable, testable production pipelines (Haystack)? What does the team already know? Which integrations do you need? How much churn can you absorb?', 'Prototype the same golden-set pipeline in two candidates for a day each, and decide on evidence.'],
      n: 'Decide on your golden set, not on popularity.',
      clear: true,
      s: mg(row('q', ['hardest part?', 'team skills?', 'integrations\nneeded?', 'API churn\ntolerance?'], { x: 0, y: 0, dx: 3.0, c: 'blue', w: 2.6, d: 1.6, top: 1, fs: 10 }), {
        d: Tl('prototype 2\ncandidates on\nthe golden set', 3.0, 3.0, { top: 1, c: 'green', w: 3.4, d: 2.2, fs: 10 }),
      }),
    },
  ],
  math: {
    blocks: [
      { h: 'Framework choice', f: 'choose argmax_f Σ wᵢ · scoreᵢ(f)        criteria: fit, team, integrations, stability, golden-set results' },
      { h: 'Switching cost', f: '≈ lines of code that call the framework directly' },
      { h: 'Keep it low', f: 'wrap framework calls behind retrieve() and generate()' },
    ],
    example: {
      intro: 'Weights: fit 0.4, team skills 0.2, integrations 0.2, golden-set result 0.2; scores 1–5.',
      steps: ['Framework A: 0.4×5 + 0.2×3 + 0.2×4 + 0.2×4 = <b>4.2</b>', 'Framework B: 0.4×3 + 0.2×5 + 0.2×5 + 0.2×4 = <b>4.0</b>', 'Close scores: the golden-set prototype and wrapper interfaces matter more than the choice itself.'],
    },
  },
  code: {
    scratch: { why: 'A table mapping each RAG step to its name in LangChain, LlamaIndex and Haystack.', src: `# The same RAG building blocks, named by each framework
rows = [
    ("load files", "document loaders (partner pkgs)", "readers / SimpleDirectoryReader", "converters"),
    ("split", "text splitters", "node parsers", "DocumentSplitter"),
    ("store vectors", "vector stores", "VectorStoreIndex", "document stores"),
    ("retrieve", "retrievers", "retrievers / query engines", "retrievers + joiners"),
    ("prompt", "ChatPromptTemplate", "prompt templates", "PromptBuilder"),
    ("compose", "LCEL chains, LangGraph", "query engines, workflows", "Pipeline (graph)"),
]
print(f"{'step':14} {'LangChain':32} {'LlamaIndex':32} {'Haystack'}")
for step, lc, li, hs in rows:
    print(f"{step:14} {lc:32} {li:32} {hs}")` },
    library: { why: 'What every framework wraps: the same components composed in three styles (chain, index + query engine, pipeline graph), giving the same answer.', src: `${EMB7}
# What every framework wraps: small components composed into a pipeline. Three composition styles, one answer.
docs = [d for d in DOCS if d["status"] == "current" and d["audience"] == "customer" and d["lang"] == "en"]
split = lambda ds: section_chunks(ds)
index = lambda ch: (ch, embed([c["text"] for c in ch]))
retrieve_k = lambda ix, q, k=3: [ix[0][i] for i in np.argsort(-(ix[1] @ embed_one(q)))[:k]]
generate = lambda q, ctx: llm(q, ctx)
q = "How long do refunds take?"

# 1. chain style (LangChain): functions piped one into the next
chain = lambda q: generate(q, retrieve_k(index(split(docs)), q))
print("chain    :", chain(q))


# 2. index + query engine style (LlamaIndex): build an index object, ask it
class QueryEngine:
    def __init__(self, ds): self.ix = index(split(ds))
    def query(self, q): return generate(q, retrieve_k(self.ix, q))
print("index    :", QueryEngine(docs).query(q))

# 3. pipeline graph style (Haystack): named components connected explicitly, then run
components = {"retriever": lambda inp: {"docs": retrieve_k(IX, inp["query"])}, "generator": lambda inp: {"reply": generate(inp["query"], inp["docs"])}}
connections = [("retriever", "generator")]
IX = index(split(docs))
state = {"query": q}
for name in ["retriever", "generator"]:
    state.update(components[name](state))
print("pipeline :", state["reply"], "| connections:", connections)` },
    prod: { colab: true, why: 'The same RAG pipeline in LangChain (vector store + LCEL), LlamaIndex (VectorStoreIndex + retriever) and Haystack (document store + pipeline with a custom generator component), over the same chunks (outputs shown here come from the offline stand-ins).', src: `${EMB7}
${ST}
${LLM7}
import time
import numpy as np
q = "How long do refunds take?"
docs = [d for d in DOCS if d["status"] == "current" and d["audience"] == "customer" and d["lang"] == "en"]
chunks = section_chunks(docs)
results = {}

# --- LangChain: vector store + LCEL chain ---
t = time.perf_counter()
from langchain_core.documents import Document
from langchain_core.embeddings import Embeddings
from langchain_core.vectorstores import InMemoryVectorStore
from langchain_core.runnables import RunnableLambda


class Emb(Embeddings):
    def embed_documents(self, texts): return np.asarray(encode(texts)).tolist()
    def embed_query(self, text): return np.asarray(encode([text]))[0].tolist()


vs = InMemoryVectorStore.from_documents([Document(page_content=c["text"], metadata={"id": c["id"]}) for c in chunks], Emb())
lc_chain = RunnableLambda(lambda q: rag_prompt(q, [{"id": d.metadata["id"], "text": d.page_content} for d in vs.similarity_search(q, k=3)])) | RunnableLambda(chat)
results["LangChain"] = (lc_chain.invoke(q), time.perf_counter() - t)

# --- LlamaIndex: index + retriever ---
t = time.perf_counter()
from llama_index.core import Document as LIDocument, VectorStoreIndex, Settings
from llama_index.core.embeddings import BaseEmbedding


class LIEmb(BaseEmbedding):
    def _get_text_embedding(self, text): return np.asarray(encode([text]))[0].tolist()
    def _get_query_embedding(self, query): return self._get_text_embedding(query)
    async def _aget_query_embedding(self, query): return self._get_query_embedding(query)


Settings.embed_model = LIEmb(model_name=MODEL)
li_index = VectorStoreIndex.from_documents([LIDocument(text=c["text"], metadata={"chunk_id": c["id"]}) for c in chunks])
nodes = li_index.as_retriever(similarity_top_k=3).retrieve(q)
results["LlamaIndex"] = (chat(rag_prompt(q, [{"id": n.node.metadata["chunk_id"], "text": n.node.text} for n in nodes])), time.perf_counter() - t)

# --- Haystack: document store + pipeline with a custom generator component ---
t = time.perf_counter()
from haystack import Pipeline, Document as HDoc, component
from haystack.document_stores.in_memory import InMemoryDocumentStore
from haystack.components.retrievers.in_memory import InMemoryEmbeddingRetriever


@component
class ShopSenseGenerator:                       # wraps our chat() so the pipeline works with or without an API key
    @component.output_types(reply=str)
    def run(self, query: str, documents: list[HDoc]):
        return {"reply": chat(rag_prompt(query, [{"id": d.id, "text": d.content} for d in documents]))}


store = InMemoryDocumentStore()
store.write_documents([HDoc(id=c["id"], content=c["text"], embedding=np.asarray(encode([c["text"]]))[0].tolist()) for c in chunks])
pipe = Pipeline()
pipe.add_component("retriever", InMemoryEmbeddingRetriever(document_store=store, top_k=3))
pipe.add_component("generator", ShopSenseGenerator())
pipe.connect("retriever.documents", "generator.documents")
out = pipe.run({"retriever": {"query_embedding": np.asarray(encode([q]))[0].tolist()}, "generator": {"query": q}})
results["Haystack"] = (out["generator"]["reply"], time.perf_counter() - t)

for name, (answer, secs) in results.items():
    print(f"{name:10} | {answer}")
print("same retrieval idea, same answer: the frameworks differ in style, integrations and tooling, not in RAG itself")` },
  },
  industry: {
    when: ['Starting a RAG project or reviewing an existing one.', 'Hiring and training: the concepts transfer across frameworks.'],
    baseline: 'Prototype on your golden set in the framework that best fits your hardest problem, wrap it behind small interfaces, pin versions, and mix frameworks where each is strongest.',
    tools: ['LangChain + LangGraph', 'LlamaIndex', 'Haystack', 'Plain Python with a vector database client'],
    tradeoffs: ['Frameworks speed up prototypes and integrations but add abstraction, churn and debugging distance.', 'Plain Python is transparent but you build every integration yourself.'],
    failures: ['Choosing by popularity, then fighting the framework.', 'Framework calls spread through all your code, making upgrades painful.', 'Ignoring deprecations until a release breaks production.'],
    shopsense: 'ShopSense ingests and chunks with LlamaIndex, runs its assistant as a LangGraph graph, evaluates with Haystack evaluators and RAGAS in CI, and keeps its own retrieve() and generate() interfaces so each part can be replaced.',
    interview: [
      ['Compare LangChain, LlamaIndex and Haystack.', 'LangChain: composable components and agents (LangGraph), broad integrations. LlamaIndex: data ingestion, indexing and advanced retrieval. Haystack: explicit production pipelines and evaluation. All implement the same RAG concepts.'],
      ['How do you avoid framework lock-in?', 'Wrap framework calls behind your own interfaces, keep data formats framework-neutral, pin versions and keep a golden set to verify migrations.'],
    ],
  },
  quiz: [
    { q: 'Which framework centres on indexing and querying documents?', opts: ['LangChain', 'LlamaIndex', 'Haystack', 'FastAPI'], a: 1, why: 'Index-first.' },
    { q: 'LangGraph is used for…', opts: ['PDF parsing', 'Agent workflows as graphs', 'Embeddings', 'Evaluation only'], a: 1, why: 'StateGraph.' },
    { q: 'Haystack’s composition style is…', opts: ['Pipe operator', 'Explicit pipeline graphs with connect()', 'Notebooks only', 'SQL'], a: 1, why: 'Components + connections.' },
    { q: 'Same chunks, model and prompt in all three frameworks give…', opts: ['Very different answers', 'Essentially the same answer', 'Errors', 'No citations'], a: 1, why: 'RAG is the same.' },
    { q: 'Best way to limit lock-in?', opts: ['Use all three everywhere', 'Wrap calls behind your own interfaces', 'Never upgrade', 'Avoid golden sets'], a: 1, why: 'Swap later.' },
  ],
  exercise: {
    task: ['Write <code>pick_framework(needs)</code>: given a set of needs, return "LangGraph" if it contains "graph agents", else "LlamaIndex" for "document indexing", else "Haystack" for "explicit pipelines", else "plain Python".'],
    starter: `def pick_framework(needs):
    pass


print(pick_framework({"document indexing"}), pick_framework({"explicit pipelines"}), pick_framework(set()))`,
    check: `assert pick_framework({"document indexing"}) == "LlamaIndex"
assert pick_framework({"explicit pipelines"}) == "Haystack"
assert pick_framework({"graph agents", "document indexing"}) == "LangGraph"
assert pick_framework(set()) == "plain Python"`,
    solution: `def pick_framework(needs):
    if "graph agents" in needs:
        return "LangGraph"
    if "document indexing" in needs:
        return "LlamaIndex"
    if "explicit pipelines" in needs:
        return "Haystack"
    return "plain Python"


print(pick_framework({"document indexing"}), pick_framework({"explicit pipelines"}), pick_framework(set()))`,
    hint: 'Check the needs in the stated order with if statements.',
  },
};

export default [l13, l14, l15, l16];
