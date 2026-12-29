# Down-Up-Down Re-evaluator

An open agentic website for the [Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/) (Cognizant, on Devpost): an agent that re-evaluates anything you point it at through one dedicated process.

## The loop

1. **Top-down read** - the target as you gave it, and the assumptions built into it.
2. **Bottom-up rebuild** - one small question at a time, gathering only the facts you actually hold. An "I don't know" is a fact too.
3. **Top-down synthesis** - the target re-evaluated against the ground: what holds, what does not, the honest next steps, each with the right tool named.

The thinking behind it: the [down-up-down paper and repo](https://github.com/sir1usm1ke/down-up-down).

## What it is, technically

An [Open Agentic Web](https://agenticweb.org/) site: a public `agent-manifest.json`, a resolved network definition (`down_up_down.network.json`), the browser runtime in `runtime/`, an interface in `index.html`, and site actions in `site-actions.js`. The agent runs in the visitor's browser on the visitor's own LLM key; the site host never pays for inference.

## Run it locally

```
python3 -m http.server 8080
```

Then open http://127.0.0.1:8080/, add your LLM key in AI model settings, and start.

## Status

Scaffold: working single-agent network, BYOK chat, session state shared between the manual controls and the assistant. Next: partner sites, and pre-selected processes per job type.

Prepared with Fo, made for Michael.
