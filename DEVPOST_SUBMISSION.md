# Devpost Submission Draft — Learning Moment Copilot

Draft status: release candidate prepared and published on 2026-08-29. The six page-defined tools and canonical flow were verified in the ChatGPT in-app browser; the public repository and hosted manual Preview experience are live. Public-hosted WebMCP replay, video recording, and Devpost submission remain pending.

## Title

Learning Moment Copilot

## One-line pitch

A WebMCP learning workspace that keeps ages 10–12 thinking while an agent moves the lesson forward without giving away the final numeric answer.

## Problem

Many homework assistants optimize for a fast response. For a learner, that can replace the useful work: noticing what quantities mean, choosing a plan, trying it, and explaining why the steps fit the story. Parents also need a useful signal without receiving a transcript of private learner writing.

## Solution

Learning Moment Copilot turns one synthetic sticker-pack problem into a shared, visible learning thread: Notice → Plan → Try → Explain. The learner's approach stays on screen. An agent can read the public state, move the thread forward, record learner-provided text, request one of two bounded scaffolds, invite a reflection, and open a process-only parent summary. The experience never computes, reveals, validates, or grades the final numeric answer.

## How WebMCP is used

The app exposes exactly six imperative tools through `document.modelContext.registerTool`:

1. `get-learning-moment-state`
2. `advance-learning-phase`
3. `record-student-attempt`
4. `request-scaffold-hint`
5. `check-understanding`
6. `show-parent-summary`

These tools share their handler functions with the visible manual controls and a dependency-free test harness. The page reports **WebMCP connected** only after all six registration promises fulfill. If the API is absent, pending, partial, or rejected, the page stays in honest **Preview mode** and the manual workflow remains usable.

## Impact

The concept demonstrates a different agent role for learning: orchestrate the process instead of supplying the result. The learner retains authorship of the reasoning, each agent action is visible, scaffolding is bounded, and the parent receives only minimal process signals.

## Technical implementation

The app is plain HTML, CSS, and JavaScript with no packages, server, external assets, storage, tracking, or network calls. One in-memory state object drives the four phases, two-hint cap, learner-visible journal, privacy-safe trace, and parent view. Text inputs are trimmed, capped at 280 characters, treated as untrusted, and rendered with `textContent`.

A deterministic `node verify.js` gate uses Node.js built-ins and isolated VM contexts to test exactly-six registration, shared handler identity, settled and rejected registration outcomes, the canonical flow, invalid-call state preservation, hint limits, hostile text, serialization, public-state and parent-summary privacy, source safety, release-copy truthfulness, and key color contrast pairs.

## Challenges and learning

The hardest design choice was making an agent useful without turning it into an answer machine. That led to narrow action-oriented tools, adjacent-only phase movement, non-grading reflection, and a process-only parent summary. Another challenge was truthful experimental compatibility: registration success is asynchronous, so the interface cannot claim connection until every tool fulfills. A shared handler layer keeps browser-agent and manual behavior aligned.

## Limitations

- The prototype covers one synthetic learning moment for ages 10–12, not a general tutoring curriculum.
- State lasts only for the open page; there are no accounts, saved sessions, backend, or model-generated content.
- The manual flow, deterministic registration harness, three responsive viewports, and real page-defined WebMCP flow are locally verified in the ChatGPT in-app browser. A Chrome 149+ and public-hosted replay remain pending.
- Public-hosted WebMCP replay, the public YouTube upload, challenge eligibility review, and Devpost submission remain pending external steps. The 2:35 English narrated MP4 itself is complete in the repository.

## Links

- Repository: https://github.com/Tracker871/learning-moment-copilot-webmcp
- Live app: https://tracker871.github.io/learning-moment-copilot-webmcp/
- Demo video: [DEMO VIDEO URL]
