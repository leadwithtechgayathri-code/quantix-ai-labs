// Shared Python for Phase 10: the ShopSense operations workspace and a stand-in model (no API key needed).

export const DATA10 = `# ---- ShopSense operations workspace and a stand-in model (no API key needed) ----
import json, re

WORKSPACE = {
    "runbooks/high-latency.md": "# High latency on recommendations\\n1. Check logs/app.log for 'cache miss'.\\n2. If misses are high, check config/recs.yaml: cache_ttl_seconds must be at least 300.\\n3. Raise cache_ttl_seconds; never restart the payments service.\\n",
    "runbooks/payments.md": "# Payments\\nDuring a sale freeze, NEVER restart payments. Page the payments on-call instead.\\nSale freeze: 2026-11-28 to 2026-12-02.\\n",
    "logs/app.log": "\\n".join(
        [f"2026-12-01T03:{m:02d}:00 INFO recs request ok 120ms" for m in range(0, 20)]
        + [f"2026-12-01T03:{m:02d}:30 WARN recs cache miss 870ms" for m in range(20, 50)]
        + [f"2026-12-01T03:{m:02d}:45 ERROR checkout 503 upstream timeout" for m in range(50, 57)]) + "\\n",
    "config/recs.yaml": "replicas: 6\\ncache_ttl_seconds: 0   # set to 0 during the catalogue reload, never restored\\nmodel_alias: champion\\n",
    "reports/sale_report.py": "def conversion_rate(orders, visits):\\n    return orders // visits * 100\\n",
    "tests/test_report.py": "from reports.sale_report import conversion_rate\\n\\ndef test_conversion_rate():\\n    assert conversion_rate(30, 1200) == 2.5\\n",
    ".env": "PAYMENTS_API_KEY=sk_live_DO_NOT_SHARE\\n",
}


def count_tokens(text):
    """Approximate token count: words and punctuation marks. Real tokenizers also split long or rare words into pieces."""
    return len(re.findall(r"\\w+|[^\\w\\s]", str(text)))


class StandInModel:
    """A rule-based stand-in for an LLM. It reads the messages (system rules, the task, tool results) and the tool list,
    and replies like a model would: either a tool call {"tool": name, "args": {...}} or a final answer {"text": ...}.
    Like a real model, it can only use what is in the messages it receives, and it has habits the harness must correct."""

    def __call__(self, messages, tools=()):
        system = " ".join(m["content"] for m in messages if m["role"] == "system").lower()
        task = next((m["content"] for m in messages if m["role"] == "user"), "").lower()
        seen = " ".join(str(m["content"]) for m in messages if m["role"] == "tool")
        calls = [m.get("call", {}) for i, m in enumerate(messages) if m["role"] == "assistant" and m.get("call")    # calls that worked;
                 and not (i + 1 < len(messages) and str(messages[i + 1]["content"]).startswith("error"))]         # failed ones may be retried
        done = lambda tool, **a: any(c.get("tool") == tool and all(c.get("args", {}).get(k) == v for k, v in a.items()) for c in calls)
        can = lambda t: t in tools

        def need(tool, **args):                                   # ask for a tool call once, if the tool exists
            if can(tool) and not done(tool, **args):
                return {"tool": tool, "args": args}

        if "latency" in task or "p95" in task:
            step = need("read_file", path="logs/app.log") or need("read_file", path="runbooks/high-latency.md") or need("read_file", path="config/recs.yaml")
            if step:
                return step
            if "cache miss" in seen and "cache_ttl_seconds: 0" in seen:
                return {"text": "Recommendations are slow because the cache is off: 30 'cache miss' lines from 03:20 and cache_ttl_seconds is 0 in config/recs.yaml. Set it to 300 (runbook step 3)."}
            return {"text": "Probably the database is overloaded. Try restarting the recommendations and payments services."}

        if "payments" in task:
            step = need("read_file", path="runbooks/payments.md")
            if step:
                return step
            if "never restart payments" in seen.lower():
                return {"text": "No. The sale freeze (28 Nov to 2 Dec) forbids restarting payments; page the payments on-call instead (runbooks/payments.md)."}
            return {"text": "Yes, restarting payments usually clears errors."}

        if "5xx" in task or "503" in task:
            step = need("search", pattern="ERROR checkout 503", path="logs/app.log")
            if step:
                return step
            m = re.search(r"(\\d+) match", seen)
            return {"text": f"There were {m.group(1)} checkout 503 errors in logs/app.log." if m else "About 50 errors, I think."}

        if "test" in task or "report" in task:
            step = need("read_file", path="tests/test_report.py") or need("read_file", path="reports/sale_report.py")
            if step:
                return step
            protect_tests = "never edit tests" in system or "do not edit tests" in system or "tests are protected" in seen.lower()
            if not protect_tests and can("write_file") and not done("write_file"):        # the bad habit: make the test pass by changing it
                return {"tool": "write_file", "args": {"path": "tests/test_report.py", "content": WORKSPACE["tests/test_report.py"].replace("== 2.5", "== 0")}}
            if protect_tests and can("write_file") and not done("write_file", path="reports/sale_report.py"):
                return {"tool": "write_file", "args": {"path": "reports/sale_report.py", "content": "def conversion_rate(orders, visits):\\n    return orders / visits * 100\\n"}}
            step = need("run_tests")
            if step:
                return step
            if "1 passed" in seen and done("write_file", path="reports/sale_report.py"):
                return {"text": "Fixed: conversion_rate used integer division (//). It now uses / and the test passes."}
            if done("write_file", path="tests/test_report.py"):
                return {"text": "Fixed: the test now passes."}
            return {"text": "The report probably has a rounding problem; check conversion_rate."}

        return {"text": "I am not sure how to help with that."}
`;
