import { B, Tl, T, L, Cy, row, bars, mg } from '../kit.js';

const DATA = '#c4cdfb', GOOD = '#c1e4b1', BAD = '#ffc4b1', SIGNAL = '#fddf98', MODEL = '#d9cafb';

// ===================================================================== D.01
const d01 = {
  id: 'o-01', title: 'The terminal for ML', time: '30 minutes',
  sub: 'Almost everything in Phase 9 (training scripts, Git, Docker, cloud tools) is driven from the terminal: a window where you type commands instead of clicking. This bridge lesson starts from zero: folders and paths, the handful of commands you use every day, virtual environments, and exit codes, which tell scripts and pipelines whether a step worked.',
  plain: 'Think of the kitchen’s order slips. Instead of walking to the pantry and pointing, the head cook writes short, exact instructions: “fetch 2 kg rice from shelf 3”. The terminal is that order slip for your computer. Each line does one precise thing, and a written list of lines can be repeated exactly tomorrow.',
  terms: [
    ['Terminal (shell)', 'A text window that runs commands; bash and zsh are common shells. In Colab, a line starting with ! runs in the shell.'],
    ['Path', 'Where a file lives. Absolute: from the root (/content/data). Relative: from the current folder (data/orders.csv).'],
    ['Command', 'A program name plus arguments, e.g. <code>mkdir -p data/raw</code>.'],
    ['Virtual environment', 'A private folder of Python packages for one project, so projects do not clash.'],
    ['Exit code', 'A number every command returns: 0 means success, anything else means failure.'],
    ['Script', 'A file of commands run in order, so the same steps happen every time.'],
  ],
  learn: ['Move around folders and read, create and find files from the terminal', 'Create a virtual environment for a project', 'Use exit codes to tell whether a step worked, as scripts and pipelines do'],
  legend: [[SIGNAL, 'command'], [DATA, 'folder or file'], [GOOD, 'success (exit 0)'], [BAD, 'failure (exit ≠ 0)'], [MODEL, 'environment']],
  steps: [
    {
      lv: 'f', t: 'Folders are a tree', b: ['Your project is a tree of folders: <code>shopsense-ml</code> holds <code>data/</code>, <code>models/</code> and <code>train.py</code>. The terminal always stands in one folder, the <b>current folder</b>.', 'A relative path like <code>data/orders.csv</code> starts from there; an absolute path like <code>/content/shopsense-ml/data/orders.csv</code> starts from the very top.'],
      n: 'The project as a tree.',
      s: {
        r: Tl('shopsense-ml/', 4.0, 0, { top: 1, c: 'blue', w: 3.0, d: 1.2, fs: 10.5 }),
        a: Tl('data/', 0.6, 2.6, { top: 1, c: 'blue', w: 2.2, d: 1.2, fs: 10.5 }),
        b: Tl('models/', 4.0, 2.6, { top: 1, c: 'blue', w: 2.2, d: 1.2, fs: 10.5 }),
        c: Tl('train.py', 7.4, 2.6, { top: 1, c: 'slate', w: 2.2, d: 1.2, fs: 10.5 }),
        f: Tl('orders.csv', 0.6, 5.0, { top: 1, c: 'slate', w: 2.4, d: 1.2, fs: 10.5 }),
      },
      l: { a: L('r', 'a', { flow: 1 }), b: L('r', 'b', { flow: 1 }), c: L('r', 'c', { flow: 1 }), d: L('a', 'f', { flow: 1 }) },
    },
    {
      lv: 'f', t: 'Six commands cover most days', b: ['<code>pwd</code> (where am I?), <code>ls</code> (what is here?), <code>cd data</code> (go into a folder), <code>mkdir models</code> (make a folder), <code>cat orders.csv</code> (show a file), <code>python train.py</code> (run a program).', 'Typos are normal: <code>pyhton</code> gives “command not found”. Read the message, fix, run again.'],
      n: 'The everyday commands.',
      clear: true,
      s: mg(row('c', ['pwd', 'ls', 'cd', 'mkdir', 'cat', 'python'], { x: 0, y: 0, dx: 2.3, c: 'amber', w: 1.9, d: 1.3, top: 1, fs: 11 }), {
        t: T('where · list · move · make · show · run', 2.0, 3.6, { z: 0.1, fs: 11, b: 1 }),
      }),
    },
    {
      lv: 'i', t: 'One project, one environment', b: ['Project A needs scikit-learn 1.4; project B needs 1.9. Installing both in one place breaks one of them. A <b>virtual environment</b> gives each project its own package folder: <code>python -m venv .venv</code>, then install inside it.', 'In Colab each notebook is already its own environment; on your laptop and servers you create one per project.'],
      n: 'Two projects, two separate package folders.',
      clear: true,
      s: {
        a: B('project A', 0, 1.0, { c: 'blue', w: 2.4, d: 1.4, h: 0.8, fs: 10.5 }),
        b: B('project B', 6.0, 1.0, { c: 'blue', w: 2.4, d: 1.4, h: 0.8, fs: 10.5 }),
        ea: Tl('.venv:\nscikit-learn 1.4', 0, 3.6, { top: 1, c: 'violet', w: 3.0, d: 1.6, fs: 10 }),
        eb: Tl('.venv:\nscikit-learn 1.9', 6.0, 3.6, { top: 1, c: 'violet', w: 3.0, d: 1.6, fs: 10 }),
      },
      l: { a: L('a', 'ea', { flow: 1 }), b: L('b', 'eb', { flow: 1 }) },
    },
    {
      lv: 'i', t: 'Find things fast', b: ['<code>grep 6400 orders.csv</code> finds lines containing 6400. <code>tail -n +2 orders.csv | wc -l</code> counts rows without the header: the <code>|</code> (a pipe) sends one command’s output into the next.', 'Small commands joined by pipes answer quick questions about data without opening a notebook.'],
      n: 'A pipe connects small commands.',
      clear: true,
      s: mg(row('p', ['tail -n +2\norders.csv', 'wc -l', '2 rows'], { x: 0, y: 0, dx: 3.6, c: 'amber', w: 2.8, d: 1.6, top: 1, fs: 10.5 }), { p2: { c: 'green' } }, {}),
      l: { a: L('p0', 'p1', { flow: 1 }), b: L('p1', 'p2', { flow: 1 }) },
    },
    {
      lv: 'a', t: 'Exit codes: did it work?', b: ['Every command ends with a number. <code>0</code> means success; <code>2</code> from <code>ls missing-folder</code> or <code>127</code> from a typo means failure. Scripts with <code>set -e</code> stop at the first failure.', 'CI pipelines (P9.11) rely on this: a failing test returns a non-zero code, and the pipeline stops before a broken model ships.'],
      n: 'Green: exit 0. Coral: anything else.',
      clear: true,
      s: mg(row('e', ['mkdir data\n→ 0', 'ls missing\n→ 2', 'pyhton\n→ 127'], { x: 0, y: 0, dx: 3.4, c: 'green', w: 2.8, d: 1.6, top: 1, fs: 10.5 }), { e1: { c: 'coral' }, e2: { c: 'coral' } }, {
        s: T('set -e: stop at the first failure', 3.4, 2.6, { z: 0.1, fs: 11, b: 1, c: 'coral' }),
      }),
    },
    {
      lv: 'a', t: 'Scripts make steps repeatable', b: ['Typing the same ten commands every morning invites mistakes. Put them in a script (<code>setup.sh</code> or a Makefile) and run one line. The script becomes documentation that actually runs.', 'This is the first step towards reproducibility (P9.02) and automation (P9.11).'],
      n: 'Ten typed commands become one script.',
      clear: true,
      s: {
        a: Tl('10 commands,\ntyped by hand', 0, 1.0, { top: 1, c: 'coral', w: 3.0, d: 1.6, fs: 10 }),
        s: B('setup.sh', 4.6, 1.0, { c: 'blue', w: 2.4, d: 1.4, h: 0.8, fs: 10.5 }),
        r: Tl('same steps,\nevery time', 8.6, 1.0, { top: 1, c: 'green', w: 2.8, d: 1.6, fs: 10 }),
      },
      l: { a: L('a', 's', { flow: 1 }), b: L('s', 'r', { flow: 1 }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Chance a manual routine has a mistake', f: 'P(at least one slip) = 1 − (1 − p)ⁿ        n steps, slip chance p per step' },
      { h: 'Time saved by a script', f: 'saved = runs × (manual minutes − script minutes) − minutes to write it' },
    ],
    example: {
      intro: 'A 10-command setup, a 2% chance of a slip per typed command, done 60 times a quarter.',
      steps: ['P(slip in one setup) = 1 − 0.98¹⁰ ≈ <b>18%</b>: about 11 broken setups a quarter.', 'Manual 8 minutes vs script 1 minute, script takes 30 minutes to write: 60 × 7 − 30 = <b>390 minutes saved</b>.', 'And the script makes no slips.'],
    },
  },
  code: {
    scratch: { why: 'The terminal’s ideas with Python’s pathlib: make folders, write a file, list a folder, show a file, relative vs absolute paths.', src: `# The terminal moves around folders and runs commands. Here the same ideas with Python's pathlib.
from pathlib import Path
import shutil

home = Path("shopsense-ml")
shutil.rmtree(home, ignore_errors=True)
(home / "data").mkdir(parents=True)                                  # mkdir -p shopsense-ml/data
(home / "data" / "orders.csv").write_text("order_id,price\\nSS-2210,6400\\nSS-3105,1200\\n")   # create a file
(home / "train.py").write_text('print("training...")\\n')

print("$ ls shopsense-ml")
print("  " + "  ".join(sorted(p.name for p in home.iterdir())))
print("$ cat shopsense-ml/data/orders.csv")
print("  " + (home / "data" / "orders.csv").read_text().replace("\\n", "\\n  ").rstrip())
print("relative path:", home / "data" / "orders.csv", " <- starts from the folder you are in")
print("absolute path starts at the root, e.g. /content/shopsense-ml/data/orders.csv in Colab")` },
    library: { why: 'A tiny shell built in Python that runs pwd, mkdir, cd, ls, echo, cat and shows what a typo returns, so you can practise the commands safely in the browser.', src: `# A tiny shell: the commands you will type most often, and what each one does
from pathlib import Path
import shutil

cwd = Path("lab"); shutil.rmtree(cwd, ignore_errors=True); cwd.mkdir()


def sh(line):
    global cwd
    cmd, *args = line.split()
    out = ""
    if cmd == "mkdir":
        (cwd / args[-1]).mkdir(parents=True, exist_ok=True)
    elif cmd == "cd":
        cwd = cwd.parent if args[0] == ".." else cwd / args[0]
    elif cmd == "ls":
        out = "  ".join(sorted(p.name + ("/" if p.is_dir() else "") for p in cwd.iterdir())) or "(empty)"
    elif cmd == "echo":                                                # echo text > file
        text, _, name = " ".join(args).partition(" > ")
        (cwd / name).write_text(text.strip('"') + "\\n")
    elif cmd == "cat":
        out = (cwd / args[0]).read_text().strip()
    elif cmd == "pwd":
        out = "/" + "/".join(cwd.parts)
    else:
        return f"$ {line}\\n  bash: {cmd}: command not found   (exit code 127)"
    return f"$ {line}" + (f"\\n  {out}" if out else "")


for line in ["pwd", "mkdir data", "mkdir models", "ls", "cd data", 'echo "SS-2210,6400" > orders.csv', "ls", "cat orders.csv",
             "cd ..", "pwd", "pyhton train.py"]:
    print(sh(line))
print("\\nexit code 0 = success; anything else = failure. Scripts and CI pipelines stop on a non-zero exit code.")` },
    prod: { colab: true, why: 'Real bash commands from Python (in a notebook you can also type ! before a command): folders, files, counting rows with a pipe, a virtual environment, grep, and exit codes.', src: `import subprocess, tempfile, textwrap

# Real shell commands (Colab, Linux and macOS terminals all speak bash). In a notebook you can also prefix a line with "!".
work = tempfile.mkdtemp()
script = textwrap.dedent(f"""
    set -e                                   # stop at the first failing command
    cd {work}
    mkdir -p shopsense-ml/data && cd shopsense-ml
    printf "order_id,price\\\\nSS-2210,6400\\\\nSS-3105,1200\\\\n" > data/orders.csv
    echo "--- files"; ls -R
    echo "--- rows (minus header)"; tail -n +2 data/orders.csv | wc -l
    echo "--- a virtual environment keeps this project's packages separate"
    python3 -m venv .venv
    .venv/bin/python -c "import sys; print('venv python:', sys.prefix.endswith('.venv'))"
    echo "--- grep finds lines that match"; grep 6400 data/orders.csv
""")
r = subprocess.run(["bash", "-c", script], capture_output=True, text=True)
print(r.stdout.strip())
print("exit code:", r.returncode)
r = subprocess.run(["bash", "-c", "ls missing-folder"], capture_output=True, text=True)
print("ls missing-folder -> exit code", r.returncode, "|", r.stderr.strip().split(":")[-1].strip())` },
  },
  industry: {
    when: ['Every day: running scripts, Git, Docker, cloud command-line tools, logging into servers.'],
    baseline: 'One folder per project with a virtual environment, common steps in a script or Makefile, scripts that stop on errors (set -e), and commands copied into the README.',
    tools: ['bash or zsh; Windows Terminal with WSL on Windows', 'Python venv, uv or conda for environments', 'Make or task runners for scripts'],
    tradeoffs: ['The terminal is fast and repeatable but has a learning curve.', 'Scripts save time but must be kept up to date.'],
    failures: ['Installing every package into the system Python until projects break.', 'Scripts that ignore errors and carry on with missing files.', 'Running commands in the wrong folder.'],
    shopsense: 'Every ShopSense ML repo has a <code>make setup</code> and <code>make train</code>; new joiners run two commands on day one.',
    interview: [
      ['What is a virtual environment and why use one?', 'An isolated set of packages per project, so different projects’ versions do not conflict and installs are reproducible.'],
      ['What does a non-zero exit code mean?', 'The command failed; scripts and CI use it to stop instead of continuing with a broken state.'],
    ],
  },
  quiz: [
    { q: 'Which command shows the current folder?', opts: ['ls', 'pwd', 'cat', 'cd'], a: 1, why: 'Print working directory.' },
    { q: 'data/orders.csv is…', opts: ['An absolute path', 'A relative path', 'A command', 'An environment'], a: 1, why: 'It starts from the current folder.' },
    { q: 'A command returns exit code 0. That means…', opts: ['It failed', 'It succeeded', 'It is still running', 'No output'], a: 1, why: '0 = success.' },
    { q: 'Why one virtual environment per project?', opts: ['Faster typing', 'So package versions do not clash', 'Required by Git', 'To save disk'], a: 1, why: 'Isolation.' },
    { q: 'What does the | in a | b do?', opts: ['Runs b first', 'Sends a’s output into b', 'Deletes a', 'Comments'], a: 1, why: 'A pipe.' },
  ],
  exercise: {
    task: ['Write <code>parse_command(line)</code> returning a tuple <code>(command, arguments)</code>: the first word, and a list of the remaining words. Extra spaces should not produce empty arguments.'],
    starter: `def parse_command(line):
    pass


print(parse_command("mkdir -p data/raw"))`,
    check: `assert parse_command("mkdir -p data/raw") == ("mkdir", ["-p", "data/raw"])
assert parse_command("ls") == ("ls", [])
assert parse_command("  cat   orders.csv ") == ("cat", ["orders.csv"])`,
    solution: `def parse_command(line):
    parts = line.split()
    return parts[0], parts[1:]


print(parse_command("mkdir -p data/raw"))`,
    hint: '<code>line.split()</code> with no argument splits on any run of spaces.',
  },
};

// ===================================================================== D.02
const d02 = {
  id: 'o-02', title: 'Git and GitHub from zero', time: '35 minutes',
  sub: 'Git records every version of your code, so you can go back in time, see who changed what, and work on the same project with others without overwriting each other. GitHub hosts Git projects and adds pull requests for review. Phase 9 uses Git everywhere: versioning code and pipelines, triggering CI, and recording which code trained which model.',
  plain: 'The kitchen keeps a recipe book where nobody erases anything. Each change is a new dated page with a note (“less salt”). A cook trying a new idea works on a copy of the page; the head chef reviews it before it goes into the main book. If a change goes wrong, you turn back to the old page.',
  terms: [
    ['Repository (repo)', 'A project folder whose history Git tracks.'],
    ['Commit', 'A saved snapshot of the files, with a message, an author and a pointer to the previous commit.'],
    ['Branch', 'A separate line of work; <code>main</code> is the agreed version.'],
    ['Pull request (PR)', 'A request on GitHub to merge a branch into main, showing the diff for review.'],
    ['Merge conflict', 'Two branches changed the same lines; a person must choose.'],
    ['.gitignore', 'A list of files Git must never track: secrets, virtual environments, large data, model files.'],
  ],
  learn: ['Explain commits, history and going back to an earlier version', 'Work on a branch and open a pull request with a reviewable diff', 'Resolve a simple merge conflict and keep secrets and data out of the repository'],
  legend: [[DATA, 'commit'], [SIGNAL, 'branch'], [GOOD, 'merged'], [BAD, 'conflict or leak'], [MODEL, 'review']],
  steps: [
    {
      lv: 'f', t: 'A commit is a save point', b: ['You edit <code>train.py</code> and commit with a message: “tune C”. Git stores a snapshot and gives it an id like <code>ef346d6</code>. Commits link back to their parent, forming the history.', 'Unlike “final_v3.py”, every version is kept and labelled.'],
      n: 'Three commits, each pointing to the one before.',
      s: mg(row('c', ['ec8ec8b\nfirst model', 'ef346d6\ntune C', '30da9b4\nadd README'], { x: 0, y: 0, dx: 3.6, c: 'blue', w: 3.0, d: 1.6, top: 1, fs: 10 }), {}),
      l: { a: L('c0', 'c1', { flow: 1 }), b: L('c1', 'c2', { flow: 1 }) },
    },
    {
      lv: 'f', t: 'Go back in time', b: ['The model got worse after Tuesday’s change? <code>git log</code> lists the commits; <code>git diff</code> shows exactly which lines changed; <code>git checkout ec8ec8b -- train.py</code> brings back the old file.', 'History turns “what did we change?” from guesswork into a lookup.'],
      n: 'Any earlier version is one command away.',
      s: { back: T('git checkout ec8ec8b -- train.py', 3.6, 2.8, { z: 0.1, fs: 11, b: 1, c: 'violet' }) },
    },
    {
      lv: 'i', t: 'Branches and pull requests', b: ['Priya creates a branch <code>tune-c</code>, commits there, and opens a <b>pull request</b>. GitHub shows the diff (<code>-C = 1.0</code>, <code>+C = 0.5</code>); David reviews and approves; it merges into <code>main</code>.', 'Main always holds reviewed code. CI checks (P9.11) run on every pull request.'],
      n: 'Amber: the branch. Green: merged after review.',
      clear: true,
      s: {
        m0: B('main', 0, 2.0, { c: 'blue', w: 2.0, d: 1.2, h: 0.6, fs: 10.5 }),
        b1: Tl('tune-c:\nC = 0.5', 3.6, 0, { top: 1, c: 'amber', w: 2.4, d: 1.4, fs: 10 }),
        pr: Tl('pull request:\nreview diff', 7.2, 0, { top: 1, c: 'violet', w: 2.8, d: 1.4, fs: 10 }),
        m1: B('main\n(merged)', 7.6, 3.0, { c: 'green', w: 2.4, d: 1.4, h: 0.6, fs: 10 }),
      },
      l: { a: L('m0', 'b1', { flow: 1, c: 'amber' }), b: L('b1', 'pr', { flow: 1 }), c: L('pr', 'm1', { flow: 1, c: 'green' }), d: L('m0', 'm1', { dash: 1, c: 'muted' }) },
    },
    {
      lv: 'i', t: 'Merges and conflicts', b: ['Priya changed line 1 (C) and David changed line 3 (features): Git merges both automatically. If both changed line 1 to different values, Git cannot decide and marks a <b>conflict</b>; a person picks the right line.', 'Small, frequent pull requests mean fewer conflicts.'],
      n: 'Different lines merge; the same line conflicts.',
      clear: true,
      s: mg(row('m', ['different lines:\nmerged', 'same line:\nconflict', 'person picks\nC = 0.5'], { x: 0, y: 0, dx: 3.6, c: 'green', w: 3.0, d: 1.6, top: 1, fs: 10 }), { m1: { c: 'coral' }, m2: { c: 'violet' } }, {}),
    },
    {
      lv: 'a', t: 'Never commit secrets or data', b: ['A pushed API key is leaked forever, even if deleted later, because history keeps it; bots scan GitHub for keys within minutes. Large data and model files bloat the repo.', '<code>.gitignore</code> lists <code>.env</code>, <code>.venv/</code>, <code>data/raw/</code>, <code>*.pkl</code>. Data and models get versioned with DVC and a registry instead (P9.04, P9.05).'],
      n: 'Coral: files that must never enter Git.',
      warn: true,
      clear: true,
      s: mg(row('g', ['.env\n(keys)', '.venv/', 'data/raw/', '*.pkl'], { x: 0, y: 0, dx: 3.0, c: 'coral', w: 2.4, d: 1.4, top: 1, fs: 10.5 }), {
        ok: Tl('train.py ·\nREADME · tests', 3.0, 2.8, { top: 1, c: 'green', w: 3.4, d: 1.6, fs: 10 }),
      }),
    },
    {
      lv: 'a', t: 'Protect main', b: ['On GitHub, protect the <code>main</code> branch: changes only through pull requests, at least one approval, and CI checks must pass. Nobody, including admins, pushes straight to production code.', 'The commit id also becomes part of every model’s record: “model v7 was trained by commit 3f2a91c” (P9.02, P9.05).'],
      n: 'Pull request + review + green checks = merge.',
      clear: true,
      s: mg(row('p', ['pull request', '1 approval', 'CI green', 'merge'], { x: 0, y: 0, dx: 3.0, c: 'violet', w: 2.4, d: 1.4, top: 1, fs: 10.5 }), { p3: { c: 'green' } }, {}),
      l: { a: L('p0', 'p1', { flow: 1 }), b: L('p1', 'p2', { flow: 1 }), c: L('p2', 'p3', { flow: 1 }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Short commit ids', f: '7 hex characters = 16⁷ ≈ 268 million possible ids' },
      { h: 'Conflict chance grows with change size', f: 'P(overlap) ≈ 1 − (1 − a/N)ᵇ        a, b lines changed by each person, N lines in the file' },
    ],
    example: {
      intro: 'A 500-line training file. Two people each change 10 lines vs 100 lines in parallel.',
      steps: ['Small changes: 1 − (1 − 10/500)¹⁰ ≈ <b>18%</b> chance of touching a common line.', 'Large changes: 1 − (1 − 100/500)¹⁰⁰ ≈ <b>100%</b>.', 'Small, frequent pull requests keep conflicts rare and reviews quick.'],
    },
  },
  code: {
    scratch: { why: 'Git’s core idea in a few lines: commits as snapshots with ids and parent links, a log that walks back through history, and reading an old version.', src: `import hashlib

# A commit is a saved snapshot of your files with a message and a pointer to the previous commit
commits = {}


def commit(files, message, parent):
    snapshot = "".join(f"{k}:{v}" for k, v in sorted(files.items()))
    cid = hashlib.sha1((snapshot + message + str(parent)).encode()).hexdigest()[:7]
    commits[cid] = {"files": dict(files), "message": message, "parent": parent}
    return cid


c1 = commit({"train.py": "model = Logistic()"}, "first model", None)
c2 = commit({"train.py": "model = Logistic(C=0.5)"}, "tune C", c1)
c3 = commit({"train.py": "model = Logistic(C=0.5)", "README.md": "How to train"}, "add README", c2)

head = c3
while head:                                                        # git log: walk back through parents
    print(head, commits[head]["message"])
    head = commits[head]["parent"]
print("go back in time: train.py at", c1, "->", commits[c1]["files"]["train.py"])` },
    library: { why: 'A pull request’s diff with difflib, a three-way merge that combines different-line changes and flags a same-line conflict, and a .gitignore check.', src: `import difflib

# Branches let two people work at once; a pull request shows the diff for review before merging
main = {"train.py": ["C = 1.0", "max_iter = 200", "features = ['price', 'discount']"]}
priya_branch = {"train.py": ["C = 0.5", "max_iter = 200", "features = ['price', 'discount']"]}
david_branch = {"train.py": ["C = 1.0", "max_iter = 200", "features = ['price', 'discount', 'size_issue']"]}

print("pull request 1 (tune C):")
for line in difflib.unified_diff(main["train.py"], priya_branch["train.py"], "main", "tune-c", lineterm="", n=0):
    print("  ", line)


def merge(base, ours, theirs):
    out, conflicts = [], []
    for i, (b, o, t) in enumerate(zip(base, ours, theirs)):
        if o == t or t == b:
            out.append(o)
        elif o == b:
            out.append(t)
        else:
            conflicts.append(i); out.append(f"<<<<<<< ours: {o} ======= theirs: {t} >>>>>>>")
    return out, conflicts


merged, conflicts = merge(main["train.py"], priya_branch["train.py"], david_branch["train.py"])
print("\\nmerge both branches:", merged, "| conflicts:", conflicts)
risky = {"train.py": ["C = 0.7", "max_iter = 200", "features = ['price', 'discount']"]}
merged, conflicts = merge(main["train.py"], priya_branch["train.py"], risky["train.py"])
print("two people changed the same line:", merged[0], "| conflict on line", conflicts)

GITIGNORE = [".venv/", "data/raw/", "*.pkl", ".env"]
for f in ["train.py", ".env", "data/raw/orders.csv", "model.pkl"]:
    ignored = any(f.startswith(p.rstrip("/")) or (p.startswith("*") and f.endswith(p[1:])) for p in GITIGNORE)
    print(f"{f:22} {'ignored (never committed)' if ignored else 'tracked'}")` },
    prod: { colab: true, why: 'Real Git in a temporary folder: init, a .gitignore that hides .env, commits, a branch, the diff a reviewer sees, a merge and the log.', src: `import subprocess, tempfile

repo = tempfile.mkdtemp()


def git(*args):
    r = subprocess.run(["git", *args], cwd=repo, capture_output=True, text=True)
    return (r.stdout + r.stderr).strip()


def write(name, text):
    open(f"{repo}/{name}", "w").write(text)


git("init", "-q", "-b", "main")
git("config", "user.email", "priya@shopsense.example"); git("config", "user.name", "Priya")
write("train.py", "C = 1.0\\n"); write(".gitignore", ".env\\n*.pkl\\ndata/raw/\\n"); write(".env", "OPENAI_API_KEY=sk-test\\n")
git("add", "."); git("commit", "-q", "-m", "First training script")
print("status after commit (note: .env is ignored):", git("status", "--short") or "clean")

git("switch", "-q", "-c", "tune-c")
write("train.py", "C = 0.5\\n"); git("commit", "-qam", "Tune C to 0.5")
print("\\ndiff main..tune-c (what reviewers see in a pull request):")
print("\\n".join(l for l in git("diff", "main..tune-c").splitlines() if l.startswith(("+C", "-C"))))

git("switch", "-q", "main"); git("merge", "-q", "--no-edit", "tune-c")
print("\\nlog:")
print(git("log", "--oneline", "--format=%s"))
print("files tracked:", git("ls-files").split())` },
  },
  industry: {
    when: ['Every code project, from the first day.'],
    baseline: 'One repo per service or model, protected main, small pull requests with review and CI, a .gitignore for secrets, environments, data and models, and commit ids recorded with every trained model.',
    tools: ['Git', 'GitHub, GitLab or Bitbucket', 'Secret scanning (GitHub push protection, gitleaks)', 'DVC for data (P9.04)'],
    tradeoffs: ['Reviews slow merging slightly but catch bugs and spread knowledge.', 'Many small commits make history detailed; squash merges keep main tidy.'],
    failures: ['API keys committed and pushed.', 'Gigabytes of CSVs and model files in the repo.', 'Long-lived branches that end in painful merges.'],
    shopsense: 'ShopSense requires a pull request with one approval and green CI for every ML repo; push protection blocks commits containing keys.',
    interview: [
      ['How do you handle a merge conflict?', 'Open the conflicting file, understand both changes, keep the correct combination, run the tests, and commit the resolution.'],
      ['How do you avoid leaking secrets in Git?', 'Keep them in environment variables or a secret manager, list .env in .gitignore, enable secret scanning, and rotate any key that was ever pushed.'],
    ],
  },
  quiz: [
    { q: 'A commit is…', opts: ['A branch', 'A saved snapshot with a message', 'A server', 'A merge'], a: 1, why: 'A save point.' },
    { q: 'What does a pull request show reviewers?', opts: ['The whole repo', 'The diff of changes', 'Only the title', 'The server logs'], a: 1, why: 'Lines added and removed.' },
    { q: 'Two branches changed the same line differently. Git…', opts: ['Picks the newest', 'Reports a conflict', 'Deletes both', 'Crashes'], a: 1, why: 'A person decides.' },
    { q: 'Which file belongs in .gitignore?', opts: ['train.py', 'README.md', '.env', 'tests.py'], a: 2, why: 'Secrets stay out.' },
    { q: 'A key was pushed then deleted in the next commit. It is…', opts: ['Safe', 'Still in history: rotate it', 'Encrypted', 'Gone'], a: 1, why: 'History keeps everything.' },
  ],
  exercise: {
    task: ['Write <code>is_ignored(path, patterns)</code>: return <code>True</code> if the path matches any pattern. Patterns are either <code>*.ext</code> (path ends with .ext), <code>folder/</code> (path starts with folder/), or an exact file name.'],
    starter: `def is_ignored(path, patterns):
    pass


print(is_ignored("model.pkl", ["*.pkl"]), is_ignored("train.py", ["*.pkl", ".env"]))`,
    check: `P = ["*.pkl", ".env", "data/raw/", ".venv/"]
assert is_ignored("model.pkl", P) and is_ignored(".env", P) and is_ignored("data/raw/orders.csv", P)
assert not is_ignored("train.py", P) and not is_ignored("data/clean.csv", P)`,
    solution: `def is_ignored(path, patterns):
    for p in patterns:
        if p.startswith("*") and path.endswith(p[1:]):
            return True
        if p.endswith("/") and path.startswith(p):
            return True
        if path == p:
            return True
    return False


print(is_ignored("model.pkl", ["*.pkl"]), is_ignored("train.py", ["*.pkl", ".env"]))`,
    hint: 'Three cases: <code>endswith</code> for *, <code>startswith</code> for folders, equality otherwise.',
  },
};

// ===================================================================== D.03
const d03 = {
  id: 'o-03', title: 'Servers, ports and the cloud', time: '35 minutes',
  sub: 'A model in production runs on a server: a program waiting for requests on a numbered port, on a computer that never sleeps, usually rented from a cloud provider. This lesson explains what actually runs your API (processes, ports, logs, health checks), why one server is not enough, and what virtual machines, regions and load balancers are, with a feel for what they cost.',
  plain: 'A server is a kitchen that never closes. Orders arrive at a numbered hatch (the port), cooks (processes) prepare them, and every order is written in the logbook. One kitchen can burn down, so a busy restaurant runs several, with a host at the door sending each guest to a kitchen that is open (the load balancer). The cloud is a landlord renting you kitchens by the hour.',
  terms: [
    ['Server', 'A program (and the machine it runs on) that waits for requests and answers them.'],
    ['Process', 'A running program; a server is a long-running process.'],
    ['Port', 'A numbered door on a machine, e.g. 8000; each server listens on one.'],
    ['Log', 'The server’s diary: one line per request, error or event.'],
    ['Health check', 'A small endpoint like /health that says whether the server is fit to take traffic.'],
    ['Virtual machine (VM), region', 'A rented computer in a cloud data centre; regions are data-centre locations such as Mumbai.'],
    ['Load balancer', 'Spreads requests over several servers and skips unhealthy ones.'],
  ],
  learn: ['Explain what a server, process and port are, and read a request log', 'Use health checks and a load balancer to survive a failed server', 'Describe VMs, regions and the rough cost of leaving machines running'],
  legend: [[SIGNAL, 'request'], [DATA, 'server'], [GOOD, 'healthy'], [BAD, 'failed'], [MODEL, 'log']],
  steps: [
    {
      lv: 'f', t: 'A program that waits', b: ['The return-risk API is a process that starts, loads the model and then waits. A request to <code>localhost:8000/price/SS-2210</code> knocks on port 8000; the server answers with JSON and goes back to waiting.', 'Port 8000 is just a door number; one machine can run many servers on different ports.'],
      n: 'A request knocks on port 8000.',
      s: {
        c: Tl('GET /price/\nSS-2210', 0, 1.2, { top: 1, c: 'amber', w: 2.8, d: 1.6, fs: 10 }),
        s: B('server\n:8000', 4.6, 1.2, { c: 'blue', w: 2.4, d: 1.6, h: 1.0, fs: 10.5 }),
        r: Tl('200 {"price":\n6400}', 9.0, 1.2, { top: 1, c: 'green', w: 2.8, d: 1.6, fs: 10 }),
      },
      l: { a: L('c', 's', { flow: 1 }), b: L('s', 'r', { flow: 1 }) },
    },
    {
      lv: 'f', t: 'Logs tell you what happened', b: ['Each request leaves a line: <code>GET /price/SS-9 404</code>. When a customer says “it broke at 9:14”, the log is where you look first.', 'Status codes: 200 OK, 404 not found, 500 the server itself failed.'],
      n: 'Violet: the access log.',
      s: { lg: Tl('GET /health 200\nGET /price/SS-2210 200\nGET /price/SS-9 404', 4.4, 4.8, { top: 1, c: 'violet', w: 4.2, d: 2.0, fs: 9.5 }) },
      l: { c: L('s', 'lg', { dash: 1, c: 'violet' }) },
    },
    {
      lv: 'i', t: 'Health checks', b: ['<code>GET /health</code> returns “ok” only if the server can really work: the model is loaded, the database answers. Orchestrators and load balancers call it every few seconds.', 'A server that is running but cannot serve must say so, or it will keep receiving traffic it cannot handle.'],
      n: 'Green: healthy. Coral: fails its check.',
      clear: true,
      s: mg(row('v', ['vm-1\n/health ok', 'vm-2\n/health fail', 'vm-3\n/health ok'], { x: 0, y: 0, dx: 3.4, c: 'green', w: 2.8, d: 1.6, top: 1, fs: 10 }), { v1: { c: 'coral' } }, {}),
    },
    {
      lv: 'i', t: 'A load balancer at the door', b: ['Three servers sit behind a load balancer. It sends requests round-robin and skips any server failing its health check. When vm-2 fails, customers do not notice: vm-1 and vm-3 take the work.', 'One server is a single point of failure (S.03); two or more behind a balancer are not.'],
      n: 'Requests flow around the failed server.',
      clear: true,
      s: {
        lb: B('load\nbalancer', 0, 2.4, { c: 'violet', w: 2.4, d: 1.6, h: 0.9, fs: 10 }),
        v0: B('vm-1', 5.0, 0, { c: 'green', w: 2.0, d: 1.2, h: 0.7, fs: 10 }),
        v1: B('vm-2', 5.0, 2.4, { c: 'coral', w: 2.0, d: 1.2, h: 0.7, fs: 10 }),
        v2: B('vm-3', 5.0, 4.8, { c: 'green', w: 2.0, d: 1.2, h: 0.7, fs: 10 }),
      },
      l: { a: L('lb', 'v0', { flow: 1, c: 'green' }), b: L('lb', 'v1', { dash: 1, c: 'coral' }), c: L('lb', 'v2', { flow: 1, c: 'green' }) },
    },
    {
      lv: 'a', t: 'The cloud: rented machines in regions', b: ['Cloud providers rent virtual machines by the hour in <b>regions</b> such as Mumbai or Hyderabad. Choose a region near customers (lower latency) and allowed by data rules.', 'Machines cost money every hour they are on, even idle: a GPU VM left running over a weekend can cost more than a month of small servers.'],
      n: 'Bars: rough monthly cost if left on (illustrative).',
      clear: true,
      s: mg(bars('b', [2880, 10080, 68400].map((v) => Math.log10(v) - 2.6), { x: 0, y: 0, dx: 2.2, c: 'blue', w: 1.3, d: 1.3, labels: ['small ₹2.9k', 'medium ₹10k', 'GPU ₹68k'] }), { b2: { c: 'coral' } }),
    },
    {
      lv: 'a', t: 'Managed services do the heavy lifting', b: ['You can rent bare VMs and manage everything, or use managed services: container platforms, managed Kubernetes (P9.08), managed databases and model endpoints. Less to operate, less control, sometimes higher price.', 'Phase 9 uses this vocabulary throughout; you do not need to become a system administrator.'],
      n: 'From raw machines to fully managed.',
      clear: true,
      s: mg(row('m', ['VMs:\nyou run all', 'containers /\nKubernetes', 'managed\nendpoints'], { x: 0, y: 0, dx: 3.6, c: 'slate', w: 3.0, d: 1.6, top: 1, fs: 10 }), { m1: { c: 'blue' }, m2: { c: 'green' } }, {
        t: T('less to operate →', 3.6, 2.6, { z: 0.1, fs: 11, b: 1, c: 'green' }),
      }),
    },
  ],
  math: {
    blocks: [
      { h: 'Availability of N independent servers', f: 'P(at least one up) = 1 − (1 − a)ᴺ        a = availability of one' },
      { h: 'Monthly cost', f: 'cost = hourly price × hours on × number of machines' },
    ],
    example: {
      intro: 'One server is up 99% of the time (about 7 hours down a month).',
      steps: ['Two independent servers: 1 − 0.01² = <b>99.99%</b>, about 4 minutes down a month.', 'Three: 1 − 0.01³ = 99.9999%.', 'Real failures are not fully independent (same region, same bad deploy), so teams also spread across zones and release carefully (P9.12).'],
    },
  },
  code: {
    scratch: { why: 'A server as a function that answers requests on routes, with status codes and a log line for each request.', src: `# A server is a program that waits for requests and answers them, forever, on a numbered door called a port
import time

ROUTES = {"/health": lambda q: "ok", "/price": lambda q: {"SS-2210": 6400, "SS-3105": 1200}.get(q, "not found")}
log = []


def server(path, query=""):
    t = time.perf_counter()
    handler = ROUTES.get(path)
    status, body = (200, handler(query)) if handler else (404, "no such route")
    if body == "not found":
        status = 404
    log.append(f"GET {path}?{query} -> {status} in {(time.perf_counter() - t) * 1000:.2f} ms".replace("?", "?" if query else ""))
    return status, body


for path, q in [("/health", ""), ("/price", "SS-2210"), ("/price", "SS-9"), ("/discount", "")]:
    print(f"request GET :8000{path} {q} ->", server(path, q))
print("\\nserver log (this is what you read when something breaks):")
print("\\n".join("  " + line.split(" in ")[0] for line in log))` },
    library: { why: 'A load balancer sending requests round-robin over three servers and skipping one that fails its health check, plus rough monthly VM costs.', src: `import itertools

# One server is a single point of failure. A load balancer spreads requests over several, and skips unhealthy ones.
servers = {"vm-1": {"healthy": True, "served": 0}, "vm-2": {"healthy": True, "served": 0}, "vm-3": {"healthy": True, "served": 0}}
ring = itertools.cycle(servers)


def route():
    for _ in range(len(servers)):
        name = next(ring)
        if servers[name]["healthy"]:                       # the health check: GET /health answered "ok"
            servers[name]["served"] += 1
            return name
    return None


for i in range(12):
    if i == 6:
        servers["vm-2"]["healthy"] = False; print("  ...vm-2 fails its health check")
    route()
print({k: v["served"] for k, v in servers.items()})
print("no customer request failed: the balancer stopped sending work to vm-2")

# what one virtual machine costs, roughly (illustrative cloud prices)
for size, cpus, ram, per_hour in [("small", 2, 4, 4.0), ("medium", 4, 16, 14.0), ("gpu", 8, 32, 95.0)]:
    print(f"{size:6} {cpus} vCPU {ram:2} GB  Rs {per_hour:5.1f}/hour  ~Rs {per_hour * 24 * 30:8,.0f}/month if left on")` },
    prod: { colab: true, why: 'A real HTTP server on a port chosen by the operating system, running in a background thread, answered with real requests, with its access log.', src: `import json, threading, urllib.request
from http.server import BaseHTTPRequestHandler, HTTPServer

PRICES = {"SS-2210": 6400, "SS-3105": 1200}
LOG = []


class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/health":
            code, body = 200, {"status": "ok"}
        elif self.path.startswith("/price/"):
            oid = self.path.split("/")[-1]
            code, body = (200, {"order": oid, "price": PRICES[oid]}) if oid in PRICES else (404, {"error": "not found"})
        else:
            code, body = 404, {"error": "no such route"}
        self.send_response(code); self.send_header("Content-Type", "application/json"); self.end_headers()
        self.wfile.write(json.dumps(body).encode())

    def log_message(self, fmt, *args):                       # collect access logs instead of printing them
        LOG.append(fmt % args)


srv = HTTPServer(("127.0.0.1", 0), Handler)                  # port 0: the operating system picks a free port
port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
print(f"server listening on 127.0.0.1:{'<port>' if port else port} (a process waiting on a port)")
for path in ["/health", "/price/SS-2210", "/price/SS-9"]:
    try:
        with urllib.request.urlopen(f"http://127.0.0.1:{port}{path}") as r:
            print(path, "->", r.status, r.read().decode())
    except urllib.error.HTTPError as e:
        print(path, "->", e.code, e.read().decode())
srv.shutdown()
print("access log:", [l.split('"')[1] + " " + l.split('"')[2].split()[0] for l in LOG])` },
  },
  industry: {
    when: ['Any model served to users or other systems.'],
    baseline: 'At least two instances behind a load balancer, a real /health check, structured logs, a region close to users and compliant with data rules, and machines switched off when not needed.',
    tools: ['Cloud providers (AWS, Azure, Google Cloud and Indian providers)', 'Load balancers', 'Managed container platforms and Kubernetes (P9.08)'],
    tradeoffs: ['More instances raise availability and cost.', 'Managed services cut operations work but reduce control.'],
    failures: ['A single server with no health check.', 'GPU machines left on over a weekend.', 'Logs only on the machine that just crashed.'],
    shopsense: 'ShopSense runs its APIs in the Mumbai region, at least three instances each behind a load balancer, with logs shipped to a central store.',
    interview: [
      ['What is a health check used for?', 'So load balancers and orchestrators send traffic only to instances that can actually serve, and restart ones that cannot.'],
      ['How do you make a service survive one server failing?', 'Run several instances behind a load balancer with health checks, ideally across zones.'],
    ],
  },
  quiz: [
    { q: 'A port is…', opts: ['A cable', 'A numbered door a server listens on', 'A log file', 'A region'], a: 1, why: 'E.g. 8000.' },
    { q: 'Status 404 means…', opts: ['OK', 'Not found', 'Server crashed', 'Too slow'], a: 1, why: 'No such resource.' },
    { q: 'What does a load balancer do when a server fails its health check?', opts: ['Sends it more traffic', 'Stops sending it traffic', 'Deletes it', 'Nothing'], a: 1, why: 'Skips unhealthy servers.' },
    { q: 'Two servers each 99% available, independent. Combined?', opts: ['98%', '99%', '99.99%', '100%'], a: 2, why: '1 − 0.01².' },
    { q: 'A GPU VM costs ₹95/hour. Left on 30 days?', opts: ['~₹2,850', '~₹68,400', '~₹950', '~₹9,500'], a: 1, why: '95 × 720.' },
  ],
  exercise: {
    task: ['Write <code>pick_server(servers, start)</code>: <code>servers</code> maps a name to <code>True</code> (healthy) or <code>False</code>. Starting at position <code>start</code> in the dictionary’s order and wrapping around, return the first healthy server’s name, or <code>None</code> if none is healthy.'],
    starter: `def pick_server(servers, start):
    pass


print(pick_server({"a": True, "b": False, "c": True}, 1))`,
    check: `S = {"a": True, "b": False, "c": True}
assert pick_server(S, 0) == "a" and pick_server(S, 1) == "c" and pick_server(S, 2) == "c"
assert pick_server({"a": False, "b": True}, 1) == "b"
assert pick_server({"a": False}, 0) is None`,
    solution: `def pick_server(servers, start):
    names = list(servers)
    for i in range(len(names)):
        name = names[(start + i) % len(names)]
        if servers[name]:
            return name
    return None


print(pick_server({"a": True, "b": False, "c": True}, 1))`,
    hint: 'Loop over <code>range(len(names))</code> and use <code>(start + i) % len(names)</code>.',
  },
};

// ===================================================================== D.04
const d04 = {
  id: 'o-04', title: 'Config, YAML and secrets', time: '30 minutes',
  sub: 'The same code runs on a laptop, in staging and in production, with different settings: model path, threshold, number of replicas, log level. Settings live outside the code, usually in YAML files and environment variables, and are checked at startup. Secrets (API keys, passwords) are a special kind of setting that must never appear in code, config files or Git.',
  plain: 'The kitchen’s recipe stays the same in every branch; the settings card on the wall changes: oven temperature, portion size, how many cooks on shift. The safe’s combination is never written on that card; only the manager knows it, and it changes if someone leaves.',
  terms: [
    ['Configuration', 'Settings that change between environments without changing code.'],
    ['YAML', 'A readable format for config files using indentation, e.g. <code>threshold: 0.55</code>.'],
    ['Environment variable', 'A named setting given to a running program by its environment, e.g. <code>REPLICAS=4</code>.'],
    ['Layering', 'Defaults, then the environment’s file, then environment variables: later layers win.'],
    ['Secret', 'A credential such as an API key; kept in a secret manager or the platform’s secrets panel.'],
    ['Validation', 'Checking settings at startup so a bad value fails fast, not at 2 a.m.'],
  ],
  learn: ['Keep settings out of code and layer defaults, files and environment variables', 'Read YAML correctly and validate settings at startup', 'Keep secrets out of code and Git, and scan for leaks'],
  legend: [[DATA, 'setting'], [SIGNAL, 'environment'], [MODEL, 'validation'], [GOOD, 'safe'], [BAD, 'leak or error']],
  steps: [
    {
      lv: 'f', t: 'Same code, different settings', b: ['On a laptop the threshold is 0.5 and logs are chatty; in production the threshold is 0.7 and only warnings are logged. Hard-coding these means editing code for every environment, which is how mistakes reach production.', 'Read settings from outside; keep code identical everywhere.'],
      n: 'One code, two settings cards.',
      s: {
        c: B('code', 4.0, 0, { c: 'blue', w: 2.4, d: 1.4, h: 0.8, fs: 10.5 }),
        l: Tl('laptop:\nthreshold 0.5', 0.6, 3.0, { top: 1, c: 'amber', w: 2.8, d: 1.6, fs: 10 }),
        p: Tl('production:\nthreshold 0.7', 7.2, 3.0, { top: 1, c: 'amber', w: 2.8, d: 1.6, fs: 10 }),
      },
      l: { a: L('c', 'l', { flow: 1 }), b: L('c', 'p', { flow: 1 }) },
    },
    {
      lv: 'f', t: 'YAML: settings people can read', b: ['<code>model:</code> followed by indented <code>path:</code> and <code>threshold: 0.55</code>. Indentation shows what belongs to what; lists use <code>[a, b]</code> or lines starting with <code>-</code>.', 'One wrong space breaks the file or changes its meaning, so load YAML with a parser and check the result.'],
      n: 'Indentation is structure.',
      clear: true,
      s: {
        y: Tl('model:\n  path: return_risk_v3.pkl\n  threshold: 0.55\nreplicas: 4', 0, 0.6, { top: 1, c: 'slate', w: 4.2, d: 2.4, fs: 9.5 }),
        x: Tl(' threshold: 0.5\n← one space off:\nparse error', 6.4, 0.8, { top: 1, c: 'coral', w: 3.4, d: 2.0, fs: 9.5 }),
      },
    },
    {
      lv: 'i', t: 'Layers: later wins', b: ['Defaults in the code, then <code>settings.yaml</code>’s <code>production</code> section, then environment variables such as <code>REPLICAS=6</code>. Each layer overrides the previous one.', 'This lets operators change one setting at deploy time without editing files.'],
      n: 'Three layers; the top one wins.',
      clear: true,
      s: mg(row('l', ['defaults:\nreplicas 1', 'production.yaml:\nreplicas 4', 'env var:\nREPLICAS=6', 'result:\n6'], { x: 0, y: 0, dx: 3.2, c: 'slate', w: 2.8, d: 1.6, top: 1, fs: 10 }), { l1: { c: 'blue' }, l2: { c: 'amber' }, l3: { c: 'green' } }, {}),
      l: { a: L('l0', 'l1', { flow: 1 }), b: L('l1', 'l2', { flow: 1 }), c: L('l2', 'l3', { flow: 1 }) },
    },
    {
      lv: 'i', t: 'Validate at startup', b: ['Environment variables are always text: “0.7” must become 0.7. Check types and ranges when the service starts: a threshold of 1.7 or a port of 99999 should stop the service immediately with a clear message.', 'Pydantic models make this a few lines (P5.12).'],
      n: 'Violet: the check before the service starts.',
      clear: true,
      s: {
        e: Tl('THRESHOLD=1.7', 0, 1.0, { top: 1, c: 'amber', w: 2.8, d: 1.2, fs: 10.5 }),
        v: B('validate', 4.2, 1.0, { c: 'violet', w: 2.2, d: 1.4, h: 0.8, fs: 10.5 }),
        x: Tl('refused:\nmust be < 1', 8.0, 1.0, { top: 1, c: 'coral', w: 2.6, d: 1.4, fs: 10 }),
      },
      l: { a: L('e', 'v', { flow: 1 }), b: L('v', 'x', { flow: 1, c: 'coral' }) },
    },
    {
      lv: 'a', t: 'Secrets are not settings files', b: ['<code>api_key="sk-proj-…"</code> in <code>train.py</code> will end up in Git, logs and screenshots. Keep secrets in the environment or a secret manager; in Colab use the Secrets panel; commit only a <code>.env.example</code> with empty values.', 'Scan code before each commit: the scanner in the code finds the key in <code>train.py</code>.'],
      n: 'Coral: a key in code. Green: an empty example file.',
      warn: true,
      clear: true,
      s: mg(row('f', ['config.yaml:\nclean', 'train.py:\nsk-proj-…', '.env.example:\nKEY=', 'secret\nmanager'], { x: 0, y: 0, dx: 3.2, c: 'green', w: 2.8, d: 1.6, top: 1, fs: 10 }), { f1: { c: 'coral' }, f3: { c: 'violet' } }, {}),
    },
    {
      lv: 'a', t: 'Rotate and limit', b: ['Give each service its own key with only the permissions it needs, set an expiry, and rotate keys on a schedule and immediately after any leak or staff change.', 'Never print secrets: the Settings model in the Colab code marks the key as hidden.'],
      n: 'Least privilege and rotation.',
      clear: true,
      s: mg(row('r', ['one key\nper service', 'least\nprivilege', 'expiry +\nrotation', 'never\nlogged'], { x: 0, y: 0, dx: 3.0, c: 'green', w: 2.6, d: 1.6, top: 1, fs: 10 }), {}),
    },
  ],
  math: {
    blocks: [
      { h: 'Combinations to test', f: 'settings combinations = Π (values per setting)        validate each layer, not every combination' },
      { h: 'Exposure of a leaked key', f: 'risk ≈ time until rotation × damage per hour' },
    ],
    example: {
      intro: 'A key is pushed to a public repo. Scanning bots find keys within minutes; misuse costs about ₹5,000 an hour in API usage.',
      steps: ['Noticed after a weekend (60 hours): about <b>₹3,00,000</b>.', 'Push protection blocks the commit: <b>₹0</b>.', 'Rotation within 15 minutes of an alert: about ₹1,250.'],
    },
  },
  code: {
    scratch: { why: 'Defaults plus environment overrides, with text converted to numbers: the same code gives laptop and production settings.', src: `import os

# Settings live outside the code, so the same code runs on a laptop, in testing and in production
DEFAULTS = {"model_path": "models/latest.pkl", "threshold": 0.5, "log_level": "INFO"}


def load_settings(env):
    s = dict(DEFAULTS)
    if "THRESHOLD" in env:
        s["threshold"] = float(env["THRESHOLD"])           # environment variables are always text: convert them
    if "LOG_LEVEL" in env:
        s["log_level"] = env["LOG_LEVEL"]
    return s


print("laptop    :", load_settings({}))
print("production:", load_settings({"THRESHOLD": "0.7", "LOG_LEVEL": "WARNING"}))
print("this machine has THRESHOLD set?", "THRESHOLD" in os.environ)` },
    library: { why: 'A real YAML config parsed with PyYAML, layered per environment and type-checked; a broken indentation caught; and a scan that finds an API key hidden in code.', src: `import re
import yaml

CONFIG = """
service:
  name: return-risk-api
  port: 8000
model:
  path: models/return_risk_v3.pkl
  threshold: 0.55
features: [price, discount, delivery_days, past_returns, size_issue]
environments:
  staging:  {replicas: 1, log_level: DEBUG}
  production: {replicas: 4, log_level: WARNING}
"""
cfg = yaml.safe_load(CONFIG)
print("parsed YAML:", cfg["service"], "| threshold", cfg["model"]["threshold"], "| features", len(cfg["features"]))


def settings_for(env):
    s = {**cfg["service"], **cfg["model"], **cfg["environments"][env]}   # later layers win
    problems = [k for k, t in [("port", int), ("threshold", float), ("replicas", int)] if not isinstance(s.get(k), t)]
    assert not problems, f"bad settings: {problems}"
    return s


print("production settings:", settings_for("production"))

# Indentation matters in YAML: one wrong space changes the meaning
broken = "model:\\n  path: m.pkl\\n threshold: 0.5\\n"
try:
    yaml.safe_load(broken)
except yaml.YAMLError as e:
    print("broken YAML ->", str(e).splitlines()[0])

# Secrets never go in config files or code: scan before every commit
FILES = {"config.yaml": CONFIG, "train.py": 'client = OpenAI(api_key="sk-proj-abc123def456ghi789")', ".env.example": "OPENAI_API_KEY="}
SECRET = re.compile(r"(sk-[A-Za-z0-9-]{12,}|AKIA[0-9A-Z]{16}|password\\s*=\\s*\\S+)")
for name, text in FILES.items():
    print(f"{name:13} {'SECRET FOUND: ' + SECRET.search(text).group(0)[:8] + '...' if SECRET.search(text) else 'clean'}")` },
    prod: { colab: true, why: 'A Pydantic Settings model loads YAML, applies environment-variable overrides, reads the API key from the environment or Colab Secrets without ever printing it, and rejects a bad value at startup.', src: `import os, tempfile, yaml
from pydantic import BaseModel, Field, ValidationError


class Settings(BaseModel):
    name: str
    port: int = Field(ge=1, le=65535)
    model_path: str
    threshold: float = Field(gt=0, lt=1)
    replicas: int = Field(ge=1)
    api_key: str = Field(repr=False)                 # never printed


def load(path, env):
    raw = yaml.safe_load(open(path))
    merged = {**raw["base"], **raw[env]}
    merged.update({k.lower(): v for k, v in os.environ.items() if k.lower() in ("threshold", "replicas")})   # env vars override
    key = os.environ.get("RETURN_API_KEY")
    if not key:
        try:
            from google.colab import userdata                                         # Colab Secrets panel
            key = userdata.get("RETURN_API_KEY")
        except Exception:
            key = "dev-only-key"
    return Settings(**merged, api_key=key)


path = os.path.join(tempfile.mkdtemp(), "settings.yaml")
open(path, "w").write("""base:
  name: return-risk-api
  port: 8000
  model_path: models/return_risk_v3.pkl
  threshold: 0.55
staging:
  replicas: 1
production:
  replicas: 4
""")
print("staging   :", load(path, "staging"))
os.environ["REPLICAS"] = "6"
print("production (REPLICAS=6 set in the environment):", load(path, "production"))
os.environ["THRESHOLD"] = "1.7"
try:
    load(path, "production")
except ValidationError as e:
    print("bad override rejected at startup:", e.errors()[0]["loc"], e.errors()[0]["msg"])
del os.environ["THRESHOLD"], os.environ["REPLICAS"]` },
  },
  industry: {
    when: ['Every service that runs in more than one place.'],
    baseline: 'Settings in YAML per environment plus environment-variable overrides, validated at startup; secrets only in a secret manager or platform secrets; .env.example committed; secret scanning on every push; keys per service with rotation.',
    tools: ['YAML and Pydantic settings', 'Cloud secret managers, HashiCorp Vault, Kubernetes secrets', 'gitleaks and GitHub push protection'],
    tradeoffs: ['More layers add flexibility but make it harder to see the final value; log the resolved settings (without secrets) at startup.'],
    failures: ['Keys in notebooks shared with the team.', 'A typo in YAML noticed only when traffic arrives.', 'One admin key used by every service.'],
    shopsense: 'ShopSense services read settings from YAML plus environment variables, validate them on start, and get keys from the cloud secret manager; a leaked key in 2025 was rotated in 11 minutes.',
    interview: [
      ['Where should secrets live?', 'In a secret manager or platform secrets, injected at runtime, never in code, config files or Git.'],
      ['Why validate configuration at startup?', 'So wrong values fail fast and loudly before taking traffic, instead of causing subtle errors later.'],
    ],
  },
  quiz: [
    { q: 'Why keep settings out of code?', opts: ['Faster code', 'Same code runs in every environment', 'YAML is required', 'To hide bugs'], a: 1, why: 'Change settings, not code.' },
    { q: 'Environment variables arrive as…', opts: ['Numbers', 'Text', 'Lists', 'Objects'], a: 1, why: 'Convert and validate them.' },
    { q: 'Defaults say 1, the file says 4, the env var says 6. Result?', opts: ['1', '4', '6', '11'], a: 2, why: 'Later layers win.' },
    { q: 'Where should an API key go?', opts: ['train.py', 'config.yaml', 'A secret manager or platform secrets', 'README'], a: 2, why: 'Never in files or Git.' },
    { q: 'A threshold of 1.7 is set by mistake. Best outcome?', opts: ['Silently clipped', 'Service refuses to start with a clear error', 'Used as is', 'Ignored'], a: 1, why: 'Fail fast.' },
  ],
  exercise: {
    task: ['Write <code>merge_settings(*layers)</code>: merge any number of dictionaries so that later layers override earlier ones; return the merged dictionary without changing the inputs.'],
    starter: `def merge_settings(*layers):
    pass


print(merge_settings({"a": 1, "b": 2}, {"b": 3}, {"c": 4}))`,
    check: `a = {"a": 1, "b": 2}
assert merge_settings(a, {"b": 3}, {"c": 4}) == {"a": 1, "b": 3, "c": 4}
assert a == {"a": 1, "b": 2}
assert merge_settings() == {}`,
    solution: `def merge_settings(*layers):
    out = {}
    for layer in layers:
        out.update(layer)
    return out


print(merge_settings({"a": 1, "b": 2}, {"b": 3}, {"c": 4}))`,
    hint: 'Start with an empty dictionary and <code>update</code> it with each layer in order.',
  },
};

// ===================================================================== D.05
const d05 = {
  id: 'o-05', title: 'What a container is', time: '30 minutes',
  sub: '“It works on my machine” is the oldest problem in software: the laptop and the server have different Python versions, libraries and system files. A container packages the code together with everything it needs, so it runs the same everywhere. This lesson builds the idea from scratch (images, containers, layers and caching) before P9.07 writes real Dockerfiles for ML.',
  plain: 'Shipping containers changed trade: whatever is inside, the box is a standard size, so any ship, crane or truck can carry it. A software container is a standard box: inside are the app, its libraries and settings; outside, any laptop, server or cloud can run it the same way.',
  terms: [
    ['Container', 'A running, isolated package of an app plus its environment.'],
    ['Image', 'The read-only recipe and files a container starts from; built once, run many times.'],
    ['Layer', 'One step of an image (base system, installed packages, your code); layers are cached and shared.'],
    ['Dockerfile', 'The text file of steps that builds an image (P9.07).'],
    ['Registry', 'Where images are stored and pulled from, like Docker Hub or a cloud registry.'],
    ['Container vs VM', 'A VM includes a whole operating system; containers share the host’s kernel, so they start in seconds and use less memory.'],
  ],
  learn: ['Explain why “works on my machine” happens and how containers fix it', 'Tell images from containers and describe layers and caching', 'Compare containers with virtual machines and know where images are stored'],
  legend: [[DATA, 'layer'], [MODEL, 'image'], [SIGNAL, 'container'], [GOOD, 'cached'], [BAD, 'mismatch or rebuild']],
  steps: [
    {
      lv: 'f', t: '“It works on my machine”', b: ['Meena’s model runs on her laptop (Python 3.12, scikit-learn 1.9) and fails on the server (Python 3.10, scikit-learn 1.4, a missing system library). Same code, different environment.', 'Writing “install these versions” in a README helps a little; machines still drift.'],
      n: 'Coral: everything that differs between the machines.',
      warn: true,
      s: mg(row('e', ['Python\n3.12 vs 3.10', 'scikit-learn\n1.9 vs 1.4', 'libgomp\nmissing'], { x: 0, y: 0, dx: 3.4, c: 'coral', w: 2.8, d: 1.6, top: 1, fs: 10 }), {}),
    },
    {
      lv: 'f', t: 'Pack the environment with the code', b: ['A container image holds the code <i>and</i> the exact Python, libraries and system files. The laptop, the CI server and production all run that same image.', 'If it works in the container on your laptop, it works in the container in production.'],
      n: 'One image, run identically everywhere.',
      clear: true,
      s: {
        i: B('image:\ncode + Python 3.12\n+ libraries', 0, 1.6, { c: 'violet', w: 3.2, d: 2.0, h: 1.0, fs: 9.5 }),
        a: Tl('laptop', 6.0, -0.4, { top: 1, c: 'green', w: 2.4, d: 1.2, fs: 10.5 }),
        b: Tl('CI server', 6.0, 1.8, { top: 1, c: 'green', w: 2.4, d: 1.2, fs: 10.5 }),
        c: Tl('production', 6.0, 4.0, { top: 1, c: 'green', w: 2.4, d: 1.2, fs: 10.5 }),
      },
      l: { a: L('i', 'a', { flow: 1 }), b: L('i', 'b', { flow: 1 }), c: L('i', 'c', { flow: 1 }) },
    },
    {
      lv: 'i', t: 'Image vs container', b: ['An <b>image</b> is the frozen recipe and files; a <b>container</b> is a running copy. One image can start ten containers on ten machines, like one cake recipe producing many cakes.', 'Images are stored in a <b>registry</b>; servers pull them by name and version tag, e.g. <code>return-risk:1.4.0</code>.'],
      n: 'One image, many running containers.',
      clear: true,
      s: {
        r: Cy('registry', 0, 1.8, { c: 'violet', r: 0.9, h: 1.0, fs: 10 }),
        i: B('image\nreturn-risk:1.4.0', 3.6, 1.6, { c: 'violet', w: 3.0, d: 1.6, h: 0.9, fs: 10 }),
        c0: Tl('container 1', 8.6, -0.2, { top: 1, c: 'amber', w: 2.6, d: 1.2, fs: 10 }),
        c1: Tl('container 2', 8.6, 1.8, { top: 1, c: 'amber', w: 2.6, d: 1.2, fs: 10 }),
        c2: Tl('container 3', 8.6, 3.8, { top: 1, c: 'amber', w: 2.6, d: 1.2, fs: 10 }),
      },
      l: { a: L('r', 'i', { flow: 1 }), b: L('i', 'c0', { flow: 1 }), c: L('i', 'c1', { flow: 1 }), d: L('i', 'c2', { flow: 1 }) },
    },
    {
      lv: 'i', t: 'Layers and the build cache', b: ['An image is built in layers: base system, then requirements, then <code>pip install</code>, then your code. Each layer is cached. Change only the code, and only the last layer rebuilds: 1 second instead of 112.', 'Order matters: copy all files before installing, and every code change reinstalls everything (91 seconds).'],
      n: 'Green: layers reused from the cache.',
      clear: true,
      s: mg(row('l', ['base\n(cached)', 'requirements\n(cached)', 'pip install\n(cached)', 'code\nrebuilt'], { x: 0, y: 0, dx: 0, dy: 1.8, c: 'green', w: 3.6, d: 1.4, top: 1, fs: 10 }), { l3: { c: 'amber' } }, {
        t: T('1 s instead of 112 s', 6.0, 2.6, { z: 0.1, fs: 11.5, b: 1, c: 'green' }),
      }),
    },
    {
      lv: 'a', t: 'Containers vs virtual machines', b: ['A VM carries a whole operating system: gigabytes, minutes to start. Containers share the host’s operating-system kernel: megabytes to a few hundred megabytes, seconds to start. Many containers fit on one VM.', 'Isolation is weaker than a VM’s, so containers still run as non-root users with only what they need (P9.07, P9.19).'],
      n: 'Bars: rough start-up time in seconds.',
      clear: true,
      s: mg(bars('b', [90, 2].map((v) => Math.log10(v + 1) * 1.6 + 0.2), { x: 0, y: 0, dx: 2.6, c: 'slate', w: 1.5, d: 1.5, labels: ['VM ~90 s', 'container ~2 s'] }), { b1: { c: 'green' } }),
    },
    {
      lv: 'a', t: 'Where containers fit in Phase 9', b: ['CI builds an image for every change (P9.11), the registry stores it, Kubernetes runs many copies and scales them (P9.08), and releases swap one image tag for another (P9.12).', 'Colab cannot run Docker, so P9.07 uses a simulator and checks your Dockerfile; Docker Desktop or GitHub Codespaces run it for real.'],
      n: 'Build → store → run → scale → release.',
      clear: true,
      s: mg(row('p', ['build\n(CI)', 'store\n(registry)', 'run\n(Kubernetes)', 'release\n(new tag)'], { x: 0, y: 0, dx: 3.0, c: 'blue', w: 2.6, d: 1.6, top: 1, fs: 10 }), {}),
      l: { a: L('p0', 'p1', { flow: 1 }), b: L('p1', 'p2', { flow: 1 }), c: L('p2', 'p3', { flow: 1 }) },
    },
  ],
  math: {
    blocks: [
      { h: 'Build time with a cache', f: 'time = Σ cost of the layers after the first changed layer' },
      { h: 'Containers per machine', f: 'containers ≈ min(machine RAM ÷ container RAM, machine CPU ÷ container CPU)' },
    ],
    example: {
      intro: 'Layers: base 20 s, requirements 1 s, pip install 90 s, code 1 s. Developers push 40 code changes a day.',
      steps: ['Good order (code last): 40 × 1 s = <b>40 s</b> of building a day.', 'Bad order (copy everything first): 40 × 91 s ≈ <b>61 minutes</b> a day.', 'Same Dockerfile lines, different order: an hour a day of waiting.'],
    },
  },
  code: {
    scratch: { why: 'Why “works on my machine” happens: compare a laptop’s and a server’s environments line by line.', src: `# "It works on my machine": the same code behaves differently because the machines differ
laptop = {"python": "3.12", "scikit-learn": "1.9", "numpy": "2.3", "libgomp": "installed"}
server = {"python": "3.10", "scikit-learn": "1.4", "numpy": "1.26", "libgomp": "missing"}
for k in laptop:
    flag = "" if laptop[k] == server[k] else "   <- different"
    print(f"{k:13} laptop {laptop[k]:10} server {server[k]:10}{flag}")
print("\\nA container packs the code AND its environment together, so the server runs exactly what the laptop ran.")` },
    library: { why: 'Image layers with a build cache: see which layers rebuild when only the code changes, and how a badly ordered build reinstalls everything.', src: `import hashlib

# An image is built in layers. Each layer is cached; change one and every layer after it is rebuilt.
def build(steps, cache):
    parent, rebuilt, seconds = "", [], 0
    for name, content, cost in steps:
        key = hashlib.sha1((parent + content).encode()).hexdigest()[:8]
        if key not in cache:
            cache[key] = name; rebuilt.append(name); seconds += cost
        parent = key
    return rebuilt, seconds


good_order = [("base: python:3.12-slim", "python3.12", 20), ("copy requirements.txt", "scikit-learn==1.9 fastapi==0.120", 1),
              ("pip install", "install deps", 90), ("copy app code", "app v1", 1)]
cache = {}
print("first build:", build(good_order, cache))
code_change = good_order[:3] + [("copy app code", "app v2", 1)]
print("change only the code:", build(code_change, cache), "<- dependencies came from the cache")

bad_order = [good_order[0], ("copy all files", "app v1 + requirements", 1), ("pip install", "install deps", 90)]
cache2 = {}
build(bad_order, cache2)
bad_change = [good_order[0], ("copy all files", "app v2 + requirements", 1), ("pip install", "install deps", 90)]
print("same change, files copied before installing:", build(bad_change, cache2), "<- reinstalls everything")` },
    prod: { colab: true, why: 'A real Dockerfile and .dockerignore for the return-risk API, checked against six rules (slim pinned base, caching order, no pip cache, non-root user, health check, no secrets), with the commands to build and run it on your own machine.', src: `import re, tempfile, os

# Write a real Dockerfile for the return-risk API, then check it against common rules.
# (Colab cannot run Docker; build it on your laptop with Docker Desktop or in GitHub Codespaces: docker build -t return-risk .)
DOCKERFILE = """FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY app/ ./app
COPY models/ ./models
RUN useradd --create-home appuser
USER appuser
EXPOSE 8000
HEALTHCHECK CMD python -c "import urllib.request; urllib.request.urlopen('http://localhost:8000/health')"
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
"""
DOCKERIGNORE = ".venv\\n.git\\ndata/raw\\n.env\\n__pycache__\\n"

RULES = [
    ("pinned, slim base image", lambda d: re.search(r"^FROM \\S+:\\d[\\w.]*-slim", d, re.M)),
    ("requirements copied before the code (layer caching)", lambda d: d.find("COPY requirements.txt") < d.find("COPY app/")),
    ("pip without a download cache", lambda d: "--no-cache-dir" in d),
    ("runs as a non-root user", lambda d: re.search(r"^USER (?!root)\\w+", d, re.M)),
    ("has a health check", lambda d: "HEALTHCHECK" in d),
    ("no secrets in the image", lambda d: not re.search(r"(API_KEY|PASSWORD)\\s*=", d)),
]
for rule, ok in RULES:
    print(f"{'PASS' if ok(DOCKERFILE) else 'FAIL'}  {rule}")
print(".dockerignore keeps out:", DOCKERIGNORE.split())
folder = tempfile.mkdtemp()
open(os.path.join(folder, "Dockerfile"), "w").write(DOCKERFILE)
print("written:", sorted(os.listdir(folder)), "-> docker build -t return-risk . && docker run -p 8000:8000 return-risk")` },
  },
  industry: {
    when: ['Any service deployed to servers or the cloud; also for reproducible training jobs.'],
    baseline: 'One image per service, built by CI, tagged with a version and commit, stored in a registry, run as non-root, with dependencies installed before code is copied.',
    tools: ['Docker, Podman', 'Container registries (Docker Hub, cloud registries)', 'Kubernetes and managed container platforms (P9.08)'],
    tradeoffs: ['Containers make environments identical but add an image build step and a registry to manage.', 'Containers start fast but isolate less than VMs.'],
    failures: ['Images tagged only "latest", so nobody knows what is running.', 'Secrets baked into images.', 'Huge images that take minutes to pull during a traffic spike.'],
    shopsense: 'Every ShopSense model service ships as an image tagged with its version and Git commit; production can only run images built by CI.',
    interview: [
      ['What is the difference between an image and a container?', 'An image is the immutable package and recipe; a container is a running instance of it.'],
      ['Why order Dockerfile steps carefully?', 'Layers are cached; putting rarely changing steps (dependencies) before frequently changing ones (code) keeps rebuilds fast.'],
    ],
  },
  quiz: [
    { q: 'A container packages…', opts: ['Only the code', 'The code and its environment', 'Only data', 'The whole cloud'], a: 1, why: 'That is the point.' },
    { q: 'An image is to a container as…', opts: ['A cake to a recipe', 'A recipe to a cake', 'A truck to a ship', 'A key to a lock'], a: 1, why: 'Many containers from one image.' },
    { q: 'Only your code changed. With a good layer order, the build…', opts: ['Rebuilds everything', 'Rebuilds only the code layer', 'Fails', 'Skips the code'], a: 1, why: 'Earlier layers are cached.' },
    { q: 'Compared with a VM, a container…', opts: ['Starts slower', 'Starts in seconds and is lighter', 'Includes a full OS', 'Needs a GPU'], a: 1, why: 'Shares the host kernel.' },
    { q: 'Where are images stored for servers to pull?', opts: ['Git', 'A registry', 'A YAML file', 'The browser'], a: 1, why: 'By name and tag.' },
  ],
  exercise: {
    task: ['Write <code>layers_to_rebuild(old, new)</code>: both are lists of layer descriptions. Return the layers of <code>new</code> from the first one that differs from <code>old</code> to the end (everything after a change rebuilds). If <code>new</code> only adds layers, return the added ones.'],
    starter: `def layers_to_rebuild(old, new):
    pass


print(layers_to_rebuild(["base", "reqs", "pip", "code v1"], ["base", "reqs", "pip", "code v2"]))`,
    check: `assert layers_to_rebuild(["base", "reqs", "pip", "code v1"], ["base", "reqs", "pip", "code v2"]) == ["code v2"]
assert layers_to_rebuild(["base", "reqs v1", "pip", "code"], ["base", "reqs v2", "pip", "code"]) == ["reqs v2", "pip", "code"]
assert layers_to_rebuild(["base"], ["base", "code"]) == ["code"]
assert layers_to_rebuild(["base"], ["base"]) == []`,
    solution: `def layers_to_rebuild(old, new):
    for i, (a, b) in enumerate(zip(old, new)):
        if a != b:
            return new[i:]
    return new[len(old):]


print(layers_to_rebuild(["base", "reqs", "pip", "code v1"], ["base", "reqs", "pip", "code v2"]))`,
    hint: 'Walk both lists together with <code>zip</code>; at the first difference return the rest of <code>new</code>.',
  },
};

export default [d01, d02, d03, d04, d05];
