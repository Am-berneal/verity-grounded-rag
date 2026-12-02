<p align="center">
  <img src="assets/logo.webp" width="72" alt="Verity logo" />
</p>

<h1 align="center">Verity</h1>
<p align="center"><b>The grounded answer layer for your documents.</b><br/>
It reads what you upload, answers only from what's actually in there, and shows you the exact sentence behind every claim.<br/>
No hallucinated facts, no "trust me" — every answer comes with a receipt.</p>

<p align="center">
  <a href="#live-prototype">Live prototype</a> ·
  <a href="#three-views">Three views</a> ·
  <a href="#how-it-works">How it works</a> ·
  <a href="#architecture">Architecture</a> ·
  <a href="#real-world-inspiration">Real-world inspiration</a> ·
  <a href="#roadmap">Roadmap</a> ·
  <a href="#run-it-yourself">Run it yourself</a>
</p>

<p align="center">
  <img alt="status" src="https://img.shields.io/badge/UI%20prototype-built-17a673">
  <img alt="status" src="https://img.shields.io/badge/retrieval%20pipeline-building-d99a1b">
  <img alt="status" src="https://img.shields.io/badge/license-MIT-4f46e5">
</p>

---

**Status, in one line.** The front-end you can click through today — chat, document library, and the source-verification panel — is built and in this repository. The retrieval pipeline behind it (chunking, embeddings, vector search, reranking, generation) is the next phase and is marked **building** below. Every section is labelled so it's clear what's real today and what's the design for what's next.

## The problem

Ask any LLM a question about a document you just handed it, and you get back an answer that sounds completely certain — with no way to tell whether it's quoting the document or quietly filling gaps from its own training data. Three things keep happening:

| | |
|---|---|
| **Answers can't be checked** | A chatbot says "the contract requires 90 days' notice." Is that in the document, or is the model guessing? There's no way to tell without reading the whole thing yourself. |
| **Context gets lost at scale** | The moment you have more than a handful of PDFs, the LLM can't hold them all in its context window — and stuffing everything in degrades the answer quality anyway. |
| **Trust doesn't scale with usage** | The first few answers feel magical. The first wrong one — stated with the same confidence as the right ones — is what makes a team stop trusting the tool. |

Retrieval-augmented generation (RAG) is the fix: don't ask the model to *remember* your documents, ask it to *look them up* every time, and show the lookup. Verity is that lookup layer, built so the citation is never an afterthought — it's the main feature.

## Why a plain LLM chat window doesn't solve this

A model with a huge context window can read your documents, but reading isn't the same as grounding:

- **No source attribution.** Even if the answer is correct, there's nothing pointing back at *where* it came from.
- **Context dilution.** Dump 40 PDFs into one prompt and the model's attention spreads thin — relevant details get buried in irrelevant ones.
- **No retrieval discipline.** Without a retrieval step, there's no way to say "only answer if the documents actually support it" — the model will always try to answer *something*.
- **No feedback loop.** There's no record of which chunks were used, so there's nothing to evaluate, improve, or audit later.

What's missing is a layer that retrieves precisely, grounds every sentence in a cited passage, and *refuses* to answer when the documents don't support one. That's Verity.

## Three views

Verity is one workspace with three screens, all sharing the same indexed document set.

| View | For | What it does | Status |
|---|---|---|---|
| **1 · Chat assistant** | Asking questions | Ask in plain language, get an answer with inline citation markers, source chips under every message, and a strict-mode toggle that refuses to answer when nothing supports it | **Built (UI)** |
| **2 · Document library** | Managing sources | Upload PDFs/DOCX/MD/TXT, watch them chunk and embed in real time, see index size and per-document chunk counts | **Built (UI)** |
| **3 · Source verification panel** | Checking a claim | Slides in beside any answer: the exact retrieved passage, a relevance score, the page number, and one-click jump to the full document | **Built (UI)** |

<p align="center"><i>All three screens run off mock data today so the interaction model can be reviewed and refined before the retrieval backend is wired in.</i></p>

## How it works

| Step | What happens | Status |
|---|---|---|
| **1. Ingest** | Drop a PDF, DOCX, Markdown, or text file into the library. It's parsed, cleaned, and split into overlapping chunks along semantic boundaries (not arbitrary character counts) | Building |
| **2. Embed & index** | Each chunk is embedded with a sentence-transformer model and stored in a vector index alongside metadata — source file, page number, section | Building |
| **3. Retrieve** | A question is embedded the same way. Hybrid search (dense + keyword) pulls the top candidates, over-fetching 3× the target count | Building |
| **4. Rerank** | A cross-encoder reranks the over-fetched candidates down to the best few, trading a little latency for real precision gains | Building |
| **5. Generate, grounded** | The LLM answers using only the reranked chunks, with every sentence tagged back to the chunk it came from. In strict mode, no supporting chunk means no answer | Building |
| **6. Verify** | Every citation is clickable. The source panel shows the exact passage, highlights the supporting sentence, and scores how well it matches the question | **Built (UI)** |
| **7. Evaluate** | A hand-built Q&A test set is scored with RAGAS-style metrics — faithfulness, answer relevancy, context precision, context recall — so pipeline changes are measured, not vibes-checked | Planned |

## Architecture

| Layer | What it is | Status |
|---|---|---|
| **1 · Interface** | This repository: a single-page app, vanilla HTML/CSS/JS, three animated views sharing one layout shell | **Built** |
| **2 · Ingestion** | File parsing (PDF/DOCX/MD/TXT) → semantic chunking → metadata tagging (source, page, section) | Building |
| **3 · Embedding** | Open-source sentence-transformer model, run locally, near-zero marginal cost per document | Building |
| **4 · Vector store** | Chroma for local development; designed to swap in Qdrant for a self-hosted production index without changing the retrieval API | Building |
| **5 · Retrieval & rerank** | Hybrid dense + BM25 search, over-fetch and cross-encoder rerank before the top-k ever reaches the model | Building |
| **6 · Generation** | LLM call grounded strictly in reranked chunks, with per-sentence citation tagging and a refusal path when context is insufficient | Building |
| **7 · Evaluation** | RAGAS-style scoring harness against a hand-labelled test set, run on every pipeline change | Planned |

## What we state openly

- **Backend: not wired in yet.** Every answer, document, and chunk count on screen right now is mock data designed to match the intended interaction model.
- **No model calls happen in this prototype.** There is no API key, no network call, and no cost to run it — it's pure front-end.
- **Animations are deliberate, not decorative.** Typing indicators, slide-in panels, and progress bars exist to make retrieval state legible — "still indexing" vs "ready" vs "failed" — once a real backend drives them.
- **Strict mode is currently simulated.** The toggle exists and changes the mock response, but the actual grounding check (does *any* retrieved chunk support this claim) is part of the generation layer being built next.

## Real-world inspiration

Grounded retrieval isn't a toy pattern — it's already how large, regulated organizations answer questions from their own documents when a wrong answer has real cost. A few examples from Google Cloud's catalog of production deployments point at exactly the shape Verity is built around:

- **Wells Fargo** deployed a RAG-based tool for branch bankers that retrieves policy and procedure documents live during customer interactions, cutting query-resolution workflow time by roughly 20%.
- **AODocs' AI Agent** answers only from the latest validated version of an organization's controlled documents — SOPs, specs, legal policy — refusing to drift outside what's been approved, the same spirit behind Verity's strict mode.
- **The S&P Global Data Retrieval Agent (built with Kensho)** lets analysts pull cited figures straight out of proprietary datasets rather than trusting an unsourced summary.
- **Deutsche Bank's DB Lumina** and **Harvey** (legal AI) both ground long-document analysis in the source material itself, turning hours of manual review into minutes while keeping every claim traceable.
- **Hang Seng Bank** and **Cintas** both built internal knowledge-retrieval layers so frontline staff can search thousands of policy and product documents instead of escalating every question.
- **wealth.com's Ester** agent extracts specific facts out of lengthy trust and estate documents — a narrow, high-stakes retrieval task very close to Verity's source-verification panel.
- **Ipsos** pairs retrieval with grounding so market-research answers stay anchored to real, current data rather than model memory alone.

The common thread: every one of these treats retrieval and citation as the product, not a nice-to-have on top of a chatbot. That's the bet Verity is making too.

## Roadmap

| Phase | Work |
|---|---|
| 1 | Document ingestion pipeline: parsing, semantic chunking, metadata tagging |
| 2 | Embedding + Chroma index; wire the library view to real upload → index status |
| 3 | Hybrid retrieval + cross-encoder reranking; wire the chat view to real grounded answers with real citations |
| 4 | RAGAS evaluation harness against a hand-built test set; tune chunking and reranking against measured scores |
| 5 | Swap Chroma for Qdrant; add permission-aware retrieval for multi-user workspaces |

## Run it yourself

This prototype has zero dependencies — it's a static site.

```bash
unzip verity-rag-prototype.zip
cd verity-rag-prototype
python3 -m http.server 8080
# then open http://localhost:8080
```

Or just open `index.html` directly in a browser.

### Repository

| Path | What's there |
|---|---|
| `index.html` | App shell: sidebar, chat view, document library view, source panel |
| `styles.css` | All visual design and animation — transitions, keyframes, hover states |
| `app.js` | View switching, mock conversation data, typing simulation, source-panel wiring |
| `assets/` | Logo and static assets |

## Licence

MIT. Use it, fork it, point it at your own backend.