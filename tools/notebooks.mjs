// Writes a Colab notebook for every code block marked colab: true, into notebooks/.
// Colab opens them from GitHub, so the folder is committed with the code.
import { mkdirSync, writeFileSync, readdirSync, unlinkSync } from 'node:fs';
import { LOADERS } from '../src/phases/manifest.js';

const dir = new URL('../notebooks/', import.meta.url);
mkdirSync(dir, { recursive: true });
const keep = new Set();
// Packages Colab does not have pre-installed, detected from the imports in each code block.
const imp = (m) => new RegExp(`^\\s*(import|from)\\s.*\\b${m}\\b`, 'm');
const PIP = [[/onnxruntime|import onnx/, 'onnx onnxruntime'], [imp('faiss'), 'faiss-cpu'], [imp('hnswlib'), 'hnswlib'], [imp('chromadb'), 'chromadb'],
  [imp('rank_bm25'), 'rank_bm25'], [imp('fpdf'), 'fpdf2'], [imp('docx'), 'python-docx'], [imp('pypdf'), 'pypdf'],
  [imp('llama_index'), 'llama-index-core docx2txt pypdf'], [imp('langchain_core'), 'langchain-core'], [imp('langchain_text_splitters'), 'langchain-text-splitters'],
  [imp('langchain_openai'), 'langchain-openai'], [imp('langchain_pymupdf4llm'), 'langchain-pymupdf4llm'], [imp('langgraph'), 'langgraph'],
  [imp('haystack'), 'haystack-ai'], [imp('ragas'), 'ragas'], [imp('mcp'), 'mcp'], [imp('opentelemetry'), 'opentelemetry-sdk'], [imp('langchain'), 'langchain'], [imp('agents'), 'openai-agents'], [imp('mlflow'), 'mlflow'], [imp('dvc'), 'dvc'], [/\bdvc (init|add)\b/, 'dvc'], [imp('prometheus_client'), 'prometheus-client'],
  [imp('fastapi'), 'fastapi uvicorn httpx'], [imp('uvicorn'), 'uvicorn'], [imp('skops'), 'skops']];
const needsFor = (src) => [...new Set(PIP.filter(([re]) => re.test(src)).flatMap(([, p]) => p.split(' ')))];
const cell = (type, text) => ({ cell_type: type, metadata: {}, source: text.split('\n').map((l, i, a) => (i < a.length - 1 ? l + '\n' : l)), ...(type === 'code' ? { outputs: [], execution_count: null } : {}) });

for (const load of Object.values(LOADERS)) {
  const { default: B } = await load();
  for (const L of B.lessons) {
    for (const [tab, c] of Object.entries(L.code)) {
      if (!c.colab) continue;
      const name = `${L.id}-${tab}.ipynb`;
      keep.add(name);
      const needs = needsFor(c.src);
      const cells = [
        cell('markdown', `# ${L.title}\n\nQuantix AI Labs · ${L.id.toUpperCase().replace('-', '.')} · ${tab}\n\n${c.why}\n\nTip: for a GPU, choose **Runtime → Change runtime type → T4 GPU**. The code also runs on CPU.`),
        ...(needs.length ? [cell('code', `!pip install -q ${needs.join(' ')}`)] : []),
        cell('code', c.src),
      ];
      const nb = { nbformat: 4, nbformat_minor: 5, metadata: { kernelspec: { name: 'python3', display_name: 'Python 3' }, language_info: { name: 'python' }, colab: { provenance: [] } }, cells };
      writeFileSync(new URL(name, dir), JSON.stringify(nb, null, 1) + '\n');
    }
  }
  for (const lv of B.project?.levels || []) {
    if (!lv.code.colab) continue;
    const name = `${B.project.id}-${lv.n}.ipynb`;
    keep.add(name);
    const cells = [
      cell('markdown', `# ${B.project.title} · ${lv.n}: ${lv.h}\n\nQuantix AI Labs · Phase ${B.project.phase} project\n\n${lv.code.why}\n\n**Goal:** ${lv.goal}\n\nTip: for a GPU, choose **Runtime → Change runtime type → T4 GPU**. The code also runs on CPU.`),
      ...((n) => (n.length ? [cell('code', `!pip install -q ${n.join(' ')}`)] : []))(needsFor(lv.code.src)),
      cell('code', lv.code.src),
    ];
    writeFileSync(new URL(name, dir), JSON.stringify({ nbformat: 4, nbformat_minor: 5, metadata: { kernelspec: { name: 'python3', display_name: 'Python 3' }, language_info: { name: 'python' }, colab: { provenance: [] } }, cells }, null, 1) + '\n');
  }
}
for (const f of readdirSync(dir)) if (f.endsWith('.ipynb') && !keep.has(f)) unlinkSync(new URL(f, dir));
console.log(`notebooks: ${keep.size}`);
