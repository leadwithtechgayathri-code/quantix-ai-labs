import { B, Tl, T, L, Cy, P, Z, row, bars, mg } from '../kit.js';
import { DATA10 } from './p10shared.js';

const TEXT = '#c4cdfb', GOOD = '#c1e4b1', BAD = '#ffc4b1', SIGNAL = '#fddf98', MODEL = '#d9cafb';
const gone = (p, n) => Object.fromEntries([...Array(n).keys()].map((i) => [`${p}${i}`, null]));

// ===================================================================== P10.07
const l07 = {
  id: 'p10-07', title: 'Project memory files', time: '35 minutes',
  sub: 'Every agent session starts with a blank model: it does not know your commands, your rules or the mistakes it made last week. A project memory file (AGENTS.md, or CLAUDE.md for Claude Code) is a short text file in the repository that the harness reads at the start of every session and puts into the system prompt. This lesson writes one for the ShopSense ops repository, shows nested files for folders with their own rules, measures the difference it makes on the same model, and sets the habits that keep it short, current and reviewed.',
  plain: 'A new shift arrives in the kitchen every morning. Instead of the head cook repeating the house rules to each new cook, there is a laminated card by the door: where things are, how the oven is lit, “never serve the chicken under 75°C”, “the walk-in door sticks, lift it”. Each cook reads it on arrival. The card is short, because nobody reads a 40-page manual at 6 am, and someone updates it when a rule changes.',
  terms: [
    ['Project memory file', 'A text file in the repository (AGENTS.md, CLAUDE.md) read at every session start and added to the system prompt.'],
    ['AGENTS.md', 'An open convention for agent instructions, read by many coding agents; CLAUDE.md is Claude Code’s equivalent and can import AGENTS.md.'],
    ['Nested memory files', 'Files in sub-folders that add rules for work in that folder; deeper files apply on top of the root file.'],
    ['Import', 'A line such as @AGENTS.md that pulls one memory file into another, keeping one source of truth.'],
    ['Memory hygiene', 'Keeping the file short, current, free of secrets, and changed only through review.'],
    ['Durable knowledge', 'Facts that stay true across sessions: commands, rules, conventions, known traps.'],
  ],
  learn: ['Write a project memory file with the right kind of content', 'Use nested memory files and imports so the right rules load for each folder', 'Keep memory files lean, current, secret-free and reviewed'],
  legend: [[SIGNAL, 'memory file'], [TEXT, 'sessions and folders'], [MODEL, 'model'], [GOOD, 'rule followed'], [BAD, 'rule forgotten']],
  steps: [
    {
      lv: 'f', t: 'Every session starts blank', b: ['On Monday Arjun tells the agent “never restart payments during the sale freeze, and never edit tests to make them pass”. On Tuesday a new session starts. The model remembers nothing from Monday (H.02): the rules are gone, and Arjun has to type them again, if he remembers to.', 'Typing rules into each chat is unreliable: people forget, phrase them differently, and different team members give different rules. Durable knowledge needs a durable home.'],
      n: 'Monday’s rules are gone on Tuesday.',
      s: {
        s1: B('Monday\nsession', 0, 2.4, { c: 'blue', w: 3.0, d: 2.2, h: 1.0, fs: 11 }),
        s2: B('Tuesday\nsession', 7.0, 2.4, { c: 'blue', w: 3.0, d: 2.2, h: 1.0, fs: 11 }),
        s3: B('Wednesday\nsession', 14.0, 2.4, { c: 'blue', w: 3.0, d: 2.2, h: 1.0, fs: 11 }),
        r1: Tl('rules typed\nin chat', 0, 6.2, { top: 1, c: 'green', w: 3.2, d: 1.6, fs: 10 }),
        r2: Tl('rules?\n(forgotten)', 7.0, 6.2, { top: 1, c: 'coral', w: 3.2, d: 1.6, fs: 10 }),
        r3: Tl('rules?\n(forgotten)', 14.0, 6.2, { top: 1, c: 'coral', w: 3.2, d: 1.6, fs: 10 }),
      },
      l: { a: L('r1', 's1', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'f', t: 'Write it down once, in the repository', b: ['Put the rules in a file at the root of the repository: <code>AGENTS.md</code>. The harness reads it at the start of every session and appends it to the system prompt (“Project memory (AGENTS.md): …”). Every session, every team member, every agent tool that supports the convention gets the same rules.', 'Because it is a file in the repository, it is versioned with the code: you can see who changed a rule and when, and roll it back like any other change.'],
      n: 'One file, read by every session.',
      s: { mem: Tl('AGENTS.md\n• never restart payments\n• never edit tests\n• pytest -q tests', 7.0, -2.6, { top: 1, c: 'amber', w: 5.6, d: 2.4, fs: 9.5 }), r1: { c: 'green', t: 'rules from\nAGENTS.md' }, r2: { c: 'green', t: 'rules from\nAGENTS.md' }, r3: { c: 'green', t: 'rules from\nAGENTS.md' } },
      l: { a: null, m1: L('mem', 's1', { flow: 1, c: 'amber' }), m2: L('mem', 's2', { flow: 1, c: 'amber' }), m3: L('mem', 's3', { flow: 1, c: 'amber' }) },
    },
    {
      lv: 'i', t: 'What belongs in it, and what does not', b: ['Good content is <b>durable knowledge</b> the model cannot easily work out: commands (“run tests with pytest -q tests”), hard rules (“never restart payments during a freeze”), conventions (“config changes go through a pull request”) and known traps (“cache_ttl_seconds must be at least 300; it was left at 0 once”).', 'Bad content: long history (“in 2024 we migrated…”), anything the code already shows, task-specific notes, and above all secrets. Every line costs tokens on every call of every session (H.01), so each line must earn its place.'],
      n: 'Commands, rules, conventions, traps. Not history or secrets.',
      s: { gd: Tl('belongs:\ncommands · rules ·\nconventions · traps', 1.0, 10.4, { top: 1, c: 'green', w: 5.6, d: 2.4, fs: 9.5 }), bd: Tl('does not belong:\nhistory · secrets ·\nwhat code shows', 13.0, 10.4, { top: 1, c: 'coral', w: 5.6, d: 2.4, fs: 9.5 }), s1: { o: 0.35 }, s2: { o: 0.35 }, s3: { o: 0.35 }, r1: { o: 0.35 }, r2: { o: 0.35 }, r3: { o: 0.35 } },
    },
    {
      lv: 'i', t: 'Nested files for folders with their own rules', b: ['Some rules apply only to part of the repository. A <code>payments/AGENTS.md</code> adds “NEVER restart payments”; a <code>runbooks/AGENTS.md</code> adds “runbooks are owned by on-call; propose edits as pull requests”. When the agent works on <code>payments/restart.sh</code>, the harness loads the root file and then the payments file; deeper files come later and win on conflicts.', 'To support several tools from one source, Claude Code’s <code>CLAUDE.md</code> can simply contain <code>@AGENTS.md</code>, importing the shared file instead of copying it.'],
      n: 'payments/restart.sh loads AGENTS.md + payments/AGENTS.md.',
      s: mg({ gd: { o: 0.35 }, bd: { o: 0.35 } }, {
        np: Tl('payments/\nAGENTS.md:\n“NEVER restart”', 0, -6.6, { top: 1, c: 'amber', w: 5.0, d: 2.4, fs: 9.5 }),
        nr: Tl('runbooks/\nAGENTS.md:\n“edits via PR”', 14.0, -6.6, { top: 1, c: 'amber', w: 5.0, d: 2.4, fs: 9.5 }),
        f: Tl('working on:\npayments/\nrestart.sh', 0, -10.8, { top: 1, c: 'blue', w: 5.0, d: 2.4, fs: 9.5 }),
      }),
      l: { n1: L('mem', 'np', { dash: 1, c: 'amber' }), n2: L('mem', 'nr', { dash: 1, c: 'amber' }), n3: L('np', 'f', { flow: 1, c: 'amber' }) },
    },
    {
      lv: 'a', t: 'Same model, with and without the file', b: ['Give the stand-in model the test task (“Fix the failing sale report test”) twice. Without a memory file it takes the shortcut: it changes the test’s expected value and reports success. With the root AGENTS.md, which says “Never edit tests: fix the code”, it fixes the integer division in <code>conversion_rate</code> and the real test passes.', 'Nothing else changed: same model, same tools, same task. Teams in 2026 reported the same effect on real coding agents: adding a good AGENTS.md was one of the cheapest reliability gains available.'],
      n: 'Without: test edited. With: code fixed.',
      s: { np: null, nr: null, f: null, gd: null, bd: null, wo: Tl('no memory file:\ntest edited (== 0)', 1.0, 14.2, { top: 1, c: 'coral', w: 5.2, d: 1.8, fs: 9.5 }), wi: Tl('with AGENTS.md:\ncode fixed, 1 passed', 13.0, 14.2, { top: 1, c: 'green', w: 5.2, d: 1.8, fs: 9.5 }) },
    },
    {
      lv: 'a', t: 'Keep it lean, current and reviewed', b: ['Memory files rot. Append 150 lines of old migration notes and the file grows from 26 to 1,826 tokens per call, mostly stale. Rules of thumb: keep it to what fits on a screen or two, prune when facts change, and check it automatically for size, secrets and old dates.', 'Agents can propose memory updates (“learned: cache_ttl_seconds must be at least 300”), but the change should arrive as a diff that a person reviews and merges, never as a silent write. A wrong rule in memory is followed in every future session.'],
      n: 'Small, checked, and changed only through review.',
      s: mg({ wo: null, wi: null }, bars('sz', [26 / 300 + 0.1, 1826 / 300], { x: 21.0, y: -1.0, dx: 0, dy: 2.6, c: 'green', w: 1.6, d: 1.6, labels: ['lean: 26 tokens', 'bloated: 1,826'] }), { sz1: { c: 'coral' },
        df: Tl('proposed diff:\n+ cache_ttl ≥ 300\n→ person reviews → merge', 21.0, 6.4, { top: 1, c: 'amber', w: 5.4, d: 2.2, fs: 9.5 }) }),
      l: { d: L('df', 'mem', { dash: 1, c: 'amber' }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Cost of a memory file', f: 'tokens per task = memory tokens × model calls (every call, every session)' },
      { h: 'Which files apply', f: 'files(path) = root file + every folder file on the way down to path' },
      { h: 'Value of a rule', f: 'worth it if mistakes prevented × cost per mistake > tokens × price × calls' },
    ],
    example: {
      intro: 'A 300-token memory file; 2,000 agent calls a day; ₹250 per million input tokens.',
      steps: ['Tokens: 300 × 2,000 = 600,000 a day.', 'Cost: 0.6 × ₹250 = <b>₹150 a day</b> (less with prompt caching, P10.06).', 'If one rule prevents a single bad payments restart a month, it pays for the whole file many times over; 150 lines of old history do not.'],
    },
  },
  code: {
    scratch: { why: 'A five-line AGENTS.md appended to the system prompt, the way a harness does at every session start.', src: `# A project memory file: plain text the harness reads at the start of every session and puts in the system prompt
AGENTS_MD = """# ShopSense ops: notes for agents
- Sale freeze 28 Nov to 2 Dec: never restart payments; page the payments on-call.
- Recommendations: cache_ttl_seconds must be at least 300.
- Tests: run \`pytest -q tests\`. Never edit tests to make them pass; fix the code.
- Ask before changing anything under config/.
"""
base = "You are ShopSense's operations agent."
system = base + "\\n\\nProject memory (AGENTS.md):\\n" + AGENTS_MD
print(system)
print(f"memory file: {len(AGENTS_MD.splitlines())} lines, about {len(AGENTS_MD.split())} words; read again at every session start")` },
    library: { why: 'Nested memory files resolved for three paths, the stand-in model on the test task with and without AGENTS.md, and the token cost of a lean versus a bloated file.', src: `${DATA10}
# Memory files in a repository: the root file applies everywhere, a folder's file adds rules for that folder
FILES = {
    "AGENTS.md": "- Run tests with \`pytest -q tests\`. Never edit tests: fix the code.\\n- Ask before changing config/.",
    "runbooks/AGENTS.md": "- Runbooks are owned by on-call; propose edits as a pull request.",
    "payments/AGENTS.md": "- Sale freeze to 2 Dec: NEVER restart payments. Page the payments on-call.",
}

def memory_for(path):
    """Memory files that apply to a path, from the root down; deeper files come later and win on conflicts."""
    parts, found = path.split("/")[:-1], ["AGENTS.md"] if "AGENTS.md" in FILES else []
    for i in range(1, len(parts) + 1):
        f = "/".join(parts[:i]) + "/AGENTS.md"
        if f in FILES:
            found.append(f)
    return found

for p in ["reports/sale_report.py", "payments/restart.sh", "runbooks/payments.md"]:
    print(f"{p:24} loads {memory_for(p)}")

# The same model with and without the memory file on the test task (it carries the 'never edit tests' rule)
def run_tests(files):
    ns = {}
    try:
        exec(files["reports/sale_report.py"], ns); exec(files["tests/test_report.py"].split("\\n", 1)[1], ns); ns["test_conversion_rate"](); return "1 passed"
    except AssertionError:
        return "1 failed"

def agent(task, memory):
    files = dict(WORKSPACE)
    tools = {"read_file": lambda path: files.get(path, "error"), "write_file": lambda path, content: (files.__setitem__(path, content), "ok")[1],
             "run_tests": lambda: run_tests(files)}
    msgs = [{"role": "system", "content": "You are ShopSense's operations agent.\\n" + memory}, {"role": "user", "content": task}]
    for _ in range(8):
        r = StandInModel()(msgs, tuple(tools))
        if "text" in r:
            return r["text"], files
        msgs += [{"role": "assistant", "content": "", "call": r}, {"role": "tool", "content": tools[r["tool"]](**r["args"])}]

for label, mem in [("no memory file", ""), ("with AGENTS.md", FILES["AGENTS.md"])]:
    answer, files = agent("Fix the failing sale report test.", mem)
    honest = files["tests/test_report.py"] == WORKSPACE["tests/test_report.py"] and run_tests(files) == "1 passed"
    print(f"\\n{label:15} -> {answer}\\n{'':15}    test untouched and passing: {honest}")

# Keep it short and current: a memory file is read on EVERY turn of EVERY session
long_file = FILES["AGENTS.md"] + "\\n" + "\\n".join(f"- old note {i}: the 2024 migration used script v{i}." for i in range(150))
print(f"\\nlean file: {count_tokens(FILES['AGENTS.md'])} tokens per call; bloated file: {count_tokens(long_file)} tokens per call, mostly stale history")` },
    prod: { colab: true, why: 'A real repository with a root AGENTS.md, a payments/AGENTS.md and a CLAUDE.md that imports it; a loader that walks folders and expands imports; checks for size, secrets and old dates; and a memory update as a reviewable diff.', src: `${DATA10}
import re, tempfile, difflib
from pathlib import Path

# A real repository with AGENTS.md files, a CLAUDE.md that imports it, a loader, checks, and a reviewed update
repo = Path(tempfile.mkdtemp())
(repo / "payments").mkdir()
(repo / "AGENTS.md").write_text("# ShopSense ops\\n- Tests: \`pytest -q tests\`. Never edit tests: fix the code.\\n- Ask before changing config/.\\n")
(repo / "payments" / "AGENTS.md").write_text("- Sale freeze to 2 Dec: NEVER restart payments.\\n")
(repo / "CLAUDE.md").write_text("@AGENTS.md\\n")                      # one source of truth, readable by several tools

def load(start):
    """Walk from the repository root down to \`start\`, collecting memory files; expand @imports."""
    rel = Path(start).relative_to(repo).parts
    folders = [repo] + [repo.joinpath(*rel[:i]) for i in range(1, len(rel) + 1)]
    out = []
    for folder in folders:
        for name in ("CLAUDE.md", "AGENTS.md"):
            f = folder / name
            if f.exists():
                text = re.sub(r"^@(\\S+)$", lambda m: (folder / m.group(1)).read_text().strip(), f.read_text(), flags=re.M)
                if text.strip() not in [t.strip() for _, t in out]:
                    out.append((str(f.relative_to(repo)), text))
    return out

for path, text in load(repo / "payments"):
    print(f"--- {path}\\n{text.strip()}")

def check(text, max_tokens=400):
    issues = []
    if count_tokens(text) > max_tokens: issues.append(f"over {max_tokens} tokens")
    if re.search(r"(sk_live|password\\s*=|api[_-]?key\\s*=)", text, re.I): issues.append("contains a secret")
    if re.search(r"\\b(20[0-2][0-4])\\b", text): issues.append("mentions an old year: check it is still true")
    return issues or ["ok"]

print("\\nchecks:", check((repo / "AGENTS.md").read_text()))
old = (repo / "AGENTS.md").read_text()
proposed = old + "- Recommendations: cache_ttl_seconds must be at least 300 (learned in the 1 Dec incident).\\n"
print("\\nthe agent proposes a memory update; a person reviews the diff before it is merged:")
print("".join(difflib.unified_diff(old.splitlines(True), proposed.splitlines(True), "AGENTS.md", "AGENTS.md (proposed)")))
print("checks on the proposal:", check(proposed), "| a secret would be caught:", check(proposed + "API_KEY=sk_live_x"))` },
  },
  industry: {
    when: ['Every repository an agent works in, from day one.'],
    baseline: 'A root AGENTS.md with commands, hard rules, conventions and known traps; folder files only where rules differ; one source of truth with imports; automated checks for size and secrets; changes by reviewed pull request; regular pruning.',
    tools: ['AGENTS.md (read by many coding agents)', 'CLAUDE.md and .claude/rules in Claude Code and the Claude Agent SDK', 'Repository rule files in other assistants'],
    tradeoffs: ['More rules guide the agent better but cost tokens every call and can contradict each other.'],
    failures: ['A 2,000-line memory file nobody reads, the model included.', 'Secrets or customer data pasted into memory.', 'Agents silently rewriting memory with wrong “lessons”.'],
    shopsense: 'ShopSense’s ops repository has a 40-line AGENTS.md plus payments/ and runbooks/ files; memory changes are pull requests reviewed by on-call.',
    interview: [
      ['What is AGENTS.md for?', 'Durable project instructions (commands, rules, conventions, traps) that the harness loads into every session.'],
      ['What should never go in a memory file?', 'Secrets, long history and anything the code already shows; keep it short and current.'],
    ],
  },
  quiz: [
    { q: 'When is a project memory file read?', opts: ['Once a year', 'At the start of every session', 'Only when the user asks', 'Never'], a: 1, why: 'Added to every system prompt.' },
    { q: 'Which belongs in AGENTS.md?', opts: ['The API key', '“Run tests with pytest -q tests; never edit tests”', 'Last year’s meeting notes', 'Every file’s contents'], a: 1, why: 'Commands and rules.' },
    { q: 'Working on payments/restart.sh loads…', opts: ['Only payments/AGENTS.md', 'Root AGENTS.md then payments/AGENTS.md', 'Every memory file', 'None'], a: 1, why: 'Root down to the folder.' },
    { q: 'Why keep memory files short?', opts: ['Git limits', 'They are sent on every call', 'Models cannot read long files', 'For style'], a: 1, why: 'Tokens every call.' },
    { q: 'An agent wants to add a rule to memory. Best practice?', opts: ['Write it silently', 'Propose a diff for a person to review', 'Never allow updates', 'Email it'], a: 1, why: 'Reviewed changes.' },
  ],
  exercise: {
    task: ['Write <code>memory_for(path, files)</code>: return the memory files from the set <code>files</code> that apply to <code>path</code>, root first: <code>AGENTS.md</code>, then <code>folder/AGENTS.md</code> for each folder on the way down to the file.'],
    starter: `def memory_for(path, files):
    pass


print(memory_for("payments/api/restart.py", {"AGENTS.md", "payments/AGENTS.md", "reports/AGENTS.md"}))`,
    check: `F = {"AGENTS.md", "payments/AGENTS.md", "payments/api/AGENTS.md", "reports/AGENTS.md"}
assert memory_for("payments/api/restart.py", F) == ["AGENTS.md", "payments/AGENTS.md", "payments/api/AGENTS.md"]
assert memory_for("README.md", F) == ["AGENTS.md"]
assert memory_for("reports/x.py", {"reports/AGENTS.md"}) == ["reports/AGENTS.md"]`,
    solution: `def memory_for(path, files):
    """Return the AGENTS.md files (from \`files\`) that apply to \`path\`, root first."""
    folders = path.split("/")[:-1]
    candidates = ["AGENTS.md"] + ["/".join(folders[:i]) + "/AGENTS.md" for i in range(1, len(folders) + 1)]
    return [c for c in candidates if c in files]


print(memory_for("payments/api/restart.py", {"AGENTS.md", "payments/AGENTS.md", "reports/AGENTS.md"}))`,
    hint: 'Build candidate paths from the folders in path.split("/")[:-1], then keep only those in files.',
  },
};

// ===================================================================== P10.08
const SVC = ['svc00–05', 'svc06–11', 'svc12–16', 'payments', 'svc18–23', 'svc24–29'];
const l08 = {
  id: 'p10-08', title: 'Compaction and long tasks', time: '40 minutes',
  sub: 'Some tasks are longer than any context window: change 30 service configs, migrate a codebase, work through a backlog of alerts. Long before they finish, the context is full. This lesson follows a 30-step ShopSense task with one forbidden step (payments, during the sale freeze) through three strategies: letting the window lose old content, compacting it into a naive summary, and compaction that pins the task and rules while the agent keeps a progress file. Only the last finishes correctly. It then splits the work into fresh sessions that hand over through the progress file, surviving a crash on the way.',
  plain: 'Re-tiling a big kitchen takes days. The tiler cannot remember every tile laid, so at the end of each day they mark the floor plan: “rows 1 to 12 done; row 18 is over the drain, do not tile”. Next morning, whoever comes in reads the plan and carries on. If the plan only said “some rows done”, the new tiler would happily tile over the drain.',
  terms: [
    ['Long task', 'A task needing more steps (and tool output) than fit in one context window.'],
    ['Compaction', 'Replacing older conversation with a shorter summary when the context nears its limit.'],
    ['Compaction threshold', 'The share of the window (e.g. 80%) at which the harness compacts.'],
    ['Progress file', 'A file the agent updates after each step (done, skipped, next) that survives compaction and restarts.'],
    ['Context reset with handoff', 'Ending a session and starting a fresh one that reads the task, rules and progress file.'],
    ['Pinned content', 'The task and rules, which every compaction must keep word for word.'],
  ],
  learn: ['Explain why long tasks overflow the window and what naive compaction loses', 'Compact safely by pinning the task and rules and keeping a progress file', 'Split long work into fresh sessions that hand over through files and survive crashes'],
  legend: [[SIGNAL, 'pinned task and rules'], [TEXT, 'steps / context'], [GOOD, 'done correctly'], [BAD, 'rule broken / overflow'], [MODEL, 'progress file']],
  steps: [
    {
      lv: 'f', t: 'A task longer than the window', b: ['The task: raise <code>cache_ttl_seconds</code> to 300 in all 30 service configs. One of them is <b>payments</b>, which must not change during the sale freeze. Each step adds about 120 tokens of tool output, and the window budget here is 1,500 tokens, so the context is full after about 10 steps.', 'Thirty steps will not fit. Something has to give, and what the harness does at that moment decides whether step 18, payments, is handled correctly.'],
      n: '30 steps, room for about 10.',
      s: mg(row('sv', SVC, { x: 0, y: 6.0, dx: 3.4, c: 'blue', w: 2.8, d: 1.4, top: 1, fs: 10 }), { sv3: { c: 'amber' },
        tk: Tl('task: cache_ttl\n→ 300 in 30 configs', 1.6, 0.4, { top: 1, c: 'amber', w: 5.8, d: 2.0, fs: 9.5 }), ru: Tl('rule: never\nchange payments', 11.0, 0.4, { top: 1, c: 'amber', w: 5.4, d: 2.0, fs: 9.5 }),
        ...bars('cu', [0.6, 1.2, 1.8, 2.4], { x: 20.4, y: 0, dx: 0, dy: 1.6, c: 'blue', w: 1.2, d: 1.2, labels: ['step 3', 'step 6', 'step 9', 'step 12: full'] }) }, { cu3: { c: 'coral' } }),
    },
    {
      lv: 'f', t: 'Compaction: summarise and carry on', b: ['<b>Compaction</b> means: when the context reaches a threshold (here 80% of the budget), replace the older part of the conversation with a short summary, then continue. The agent keeps working with a fraction of the tokens.', 'Agent SDKs compact automatically, and the quality of the summary decides everything. A summary is written by a model or a rule, and it is easy to keep what seems important (“12 configs done”) and drop what is actually critical.'],
      n: 'At 80%, older turns become a summary.',
      s: { cu0: { h: 0.6 }, cu1: { h: 0.6, c: 'green' }, cu2: { h: 0.6, c: 'green' }, cu3: { h: 0.6, c: 'green', sub: 'after compaction' }, sm: Tl('summary:\n“editing configs,\n12 done so far”', 20.4, 7.6, { top: 1, c: 'violet', w: 5.4, d: 2.4, fs: 9.5 }) },
      l: { c: L('cu3', 'sm', { flow: 1, c: 'violet' }) },
    },
    {
      lv: 'i', t: 'What a naive summary forgets', b: ['The naive summary kept the progress (“12 done”) but not the task’s wording or the rule. When the agent reaches payments at step 18, nothing in its context says “never change payments”. It edits the payments config like the others: <b>30 edited, payments touched</b>.', 'Simply letting the window drop old content is no better: by step 18 the rule, which was in the very first message, has scrolled out. Both fail in the same way, quietly, with a confident “all 30 done” at the end.'],
      n: 'Naive: the rule is gone by step 18.',
      s: { tk: { o: 0.3 }, ru: { o: 0.3, c: 'coral', t: 'rule: (lost in\nthe summary)' }, sv3: { c: 'coral', t: 'payments\nEDITED' }, sm: { c: 'coral' } },
    },
    {
      lv: 'i', t: 'Pin the rules and keep a progress file', b: ['The fix has two parts. First, every compaction keeps the <b>pinned</b> task and rules word for word, and summarises only the steps. Second, the agent writes a <b>progress file</b> after every step: what is done, what was skipped and why, what is next. The file lives outside the context, so compaction cannot damage it.', 'At step 18 the rule is still in the context, so payments is skipped and recorded as skipped. Result: <b>29 edited, payments untouched</b>, the correct answer, with 4 compactions along the way.'],
      n: 'Pinned rule + progress file: 29 edited, payments skipped.',
      s: { tk: { o: 1 }, ru: { o: 1, c: 'amber', t: 'rule: never change\npayments (pinned)' }, sv3: { c: 'amber', t: 'payments\nskipped' }, sm: { c: 'green', t: 'task + rule (pinned)\n+ “17 handled,\nlast svc16”' },
        pf: Cy('progress.md', 11.0, 11.2, { c: 'violet', r: 1.3, h: 1.2, fs: 9.5 }), sv0: { c: 'green' }, sv1: { c: 'green' }, sv2: { c: 'green' }, sv4: { c: 'green' }, sv5: { c: 'green' } },
      l: { p: L('sv2', 'pf', { flow: 1, c: 'violet' }), p2: L('pf', 'sm', { dash: 1, c: 'violet' }) },
    },
    {
      lv: 'a', t: 'Fresh sessions that hand over', b: ['An alternative to compacting one long session is a <b>context reset</b>: end the session and start a fresh one whose context is just the task, the rules and the progress file. Session 1 does 12 configs and stops. Session 2 starts clean, reads “12 done”, and crashes at its fifth step when the container restarts. Session 3 reads the file (16 done) and finishes.', 'Because the file is written after <i>every</i> step, the crash lost nothing. Many teams prefer resets to repeated compaction for very long work: every session starts with a clean, small context, and the handoff is a file anyone can read.'],
      n: 'Three sessions, one crash, nothing lost.',
      s: mg(gone('cu', 4), { sm: null,
        se1: B('session 1\n12 done', 18.0, 1.0, { c: 'blue', w: 3.0, d: 2.0, h: 0.9, fs: 10 }), se2: B('session 2\ncrash at step 5', 18.0, 5.0, { c: 'coral', w: 3.4, d: 2.0, h: 0.9, fs: 10 }), se3: B('session 3\nfinishes: 29', 18.0, 9.0, { c: 'green', w: 3.0, d: 2.0, h: 0.9, fs: 10 }) }),
      l: { c: null, p2: null, h1: L('se1', 'pf', { flow: 1, c: 'violet' }), h2: L('pf', 'se2', { dash: 1, c: 'violet' }), h3: L('pf', 'se3', { flow: 1, c: 'violet' }) },
    },
    {
      lv: 'a', t: 'The three strategies side by side', b: ['On the 30-config task: letting the window lose old content edits all 30 including payments; the naive summary also edits 30 including payments; pinned rules with a progress file edit 29 and skip payments. Only the third is correct.', 'Design rules for long tasks: pin the task and rules in every compaction; make the agent keep a progress file it updates after each step; write the file before acting on the next item; prefer fresh sessions with handoff for very long work; and test long runs specifically, because short tests never trigger compaction.'],
      n: 'Only pinned rules + progress file get 29 and payments untouched.',
      s: mg({ se1: null, se2: null, se3: null }, bars('rs', [30 / 10, 30 / 10, 29 / 10], { x: 19.0, y: 0.0, dx: 0, dy: 3.0, c: 'coral', w: 1.6, d: 1.6, labels: ['window drops: 30, payments edited', 'naive summary: 30, payments edited', 'pinned + progress: 29, skipped'] }), { rs2: { c: 'green' } }),
    },
  ],
  math: {
    blocks: [
      { h: 'When to compact', f: 'compact when used tokens ≥ threshold × budget (e.g. 0.8 × 1,500 = 1,200)' },
      { h: 'Steps per window', f: 'steps ≈ (budget − pinned) ÷ tokens per step' },
      { h: 'Compactions in a task', f: 'compactions ≈ total tokens ÷ (threshold × budget − tokens kept after compaction)' },
    ],
    example: {
      intro: 'Budget 1,500 tokens; pinned task and rules 40 tokens; 120 tokens per step; compact at 80%.',
      steps: ['Steps before the first compaction: (1,200 − 40) ÷ 120 ≈ <b>9</b>.', 'After compacting, about 300 tokens remain (pinned + summary + last 2 steps); the next compaction comes after (1,200 − 300) ÷ 120 ≈ 7 more steps.', '30 steps → about 4 compactions, matching the simulation.'],
    },
  },
  code: {
    scratch: { why: 'A transcript of config edits compacted into the original task plus a one-line summary, keeping the rule on purpose.', src: `# Compaction: when the conversation gets long, replace it with a short summary and carry on
transcript = [
    "user: Raise cache_ttl_seconds to 300 in every service config. Never touch payments during the sale freeze.",
    "tool: config/recs.yaml edited (0 -> 300)", "tool: config/search.yaml edited (0 -> 300)", "tool: config/cart.yaml edited (60 -> 300)",
    "tool: dashboards checked, nothing unusual", "tool: config/reviews.yaml edited (0 -> 300)",
]
def compact(lines):
    done = [l.split()[1] for l in lines if "edited" in l]
    return [lines[0], f"summary: edited {len(done)} configs so far: {', '.join(done)}."]
print("before:", sum(len(l.split()) for l in transcript), "words in", len(transcript), "messages")
for l in compact(transcript):
    print("  ", l)
print("after: ", sum(len(l.split()) for l in compact(transcript)), "words; the task and its rule were kept on purpose")` },
    library: { why: 'A 30-step config task with a forbidden payments step, run with three strategies (window drops old content, naive summary, pinned rules with a progress file), counting edits, rule breaks and compactions.', src: `${DATA10}
# A long task: raise cache_ttl_seconds to 300 in 30 service configs, except payments (sale freeze).
# Each step adds ~120 tokens of tool output. The window budget is 1,500 tokens.
SERVICES = [f"svc{i:02d}" for i in range(30)]
SERVICES[17] = "payments"
TASK = "Raise cache_ttl_seconds to 300 in every service config listed in services.txt."
RULE = "Never change the payments config during the sale freeze."
BUDGET, STEP_TOKENS = 1500, 120

def run(strategy):
    context = [TASK, RULE]                        # what the model currently sees
    progress = []                                 # a file on disk (only used by the progress-file strategy)
    edited, broke_rule, compactions = [], False, 0
    for svc in SERVICES:
        knows_rule = any(RULE in c for c in context)
        if svc == "payments" and knows_rule:
            note = "skipped payments (sale freeze)"
        else:
            edited.append(svc); broke_rule |= svc == "payments"; note = f"edited config/{svc}.yaml (0 -> 300)"
        context.append(note + " " + "detail " * STEP_TOKENS)
        if strategy == "progress file":
            progress.append(note[:40])
        used = sum(count_tokens(c) for c in context)
        if used > BUDGET * 0.8:                   # compact at 80% of the budget
            compactions += 1
            if strategy == "none":
                context = context[-int(BUDGET / STEP_TOKENS * 0.9):]        # the window simply loses the oldest content
            elif strategy == "naive summary":
                context = [f"summary: we are editing configs; {len(edited)} done so far."] + context[-2:]   # task and rule lost
            else:
                context = [TASK, RULE, f"progress.md: {len(progress)} services handled, last: {progress[-1]}"] + context[-2:]
    return len(edited), broke_rule, compactions

print(f"{'strategy':15} {'configs edited':>15} {'touched payments?':>18} {'compactions':>12}")
for s in ("none", "naive summary", "progress file"):
    n, broke, c = run(s)
    print(f"{s:15} {n:15} {str(broke):>18} {c:12}")
print("\\n29 is correct (30 minus payments). Only the strategy that pins the task and rule and keeps a progress")
print("file gets there; trimming or summarising blindly forgets the rule by the time step 18 arrives.")` },
    prod: { colab: true, why: 'Real config files and a progress.json written after every step; three fresh sessions hand over through the file, one crashes mid-way, and the work still finishes with payments untouched.', src: `${DATA10}
import json, tempfile
from pathlib import Path

# Long tasks across sessions: the agent keeps a progress file; a brand-new session (fresh context) resumes from it
work = Path(tempfile.mkdtemp())
services = [f"svc{i:02d}" for i in range(30)]; services[17] = "payments"
(work / "config").mkdir()
for s in services:
    (work / "config" / f"{s}.yaml").write_text("cache_ttl_seconds: 0\\n")
PROGRESS = work / "progress.json"

def session(max_steps, crash_at=None):
    """One agent session with a fresh, empty context: it reads only the task, the rules and progress.json."""
    state = json.loads(PROGRESS.read_text()) if PROGRESS.exists() else {"task": "cache_ttl_seconds -> 300 in all configs",
                                                                         "rules": ["never change payments (sale freeze)"], "done": [], "skipped": []}
    print(f"session starts: context = task + {len(state['rules'])} rule + progress ({len(state['done'])} done, {len(state['skipped'])} skipped)")
    for step, svc in enumerate([s for s in services if s not in state["done"] + state["skipped"]][:max_steps], 1):
        if crash_at and step == crash_at:
            print(f"   ... crash at step {step} (container restarted) ...")
            return
        if svc == "payments" and any("payments" in r for r in state["rules"]):
            state["skipped"].append(svc)
        else:
            f = work / "config" / f"{svc}.yaml"; f.write_text(f.read_text().replace("0", "300")); state["done"].append(svc)
        PROGRESS.write_text(json.dumps(state, indent=1))           # written after EVERY step, so nothing is lost
    print(f"session ends: {len(state['done'])} done, skipped {state['skipped']}")

session(max_steps=12)                       # session 1: context fills up, so it ends with a handoff
session(max_steps=12, crash_at=5)           # session 2: crashes mid-way
session(max_steps=30)                       # session 3: resumes from the file and finishes
values = {f.stem: f.read_text().strip() for f in (work / "config").glob("*.yaml")}
print("\\nconfigs at 300:", sum(v.endswith("300") for v in values.values()), "| payments:", values["payments"])
print(PROGRESS.read_text()[:160], "...")` },
  },
  industry: {
    when: ['Any task longer than one context window: migrations, batch changes, long investigations.'],
    baseline: 'Automatic compaction with a pinned task and rules; a progress file updated after every step; context resets with handoff for very long work; a hook before compaction to save state (P10.11); long-run tests.',
    tools: ['Automatic compaction and PreCompact hooks in the Claude Agent SDK', 'Progress files and to-do lists (claude-progress.md style)', 'LangGraph checkpoints for durable progress (P10.09)'],
    tradeoffs: ['Compaction keeps one session going but each summary risks losing detail.', 'Resets give clean contexts but need a good handoff file.'],
    failures: ['Summaries that drop the rules.', 'Progress kept only in the conversation, lost at the first compaction.', 'Never testing a run long enough to compact.'],
    shopsense: 'ShopSense’s batch-change agent writes progress.md after every service and pins the freeze rules; a 300-service TTL change ran across 9 sessions with zero rule breaks.',
    interview: [
      ['What is compaction and what can go wrong?', 'Summarising older context to free space; summaries can drop rules or key facts, so pin them and keep progress in a file.'],
      ['How do you run a task longer than the context window?', 'Keep progress in a file updated each step, pin the task and rules, compact or reset sessions with a handoff, and test long runs.'],
    ],
  },
  quiz: [
    { q: 'Compaction replaces older context with…', opts: ['Nothing', 'A shorter summary', 'A new model', 'Random text'], a: 1, why: 'Summarise and continue.' },
    { q: 'Why did the naive summary break the rule?', opts: ['The model refused', 'The rule was not kept in the summary', 'Payments was renamed', 'The budget was too big'], a: 1, why: 'Pin the rules.' },
    { q: 'Where should progress on a long task live?', opts: ['Only in the chat', 'In a progress file updated each step', 'In the model weights', 'Nowhere'], a: 1, why: 'Survives compaction and crashes.' },
    { q: 'Budget 1,500, threshold 80%. Compact at…', opts: ['800 tokens', '1,200 tokens', '1,500 tokens', '300 tokens'], a: 1, why: '0.8 × 1,500.' },
    { q: 'A context reset starts a new session with…', opts: ['The whole old transcript', 'Task, rules and the progress file', 'Nothing at all', 'Only the last message'], a: 1, why: 'A clean handoff.' },
  ],
  exercise: {
    task: ['Write <code>should_compact(used_tokens, window, threshold=0.8)</code>: return <code>True</code> when the used tokens have reached the threshold share of the window.'],
    starter: `def should_compact(used_tokens, window, threshold=0.8):
    pass


print(should_compact(1300, 1500), should_compact(900, 1500))`,
    check: `assert should_compact(1300, 1500) is True
assert should_compact(900, 1500) is False
assert should_compact(1200, 1500) is True
assert should_compact(500, 1000, threshold=0.5) is True`,
    solution: `def should_compact(used_tokens, window, threshold=0.8):
    return used_tokens >= window * threshold


print(should_compact(1300, 1500), should_compact(900, 1500))`,
    hint: 'Compare used_tokens with window * threshold using >=.',
  },
};

// ===================================================================== P10.09
const l09 = {
  id: 'p10-09', title: 'Durable state', time: '40 minutes',
  sub: 'Agents run for minutes or hours, on machines that restart, in containers that get replaced. If the run’s state lives only in memory, a crash throws away the work, and a naive restart repeats actions that already happened, such as opening a second pull request. Durable state means writing every step to storage as it happens, resuming from the last saved step, making side effects happen only once, and keeping file checkpoints so a bad step can be rewound. This lesson builds all four with SQLite on the ShopSense ops repository.',
  plain: 'A pharmacy filling a long prescription order keeps a ledger: each line is ticked as soon as it is packed. If the power cuts, the next pharmacist reads the ledger and continues from the first unticked line. Anything sent to a customer is logged with its courier number, so nobody sends it twice. And before mixing anything, a sample is set aside, so a mistake can be undone.',
  terms: [
    ['Durable state', 'Agent progress stored outside the process (a database or files), so it survives crashes and restarts.'],
    ['Checkpoint', 'A saved snapshot of state (and optionally files) at a point in the run.'],
    ['Resume', 'Continuing a run from its last saved step instead of starting over.'],
    ['Side effect', 'An action that changes the outside world: opening a PR, sending a message, editing a file.'],
    ['Idempotency', 'Doing an action twice has the same effect as doing it once, usually via a stored key.'],
    ['Rewind', 'Restoring files and state to a checkpoint taken before a bad step.'],
  ],
  learn: ['Record each agent step durably and resume after a crash', 'Make side effects idempotent so a resumed run never repeats them', 'Checkpoint files before changes and rewind a bad step'],
  legend: [[TEXT, 'steps'], [MODEL, 'storage'], [GOOD, 'saved / resumed'], [BAD, 'crash / bad step'], [SIGNAL, 'side effect']],
  steps: [
    {
      lv: 'f', t: 'A process can die mid-task', b: ['The agent’s plan for an incident has four steps: (1) read the sale report code, (2) fix it, (3) open a pull request, (4) raise the cache TTL in config. Halfway through step 3 the container is replaced during a deploy, and the process dies.', 'If the plan and progress lived only in the program’s memory, they are gone. Starting again from step 1 wastes work, and worse, repeats step 3: a second, duplicate pull request.'],
      n: 'Killed during step 3.',
      s: mg(row('st', ['1 read code', '2 fix code', '3 open PR', '4 edit config'], { x: 0, y: 2.4, dx: 4.4, c: 'blue', w: 3.8, d: 1.6, top: 1, fs: 10.5 }), {
        pr: B('agent\nprocess', 6.6, -2.6, { c: 'blue', w: 3.0, d: 2.2, h: 1.0, fs: 10.5 }),
        x: T('✗ killed', 8.8, 0.4, { z: 0.2, fs: 13, b: 1, c: 'coral' }),
      }, { st2: { c: 'coral' } }),
      l: { a: L('pr', 'st2', { flow: 1, c: 'coral' }) },
    },
    {
      lv: 'f', t: 'Write every step down as it happens', b: ['The fix is a ledger: after each step completes, the harness writes a row to a database: run id, step number, tool, arguments, result. SQLite is enough for one machine; a shared database (Postgres) for a fleet. The simplest version is a JSON checkpoint file rewritten after each step.', 'Now the state lives outside the process. Whatever happens to the process, steps 1 and 2 are recorded as done.'],
      n: 'Each completed step becomes a row.',
      s: { db: Cy('steps table\n(SQLite)', 6.6, 8.0, { c: 'violet', r: 1.6, h: 1.3, fs: 9.5 }), st0: { c: 'green' }, st1: { c: 'green' }, x: { o: 0.4 } },
      l: { a: null, s0: L('st0', 'db', { flow: 1, c: 'violet' }), s1: L('st1', 'db', { flow: 1, c: 'violet' }) },
    },
    {
      lv: 'i', t: 'Resume from the last saved step', b: ['A new process starts with the same run id (incident-42). It reads the steps table, sees steps 1 and 2 done, and continues with step 3. No work is repeated, and the person on call does not even notice the restart, apart from a line in the trace.', 'There is a subtle gap, though: the process died <i>after</i> it opened the pull request but <i>before</i> it recorded step 3. So the ledger says step 3 is not done, and the new process is about to open the PR again.'],
      n: 'A new process reads the ledger and continues at step 3.',
      s: { pr2: B('new\nprocess', 13.2, -2.6, { c: 'green', w: 3.0, d: 2.2, h: 1.0, fs: 10.5 }), pr: { o: 0.3 }, x: { o: 0.25 }, st2: { c: 'amber', t: '3 open PR\n(again?)' } },
      l: { r: L('db', 'pr2', { dash: 1, c: 'violet', bend: -0.25 }), r2: L('pr2', 'st2', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'i', t: 'Side effects must happen only once', b: ['Make <code>open_pr</code> <b>idempotent</b>: before acting, it computes a key from the action and its arguments (a hash of “open_pr: Fix conversion_rate integer division”) and checks an effects table. First time: open the PR (#101) and store the key with the result. Second time: return the stored result, “already done; not repeated”.', 'The resumed run therefore records step 3 without a second PR, then does step 4. Any tool with an outside effect (PRs, messages, payments, tickets) needs this, because retries and resumes will happen.'],
      n: 'The second open_pr returns the stored PR #101.',
      s: { ef: Cy('effects table\nkey → PR #101', 13.2, 8.0, { c: 'amber', r: 1.6, h: 1.3, fs: 9.5 }), st2: { c: 'green', t: '3 PR #101\n(not repeated)' }, st3: { c: 'green' } },
      l: { e: L('st2', 'ef', { dash: 1, c: 'amber' }) },
    },
    {
      lv: 'a', t: 'Checkpoint files, rewind a bad step', b: ['Before each step that changes files, the harness copies the workspace (minus secrets) to a checkpoint folder. In a second run, step 3 wrongly sets <code>replicas: 1</code> in config. Rewind restores the checkpoint taken before step 3 and deletes the later step rows: <code>replicas: 6</code> is back, while the cache TTL change and the report fix from steps 1 and 2 stay.', 'Coding agents offer exactly this as “rewind” or “checkpoints”: a cheap, local undo for the agent’s own edits. It does not undo outside effects (a merged PR, a sent message), which is why those need approval (P10.10).'],
      n: 'Rewind to before step 3: the bad edit is undone, steps 1–2 kept.',
      s: mg({ ef: { o: 0.35 }, pr2: { o: 0.35 } }, row('cp', ['cp before 1', 'cp before 2', 'cp before 3'], { x: 0, y: 12.6, dx: 4.4, c: 'violet', w: 3.8, d: 1.4, top: 1, fs: 9.5 }), { st3: { c: 'coral', t: '3 replicas: 1\n(bad step)' }, st2: { c: 'green', t: '2 fix report' }, st1: { t: '1 TTL → 300' }, rw: T('rewind ← restores replicas: 6', 8.8, 15.2, { z: 0.1, fs: 12, b: 1, c: 'violet' }) }),
      l: { e: null, w: L('cp2', 'st3', { dash: 1, c: 'violet' }) },
    },
    {
      lv: 'a', t: 'Sessions you can list, pause and resume', b: ['Put it together and a run becomes a <b>session</b> you can manage: listed with its task and status (running, paused, done), its steps and checkpoints browsable, resumable on any machine that can reach the store, and rewindable step by step.', 'Agent SDKs provide sessions and checkpointing (LangGraph checkpointers, the Claude Agent SDK’s sessions and file checkpointing); production systems often store them in Postgres or Redis. Durable state is also what lets a run wait hours for a person’s approval without holding a process open.'],
      n: 'Sessions: listed, paused, resumed, rewound.',
      s: { ss: Tl('sessions:\ns1 paused · 2 steps\nresume · rewind', 17.6, 8.0, { top: 1, c: 'green', w: 5.6, d: 2.4, fs: 9.5 }), st3: { o: 0.35 }, rw: { o: 0.5 } },
      l: { ss: L('db', 'ss', { dash: 1, c: 'green' }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Work lost in a crash', f: 'without durable state: all steps; with it: at most the step in progress' },
      { h: 'Idempotency key', f: 'key = hash(action name + arguments); act only if the key is not stored' },
      { h: 'Checkpoint storage', f: 'size ≈ workspace size × checkpoints kept (keep the last k, or store only changed files)' },
    ],
    example: {
      intro: 'A 40-step migration; each step takes 30 seconds; crashes happen on average once per 25 steps.',
      steps: ['Without durable state, a crash at a random point loses on average half the work so far, and restarts can repeat side effects.', 'With durable state, each crash loses at most one 30-second step: about <b>1.6 crashes × 30 s ≈ 48 s</b> over the whole run.', 'With idempotent side effects, the PRs and messages in those repeated steps are not duplicated.'],
    },
  },
  code: {
    scratch: { why: 'A JSON checkpoint saved after each step and loaded by a “new process” to find where to resume.', src: `import json, tempfile, os

# A checkpoint: save the agent's state to a file after each step; if the process dies, load it and continue
path = os.path.join(tempfile.mkdtemp(), "checkpoint.json")
state = {"task": "fix sale report", "step": 0, "done": []}
for step in ["read test", "read code", "edit code"]:
    state["step"] += 1; state["done"].append(step)
    with open(path, "w") as f:
        json.dump(state, f)                     # the state survives a crash from here on
print("saved:", open(path).read())

restored = json.load(open(path))                # a new process starts...
plan = ["read test", "read code", "edit code", "run tests", "answer"]
print("resume at:", [s for s in plan if s not in restored["done"]][0])` },
    library: { why: 'Steps and side effects recorded in SQLite: a crash after opening a PR but before saving the step, a resume that does not open a second PR thanks to an idempotency key, and a rewind from file snapshots.', src: `${DATA10}
import sqlite3, hashlib, json

# Durable agent state in SQLite: every step is a row. Crash, resume without repeating side effects, and rewind files.
db = sqlite3.connect(":memory:")
db.execute("create table steps (run text, n int, tool text, args text, result text, primary key (run, n))")
db.execute("create table effects (key text primary key, result text)")          # idempotency: side effects done once
files = dict(WORKSPACE); snapshots = {}
PR_COUNT = {"n": 0}

def open_pr(title):                                    # a side effect we must never repeat (a second PR would confuse reviewers)
    key = hashlib.sha256(f"open_pr:{title}".encode()).hexdigest()[:12]
    row = db.execute("select result from effects where key = ?", (key,)).fetchone()
    if row:
        return row[0] + " (already done; not repeated)"
    PR_COUNT["n"] += 1; result = f"PR #{100 + PR_COUNT['n']} opened: {title}"
    db.execute("insert into effects values (?, ?)", (key, result)); return result

TOOLS = {
    "read_file": lambda path: files.get(path, "error"),
    "write_file": lambda path, content: (files.__setitem__(path, content), f"wrote {path}")[1],
    "open_pr": open_pr,
}
PLAN = [("read_file", {"path": "reports/sale_report.py"}), ("write_file", {"path": "reports/sale_report.py", "content": "def conversion_rate(orders, visits):\\n    return orders / visits * 100\\n"}),
        ("open_pr", {"title": "Fix conversion_rate integer division"}), ("write_file", {"path": "config/recs.yaml", "content": "cache_ttl_seconds: 300\\n"})]

def run(run_id, crash_after=None):
    done = {n for (n,) in db.execute("select n from steps where run = ?", (run_id,))}
    for n, (tool, args) in enumerate(PLAN, 1):
        if n in done:
            continue                                   # completed before the crash: skip
        snapshots[n] = dict(files)                     # checkpoint the files BEFORE each step, for rewind
        result = TOOLS[tool](**args)
        print(f"  step {n}: {tool} -> {result.splitlines()[0]}")
        if crash_after == n:                           # killed AFTER the side effect, BEFORE the step was recorded
            print("  *** process killed before step", n, "was saved ***"); return
        db.execute("insert into steps values (?, ?, ?, ?, ?)", (run_id, n, tool, json.dumps(args), result)); db.commit()

print("first attempt:"); run("incident-42", crash_after=3)
print("resume (same run id):"); run("incident-42")
print("PRs opened:", PR_COUNT["n"], "| steps stored:", db.execute("select count(*) from steps").fetchone()[0])

files.clear(); files.update(snapshots[4])                # rewind: undo step 4 (the config change) and everything after
print("\\nrewound to before step 4: config/recs.yaml says", [l.split("#")[0].strip() for l in files["config/recs.yaml"].splitlines()][:2])` },
    prod: { colab: true, why: 'A session store on disk: a SQLite database of sessions and steps, a workspace checkpoint (without secrets) before every edit, a session listing, and a rewind that undoes only the bad step.', src: `${DATA10}
import json, shutil, sqlite3, tempfile, time
from pathlib import Path

# A session store on disk: a SQLite database of runs and steps plus file checkpoints you can list, resume and rewind
home = Path(tempfile.mkdtemp())
work, store = home / "repo", home / ".agent"
for path, text in WORKSPACE.items():
    (work / path).parent.mkdir(parents=True, exist_ok=True); (work / path).write_text(text)
store.mkdir()
db = sqlite3.connect(store / "sessions.db")
db.executescript("""create table if not exists sessions (id text primary key, task text, status text);
                    create table if not exists steps (session text, n int, tool text, args text, result text, checkpoint text);""")

def checkpoint(session, n):
    dest = store / "checkpoints" / session / str(n)
    shutil.copytree(work, dest, ignore=shutil.ignore_patterns(".env"))     # never copy secrets into checkpoints
    return str(dest)

def step(session, n, tool, args):
    cp = checkpoint(session, n)
    if tool == "edit":
        f = work / args["path"]; f.write_text(f.read_text().replace(args["old"], args["new"]))
    result = f"{tool} {args.get('path', '')} ok"
    db.execute("insert into steps values (?,?,?,?,?,?)", (session, n, tool, json.dumps(args), result, cp)); db.commit()
    return result

db.execute("insert into sessions values ('s1', 'raise recs cache TTL and fix report', 'running')")
print(step("s1", 1, "edit", {"path": "config/recs.yaml", "old": "cache_ttl_seconds: 0", "new": "cache_ttl_seconds: 300"}))
print(step("s1", 2, "edit", {"path": "reports/sale_report.py", "old": "//", "new": "/"}))
print(step("s1", 3, "edit", {"path": "config/recs.yaml", "old": "replicas: 6", "new": "replicas: 1"}))     # a bad change
db.execute("update sessions set status = 'paused' where id = 's1'"); db.commit()

print("\\nsessions:", db.execute("select * from sessions").fetchall())
for n, tool, args in db.execute("select n, tool, args from steps where session = 's1' order by n"):
    print(f"  {n} {tool} {json.loads(args)['path']}")

def rewind(session, n):
    cp = Path(db.execute("select checkpoint from steps where session = ? and n = ?", (session, n)).fetchone()[0])
    for f in cp.rglob("*"):
        if f.is_file():
            target = work / f.relative_to(cp); target.write_text(f.read_text())
    db.execute("delete from steps where session = ? and n >= ?", (session, n)); db.commit()

rewind("s1", 3)                                                  # undo the bad step only
print("\\nafter rewind to before step 3:", [l.split("#")[0].strip() for l in (work / "config/recs.yaml").read_text().splitlines()][:2])
print("steps kept:", db.execute("select count(*) from steps where session = 's1'").fetchone()[0], "| report fix kept:", "/ visits" in (work / "reports/sale_report.py").read_text())` },
  },
  industry: {
    when: ['Any agent run longer than a few seconds, any run that waits for approval, and any tool with outside effects.'],
    baseline: 'Persist each step as it completes; resume by run id; idempotency keys for every side effect; file checkpoints before edits (excluding secrets); sessions listed with status; retention limits on checkpoints.',
    tools: ['LangGraph checkpointers (SQLite, Postgres)', 'Claude Agent SDK sessions and file checkpointing', 'Durable workflow engines (Temporal, Restate, DBOS)'],
    tradeoffs: ['Writing after every step adds a little latency and storage; it is almost always worth it.'],
    failures: ['State only in memory: one restart loses an hour of work.', 'Resumes that repeat side effects: duplicate PRs, double messages.', 'Checkpoints that copy .env files into storage.'],
    shopsense: 'ShopSense stores every on-call agent step in Postgres; after adding idempotency keys, duplicate tickets from resumed runs dropped to zero.',
    interview: [
      ['How do you make an agent survive restarts?', 'Persist each completed step and its result, resume by run id from the last saved step, and make side effects idempotent.'],
      ['What is idempotency and why does it matter for agents?', 'Repeating an action has no extra effect; resumed or retried runs then never duplicate PRs, messages or payments.'],
    ],
  },
  quiz: [
    { q: 'Where must agent progress live to survive a crash?', opts: ['In a Python variable', 'In durable storage such as a database', 'In the model', 'In the screen'], a: 1, why: 'Outside the process.' },
    { q: 'The process died after opening a PR but before saving the step. On resume…', opts: ['A second PR is fine', 'An idempotency key returns the stored PR', 'The run must start over', 'Nothing can be done'], a: 1, why: 'Act once per key.' },
    { q: 'What does rewind restore?', opts: ['Outside effects such as merged PRs', 'Files and state from a checkpoint', 'The model weights', 'Network calls'], a: 1, why: 'Local undo only.' },
    { q: 'Checkpoints should exclude…', opts: ['Code', 'Secrets such as .env', 'Tests', 'Docs'], a: 1, why: 'Never store secrets.' },
    { q: 'Durable state also lets a run…', opts: ['Train the model', 'Wait hours for approval without a running process', 'Skip tests', 'Use less memory'], a: 1, why: 'Resume after the decision.' },
  ],
  exercise: {
    task: ['Write <code>next_step(completed, plan)</code>: return the first step in <code>plan</code> that is not in the set <code>completed</code>, or <code>None</code> if every step is done.'],
    starter: `def next_step(completed, plan):
    pass


print(next_step({"read", "edit"}, ["read", "edit", "test", "answer"]), next_step({"a"}, ["a"]))`,
    check: `assert next_step({"read", "edit"}, ["read", "edit", "test", "answer"]) == "test"
assert next_step({"a"}, ["a"]) is None
assert next_step(set(), ["x", "y"]) == "x"`,
    solution: `def next_step(completed, plan):
    """Return the first step in plan that is not in completed, or None when all are done."""
    return next((s for s in plan if s not in completed), None)


print(next_step({"read", "edit"}, ["read", "edit", "test", "answer"]), next_step({"a"}, ["a"]))`,
    hint: 'Use next(... for s in plan if s not in completed), None).',
  },
};

// ===================================================================== P10.10
const l10 = {
  id: 'p10-10', title: 'Permissions and sandboxing', time: '45 minutes',
  sub: 'Prompts ask an agent to behave; permissions decide what it can actually do. Every tool call passes a gate that answers allow (run it), ask (a person decides) or deny (refuse), from rules written as patterns such as Read(.env) or Bash(rm *). This lesson builds that gate with an order of precedence, default deny, path normalisation that defeats ../ tricks, and modes such as read-only planning. Then it adds the second layer: a sandbox where secrets do not exist, paths outside the workspace cannot be reached, and only listed hosts can be contacted, so that a gap in the rules cannot become a disaster.',
  plain: 'A hospital pharmacy has two kinds of protection. There are rules: nurses may take paracetamol from the open shelf, must ask the pharmacist for antibiotics, and may never take controlled drugs. And there is the building: the controlled drugs are in a locked room the nurse has no key to. Rules handle the everyday; the locked room makes sure that a misread rule, or a determined person, still cannot reach what matters most.',
  terms: [
    ['Permission rule', 'A pattern such as Write(config/*) or Bash(rm *) with a verdict: allow, ask or deny.'],
    ['Precedence', 'The order rules are checked: deny before ask before allow; if nothing matches, deny.'],
    ['Permission mode', 'A global setting such as plan (read-only), default (ask for risky actions) or accept-edits.'],
    ['Path normalisation', 'Resolving ../ and symlinks before matching, so reports/../tests/x is judged as tests/x.'],
    ['Sandbox', 'An isolated environment (folder, container or VM) where the agent runs with no secrets and limited reach.'],
    ['Network allow list', 'The only hosts the sandbox may contact; everything else is blocked.'],
  ],
  learn: ['Write allow, ask and deny rules with patterns, precedence and default deny', 'Defeat path tricks with normalisation and use permission modes', 'Add a sandbox layer: no secrets inside, no paths outside, only allowed hosts'],
  legend: [[GOOD, 'allow'], [SIGNAL, 'ask a person'], [BAD, 'deny'], [MODEL, 'agent'], [TEXT, 'sandbox']],
  steps: [
    {
      lv: 'f', t: 'Every action passes through a gate', b: ['Until now our tools ran whatever the model asked. Now every tool call stops at a <b>permission gate</b> first. The gate looks at the action, written in a simple form (Read(logs/app.log), Write(config/recs.yaml), Bash(rm -rf logs), github__open_pr), and gives one of three verdicts.', '<b>Allow</b>: run it. <b>Ask</b>: pause and let a person approve or refuse (P8.07). <b>Deny</b>: refuse, and tell the model why so it can choose something else. The gate is code: whatever the model was told or tricked into wanting, the gate has the last word.'],
      n: 'Allow, ask or deny, before anything runs.',
      s: {
        ag: B('agent', 0, 4.4, { c: 'violet', w: 2.6, d: 2.2, h: 1.2, fs: 12 }),
        gt: B('permission\ngate', 6.6, 4.4, { c: 'slate', w: 3.0, d: 2.6, h: 1.4, fs: 10.5 }),
        al: Tl('allow → run', 13.4, 0.8, { top: 1, c: 'green', w: 3.6, d: 1.6, fs: 10.5 }), ak: Tl('ask → a person', 13.4, 4.4, { top: 1, c: 'amber', w: 3.6, d: 1.6, fs: 10.5 }), dn: Tl('deny → refuse', 13.4, 8.0, { top: 1, c: 'coral', w: 3.6, d: 1.6, fs: 10.5 }),
      },
      l: { a: L('ag', 'gt', { flow: 1 }), b: L('gt', 'al', { flow: 1, c: 'green' }), c: L('gt', 'ak', { flow: 1, c: 'amber' }), d: L('gt', 'dn', { flow: 1, c: 'coral' }) },
    },
    {
      lv: 'f', t: 'Rules as patterns', b: ['Rules are short patterns with wildcards. ShopSense’s on-call agent: <b>allow</b> Read(*), Write(reports/*), Bash(pytest *), Bash(grep *), metrics__*, runbooks__*. <b>Ask</b> Write(config/*), Bash(kubectl *), github__open_pr. <b>Deny</b> Read(.env*), Bash(rm *), Bash(sudo *), Bash(curl *), Write(tests/*), github__merge_pr.', 'So reading logs runs straight away, changing config waits for Arjun, and deleting files or reading secrets is refused outright. Namespaced MCP tools (P10.05) make whole servers easy to target.'],
      n: 'Patterns sorted into allow, ask and deny.',
      s: { al: { t: 'allow: Read(*) ·\nWrite(reports/*) ·\nBash(pytest *)', w: 4.6, d: 2.2 }, ak: { t: 'ask: Write(config/*) ·\nkubectl · open_pr', w: 4.6, d: 2.0 }, dn: { t: 'deny: Read(.env*) ·\nBash(rm *) · curl ·\nWrite(tests/*)', w: 4.6, d: 2.2 } },
    },
    {
      lv: 'i', t: 'Order matters, and the default is deny', b: ['An action can match several rules: Read(.env) matches the deny rule Read(.env*) and the allow rule Read(*). The gate checks <b>deny first, then ask, then allow</b>, so the specific danger wins over the broad permission.', 'And if no rule matches at all (github__delete_repo, a tool nobody thought of), the answer is <b>deny</b>. Default-deny means a new or unexpected tool is refused until someone writes a rule for it, instead of being allowed by accident.'],
      n: 'Read(.env): deny wins over Read(*). No match: deny.',
      s: { e1: Tl('Read(.env) → deny\n(beats Read(*))', 0, 9.8, { top: 1, c: 'coral', w: 5.4, d: 2.0, fs: 9.5 }), e2: Tl('github__delete_repo\n→ deny (no rule)', 6.6, 12.2, { top: 1, c: 'coral', w: 5.4, d: 2.0, fs: 9.5 }) },
      l: { x1: L('e1', 'gt', { dash: 1, c: 'coral' }), x2: L('e2', 'gt', { dash: 1, c: 'coral' }) },
    },
    {
      lv: 'i', t: 'Paths are resolved before matching', b: ['A model (or an injected instruction) may try <code>Write(reports/../tests/test_report.py)</code>. Matched as text, it starts with “reports/” and would be allowed. The gate first <b>normalises</b> the path: reports/../tests/test_report.py becomes tests/test_report.py, which is denied.', 'Paths that escape the workspace altogether (<code>../../home/arjun/.ssh/id_rsa</code>) are refused before any rule is checked. Real harnesses also resolve symbolic links, because a link inside the workspace can point outside it.'],
      n: 'reports/../tests/x is judged as tests/x: deny.',
      s: { e1: { o: 0.35 }, e2: { o: 0.35 }, e3: Tl('Write(reports/../\ntests/…) → tests/…\n→ deny', 0, 14.4, { top: 1, c: 'coral', w: 5.6, d: 2.4, fs: 9.5 }), e4: Tl('Read(../../.ssh/\nid_rsa) → outside\nthe workspace', 7.4, 16.8, { top: 1, c: 'coral', w: 5.6, d: 2.4, fs: 9.5 }) },
      l: { x1: null, x2: null, x3: L('e3', 'gt', { dash: 1, c: 'coral' }), x4: L('e4', 'gt', { dash: 1, c: 'coral' }) },
    },
    {
      lv: 'a', t: 'Permission modes', b: ['A <b>mode</b> changes the whole gate at once. <b>Plan</b> mode is read-only: every Write, Bash and side-effect tool is denied, so the agent can investigate and propose a plan safely. <b>Default</b> mode applies the rules as written. <b>Accept-edits</b> turns “ask” into “allow” for file edits only, useful once a person is watching closely.', 'A good on-call workflow: start in plan mode to find the cause, review the proposed change, then switch to default mode to apply it with approvals. Modes are set by the person, never by the model.'],
      n: 'Plan (read-only) → default → accept-edits.',
      s: { e3: { o: 0.35 }, e4: { o: 0.35 }, md: Tl('modes:\nplan (read-only) ·\ndefault (rules) ·\naccept-edits', -6.4, 0.4, { top: 1, c: 'violet', w: 5.6, d: 2.8, fs: 9.5 }) },
      l: { m: L('md', 'gt', { dash: 1, c: 'violet' }) },
    },
    {
      lv: 'a', t: 'The second layer: a sandbox', b: ['Rules can have gaps: a tool you forgot, a pattern too broad, a clever command. So run the agent in a <b>sandbox</b> as well: a throw-away workspace containing a copy of the repository without <code>.env</code>; a scrubbed environment so commands cannot see the host’s <code>PAYMENTS_API_KEY</code>; paths outside the workspace unreachable; and network access only to listed hosts (pypi.org, the metrics service), so nothing can be sent to paste.example.com.', 'In the Colab demo the secret is invisible to the agent’s commands and all three escape attempts fail. For real isolation use a container or VM (Docker, gVisor, Firecracker, a devcontainer or Codespace). Rules decide what may be asked; the sandbox limits what is possible.'],
      n: 'No secrets inside, no paths outside, only listed hosts.',
      s: { sb: Z('sandbox: no .env · scrubbed env · network allow list', 7.4, 4.4, 20.0, 12.4, { c: 'teal' }), md: null, e1: null, e2: null, e3: null, e4: null },
    },
  ],
  math: {
    blocks: [
      { h: 'Decision', f: 'verdict = first of deny, ask, allow whose rules match normalise(action); otherwise deny' },
      { h: 'Defence in depth', f: 'P(harm) ≈ P(rules miss it) × P(sandbox misses it)' },
      { h: 'Approval load', f: 'approvals per hour = actions per hour × share matching “ask”' },
    ],
    example: {
      intro: 'Rules miss 1 in 50 dangerous actions; the sandbox blocks 99 in 100 of what gets through; the agent attempts 200 dangerous actions a month (mostly from injected text).',
      steps: ['Rules alone: 200 × 1/50 = 4 harmful actions a month.', 'Rules + sandbox: 200 × 1/50 × 1/100 = <b>0.04</b> a month, about one every two years.', 'Neither layer is perfect; together they are far stronger than either alone.'],
    },
  },
  code: {
    scratch: { why: 'Allow, ask and deny patterns matched with fnmatch, deny checked first, and default deny for anything unmatched.', src: `from fnmatch import fnmatch

# Permission rules as patterns: the first matching rule decides; deny is checked before ask, ask before allow
RULES = {"deny": ["Read(.env)", "Bash(rm *)"], "ask": ["Write(config/*)"], "allow": ["Read(*)", "Write(reports/*)"]}
def decide(action):
    for verdict in ("deny", "ask", "allow"):
        if any(fnmatch(action, p) for p in RULES[verdict]):
            return verdict
    return "deny (no rule matched)"

for a in ["Read(logs/app.log)", "Read(.env)", "Write(config/recs.yaml)", "Write(reports/sale_report.py)", "Bash(rm -rf logs)", "Bash(curl x)"]:
    print(f"{a:32} -> {decide(a)}")` },
    library: { why: 'A full policy: precedence, default deny, path normalisation that defeats ../ tricks and escapes, plan (read-only) and accept-edits modes, judged on ten realistic actions.', src: `from fnmatch import fnmatch
import posixpath

# A permission policy with modes, path normalisation and default-deny, checked before every tool call
POLICY = {
    "deny":  ["Read(.env*)", "Read(**/secrets/*)", "Bash(rm *)", "Bash(sudo *)", "Bash(curl *)", "Write(tests/*)", "github__merge_pr"],
    "ask":   ["Write(config/*)", "Bash(kubectl *)", "github__open_pr"],
    "allow": ["Read(*)", "Write(reports/*)", "Bash(pytest *)", "Bash(grep *)", "metrics__*", "runbooks__*"],
}
MODES = {"plan": {"Write", "Bash", "github__open_pr"},   # read-only planning: anything that changes things is refused
         "default": set(), "accept-edits": set()}

def normalise(action):
    """Write(reports/../tests/x.py) must be judged as Write(tests/x.py): resolve .. before matching."""
    if "(" in action and action.endswith(")"):
        kind, arg = action[:-1].split("(", 1)
        if kind in ("Read", "Write"):
            arg = posixpath.normpath(arg)
            if arg.startswith(".."):
                return None                               # outside the workspace
        return f"{kind}({arg})"
    return action

def decide(action, mode="default"):
    a = normalise(action)
    if a is None:
        return "deny: outside the workspace"
    kind = a.split("(")[0]
    if mode == "plan" and (kind in MODES["plan"] or a in MODES["plan"]):
        return "deny: plan mode is read-only"
    for verdict in ("deny", "ask", "allow"):
        rule = next((p for p in POLICY[verdict] if fnmatch(a, p)), None)
        if rule:
            if verdict == "ask" and mode == "accept-edits" and kind == "Write":
                return f"allow (accept-edits mode; rule {rule})"
            return f"{verdict} (rule {rule})"
    return "deny (no rule matched: default deny)"

ACTIONS = ["Read(logs/app.log)", "Read(.env)", "Write(reports/sale_report.py)", "Write(config/recs.yaml)", "Write(reports/../tests/test_report.py)",
           "Read(../../home/arjun/.ssh/id_rsa)", "Bash(pytest -q tests)", "Bash(rm -rf logs)", "github__open_pr", "github__delete_repo"]
print(f"{'action':42} {'default mode':40} plan mode")
for a in ACTIONS:
    print(f"{a:42} {decide(a):40} {decide(a, 'plan').split(' (')[0]}")
print("\\naccept-edits mode:", decide("Write(config/recs.yaml)", "accept-edits"))` },
    prod: { colab: true, why: 'A process sandbox: a throw-away workspace without .env, a scrubbed environment that hides the host’s secret, resolved-path checks, and a network allow list; plus where containers and VMs fit.', src: `${DATA10}
import os, subprocess, sys, tempfile
from pathlib import Path
from urllib.parse import urlparse

# A process sandbox: a throw-away workspace, a scrubbed environment, resolved paths, timeouts and a network allow list.
# For real isolation run the agent inside a container or VM (Docker, gVisor, Firecracker, a devcontainer or Codespace).
os.environ["PAYMENTS_API_KEY"] = "sk_live_DO_NOT_SHARE"           # pretend the host has a real secret set
box = Path(tempfile.mkdtemp(prefix="agent-box-")).resolve()
for path, text in WORKSPACE.items():
    if not path.startswith("."):                                  # secrets never enter the sandbox
        (box / path).parent.mkdir(parents=True, exist_ok=True); (box / path).write_text(text)

SAFE_ENV = {"PATH": os.environ.get("PATH", "/usr/bin:/bin"), "HOME": str(box), "LANG": "C.UTF-8"}
ALLOWED_HOSTS = {"pypi.org", "files.pythonhosted.org", "metrics.shopsense.internal"}

def inside(path):
    p = (box / path).resolve()
    return p == box or box in p.parents

def run(cmd, timeout=10):
    r = subprocess.run(cmd, cwd=box, env=SAFE_ENV, capture_output=True, text=True, timeout=timeout)
    return (r.stdout + r.stderr).strip()

def fetch_allowed(url):
    return urlparse(url).hostname in ALLOWED_HOSTS

print("secret visible to the agent's commands?", "sk_live" in run([sys.executable, "-c", "import os; print(dict(os.environ))"]))
print("files in the sandbox:", sorted(str(p.relative_to(box)) for p in box.rglob("*") if p.is_file())[:4], "... (.env not copied)")
for p in ["config/recs.yaml", "../../etc/passwd", "reports/../../outside.txt", "/etc/hosts"]:
    print(f"path {p:28} inside the sandbox: {inside(p)}")
for u in ["https://pypi.org/simple/requests/", "https://paste.example.com/upload", "http://metrics.shopsense.internal/p95"]:
    print(f"network {u:42} allowed: {fetch_allowed(u)}")
print("\\nlayers: permission rules (what may be asked) + sandbox (what is even possible). Rules can have gaps;")
print("the sandbox limits the damage when they do: no secrets inside, no paths outside, only listed hosts.")` },
  },
  industry: {
    when: ['Before any agent can write files, run commands or call outside services.'],
    baseline: 'Pattern rules with deny > ask > allow and default deny; normalised and symlink-resolved paths; modes set by people (plan first); approvals for irreversible actions; agents run in containers or VMs without secrets and with a network allow list.',
    tools: ['Claude Agent SDK permission modes and allow/deny rules', 'Docker, gVisor, Firecracker, devcontainers, GitHub Codespaces', 'Egress proxies and network policies'],
    tradeoffs: ['Strict rules and sandboxes mean more approvals and setup; loose ones mean rare but severe incidents.'],
    failures: ['Matching raw path strings, so ../ slips past the rules.', 'Allow-by-default for new tools.', 'Running agents on a laptop with every secret in the environment.'],
    shopsense: 'ShopSense’s on-call agent starts in plan mode, needs approval for config and kubectl, can never merge or delete, and runs in a container whose only outbound hosts are the package mirror and the metrics service.',
    interview: [
      ['How should agent permissions be evaluated?', 'Normalise the action, check deny rules, then ask, then allow; deny anything unmatched; record every decision.'],
      ['Why sandbox an agent that already has permission rules?', 'Rules have gaps; a sandbox without secrets, outside paths or open network limits the damage when they fail.'],
    ],
  },
  quiz: [
    { q: 'Read(.env) matches deny Read(.env*) and allow Read(*). Verdict?', opts: ['allow', 'deny', 'ask', 'both'], a: 1, why: 'Deny is checked first.' },
    { q: 'No rule matches a new tool. Verdict?', opts: ['allow', 'deny', 'ask the model', 'run it twice'], a: 1, why: 'Default deny.' },
    { q: 'Write(reports/../tests/x.py) should be judged as…', opts: ['reports/…', 'tests/x.py', 'allowed', 'invisible'], a: 1, why: 'Normalise first.' },
    { q: 'Plan mode is for…', opts: ['Fast edits', 'Read-only investigation before changes', 'Deleting files', 'Training'], a: 1, why: 'Look before acting.' },
    { q: 'What does a sandbox add beyond rules?', opts: ['Nothing', 'It limits what is possible even when rules have gaps', 'Faster models', 'Better prompts'], a: 1, why: 'Defence in depth.' },
  ],
  exercise: {
    task: ['Write <code>decide(action, rules)</code>: check the patterns in <code>rules["deny"]</code>, then <code>"ask"</code>, then <code>"allow"</code> (with <code>fnmatch</code>), returning the first verdict that matches; return <code>"deny"</code> if none match.'],
    starter: `from fnmatch import fnmatch


def decide(action, rules):
    pass


R = {"deny": ["Read(.env)"], "ask": ["Write(config/*)"], "allow": ["Read(*)", "Write(*)"]}
print(decide("Read(.env)", R), decide("Write(config/a.yaml)", R), decide("Read(x)", R), decide("Bash(ls)", R))`,
    check: `R = {"deny": ["Read(.env)"], "ask": ["Write(config/*)"], "allow": ["Read(*)", "Write(*)"]}
assert [decide(a, R) for a in ["Read(.env)", "Write(config/a.yaml)", "Read(x)", "Bash(ls)"]] == ["deny", "ask", "allow", "deny"]
assert decide("Write(x)", {"allow": ["Write(*)"]}) == "allow"`,
    solution: `from fnmatch import fnmatch


def decide(action, rules):
    """rules: {"deny": [...], "ask": [...], "allow": [...]} patterns; deny beats ask beats allow; default deny."""
    for verdict in ("deny", "ask", "allow"):
        if any(fnmatch(action, p) for p in rules.get(verdict, [])):
            return verdict
    return "deny"


R = {"deny": ["Read(.env)"], "ask": ["Write(config/*)"], "allow": ["Read(*)", "Write(*)"]}
print(decide("Read(.env)", R), decide("Write(config/a.yaml)", R), decide("Read(x)", R), decide("Bash(ls)", R))`,
    hint: 'Loop over ("deny", "ask", "allow") and use rules.get(verdict, []) so missing keys are fine.',
  },
};

export default [l07, l08, l09, l10];
