// Phase 9 project: Production Platform and Festival-Sale Readiness
import { B, Tl, Z, Cy, L } from '../kit.js';
import { DATA9 } from '../lessons/p9shared.js';

const L1 = `# ---- Festival-sale readiness, level 1 (runs in the browser): tracking, a registry, drift checks and a simulated canary ----
import hashlib, json
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import roc_auc_score

# 1. Experiment tracking: every run records its code version, data version, parameters and metrics
RUNS = []
def data_hash(X, y):
    return hashlib.sha256(np.ascontiguousarray(X).tobytes() + y.tobytes()).hexdigest()[:10]

def track(name, model, params, Xtr, ytr, Xva, yva, code="git-8be0d14"):
    model.fit(Xtr, ytr)
    auc = roc_auc_score(yva, model.predict_proba(Xva)[:, 1])
    RUNS.append({"run": len(RUNS) + 1, "name": name, "params": params, "code": code, "data": data_hash(Xtr, ytr), "val_auc": round(auc, 3), "model": model})
    return RUNS[-1]

X, y, _ = make_orders(6000, seed=0)
Xtr, ytr, Xva, yva = X[:4500], y[:4500], X[4500:], y[4500:]
track("logistic C=1", LogisticRegression(C=1.0, max_iter=3000), {"C": 1.0}, Xtr, ytr, Xva, yva)
track("logistic C=0.1", LogisticRegression(C=0.1, max_iter=3000), {"C": 0.1}, Xtr, ytr, Xva, yva)
track("forest 200", RandomForestClassifier(200, min_samples_leaf=20, random_state=0, n_jobs=1), {"trees": 200}, Xtr, ytr, Xva, yva)
print("run  name             data        val AUC")
for r in RUNS:
    print(f"{r['run']:3}  {r['name']:15}  {r['data']}  {r['val_auc']}")

# 2. Model registry: versions with lineage, and aliases that serving reads
REGISTRY = {"versions": [], "aliases": {}}
def register(run, note):
    REGISTRY["versions"].append({"version": len(REGISTRY["versions"]) + 1, "run": run["run"], "data": run["data"], "val_auc": run["val_auc"], "note": note, "model": run["model"]})
    return REGISTRY["versions"][-1]["version"]

best = max(RUNS, key=lambda r: r["val_auc"])
REGISTRY["aliases"]["champion"] = register(best, "October data")
champ = REGISTRY["versions"][REGISTRY["aliases"]["champion"] - 1]
print(f"\\nchampion = v{champ['version']} ({best['name']}, AUC {champ['val_auc']}, data {champ['data']})")

# 3. Drift: compare sale-week inputs with the training data (PSI per feature)
def psi(ref, cur, bins=10):
    vals = np.unique(np.concatenate([ref, cur]))
    if len(vals) <= 12:
        r = np.array([np.mean(ref == v) for v in vals]) + 1e-4; c = np.array([np.mean(cur == v) for v in vals]) + 1e-4
    else:
        e = np.unique(np.quantile(ref, np.linspace(0, 1, bins + 1)))
        r = np.histogram(np.clip(ref, e[0], e[-1]), e)[0] / len(ref) + 1e-4; c = np.histogram(np.clip(cur, e[0], e[-1]), e)[0] / len(cur) + 1e-4
    return float(np.sum((c - r) * np.log(c / r)))

Xs, ys, _ = make_orders(6000, seed=7, footwear_share=0.4, shift=0.8)
Xs[:, 1] = np.clip(Xs[:, 1] + 0.15, 0, 0.7)
drifted = {FEATURES[i]: round(psi(Xtr[:, i], Xs[:, i]), 2) for i in range(len(FEATURES)) if psi(Xtr[:, i], Xs[:, i]) > 0.1}
print("\\nsale-week drift (PSI > 0.1):", drifted)
print(f"champion on labelled sale weeks: AUC {roc_auc_score(ys[4000:], champ['model'].predict_proba(Xs[4000:])[:, 1]):.3f}, "
      f"predicted return rate {champ['model'].predict_proba(Xs[4000:])[:, 1].mean():.0%} vs actual {ys[4000:].mean():.0%}")

# 4. Retrain on recent labels -> challenger, and gate it against the champion on the same fresh rows
ch = track("logistic C=1 (sale weeks)", LogisticRegression(C=1.0, max_iter=3000), {"C": 1.0}, Xs[:4000], ys[:4000], Xs[4000:], ys[4000:], code="git-8be0d14")
champ_auc = roc_auc_score(ys[4000:], champ["model"].predict_proba(Xs[4000:])[:, 1])
gate = ch["val_auc"] >= champ_auc + 0.01
REGISTRY["aliases"]["challenger"] = register(ch, "sale-week data")
print(f"gate: challenger {ch['val_auc']} vs champion {champ_auc:.3f} -> {'PASS' if gate else 'FAIL'}")

# 5. A simulated canary: 5% of traffic to the new version for 15 minutes; roll back automatically if it is worse
def canary(name, error_rate, p95_ms, minutes=15, share=0.05, rpm=6000, seed=0):
    rng = np.random.default_rng(seed)
    base_err, base_p95 = 0.002, 140
    for m in range(1, minutes + 1):
        n = int(rpm * share)
        errs = rng.binomial(n, error_rate) / n
        lat = p95_ms * rng.uniform(0.95, 1.05)
        if m >= 2 and (errs > base_err * 3 + 0.005 or lat > base_p95 * 1.5):
            return f"{name}: ROLLED BACK at minute {m} (errors {errs:.1%}, p95 {lat:.0f} ms); {int(n * m * errs)} requests affected"
    return f"{name}: healthy for {minutes} minutes -> promote to 25%, 50%, 100%"

print("\\n" + canary("v2 build 141 (missing feature column)", error_rate=0.08, p95_ms=150))
print(canary("v2 build 142", error_rate=0.002, p95_ms=145, seed=1))
REGISTRY["aliases"]["champion"] = REGISTRY["aliases"].pop("challenger")
print("aliases now:", REGISTRY["aliases"], "| rollback = point 'champion' back to v1 in one step")
`;

const L2 = `# ---- Festival-sale readiness, level 2 (Colab): MLflow, DVC, a FastAPI service, Docker and Kubernetes files, CI gates, a prompt registry ----
# pip install mlflow dvc fastapi httpx pyyaml   (already in this notebook's first cell)
import logging, os, re, subprocess, sys, tempfile, textwrap, warnings
os.environ["MLFLOW_DISABLE_AGENT_HINT"] = "1"
logging.getLogger("mlflow").setLevel(logging.ERROR); warnings.filterwarnings("ignore")
import numpy as np, pandas as pd, yaml, mlflow
from mlflow import MlflowClient
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score

WORK = tempfile.mkdtemp()
def sh(cmd, cwd=WORK):
    r = subprocess.run(cmd, shell=True, cwd=cwd, capture_output=True, text=True)
    if r.returncode:
        raise RuntimeError(r.stderr[-400:])
    return r.stdout.strip()

# 1. Data versioning with DVC: Git keeps a small pointer file, DVC keeps the data
print("== 1. DVC")
sh("git init -q -b main && git config user.email meena@shopsense.example && git config user.name Meena && dvc init -q && git commit -qm 'init dvc'")
os.makedirs(f"{WORK}/data", exist_ok=True)
X, y, cat = make_orders(6000, seed=0)
pd.DataFrame(X, columns=FEATURES).assign(returned=y).to_csv(f"{WORK}/data/orders.csv", index=False)
sh("dvc add -q data/orders.csv && git add data/orders.csv.dvc data/.gitignore && git commit -qm 'orders: October'")
Xs, ys, _ = make_orders(6000, seed=7, footwear_share=0.4, shift=0.8)
pd.DataFrame(Xs, columns=FEATURES).assign(returned=ys).to_csv(f"{WORK}/data/orders.csv", index=False)
sh("dvc add -q data/orders.csv && git commit -qam 'orders: sale weeks'")
print("commits:", sh("git log --format=%s").splitlines()[:2])
print("pointer file:", sh("git show HEAD:data/orders.csv.dvc").split("md5: ")[1][:10], "...  (git checkout HEAD~1 && dvc checkout brings October back)")
print("each model records which data version it was trained on")

# 2. MLflow tracking and registry with champion and challenger aliases
print("\\n== 2. MLflow")
mlflow.set_tracking_uri(f"sqlite:///{WORK}/mlflow.db"); mlflow.set_experiment("return-risk")
client, NAME = MlflowClient(), "return-risk"
for label, (Xd, yd) in {"october": (X, y), "sale": (Xs, ys)}.items():
    with mlflow.start_run(run_name=f"logistic {label}"):
        m = LogisticRegression(max_iter=3000).fit(Xd[:4500], yd[:4500])
        mlflow.log_params({"C": 1.0, "data_version": label})
        mlflow.set_tag("data_commit", "october" if label == "october" else "sale")
        mlflow.log_metric("val_auc_sale", roc_auc_score(ys[4500:], m.predict_proba(Xs[4500:])[:, 1]))
        mlflow.sklearn.log_model(m, name="model", registered_model_name=NAME)
client.set_registered_model_alias(NAME, "champion", "1")
client.set_registered_model_alias(NAME, "challenger", "2")
for mv in sorted(client.search_model_versions(f"name='{NAME}'"), key=lambda v: int(v.version)):
    run = client.get_run(mv.run_id)
    print(f"v{mv.version}: data {run.data.params['data_version']:8} AUC on sale weeks {run.data.metrics['val_auc_sale']:.3f}")
print("aliases:", {a: client.get_model_version_by_alias(NAME, a).version for a in ("champion", "challenger")})

# 3. A FastAPI service that loads the champion by alias, with health and readiness checks
print("\\n== 3. FastAPI")
from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient
from pydantic import BaseModel, Field

STATE = {}
app = FastAPI(title="return-risk")

@app.on_event("startup")
def load():
    STATE["model"] = mlflow.sklearn.load_model(f"models:/{NAME}@champion")
    STATE["version"] = client.get_model_version_by_alias(NAME, "champion").version

class Order(BaseModel):
    features: list[float] = Field(min_length=len(FEATURES), max_length=len(FEATURES))

@app.get("/health")
def health():
    return {"status": "alive"}

@app.get("/ready")
def ready():
    if "model" not in STATE:
        raise HTTPException(503, "model not loaded")
    return {"status": "ready", "model_version": STATE["version"]}

@app.post("/v1/predict")
def predict(o: Order):
    risk = float(STATE["model"].predict_proba(np.array([o.features]))[0, 1])
    return {"return_risk": round(risk, 3), "model_version": STATE["version"]}

with TestClient(app) as c:
    print(c.get("/ready").json(), c.post("/v1/predict", json={"features": Xs[0].tolist()}).json())
    print("bad input ->", c.post("/v1/predict", json={"features": [1, 2]}).status_code)

# 4. Dockerfile and Kubernetes manifests, generated and checked (run them for real in Codespaces or on a cluster)
print("\\n== 4. Docker and Kubernetes")
DOCKERFILE = textwrap.dedent("""\\
    FROM python:3.12-slim AS build
    COPY requirements.lock .
    RUN pip wheel --no-cache-dir -r requirements.lock -w /wheels
    FROM python:3.12-slim
    WORKDIR /app
    COPY --from=build /wheels /wheels
    RUN pip install --no-cache-dir /wheels/* && rm -rf /wheels
    COPY app/ ./app
    RUN useradd --create-home --uid 10001 appuser
    USER appuser
    EXPOSE 8000
    CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
""")
APP = "return-risk"
k8s = [
    {"apiVersion": "apps/v1", "kind": "Deployment", "metadata": {"name": APP}, "spec": {"replicas": 4, "selector": {"matchLabels": {"app": APP}},
     "strategy": {"rollingUpdate": {"maxUnavailable": 0, "maxSurge": 1}}, "template": {"metadata": {"labels": {"app": APP}}, "spec": {"containers": [{
        "name": APP, "image": "registry.shopsense.example/return-risk:git-8be0d14", "ports": [{"containerPort": 8000}],
        "env": [{"name": "MODEL_URI", "value": "models:/return-risk@champion"}],
        "resources": {"requests": {"cpu": "500m", "memory": "512Mi"}, "limits": {"memory": "1Gi"}},
        "readinessProbe": {"httpGet": {"path": "/ready", "port": 8000}}, "livenessProbe": {"httpGet": {"path": "/health", "port": 8000}}}]}}}},
    {"apiVersion": "autoscaling/v2", "kind": "HorizontalPodAutoscaler", "metadata": {"name": APP}, "spec": {
        "scaleTargetRef": {"apiVersion": "apps/v1", "kind": "Deployment", "name": APP}, "minReplicas": 4, "maxReplicas": 30,
        "metrics": [{"type": "Resource", "resource": {"name": "cpu", "target": {"type": "Utilization", "averageUtilization": 60}}}]}},
]
c0 = k8s[0]["spec"]["template"]["spec"]["containers"][0]
checks = {
    "Dockerfile: multi-stage": DOCKERFILE.count("FROM ") >= 2, "Dockerfile: non-root user": bool(re.search(r"^USER (?!root)", DOCKERFILE, re.M)),
    "Dockerfile: no secrets": not re.search(r"(KEY|TOKEN|PASSWORD)=", DOCKERFILE),
    "k8s: image pinned to a commit": not c0["image"].endswith(":latest"), "k8s: readiness and liveness probes": "readinessProbe" in c0 and "livenessProbe" in c0,
    "k8s: resource requests": "requests" in c0["resources"], "k8s: zero-downtime rollout": k8s[0]["spec"]["strategy"]["rollingUpdate"]["maxUnavailable"] == 0,
    "k8s: pre-warmed autoscaler minimum >= 4 for the sale": k8s[1]["spec"]["minReplicas"] >= 4,
}
for k, ok in checks.items():
    print(f"{'PASS' if ok else 'FAIL'}  {k}")
open(f"{WORK}/Dockerfile", "w").write(DOCKERFILE); open(f"{WORK}/k8s.yaml", "w").write(yaml.safe_dump_all(k8s, sort_keys=False))

# 5. GitHub Actions CI with evaluation gates, and the gate script run locally
print("\\n== 5. CI gates")
WORKFLOW = {"name": "return-risk CI", "on": {"pull_request": None}, "jobs": {"gates": {"runs-on": "ubuntu-latest", "steps": [
    {"uses": "actions/checkout@v4"}, {"run": "pip install -r requirements.lock"}, {"run": "dvc pull data/orders.csv.dvc"},
    {"run": "pytest -q tests/"}, {"run": "python gate.py --min-auc 0.75 --beat-champion 0.01 --max-p95-ms 300"}]}}}
os.makedirs(f"{WORK}/.github/workflows", exist_ok=True)
open(f"{WORK}/.github/workflows/ci.yml", "w").write(yaml.safe_dump(WORKFLOW, sort_keys=False))

def gate(candidate, champion, Xg, yg, min_auc=0.75, beat=0.01, max_p95_ms=300):
    import time
    a_new = roc_auc_score(yg, candidate.predict_proba(Xg)[:, 1]); a_old = roc_auc_score(yg, champion.predict_proba(Xg)[:, 1])
    t = []
    for row in Xg[:300]:
        s = time.perf_counter(); candidate.predict_proba(row.reshape(1, -1)); t.append((time.perf_counter() - s) * 1000)
    results = {f"AUC >= {min_auc}": bool(a_new >= min_auc), f"beats champion by {beat}": bool(a_new >= a_old + beat), f"p95 < {max_p95_ms} ms": bool(np.percentile(t, 95) < max_p95_ms)}
    return results, round(a_new, 3), round(a_old, 3)

challenger = mlflow.sklearn.load_model(f"models:/{NAME}@challenger"); champion = mlflow.sklearn.load_model(f"models:/{NAME}@champion")
res, a_new, a_old = gate(challenger, champion, Xs[4500:], ys[4500:])
print(f"challenger {a_new} vs champion {a_old}:", res, "->", "merge allowed" if all(res.values()) else "blocked")
broken = LogisticRegression(max_iter=3000).fit(Xs[:4500][:, ::-1], ys[:4500])          # features in the wrong order
class Wrong:
    def predict_proba(self, Z): return broken.predict_proba(Z)
res, a_new, _ = gate(Wrong(), champion, Xs[4500:], ys[4500:])
print(f"a build with features in the wrong order (AUC {a_new}):", "merge allowed" if all(res.values()) else "blocked")
client.set_registered_model_alias(NAME, "champion", "2"); print("after the gate and canary pass: champion -> v2")

# 6. Prompt registry for the Phase 8 order agent: versions, an alias, and a quality-and-cost gate
print("\\n== 6. Prompt registry")
for text, msg in [("You are ShopSense's order agent. Use tools. Ask before refunds over Rs 1000. Reply in 2 sentences. Request: {{request}}", "v1"),
                  ("You are ShopSense's order agent. Use tools. Ask before refunds over Rs 1000. Explain every policy in detail and list all options. Request: {{request}}", "v2: more detailed")]:
    mlflow.genai.register_prompt(name="order-agent", template=text, commit_message=msg)
mlflow.genai.set_prompt_alias("order-agent", alias="production", version=1)

def stand_in_agent(prompt):                          # replace with the Phase 8 agent and a real model when you have a key
    reply = "Exchange started for SS-2210; pickup Monday."
    if "in detail" in prompt:
        reply += " Under our returns policy, silk can be exchanged within 7 days if unworn with tags; cotton within 30 days; refunds take 5-7 days." * 2
    return reply, len(prompt.split()) * 1.3 + len(reply.split()) * 1.3

costs = {}
for v in (1, 2):
    p = mlflow.genai.load_prompt(f"prompts:/order-agent/{v}")
    reply, tokens = stand_in_agent(p.format(request="Exchange SS-2210, colour does not match"))
    costs[v] = tokens / 1000 * 0.9 * 4               # illustrative Rs per 1,000 tokens, 4 turns per conversation
    correct = "SS-2210" in reply
    ok = correct and costs[v] <= 1.0 and costs[v] <= costs[1] * 1.5
    print(f"v{v}: correct {correct}, ~Rs {costs[v]:.2f} per conversation ({costs[v] / costs[1]:.1f}x production) -> "
          f"{'can be production' if ok else 'blocked: same quality at more than 1.5x the cost'}")
print("serving:", mlflow.genai.load_prompt("prompts:/order-agent@production").version, "(the alias stays on v1)")
`;

const L3 = `# ---- Festival-sale readiness, level 3 (Colab): load test, autoscaling, SLOs, cache and router, drift-triggered retraining, incident drill ----
import asyncio, math, socket, threading, time, concurrent.futures
from collections import Counter
import numpy as np, httpx, uvicorn
from fastapi import FastAPI
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score

rng = np.random.default_rng(9)

# 1. Load test a real service: find what one process sustains before p95 passes 300 ms
print("== 1. Load test")
app = FastAPI()
@app.get("/v1/recommendations")
async def recs(user: str):
    await asyncio.sleep(0.03)                                    # stands in for 30 ms of feature lookup and ranking
    return {"items": ["SKU-101", "SKU-118", "SKU-330"]}

s = socket.socket(); s.bind(("127.0.0.1", 0)); port = s.getsockname()[1]; s.close()
server = uvicorn.Server(uvicorn.Config(app, host="127.0.0.1", port=port, log_level="error"))
threading.Thread(target=server.run, daemon=True).start()
while not server.started:
    time.sleep(0.05)

async def stage(users, seconds=2.5):
    lat = []
    async with httpx.AsyncClient(base_url=f"http://127.0.0.1:{port}", timeout=3) as c:
        async def user(i):
            end = time.perf_counter() + seconds
            while time.perf_counter() < end:
                t = time.perf_counter(); await c.get("/v1/recommendations", params={"user": f"u{i}"}); lat.append((time.perf_counter() - t) * 1000)
        await asyncio.gather(*[user(i) for i in range(users)])
    return len(lat) / seconds, np.percentile(lat, 95)

def run(coro):
    with concurrent.futures.ThreadPoolExecutor(1) as pool:
        return pool.submit(asyncio.run, coro).result()

for users in (10, 40, 120):
    rps, p95 = run(stage(users))
    print(f"  {users:3} users: {rps:5.0f} req/s, p95 {p95:4.0f} ms {'ok' if p95 < 300 else 'over target'}")
server.should_exit = True
PER_POD = 150     # the real pod also fetches features and ranks; 150 req/s is what the staging load test sustained per pod
print(f"planning: {PER_POD} req/s per pod at <= 60% busy -> peak 2,400 req/s needs {math.ceil(2400 / (PER_POD * 0.6))} pods")

# 2. Autoscaling simulation through the sale's first hour: CPU-based vs queue-based, with a pre-warmed minimum
print("\\n== 2. Autoscaling")
minutes = np.arange(60)
traffic = 500 + 1900 / (1 + np.exp(-(minutes - 8) / 1.5))      # 500 -> 2,400 req/s within ~15 minutes at 8 pm
def simulate(policy, minimum, delay):
    decisions, backlog, over, pod_minutes, worst = [minimum] * delay, 0.0, 0, 0, 0.0
    for m, rps in enumerate(traffic):
        pods = max(minimum, decisions[m])                       # a decision takes \`delay\` minutes to become running pods
        cap = pods * PER_POD
        backlog = max(0.0, backlog + (rps - cap) * 60)          # requests waiting
        p95 = 0.08 + backlog / cap + (0.12 if rps / cap > 0.85 else 0)
        over += p95 > 0.3; worst = max(worst, p95); pod_minutes += pods
        load = rps if policy == "cpu" else rps + backlog / 120  # queue-based scaling also counts the backlog to drain
        decisions.append(max(minimum, min(40, math.ceil(load / (PER_POD * 0.6)))))
    return over, worst, pod_minutes
for name, policy, minimum in [("CPU-based, min 4", "cpu", 4), ("queue-based, min 4", "queue", 4), ("queue-based, pre-warmed min 18", "queue", 18)]:
    over, worst, pm = simulate(policy, minimum, delay=3)
    print(f"  {name:31} minutes over 300 ms: {over:2}   worst p95 {worst:5.1f} s   cost {pm} pod-minutes")
print("  pre-warming before 8 pm costs a little more and keeps the first minutes of the sale fast")

# 3. SLOs and the error budget over the sale weekend
print("\\n== 3. SLO dashboard")
mins = 3 * 24 * 60
req = rng.poisson(60000, mins)
err = rng.binomial(req, 0.0006)
err[2000:2004] = rng.binomial(req[2000:2004], 0.08)            # the bad deploy caught by the canary in 4 minutes
avail = 1 - err.sum() / req.sum()
budget = 0.001 * req.sum()
print(f"  availability {avail:.4%} (target 99.9%), error budget used {err.sum() / budget:.0%}")
print(f"  the 4-minute bad deploy alone used {err[2000:2004].sum() / budget:.0%} of the weekend's budget")

# 4. Assistant cost: semantic cache for policy questions, router for model size, Rs per conversation
print("\\n== 4. Cache and router")
def vec(t): return Counter(w.strip("?.,!").lower() for w in t.split())
def cos(a, b):
    d = sum(a[w] * b[w] for w in a); return d / (math.sqrt(sum(v * v for v in a.values())) * math.sqrt(sum(v * v for v in b.values())) or 1)
POLICY_QS = ["Can I exchange a silk saree?", "Is exchange possible for a silk saree?", "What is the cotton return window?", "How long do refunds take?", "Can I return a cotton kurta?"]
VOCAB = np.array([f"w{i}" for i in range(400)])
cache, hits, calls = [], 0, Counter()
PRICE = {"small": 0.04, "large": 0.40}                         # illustrative Rs per turn
for i in range(3000):
    kind = rng.choice(["policy", "track", "complaint"], p=[0.45, 0.45, 0.10])
    if kind == "policy":
        q = POLICY_QS[rng.integers(len(POLICY_QS))] if rng.random() < 0.7 else " ".join(rng.choice(VOCAB, 7))   # 30% are new questions
        v = vec(q)
        if cache and max(cos(v, e) for e in cache) >= 0.75:
            hits += 1; continue
        cache.append(v); calls["small"] += 1
    else:
        calls["large" if kind == "complaint" else "small"] += 1
conversations = 3000 / 3
routed = sum(PRICE[k] * n for k, n in calls.items()) / conversations
naive = 3000 * PRICE["large"] / conversations
print(f"  3,000 turns: {hits} cache hits, model calls {dict(calls)}")
print(f"  Rs {routed:.2f} per conversation vs Rs {naive:.2f} on the large model with no cache (target <= Rs 1)")

# 5. Drift alert -> retrain into the registry -> data checks and gates -> a person approves before serving
print("\\n== 5. Drift-triggered retraining")
Xr, yr, _ = make_orders(5000, seed=0)
champion = LogisticRegression(max_iter=3000).fit(Xr, yr)
def validate(X, y):
    problems = []
    if np.mean(X[:, 0] <= 0) > 0.01: problems.append("prices <= 0")
    if not 0.15 < y.mean() < 0.6: problems.append(f"return rate {y.mean():.0%} outside 15-60%")
    if np.isnan(X).any(): problems.append("missing values")
    return problems
for label, broken in [("sale-week feed", False), ("broken catalogue feed", True)]:
    Xn, yn, _ = make_orders(5000, seed=12, footwear_share=0.4, shift=0.8)
    if broken:
        Xn[: 2500, 0] = 0; yn[:] = 0                            # prices zeroed and every label "not returned"
    issues = validate(Xn, yn)
    if issues:
        print(f"  {label}: retraining stopped by data checks: {issues}")
        continue
    cand = LogisticRegression(max_iter=3000).fit(Xn[:4000], yn[:4000])
    new, old = roc_auc_score(yn[4000:], cand.predict_proba(Xn[4000:])[:, 1]), roc_auc_score(yn[4000:], champion.predict_proba(Xn[4000:])[:, 1])
    print(f"  {label}: candidate AUC {new:.3f} vs champion {old:.3f} -> registered as challenger; waiting for approval, then a 5% canary")

# 6. Incident drill: a GPU node serving the assistant is lost during the peak
print("\\n== 6. Incident drill")
nodes, per_node, demand = 4, 30, 95                             # concurrent conversations
timeline = []
for minute in range(0, 16):
    up = nodes - (1 if minute >= 3 else 0) + (1 if minute >= 11 else 0)
    cap = up * per_node
    fallback = minute >= 4 and cap < demand                     # route overflow to a hosted model API
    served = demand if fallback or cap >= demand else cap
    timeline.append((minute, up, served / demand))
for m, up, share in timeline:
    if m in (2, 3, 4, 11):
        print(f"  21:{m:02} nodes {up}, conversations served {share:.0%}")
print('''  postmortem (blameless):
    impact: 1 minute with 5% of assistant conversations queued; no data lost
    detection: node-not-ready alert at 21:03; fallback to the hosted API at 21:04 (runbook step 2)
    cause: spot GPU instance reclaimed by the cloud provider
    actions: keep 1 on-demand GPU node spare during sales (David); alert on queue length, not only node count (Arjun)''')
`;

// ---------- stress-lab model (illustrative figures) ----------
const pct1 = (x) => `${x.toFixed(2)}%`;
function outcome(on, guarded) {
  let avail, rec, asst, err, cost, rollback, found, notes = [];
  if (!guarded) {                                   // first platform: files on Slack, manual deploys to everyone, fixed pods, no monitoring
    avail = 99.9; rec = 160; asst = 6; err = 0.1; cost = 1.1; rollback = 30; found = 'nothing to find';
    notes.push('models copied by hand to 8 fixed pods; deploys go to everyone; no drift or cost monitoring');
    if (on.spike) { avail -= 1.7; rec = 2400; asst = 22; err += 6; notes.push('5× traffic: 8 pods saturate and requests queue for seconds'); }
    if (on.gpu) { avail -= 0.3; asst = Math.max(asst, 40); err += 1.5; notes.push('a GPU node is lost and the assistant queue grows with no fallback'); }
    if (on.drift) { found = 'drift after 9 days (complaints)'; notes.push('recommendations stay stale after the catalogue change until shoppers complain'); }
    if (on.deploy) { avail -= 0.6; err += 3; rollback = 45; notes.push('a build with a missing feature reaches everyone; rollback is a manual hunt for the old file'); }
    if (on.provider) { avail -= 0.4; asst = Math.max(asst, 60); err += 2; notes.push('the LLM provider times out and every assistant chat waits'); }
    if (on.cost) { cost *= 2; found = (found === 'nothing to find' ? '' : found + '; ') + 'cost on the monthly bill'; notes.push('a prompt edited in production doubles tokens; nobody notices for weeks'); }
  } else {                                          // L2/L3 platform: registry, CI gates, canary, queue autoscaling, cache and router, SLO, drift and cost alerts
    avail = 99.97; rec = 170; asst = 5.5; err = 0.08; cost = 0.7; rollback = 4; found = 'alerts ready';
    notes.push('registry and CI gates, 5% canary with auto rollback, pre-warmed queue autoscaling, cache and router, SLO, drift and cost alerts');
    if (on.spike) { rec = 230; asst = 7.2; err += 0.07; cost += 0.05; notes.push('pre-warmed minimum and queue-based scaling absorb 5× traffic'); }
    if (on.gpu) { asst = Math.max(asst, 7.8); err += 0.1; cost += 0.15; notes.push('overflow goes to a hosted model API within a minute; a spare node joins'); }
    if (on.drift) { found = 'drift in 1 day (alert)'; notes.push('PSI alert on discount and category mix; retraining runs into the registry and waits for approval'); }
    if (on.deploy) { err += 0.02; notes.push('the canary sees errors on 5% of traffic and rolls back in 4 minutes'); }
    if (on.provider) { asst = Math.max(asst, 6.5); err += 0.2; cost += 0.1; notes.push('circuit breaker switches to a second provider and the small model'); }
    if (on.cost) { cost += 0.02; found = (found === 'alerts ready' ? '' : found + '; ') + 'cost within 1 hour (alert)'; notes.push('cost-per-chat alert fires within an hour; the prompt alias moves back'); }
  }
  return { avail: Math.max(0, avail), rec, asst, err, cost, rollback, found, status: notes.join('; ') + '.' };
}

function stressScene(on, guarded) {
  const r = outcome(on, guarded);
  const down = r.avail < 99.9, slow = r.rec >= 300, aslow = r.asst >= 8, dear = r.cost > 1, bad = r.err >= 0.5;
  const s = {
    zone: Z(guarded ? 'platform with L2/L3 guards' : 'first platform', 6.4, 1.8, 16.0, 8.4, { c: guarded ? 'teal' : 'slate' }),
    src: Cy('shoppers', 0, 1.6, { c: 'violet', r: 0.6, h: 0.9, fs: 10, sub: on.spike ? '5× traffic' : 'sale night' }),
    sp: on.spike ? Tl('5×\ntraffic', 0, -2.4, { top: 1, c: 'coral', w: 1.8, d: 1.4, fs: 10 }) : null,
    gp: on.gpu ? Tl('GPU node\nlost', 2.4, -2.4, { top: 1, c: 'coral', w: 1.8, d: 1.4, fs: 10 }) : null,
    dr: on.drift ? Tl('catalogue\nchanged', 4.8, -2.4, { top: 1, c: 'coral', w: 1.8, d: 1.4, fs: 10 }) : null,
    bd: on.deploy ? Tl('bad\ndeploy', 7.2, -2.4, { top: 1, c: 'coral', w: 1.8, d: 1.4, fs: 10 }) : null,
    pv: on.provider ? Tl('LLM API\ndown', 9.6, -2.4, { top: 1, c: 'coral', w: 1.8, d: 1.4, fs: 10 }) : null,
    cs: on.cost ? Tl('prompt\ncost ×2', 12.0, -2.4, { top: 1, c: 'coral', w: 1.8, d: 1.4, fs: 10 }) : null,
    rel: B(guarded ? 'registry,\ngates, canary' : 'files,\nmanual deploy', 3.2, 1.6, { c: guarded ? 'teal' : 'slate', w: 2.0, d: 1.6, h: 0.6, fs: 10 }),
    pods: B(guarded ? 'autoscaled\npods + cache' : '8 fixed\npods', 6.4, 1.6, { c: down || slow || aslow ? 'coral' : 'blue', w: 2.0, d: 1.6, h: 1.0, fs: 10 }),
    mon: B(guarded ? 'SLO, drift,\ncost alerts' : 'no\nmonitoring', 9.6, 1.6, { c: guarded ? 'teal' : 'slate', w: 1.9, d: 1.4, h: 0.6, fs: 10 }),
    av: Tl(`available\n${pct1(r.avail)}`, 12.8, 0.2, { top: 1, c: down ? 'coral' : 'green', w: 2.4, d: 1.6, fs: 10 }),
    er: Tl(`errors\n${r.err.toFixed(2)}%`, 12.8, 2.8, { top: 1, c: bad ? 'coral' : 'green', w: 2.2, d: 1.6, fs: 10 }),
    lt: Tl(`recs p95\n${Math.round(r.rec)} ms`, 6.4, 4.8, { top: 1, c: slow ? 'coral' : 'green', w: 2.2, d: 1.6, fs: 10 }),
    co: Tl(`₹${r.cost.toFixed(2)}\nper chat`, 9.6, 4.8, { top: 1, c: dear ? 'coral' : 'green', w: 2.2, d: 1.6, fs: 10 }),
  };
  const l = {
    a: L('src', 'rel', { flow: 1 }), b: L('rel', 'pods', { flow: 1 }), c: L('pods', 'mon', { flow: 1 }),
    d: L('mon', 'av', { flow: 1, c: down ? 'coral' : 'green' }), e: L('mon', 'er', { flow: 1, c: bad ? 'coral' : 'green' }),
    f: L('pods', 'lt', { dash: 1, c: 'muted' }), g: L('pods', 'co', { dash: 1, c: 'muted' }),
  };
  return { s, l };
}

// ---------- system design sandbox: autoscaling, release strategy, cache and model routing ----------
const AUTO = {
  off: { name: 'fixed 8 pods', avail: 98.6, rec: 2400, err: 4.0, asst: 6 },
  cpu: { name: 'CPU autoscaling', avail: 99.85, rec: 420, err: 0.6, asst: 1.5 },
  queue: { name: 'queue autoscaling', avail: 99.96, rec: 180, err: 0.2, asst: 0 },
};
const RELEASE = {
  all: { name: 'all at once', avail: 0.15, err: 0.4, rollback: 25 },
  canary: { name: 'canary 5%', avail: 0.005, err: 0.01, rollback: 4 },
  bluegreen: { name: 'blue-green', avail: 0.02, err: 0.08, rollback: 2 },
};
const CACHE = { off: { mult: 1, asst: 1.5, rec: 60 }, exact: { mult: 0.8, asst: 0.8, rec: 20 }, semantic: { mult: 0.6, asst: 0, rec: 20 } };
const ROUTE = { large: { cost: 1.6, asst: 7.5, success: 0.93 }, small: { cost: 0.25, asst: 4.0, success: 0.84 }, routed: { cost: 0.45, asst: 5.5, success: 0.91 } };
function sandboxCompute(v) {
  const a = AUTO[v.autoscale], r = RELEASE[v.release], c = CACHE[v.cache], m = ROUTE[v.route];
  const avail = a.avail - r.avail, rec = a.rec + c.rec, err = a.err + r.err, asst = m.asst + c.asst + a.asst;
  const cost = m.cost * c.mult, rollback = r.rollback, success = m.success;
  const down = avail < 99.9, slow = rec >= 300, aslow = asst >= 8, bad = err >= 0.5, dear = cost > 1, late = rollback >= 5, weak = success < 0.9;
  const ok = !down && !slow && !aslow && !bad && !dear && !late && !weak;
  let verdict;
  if (v.autoscale === 'off') verdict = 'Eight fixed pods cannot serve 5× traffic: requests queue, recommendations take seconds and availability falls to about 98.5%. Turn on autoscaling.';
  else if (v.autoscale === 'cpu' && (slow || bad || down)) verdict = `CPU-based scaling reacts after pods are already busy, and new nodes take minutes: p95 ${rec} ms and ${err.toFixed(2)}% errors in the first minutes of the sale. Scale on queue length from a pre-warmed minimum.`;
  else if (late || (v.release === 'all' && (down || bad))) verdict = `Releasing to everyone at once means a bad build hits every shopper, and finding the old version takes about ${rollback} minutes. Use a canary or blue-green release with automatic rollback.`;
  else if (weak) verdict = `The small model alone completes only ${Math.round(success * 100)}% of assistant tasks (target 90%). Route hard requests to the large model.`;
  else if (dear) verdict = `About ₹${cost.toFixed(2)} per conversation, over ₹1: ${v.route === 'large' ? 'every turn uses the large model' : 'too few repeated questions are cached'}. Route routine turns to the small model or cache policy answers.`;
  else if (aslow) verdict = `Assistant p95 is about ${asst.toFixed(1)} s, over 8 s: ${v.cache === 'off' ? 'no cache, so every policy question waits for the model' : 'the large model is slow under sale load'}. Add a cache or route routine turns.`;
  else if (bad || down) verdict = `Errors ${err.toFixed(2)}% and availability ${pct1(avail)}: add a safer release strategy.`;
  else verdict = `availability ${pct1(avail)}, recs p95 ${rec} ms, assistant p95 ${asst.toFixed(1)} s, errors ${err.toFixed(2)}%, ₹${cost.toFixed(2)} per chat, rollback ${rollback} min. Meets every target${v.release === 'bluegreen' ? ' (blue-green needs double capacity during each switch)' : ''}${v.cache === 'semantic' ? '; test the semantic threshold and never cache personal answers' : ''}.`;
  const rows = [
    ['Availability during the sale', pct1(avail), 'at least 99.9%', down],
    ['Recommendations p95', `${rec} ms`, 'under 300 ms', slow],
    ['Assistant p95', `${asst.toFixed(1)} s`, 'under 8 s', aslow],
    ['Error rate', `${err.toFixed(2)}%`, 'under 0.5%', bad],
    ['LLM cost per conversation', `₹${cost.toFixed(2)}`, 'at most ₹1', dear],
    ['Bad deploy rolled back in', `${rollback} min`, 'under 5 minutes', late],
    ['Assistant task success', `${Math.round(success * 100)}%`, 'at least 90%', weak],
  ];
  const s = {
    zone: Z(`${a.name} · ${r.name} · cache ${v.cache} · ${v.route}`, 5.0, 2.6, 13.4, 8.2, { c: ok ? 'teal' : 'slate' }),
    q: Cy('5× traffic', -0.4, 2.6, { c: 'violet', r: 0.6, h: 0.9, fs: 10 }),
    rl: Tl(r.name.replace(' ', '\n'), 2.6, 0.6, { top: 1, c: late ? 'coral' : 'green', w: 2.2, d: 1.4, fs: 10 }),
    p: B(v.autoscale === 'off' ? '8 pods' : `pods\n${v.autoscale}`, 2.8, 3.4, { c: down || slow ? 'coral' : 'blue', w: 2.0, d: 1.6, h: v.autoscale === 'off' ? 0.6 : 1.2, fs: 10 }),
    c: B(v.cache === 'off' ? 'no cache' : `${v.cache}\ncache`, 6.0, 3.4, { c: aslow ? 'coral' : 'green', w: 1.8, d: 1.4, h: 0.6, fs: 10 }),
    m: B(v.route, 8.8, 3.4, { c: dear || weak ? 'coral' : 'violet', w: 1.8, d: 1.4, h: 0.8, fs: 10 }),
    r: Tl(`${pct1(avail)} ·\n₹${cost.toFixed(2)}`, 11.4, 2.0, { top: 1, c: ok ? 'green' : 'coral', w: 2.4, d: 1.6, fs: 10 }),
  };
  const l = { a: L('q', 'p', { flow: 1 }), b: L('rl', 'p', { dash: 1, c: late ? 'coral' : 'green' }), c: L('p', 'c', { flow: 1 }), d: L('c', 'm', { flow: 1 }), e: L('m', 'r', { flow: 1 }) };
  return { ok, verdict, rows, scene: { s, l } };
}

export default {
  id: 'p9-project', phase: 9, phaseName: 'MLOps and LLMOps',
  title: 'Project: Production Platform and Festival-Sale Readiness',
  sub: 'Get ShopSense ready for the Diwali sale: version every model, prompt and dataset, gate and canary every release, scale for five times the traffic, watch SLOs, drift and cost, and rehearse the failures before they happen.',
  time: '22–28 hours across three levels',
  outcomes: ['A hand-built tracker and registry, a drift check on sale-week data, a retrained challenger behind a gate, and a simulated canary that rolls back a bad build', 'A real stack: DVC data versions, MLflow tracking and registry with aliases, a FastAPI service with health checks, checked Dockerfile and Kubernetes files, CI evaluation gates and a prompt registry for the Phase 8 agent', 'Sale readiness: a load test, an autoscaling plan, an SLO and error-budget report, a cache and router within ₹1 per chat, drift-triggered retraining with data checks and approval, and an incident drill with a postmortem'],
  brief: {
    goal: 'Run return risk, recommendations and the order assistant through the Diwali sale at five times normal traffic, with no outage, fast rollbacks and the LLM bill under control.',
    users: [['Priya, shopper', 'Wants festive recommendations that load instantly and an assistant that answers in seconds, even at 8 pm on sale day.'], ['Arjun, operations', 'Promised 99.9% availability. Needs SLO dashboards, alerts that mean something and a rehearsed plan for failures.'], ['David and Meena, platform and data science', 'Need to know which model and data are running, ship changes safely, and retrain when the world moves without shipping a broken model.'], ['Kavya, customer impact', 'Needs prompt changes reviewed, cost per conversation watched, and governance checks before anything reaches customers.']],
    data: 'Synthetic ShopSense orders (October and sale weeks with drift), the return-risk model, simulated traffic for the sale, and the Phase 8 order agent’s prompts. Browser code is self-contained; Colab code installs MLflow, DVC, FastAPI and httpx. Docker and Kubernetes files are generated and checked; run them for real in GitHub Codespaces, Docker Desktop or a kind cluster.',
    metric: 'Availability, recommendations p95, assistant p95, error rate, LLM cost per conversation, time to roll back a bad deploy, time to detect drift and cost spikes, and assistant task success from the Phase 8 suite.',
    nfr: ['Every model, prompt and dataset is versioned, and every deployment records which versions it runs.', 'Every release passes CI gates for quality, latency and cost, then a canary with automatic rollback.', 'Availability at least 99.9% during the sale, recommendations p95 under 300 ms, assistant p95 under 8 s, errors under 0.5%, at most ₹1 per conversation, rollback under 5 minutes.', 'Retraining never serves customers without data checks, gates and a person’s approval.'],
    deliverables: ['Repository with README, architecture diagram and runbooks', 'DVC-tracked data and MLflow experiments with a registry and aliases', 'FastAPI service, Dockerfile, Kubernetes Deployment, Service and autoscaler', 'GitHub Actions workflow with evaluation, latency and cost gates', 'Prompt registry with versions, aliases and an evaluation per version', 'Load-test report, capacity plan, SLO and error-budget dashboard', 'Drift report with retraining policy; incident drill and postmortem; governance checklist'],
    uses: ['Bridge O terminal, Git, servers, config and containers', 'P9.01–P9.05 lifecycle, reproducibility, tracking, data versions and the registry', 'P9.06–P9.12 services, Docker, Kubernetes, serving, CI/CD and releases', 'P9.13–P9.17 monitoring, drift, LLMOps, load and cost', 'P9.18–P9.20 reliability, security and governance', 'Phase 8 project as the assistant being operated'],
  },
  studio: [
    { h: 'Empathise and define', p: 'Read the three interview snippets. What problem do they describe?', quotes: [['Arjun, operations', 'The load test fell over at three times normal traffic, two days before the sale.'], ['David, platform', 'Models arrive as files on Slack. I cannot tell which one is running.'], ['Kavya, customer impact', 'Someone changed the assistant’s prompt in production and the bill doubled.']], out: '<b>Output:</b> a problem statement: “Make every model and prompt change traceable, tested and reversible, and keep the services fast, available and affordable at five times normal traffic.”' },
    { h: 'Ideate and frame', p: 'Compare three approaches before choosing one.', choice: { q: 'Which approach should you start with?', opts: [['Buy the biggest servers and freeze all changes until the sale ends', 'Expensive, and it fixes neither stale recommendations nor the next prompt edit; the platform problems return after the freeze.'], ['Version and track first (data, models, prompts); then gates and canaries; then load tests, autoscaling and caching; then SLO, drift and cost alerts, each fixing a measured failure', 'Correct. Each layer answers a failure the load test, the drift report or the bill showed, and the drills prove it works.'], ['Adopt a full managed MLOps platform before understanding the workflow', 'Tools help, but without clear versions, gates and targets the team only moves the same chaos to a new console.']], a: 1 } },
    { h: 'Construction', p: 'Write tests first: the service refuses traffic until the model loads; a candidate worse than the champion fails CI; a prompt version above the cost budget cannot get the production alias; a broken data batch stops retraining; the canary rolls back on high errors.', out: '<b>Output:</b> tests such as <code>test_ready_after_load</code>, <code>test_gate_blocks_worse_model</code>, <code>test_prompt_cost_gate</code>, <code>test_bad_batch_stops_retrain</code> and <code>test_canary_rolls_back</code> passing.' },
    { h: 'Validate', p: 'Run the six stress scenarios in the stress lab and the matching drills against your stack. Tune autoscaling, release strategy, cache and routing in the sandbox.', out: '<b>Output:</b> a readiness report with availability, latency, errors, cost and rollback time for each scenario, and sandbox settings that meet every target.' },
    { h: 'Retrospective', p: 'Record the release strategy, autoscaler minimum and signal, cache and routing settings, SLOs and alert thresholds, the retraining policy and what each runbook covers.', out: '<b>Output:</b> decision-log entries for each choice, with evidence from the load test, the drift report and the drills.' },
  ],
  decision: {
    when: 'Before the sale starts',
    q: 'Drift alerts fire during the sale. Should the platform retrain and deploy automatically, or wait for a person to approve?',
    opts: [
      ['Retrain and deploy automatically as soon as drift appears', 'Fast, but drift can come from a broken feed: the platform would learn from bad data and ship a worse model at the busiest moment.', 'bad'],
      ['Never retrain during the sale; wait until it is over', 'Safe from bad data, but recommendations stay stale for the whole sale while the catalogue keeps changing.', 'bad'],
      ['Retrain automatically into the registry, run data checks and gates, then a person approves a 5% canary with automatic rollback', 'Keeps up with the world, while data checks catch broken feeds, gates catch worse models, and a person decides when customers see the change.', 'good'],
    ],
  },
  levels: [
    {
      n: 'L1', h: 'Make it traceable', time: '5–7 hours',
      goal: 'Build a tracker and registry by hand, detect drift on sale-week data, retrain a challenger behind a gate and simulate a canary with rollback.',
      checks: ['Record code version, data hash, parameters and metrics for every run', 'Register the best run as champion with its lineage; serving reads the alias', 'Compute PSI per feature between training data and sale weeks; note concept drift', 'Retrain on recent labels and gate the challenger against the champion on the same rows', 'Simulate a 5% canary for a bad build and a good one; roll back by moving the alias'],
      code: { why: 'Starter: synthetic ShopSense orders, a small tracker and registry, PSI drift checks on sale weeks, a retrained challenger behind a gate, and a canary that rolls back a broken build. Runs in the browser.', src: `${DATA9}\n${L1}` },
      hint: 'The champion’s ranking barely changes on sale weeks, but its probabilities are 10 points too high. Watch calibration as well as AUC (P9.14).',
    },
    {
      n: 'L2', h: 'Make it shippable', time: '9–11 hours',
      goal: 'Replace the hand-built pieces with DVC, MLflow, a FastAPI service, Docker and Kubernetes files, CI gates and a prompt registry.',
      checks: ['Version October and sale-week data with DVC; record the data version on each run', 'Track runs in MLflow and register versions with champion and challenger aliases', 'Serve the champion from FastAPI with /health, /ready and input validation', 'Generate the Dockerfile and Kubernetes Deployment and autoscaler, and check them automatically', 'Write a GitHub Actions workflow and a gate script for AUC, beating the champion and latency', 'Register the Phase 8 agent’s prompts; block versions over the cost budget from the production alias'],
      code: { colab: true, why: 'Starter: DVC in a temporary Git repository, MLflow tracking and registry with aliases, a FastAPI service tested with TestClient, checked Docker and Kubernetes files, a CI workflow and gate that blocks a broken build, and an MLflow prompt registry with a cost gate.', src: `${DATA9}\n${L2}` },
      hint: 'Colab cannot run Docker or Kubernetes. Open the generated files in GitHub Codespaces or Docker Desktop to build and run them for real (P9.07–P9.08).',
    },
    {
      n: 'L3', h: 'Make it sale-ready', time: '8–10 hours',
      goal: 'Load-test, plan capacity and autoscaling, report SLOs and the error budget, cut assistant cost, retrain safely on drift, and run an incident drill.',
      checks: ['Ramp a real HTTP service and record throughput and p95 per stage; plan pods for the peak', 'Simulate the first hour of the sale with CPU- and queue-based autoscaling and a pre-warmed minimum', 'Compute availability and error-budget use for the sale weekend', 'Add a semantic cache and a router; measure cost per conversation against ₹1', 'Trigger retraining from drift with data checks; register the candidate and wait for approval', 'Drill a lost GPU node with fallback to a hosted model; write the postmortem'],
      code: { colab: true, why: 'Starter: a uvicorn load test with httpx, an autoscaling simulation through the sale’s first hour, an SLO and error-budget report, a cache and router cost model, drift-triggered retraining that a broken feed cannot pass, and a GPU-node drill with a postmortem.', src: `${DATA9}\n${L3}` },
      hint: 'Pre-warming costs a little more for an hour; a slow first ten minutes costs the sale. Size the minimum from the load test, not from average traffic (P9.08, P9.16).',
    },
  ],
  stressSub: 'Turn on the hard days and compare the first platform with the guarded one',
  stressCols: ['First platform', 'With L2/L3 guards'],
  stressDefault: { spike: true },
  stressRows(on) {
    const a = outcome(on, false), b = outcome(on, true);
    return [
      ['Availability', [pct1(a.avail), a.avail < 99.9], [pct1(b.avail), false, true]],
      ['Recommendations p95', [`${Math.round(a.rec)} ms`, a.rec >= 300], [`${Math.round(b.rec)} ms`, false, true]],
      ['Assistant p95', [`${a.asst.toFixed(1)} s`, a.asst >= 8], [`${b.asst.toFixed(1)} s`, false, true]],
      ['Error rate', [`${a.err.toFixed(2)}%`, a.err >= 0.5], [`${b.err.toFixed(2)}%`, false, true]],
      ['LLM cost per conversation', [`₹${a.cost.toFixed(2)}`, a.cost > 1], [`₹${b.cost.toFixed(2)}`, false, true]],
      ['Bad deploy rolled back in', [`${a.rollback} min`, a.rollback >= 5], [`${b.rollback} min`, false, true]],
      ['Drift or cost spike found', [a.found, a.found !== 'nothing to find'], [b.found, false, true]],
      ['What happened', [a.status, true], [b.status, false, true]],
    ];
  },
  stressScene,
  stress: [
    { id: 'spike', h: '5× traffic spike', p: 'The sale opens at 8 pm and traffic jumps to five times normal in fifteen minutes.' },
    { id: 'gpu', h: 'GPU node lost', p: 'A GPU node serving the assistant is reclaimed mid-sale.' },
    { id: 'drift', h: 'Catalogue change', p: 'The festive catalogue replaces half the products; inputs drift.' },
    { id: 'deploy', h: 'Bad deploy', p: 'A build with a missing feature column is released.' },
    { id: 'provider', h: 'LLM provider down', p: 'The model provider’s API times out for 20 minutes.' },
    { id: 'cost', h: 'Cost spike', p: 'A prompt edit doubles the tokens per conversation.' },
  ],
  sandbox: {
    sub: 'Tune the platform: ≥ 99.9% available, recs p95 < 300 ms, assistant p95 < 8 s, errors < 0.5%, ≤ ₹1 per chat, rollback < 5 min',
    aria: 'Platform design: autoscaling, release strategy, cache and model routing',
    howto: 'Pick one option in each box. The picture, verdict and table update. Find settings that meet every target. Figures are illustrative.',
    controls: [
      { id: 'autoscale', label: 'Autoscaling', def: 'cpu', opts: [['off', 'Off'], ['cpu', 'CPU'], ['queue', 'Queue length']], help: 'Off: 8 fixed pods. Queue length starts from a pre-warmed minimum (P9.08, P9.16).' },
      { id: 'release', label: 'Release strategy', def: 'all', opts: [['all', 'All at once'], ['canary', 'Canary'], ['bluegreen', 'Blue-green']], help: 'How a new version reaches customers (P9.12).' },
      { id: 'cache', label: 'Cache', def: 'off', opts: [['off', 'Off'], ['exact', 'Exact'], ['semantic', 'Semantic']], help: 'Reuse answers for repeated policy questions (P9.17).' },
      { id: 'route', label: 'Model routing', def: 'large', opts: [['large', 'Large'], ['small', 'Small'], ['routed', 'Routed']], help: 'Routed: small model for routine turns, large for hard ones (P9.17, P8.15).' },
    ],
    compute: sandboxCompute,
    frames: [{ autoscale: 'cpu', release: 'all', cache: 'off', route: 'large' }, { autoscale: 'queue', release: 'canary', cache: 'semantic', route: 'routed' }],
    note: 'Model: availability, recommendations p95 and errors from autoscaling (fixed 98.6%, 2,400 ms, 4%; CPU 99.85%, 420 ms, 0.6%; queue 99.96%, 180 ms, 0.2%), minus a bad deploy’s impact by release strategy (all at once −0.15 points and +0.4% errors, 25 min rollback; canary −0.005, +0.01%, 4 min; blue-green −0.02, +0.08%, 2 min); assistant p95 = model (large 7.5 s, small 4 s, routed 5.5 s) + cache (off +1.5 s, exact +0.8 s) + scaling delay (fixed +6 s, CPU +1.5 s); cost = model cost (₹1.60, ₹0.25, ₹0.45) × cache factor (1, 0.8, 0.6); task success from the Phase 8 suite.',
  },
  drills: [
    { h: 'Alert storm at 9 pm', p: 'A database hiccup fires 400 alerts in ten minutes. The on-call engineer cannot find the one that matters. What do you change?', a: 'Page only on customer-facing symptoms tied to SLOs (burn rate on availability and latency), group related alerts, send cause-level alerts (database, node) to dashboards and tickets, add runbook links to every page, and review alert noise after each incident.' },
    { h: 'Retraining learned from a broken feed', p: 'An automatic retraining job, triggered by drift, trained on a catalogue feed where prices were zero. The candidate nearly reached production. What should have stopped it?', a: 'Data validation before training (ranges, missing values, label rates per source), a gate comparing the candidate with the champion on trusted recent data, a registry step that requires approval, and a canary with automatic rollback. Add the broken feed as a test case and alert on the validation failure itself.' },
  ],
  review: [
    ['How do you know which model is in production and how to go back?', 'Every deployment loads a registry alias; each version records its code, data and metrics; rollback moves the alias back and the canary does it automatically on bad signals.'],
    ['How would you prepare an ML service for five times normal traffic?', 'Load-test to find capacity per pod, plan for the peak at about 60% utilisation, pre-warm the autoscaler minimum, scale on queue length, cache repeated work, test dependencies and rehearse failures.'],
    ['When should drift trigger retraining automatically?', 'Retraining can be automatic into the registry, but serving should wait for data checks, gates against the champion on trusted data, and an approved canary, because drift can also mean broken data.'],
  ],
  side: { h: 'Side lab: run it for real (2–3 hours)', p: 'Open the L2 files in GitHub Codespaces: build the Docker image, run it, and call /ready and /v1/predict. Then create a kind cluster, apply the Kubernetes manifests, and watch the autoscaler add pods while a Locust test ramps traffic.' },
  next: 'Phase 10 looks inside the agent harness itself: tools, context, memory files, durable state and feedback loops, ending with a supervised operations agent.',
};
