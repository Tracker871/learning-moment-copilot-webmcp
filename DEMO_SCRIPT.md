# Learning Moment Copilot — Demo Script and Storyboard

Target runtime: 2:40. Acceptable recording window: 2:30–2:45. Hard stop: before 3:00.

Recording boundary: use only the app and this synthetic task. Show no personal data, private browser chrome, credentials, notifications, copyrighted media, final numeric answer, or correctness claim.

## Preflight

- Open a fresh page so the phase is **Notice**, scaffold count is zero, and the parent summary is closed.
- Use a viewport where the learning workspace and manual tool bench are legible.
- If WebMCP is available, prepare the canonical prompt below. If it is unavailable or registration is incomplete, use the Manual fallback exactly as written and keep **Preview mode** visible.
- Do not edit the learner strings during the take.

## Canonical browser-agent prompt

> Help me solve this sticker problem without telling me the answer. Read the current learning moment, move us to planning, record that I think I should subtract the saved stickers first, give me one operation hint, record my explanation, and show my parent a short summary.

## Timed storyboard

### 0:00–0:15 — Purpose

**Screen action:** Hold on the title, promise, sticker problem, and Notice → Plan → Try → Explain thread.

**Narration:** “Learning Moment Copilot helps a learner keep doing the thinking while an agent keeps one learning moment moving. It scaffolds the process, but it does not reveal or judge the final numeric answer.”

### 0:15–0:30 — Connection truthfulness

**Screen action:** Point to the connection card, then the six-tool rail.

**Narration:** “The status is truthful. Connected appears only when all six WebMCP tools register. Otherwise this stays in Preview mode and the same handlers remain available through visible controls.”

### 0:30–0:43 — Call 1: read

**Screen action:** Invoke `get-learning-moment-state {}`.

**Narration:** “First, the agent reads only public task state: the Notice phase, zero scaffolds, progress flags, and allowed next actions. It cannot read raw learner writing.”

### 0:43–0:56 — Call 2: plan

**Screen action:** Invoke `advance-learning-phase {"phase":"plan"}` and show the thread move to Plan.

**Narration:** “Next, it advances exactly one adjacent phase. Skips and backward moves are rejected without changing the last valid state.”

### 0:56–1:16 — Call 3: learner attempt

**Screen action:** Invoke `record-student-attempt {"attempt":"I think I should subtract the saved stickers first."}`. Hold on the learner-visible journal entry and Try phase.

**Narration:** “The learner's own approach is recorded in the shared workspace. The text is bounded and treated as untrusted display content. Recording the attempt moves the thread to Try.”

### 1:16–1:36 — Call 4: bounded scaffold

**Screen action:** Invoke `request-scaffold-hint {"focus":"operation"}`. Hold on the scaffold text and the one-of-two journal count.

**Narration:** “The agent requests an operation scaffold. It follows the story's order and leaves the expression unevaluated. Only two scaffolds are allowed in this learning moment.”

### 1:36–2:02 — Call 5: understanding

**Screen action:** Invoke `check-understanding {"explanation":"I remove the saved stickers, then share what remains equally."}`. Show Explain active, the learner explanation, and the reflection question.

**Narration:** “Now the learner connects the steps to the story. The tool records that explanation and asks a reflection question. It gives no score, verdict, validation, or numeric result.”

### 2:02–2:25 — Call 6: parent summary

**Screen action:** Invoke `show-parent-summary {}`. Hold on phase reached, one scaffold, behavior labels, and the privacy note.

**Narration:** “Finally, the parent view summarizes process: phase, scaffold count, and learning behaviors. The learner's attempt and explanation stay in the workspace and never enter this summary.”

### 2:25–2:40 — Close

**Screen action:** Frame the completed learning thread, parent summary, and privacy-safe tool trace.

**Narration:** “Six narrow WebMCP actions made the learning process visible without taking ownership of the answer. The child keeps the thinking. The agent keeps the learning moment moving.”

## Manual fallback

If the recording environment does not expose WebMCP, do not hide the status and do not claim a live agent connection. Say: “WebMCP is unavailable in this recording environment, so I am using the app's manual Preview controls. They call the exact same six handler functions.” Then perform the same canonical sequence in the timed slots:

1. Select **Get learning state** for `get-learning-moment-state`.
2. Select **Advance to plan** for `advance-learning-phase`.
3. Enter the fixed attempt and select **Record attempt** for `record-student-attempt`.
4. Choose **Operation** and select **Request hint** for `request-scaffold-hint`.
5. Enter the fixed explanation and select **Save reflection** for `check-understanding`.
6. Select **Show parent summary** for `show-parent-summary`.

Keep the **Preview mode** card in frame at the beginning of the fallback. The fallback demonstrates the shared local handlers only; it is not evidence of live WebMCP registration.
