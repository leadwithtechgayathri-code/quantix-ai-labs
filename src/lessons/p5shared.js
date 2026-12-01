// Simulated chat model for browser examples (no API key needed).
export const SIM = `# ---- A simulated chat model, so this runs without an API key. The Colab version calls the real API. ----
import json, random, re

LABELS = ["order_status", "return", "size", "complaint"]


def _tokens(text):
    return max(1, round(len(text.split()) * 4 / 3))


def _intent(q):
    q = q.lower()
    if any(w in q for w in ("where", "arrive", "deliver", "track", "shipped")): return "order_status"
    if any(w in q for w in ("exchange", "return", "refund")): return "return"
    if any(w in q for w in ("size", "length", "fit", "blouse")): return "size"
    return "complaint"


def respond(messages, temperature=0.0, json_mode=False, seed=0):
    """Rule-based stand-in for an LLM: uses facts given in the prompt; without them it guesses confidently."""
    system = " ".join(m["content"] for m in messages if m["role"] == "system").lower()
    question = messages[-1]["content"]
    rng = random.Random(seed * 7919 + len(question) + int(temperature * 100))
    order = re.search(r"SS-\\d{4}", question)
    if json_mode or "json" in system:
        return json.dumps({"intent": _intent(question), "order_id": order.group(0) if order else None,
                           "urgent": any(w in question.lower() for w in ("today", "tomorrow", "friday", "wedding", "urgent"))})
    if "classify" in system:
        label = _intent(question)
        if temperature > 0 and rng.random() < 0.35 * temperature:      # sampling sometimes picks a wrong label
            label = rng.choice(LABELS)
        return ("Reasoning: the customer asks about " + label.replace("_", " ") + ". Final answer: " + label) if "step by step" in system else label
    facts = [l.strip()[2:] for m in messages for l in m["content"].splitlines() if l.strip().startswith("- ")]
    if facts:
        words = set(re.findall(r"[a-z]+", question.lower()))
        best = max(facts, key=lambda f: len(words & set(re.findall(r"[a-z]+", f.lower()))))
        return best + (" [source: policy]" if "cite" in system else "")
    guesses = ["Yes! All our sarees can be exchanged within 30 days, no questions asked, and your order will arrive tomorrow.",
               "Absolutely, every saree comes with free returns for a month and delivery is always next day.",
               "Of course! Returns are accepted any time, and your saree is on its way."]
    return guesses[0] if temperature == 0 else rng.choice(guesses)


class RateLimitError(Exception):
    pass


class FakeClient:
    """Mimics a chat API: chat(...) returns a dict shaped like an OpenAI chat completion."""
    def __init__(self, fail_rate=0.0, seed=0):
        self.fail_rate, self.rng, self.calls = fail_rate, random.Random(seed), 0

    def chat(self, model, messages, temperature=0.0, max_tokens=200, json_mode=False, seed=0):
        self.calls += 1
        if self.rng.random() < self.fail_rate:
            raise RateLimitError("429 Too Many Requests: rate limit reached, retry after 1 s")
        reply, finish = respond(messages, temperature, json_mode, seed), "stop"
        if _tokens(reply) > max_tokens:
            reply, finish = " ".join(reply.split()[: int(max_tokens * 0.75)]), "length"
        usage = {"prompt_tokens": sum(_tokens(m["content"]) for m in messages), "completion_tokens": _tokens(reply)}
        return {"model": model, "choices": [{"message": {"role": "assistant", "content": reply}, "finish_reason": finish}], "usage": usage}
# ---- end of the simulated model ----`;

// Offline stand-in for the real OpenAI SDK in Colab examples: real API when a key is set.
export const OFFLINE = `# ---- Offline stand-in: with OPENAI_API_KEY set this uses the real API; without it, a local fake answers. ----
import json, os, random, re
import httpx
from openai import OpenAI

FAIL_FIRST = {"n": 0}                                       # set FAIL_FIRST["n"] = 2 to see the first two calls rate-limited


def _fake_reply(body):
    msgs = body["messages"]; q = msgs[-1]["content"]; system = " ".join(m["content"] for m in msgs if m["role"] == "system").lower()
    order = re.search(r"SS-\\d{4}", q); ql = q.lower()
    intent = ("order_status" if any(w in ql for w in ("where", "arrive", "deliver", "track")) else
              "return" if any(w in ql for w in ("exchange", "return", "refund")) else "size" if any(w in ql for w in ("size", "length", "fit")) else "complaint")
    if "summar" in system:                                                         # summaries: keep the key sentences
        text = " ".join(m["content"] for m in msgs if m["role"] != "system")
        keep = [x.strip() for x in re.split(r"(?<=[.?!])\\s+", text) if re.search(r"SS-\\d{4}|silk|cotton|exchange|refund|Thursday|Tamil", x)]
        return "Summary: " + " ".join(keep[:3])
    if body.get("response_format") or "json" in system:
        return json.dumps({"intent": intent, "order_id": order.group(0) if order else None, "urgent": any(w in ql for w in ("today", "tomorrow", "friday", "wedding"))})
    if "classify" in system:
        rng = random.Random(len(q) + int(body.get("temperature", 0) * 100) + body.get("seed", 0) * 7919)
        label = rng.choice(["order_status", "return", "size", "complaint"]) if rng.random() < 0.35 * body.get("temperature", 0) else intent
        return f"Reasoning: the customer asks about {label.replace('_', ' ')}. Final answer: {label}" if "step by step" in system else label
    facts = [l.strip()[2:] for m in msgs for l in m["content"].splitlines() if l.strip().startswith("- ")]
    if facts:
        w = set(re.findall(r"[a-z]+", ql))
        return max(facts, key=lambda f: len(w & set(re.findall(r"[a-z]+", f.lower())))) + (" [source: policy]" if "cite" in system else "")
    return "Yes! All our sarees can be exchanged within 30 days, no questions asked, and your order will arrive tomorrow."


ORDERS = {"SS-1042": {"status": "shipped Monday", "eta": "Thursday", "item": "maroon silk saree"},
          "SS-2210": {"status": "packed", "eta": "Saturday", "item": "green cotton saree"}}


def _tool_call(body):
    """Offline stand-in for function calling: pick a tool from the question, or answer from a tool result."""
    msgs = body["messages"]
    if msgs[-1]["role"] == "tool":
        data = json.loads(msgs[-1]["content"])
        if "error" in data:
            return {"role": "assistant", "content": f"I could not find that order: {data['error']}."}, "stop"
        return {"role": "assistant", "content": f"Your {data.get('item', 'order')} ({data.get('order_id')}) is {data.get('status')}, arriving {data.get('eta')}."}, "stop"
    q = msgs[-1]["content"]; order = re.search(r"SS-\\d{4}", q)
    names = [t["function"]["name"] for t in body["tools"]]
    if order and "get_order_status" in names:
        call = {"id": "call_1", "type": "function", "function": {"name": "get_order_status", "arguments": json.dumps({"order_id": order.group(0)})}}
        return {"role": "assistant", "content": None, "tool_calls": [call]}, "tool_calls"
    return {"role": "assistant", "content": "Could you share your order number (it looks like SS-1234)?"}, "stop"


def _handler(request):
    if FAIL_FIRST["n"] > 0:
        FAIL_FIRST["n"] -= 1
        return httpx.Response(429, headers={"retry-after": "0.2"}, json={"error": {"message": "Rate limit reached", "type": "rate_limit_error"}})
    body = json.loads(request.content)
    if body.get("tools"):
        msg, finish = _tool_call(body)
        return httpx.Response(200, json={"id": "x", "object": "chat.completion", "created": 0, "model": body["model"],
                                         "usage": {"prompt_tokens": 60, "completion_tokens": 20, "total_tokens": 80},
                                         "choices": [{"index": 0, "message": msg, "finish_reason": finish}]})
    reply = _fake_reply(body)
    toks = lambda t: max(1, round(len(t.split()) * 4 / 3))
    usage = {"prompt_tokens": sum(toks(m["content"]) for m in body["messages"]), "completion_tokens": toks(reply)}
    usage["total_tokens"] = usage["prompt_tokens"] + usage["completion_tokens"]
    if body.get("stream"):
        chunk = lambda d, f=None: "data: " + json.dumps({"id": "x", "object": "chat.completion.chunk", "created": 0, "model": body["model"],
                                                         "choices": [{"index": 0, "delta": d, "finish_reason": f}]}) + "\\n\\n"
        words = reply.split(" ")
        sse = "".join(chunk({"content": (" " if i else "") + w}) for i, w in enumerate(words)) + chunk({}, "stop") + "data: [DONE]\\n\\n"
        return httpx.Response(200, headers={"content-type": "text/event-stream"}, content=sse.encode())
    return httpx.Response(200, json={"id": "x", "object": "chat.completion", "created": 0, "model": body["model"], "usage": usage,
                                     "choices": [{"index": 0, "message": {"role": "assistant", "content": reply}, "finish_reason": "stop"}]})


def _key():
    key = os.environ.get("OPENAI_API_KEY")
    if not key:
        try:
            from google.colab import userdata                                  # Colab: key icon on the left, "Secrets"
            key = userdata.get("OPENAI_API_KEY")
        except Exception:
            key = None
    return key


def make_client(**kw):
    if _key():
        return OpenAI(api_key=_key(), **kw)                                    # the real API
    print("(no OPENAI_API_KEY: using the offline stand-in; add your key in Colab secrets to call the real model)")
    return OpenAI(api_key="offline", http_client=httpx.Client(transport=httpx.MockTransport(_handler)), **kw)


MODEL = "gpt-4o-mini"            # any current chat model from your provider's model list
# ---- end of the offline stand-in ----`;
