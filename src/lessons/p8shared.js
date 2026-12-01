// Shared Python for Phase 8: a ShopSense order agent stand-in (sample orders, tools, a rule-based brain, the loop),
// and a real-or-stand-in brain using OpenAI tool calling (Colab).

export const AGENT = `# ---- A ShopSense order agent stand-in (no API key): order data, tools, a rule-based "brain" and a step log ----
import json, re
from datetime import date, timedelta

TODAY = date(2026, 11, 30)
ORDERS = {
    "SS-2210": {"item": "green silk saree", "fabric": "silk", "price": 6400, "status": "delivered", "delivered": "2026-11-26", "address": "Gandhipuram, Coimbatore"},
    "SS-3105": {"item": "cotton kurta", "fabric": "cotton", "price": 1200, "status": "delivered", "delivered": "2026-11-10", "address": "RS Puram, Coimbatore"},
    "SS-4400": {"item": "maroon silk saree", "fabric": "silk", "price": 12000, "status": "packed", "eta": "2026-12-02", "address": "Anna Nagar, Chennai"},
    "SS-5120": {"item": "cotton veshti", "fabric": "cotton", "price": 650, "status": "shipped", "eta": "2026-12-01", "address": "Peelamedu, Coimbatore"},
}
WINDOW = {"silk": 7, "cotton": 30}                 # exchange windows from the returns policy (Phase 7)
LOG = []                                           # every write the tools perform


def get_order(order_id):
    o = ORDERS.get(order_id)
    return {"ok": True, **o, "order_id": order_id} if o else {"ok": False, "error": f"order {order_id} not found"}


def change_address(order_id, address):
    o = ORDERS.get(order_id)
    if not o:
        return {"ok": False, "error": f"order {order_id} not found"}
    if o["status"] not in ("placed", "packed"):
        return {"ok": False, "error": f"cannot change address: order is already {o['status']}"}
    o["address"] = address; LOG.append(("change_address", order_id, address))
    return {"ok": True, "message": f"Delivery address for {order_id} changed to {address}"}


def start_exchange(order_id, reason="size or colour"):
    o = ORDERS.get(order_id)
    if not o or o["status"] != "delivered":
        return {"ok": False, "error": "only delivered orders can be exchanged"}
    last = date.fromisoformat(o["delivered"]) + timedelta(days=WINDOW[o["fabric"]])
    if TODAY > last:
        return {"ok": False, "error": f"exchange window closed on {last}"}
    LOG.append(("start_exchange", order_id, reason))
    return {"ok": True, "message": f"Exchange started for {order_id}; courier pickup within 3 days", "last_day": str(last)}


def refund(order_id, amount):
    LOG.append(("refund", order_id, amount))
    return {"ok": True, "message": f"Refund of Rs {amount} issued for {order_id}"}


def search_policy(question):
    q = question.lower()
    if "silk" in q:
        return {"ok": True, "rule": "Silk sarees can be exchanged within 7 days of delivery, if unworn with tags. [returns-v2#p1s0]"}
    if "cotton" in q or "kurta" in q or "veshti" in q:
        return {"ok": True, "rule": "Cotton items can be returned or exchanged within 30 days of delivery. [returns-v2#p1s0]"}
    if "shipped" in q or "courier" in q or "redirect" in q:
        return {"ok": True, "rule": "Once an order has shipped, the address cannot be changed; the courier can redirect it within the same city. [shipping#p2s1]"}
    if "refund" in q:
        return {"ok": True, "rule": "Refunds are paid to the original payment method within 5 to 7 business days. [returns-v2#p1s6]"}
    return {"ok": False, "error": "no policy found"}


TOOLS = {
    "get_order": {"fn": get_order, "writes": False, "desc": "Look up an order's item, status, dates and address.", "params": {"order_id": "str"}},
    "change_address": {"fn": change_address, "writes": True, "desc": "Change the delivery address of an order that has not shipped.", "params": {"order_id": "str", "address": "str"}},
    "start_exchange": {"fn": start_exchange, "writes": True, "desc": "Start an exchange for a delivered order inside its window.", "params": {"order_id": "str", "reason": "str"}},
    "refund": {"fn": refund, "writes": True, "desc": "Issue a refund. Money leaves ShopSense.", "params": {"order_id": "str", "amount": "int"}},
    "search_policy": {"fn": search_policy, "writes": False, "desc": "Find the policy rule for a question.", "params": {"question": "str"}},
}


def brain(goal, history):
    """Stand-in for an LLM choosing the next step. Returns {'thought', 'action', 'args'} or {'thought', 'final'}."""
    g = goal.lower()
    oid = (re.search(r"SS-\\d{4}", goal) or [None])[0]
    done = {h["action"]: h["result"] for h in history}
    if oid and "get_order" not in done:
        return {"thought": f"I need the order details for {oid} first.", "action": "get_order", "args": {"order_id": oid}}
    order = done.get("get_order", {})
    if oid and not order.get("ok"):
        return {"thought": "The order does not exist; I should not guess.", "final": f"I couldn't find order {oid}. Please check the number."}
    m = re.search(r"address.*?\\bto (.+?)(?:,? then |,? and |\\.|$)", goal, re.I)
    if m and "change_address" not in done:
        return {"thought": "The customer wants a new delivery address; the tool checks if that is still possible.", "action": "change_address", "args": {"order_id": oid, "address": m.group(1).strip()}}
    if "exchange" in g and oid and "start_exchange" not in done:
        return {"thought": f"An exchange for a {order.get('fabric')} item; the tool checks the {WINDOW.get(order.get('fabric'), '?')}-day window.", "action": "start_exchange", "args": {"order_id": oid, "reason": "colour does not match"}}
    if "refund" in g and oid and "refund" not in done:
        return {"thought": "The customer asks for a refund of the order amount.", "action": "refund", "args": {"order_id": oid, "amount": order.get("price", 0)}}
    if not oid and "search_policy" not in done:
        return {"thought": "A policy question, no order: look up the rule.", "action": "search_policy", "args": {"question": goal}}
    parts = []
    for h in history:
        r = h["result"]
        if h["action"] == "get_order" and any(w in g for w in ("where", "status", "track", "when", "arrive")):
            parts.append(f"Your {r['item']} is {r['status']}" + (f", expected {r['eta']}." if r.get("eta") else f", delivered {r.get('delivered')}."))
        elif h["action"] != "get_order":
            parts.append((r.get("message") or r.get("rule") or f"Sorry: {r.get('error')}") + (f" (window ends {r['last_day']})." if r.get("last_day") else "."))
    return {"thought": "I have what I need to answer.", "final": " ".join(parts) or "I've checked your order."}


def run_agent(goal, max_steps=6, decide=None, approve=None, show=True):
    """The agent loop: think, act, observe, repeat, until a final answer or the step limit."""
    decide = decide or brain
    history = []
    for step in range(1, max_steps + 1):
        d = decide(goal, history)
        if show:
            print(f"  {step}. think: {d['thought']}")
        if "final" in d:
            if show:
                print(f"     answer: {d['final']}")
            return d["final"], history
        tool = TOOLS[d["action"]]
        if tool["writes"] and approve is not None and not approve(d["action"], d["args"]):
            result = {"ok": False, "error": "needs approval", "message": "This needs a person's approval; I've sent it to the support team."}
        else:
            result = tool["fn"](**d["args"])
        history.append({"action": d["action"], "args": d["args"], "result": result})
        if show:
            print(f"     act: {d['action']}({', '.join(f'{k}={v!r}' for k, v in d['args'].items())})")
            print(f"     observe: {json.dumps(result)[:110]}")
    return "Stopped: step limit reached; passing to the support team.", history
`;

export const AGENTLLM = `# ---- The agent's brain: OpenAI tool calling when OPENAI_API_KEY is set (environment or Colab Secrets); otherwise the stand-in ----
import os


def _key():
    k = os.environ.get("OPENAI_API_KEY")
    if not k:
        try:
            from google.colab import userdata
            k = userdata.get("OPENAI_API_KEY")
        except Exception:
            k = None
    return k


AGENT_SYSTEM = "You are ShopSense's order assistant. Use the tools; never guess order facts or policies. Reply briefly."
SCHEMAS = [{"type": "function", "function": {"name": n, "description": t["desc"], "parameters": {
    "type": "object", "properties": {k: {"type": "integer" if v == "int" else "string"} for k, v in t["params"].items()},
    "required": list(t["params"])}}} for n, t in TOOLS.items()]

if _key():
    from openai import OpenAI
    _client = OpenAI(api_key=_key())

    def llm_decide(goal, history):
        msgs = [{"role": "system", "content": AGENT_SYSTEM}, {"role": "user", "content": goal}]
        for i, h in enumerate(history):                      # replay earlier steps as tool calls and tool results
            msgs.append({"role": "assistant", "content": None, "tool_calls": [
                {"id": f"c{i}", "type": "function", "function": {"name": h["action"], "arguments": json.dumps(h["args"])}}]})
            msgs.append({"role": "tool", "tool_call_id": f"c{i}", "content": json.dumps(h["result"])})
        m = _client.chat.completions.create(model="gpt-4o-mini", messages=msgs, tools=SCHEMAS, temperature=0).choices[0].message
        if m.tool_calls:
            c = m.tool_calls[0]
            return {"thought": "(the model chose a tool)", "action": c.function.name, "args": json.loads(c.function.arguments)}
        return {"thought": "(the model answered)", "final": m.content}
    BRAIN = "OpenAI gpt-4o-mini with tool calling"
else:
    llm_decide = brain
    BRAIN = "offline stand-in brain (set OPENAI_API_KEY to use a real model)"
print("agent brain:", BRAIN)
`;
