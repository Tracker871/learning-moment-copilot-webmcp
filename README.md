# Learning Moment Copilot

> The child keeps the thinking. The agent keeps the learning moment moving.

Learning Moment Copilot is a dependency-free WebMCP learning workspace for one synthetic sticker-pack problem. It guides a learner through **Notice → Plan → Try → Explain** while refusing to compute, reveal, validate, or grade the final numeric answer.

Release status: the static app, deterministic harness, three responsive viewports, and the canonical six-call flow through real page-defined WebMCP tools are locally verified. The public repository and zero-cost GitHub Pages app are live; a public-hosted WebMCP judge replay, demo video, and Devpost submission are still pending.

## Problem

Answer-first homework tools can finish a problem while bypassing the learner's reasoning. A better copilot should keep the task visible, record the learner's own approach, offer bounded scaffolding, and help them explain their thinking without taking over.

## Audience

The primary audience is learners ages 10–12 using a laptop or tablet. A parent can view a deliberately minimal process summary, and a challenge reviewer can follow the same visible learning thread without seeing hidden learner content.

## Why WebMCP

WebMCP lets a compatible browser agent act through explicit, inspectable tools in the same interface the learner sees. The agent can read the public state, advance the learning phase, record learner-provided text, request a limited scaffold, invite reflection, and open a privacy-safe parent view. The browser agent and the manual fallback call the same handlers, so every action leaves a visible trace.

## Six-tool workflow

The public contract is exactly six tools:

1. `get-learning-moment-state {}` reads the public task state and allowed next actions.
2. `advance-learning-phase {"phase":"plan"}` moves forward by one adjacent phase.
3. `record-student-attempt {"attempt":"…"}` records the learner's own approach, up to 280 characters.
4. `request-scaffold-hint {"focus":"quantities"|"operation"|"explanation"}` returns one bounded Socratic scaffold; the cap is two.
5. `check-understanding {"explanation":"…"}` records an explanation and returns a reflection question without grading it.
6. `show-parent-summary {}` opens a summary containing phase, scaffold count, and learning-behavior labels only.

The canonical flow uses the tools in that order. Successful calls return `{ "ok": true, … }`; rejected calls return `{ "ok": false, "error": { "code": "…", "message": "…" } }`. Invalid inputs and impossible transitions preserve the last valid state.

## Run locally

No package manager, install, build, server, account, or network connection is required.

1. Download or clone the eventual public repository.
2. Open `index.html` directly in a browser.
3. Use the six controls in the manual tool bench.

The direct-file experience works as an ordinary Preview fallback. It does not polyfill or imitate `document.modelContext`.

## Verify locally

With Node.js already available, run the single deterministic release gate from this directory:

```sh
node verify.js
```

Optional syntax-only checks:

```sh
node --check app.js
node --check verify.js
```

The gate uses only Node.js built-ins. It covers the release packet, exactly-six registration contract, connected/partial/rejected status handling, canonical flow, invalid mutation preservation, the two-hint cap, 280-character and hostile text, serialization, public-state and parent-summary privacy, local HTML references, prohibited runtime behavior, unsupported publication claims, and key WCAG contrast pairs.

## Architecture

The project is four runtime files plus release documentation:

- `index.html` contains the semantic workspace and six visible manual controls.
- `styles.css` supplies the responsive field-notebook visual system using local system fonts.
- `app.js` owns one in-memory state object, six tool definitions, and six shared handler functions.
- `verify.js` runs the zero-dependency release gate in isolated Node.js VM contexts.

The shared handler layer is the central design choice. WebMCP registration, the manual controls, and `window.learningMomentCopilotDemo` all invoke the same six functions. The status becomes **WebMCP connected** only after all six registration promises fulfill; absent, pending, partial, synchronous-failure, and rejected registration states remain **Preview mode**.

## Privacy and learning boundary

- The app does not compute, reveal, or validate the final numeric answer.
- Learner attempt and explanation text stay visible only in the learning workspace.
- Public state exposes presence flags, never raw attempt or reflection text.
- The parent summary exposes only phase, scaffold count, and process labels.
- Input is treated as hostile text, rendered with `textContent`, and capped at 280 characters.
- There is no backend, account, authentication, persistence, analytics, tracking, network call, or external asset.

This is a prototype learning interaction, not a general tutor, grading system, safety service, or production education product.

## Browser compatibility

- **Ordinary browsers:** the static app runs in honest **Preview mode** with the complete manual workflow.
- **ChatGPT in-app browser:** the six page-defined tools and canonical flow were locally verified in this environment on 2026-08-29.
- **Chrome 149+:** intended for experimental testing with the WebMCP testing flag or an applicable origin trial; availability and configuration remain environment-dependent.

The deterministic harness proves connected, pending, partial, synchronous-failure, and rejected registration behavior. The local in-app browser replay proves the page-defined six-tool flow in that environment; it is not evidence of a public-hosted or Chrome session.

## Limitations

- One synthetic word problem and one short-lived in-memory learning moment only.
- No saved sessions, accounts, model-generated tutoring, free-form task import, or production moderation.
- Public-hosted WebMCP behavior, Chrome replay, video playback, and Devpost review require separate observation outside this local release packet. The hosted manual Preview experience is verified.
- Manual controls demonstrate the handler contract but do not claim that a browser agent is connected.

## Challenge-period provenance

This release packet was prepared on **2026-08-29** from the existing Learning Moment Copilot WebMCP v0 prototype during the OpenAI WebMCP Challenge period. The repository and static app were published that day; remaining external steps stay explicit and pending.

## Demo recording artifact

The completed 2:35 English narrated MP4 is stored at [`demo/learning-moment-copilot-demo.mp4`](demo/learning-moment-copilot-demo.mp4). It uses only synthetic app content and demonstrates the honest manual Preview fallback. The required public YouTube upload remains pending because the authorized account has no existing YouTube channel.

## Publication links

- Repository: https://github.com/Tracker871/learning-moment-copilot-webmcp
- Live app: https://tracker871.github.io/learning-moment-copilot-webmcp/
- Demo video: [DEMO VIDEO URL]

## License

MIT. See `LICENSE`.
