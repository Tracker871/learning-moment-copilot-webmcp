(function () {
  "use strict";

  const PHASES = ["notice", "plan", "try", "explain"];
  const FOCI = ["quantities", "operation", "explanation"];
  const MAX_TEXT = 280;
  const MAX_HINTS = 2;
  const TASK = "There are 24 stickers. Six are saved for later. The rest are shared equally across three packs. How many stickers belong in each pack?";
  const REFLECTION_QUESTION = "How could you use the saved stickers and the equal packs to check that your steps match the whole story?";
  const phasePrompts = {
    notice: "What quantities do you notice, and what role does each one play?",
    plan: "Which action happens first in the story, and what should happen next?",
    try: "Write the steps you would use, keeping the saved stickers separate from the shared stickers.",
    explain: "How does each step connect to the story, and how would you check that the packs are equal?"
  };
  const scaffoldHints = {
    quantities: [
      "Name the starting amount, the amount set aside, and the number of equal groups. Which amount is not shared?",
      "Use a quick sketch or labels to separate ‘saved’ from ‘shared’ before working with the packs."
    ],
    operation: [
      "Follow the order of the story: represent setting stickers aside before representing equal sharing.",
      "Write an expression with two steps and explain what each operation means, but leave it unevaluated."
    ],
    explanation: [
      "Use the sentence frame: ‘First I ___ because ___. Then I ___ because ___.’",
      "Describe a check that would rebuild the starting situation without stating a final pack amount."
    ]
  };

  const state = {
    phase: "notice",
    hintCount: 0,
    hintFocusCounts: { quantities: 0, operation: 0, explanation: 0 },
    attemptText: "",
    reflectionText: "",
    parentSummaryOpen: false
  };

  function success(payload) {
    return Object.assign({ ok: true }, payload || {});
  }

  function failure(code, message) {
    return { ok: false, error: { code: code, message: message } };
  }

  function normalizeText(input, field) {
    if (!input || typeof input[field] !== "string") {
      return failure("INVALID_TEXT", field + " must be a string with 1–280 characters.");
    }
    const value = input[field].trim();
    if (!value || value.length > MAX_TEXT) {
      return failure("INVALID_TEXT", field + " must contain 1–280 non-whitespace characters.");
    }
    return { ok: true, value: value };
  }

  function learningSnapshot() {
    const index = PHASES.indexOf(state.phase);
    const nextPhase = index < PHASES.length - 1 ? PHASES[index + 1] : null;
    const allowedNextActions = ["get-learning-moment-state", "record-student-attempt", "check-understanding", "show-parent-summary"];
    if (state.hintCount < MAX_HINTS) allowedNextActions.push("request-scaffold-hint");
    if (nextPhase) allowedNextActions.push("advance-learning-phase:" + nextPhase);
    return {
      task: { title: "Sticker packs", prompt: TASK },
      phase: state.phase,
      hintCount: state.hintCount,
      maxHints: MAX_HINTS,
      hasAttempt: Boolean(state.attemptText),
      hasReflection: Boolean(state.reflectionText),
      parentSummaryOpen: state.parentSummaryOpen,
      nextPhase: nextPhase,
      allowedNextActions: allowedNextActions,
      learningBoundary: "No final numeric answer is revealed or validated."
    };
  }

  function behaviorLabels() {
    const labels = ["engaged-with-learning-moment"];
    if (PHASES.indexOf(state.phase) >= 1) labels.push("moved-from-noticing-to-planning");
    if (state.attemptText) labels.push("recorded-an-approach");
    if (state.hintCount) labels.push("used-scaffold-support");
    if (state.reflectionText) labels.push("connected-steps-to-the-story");
    return labels;
  }

  const TOOL_HANDLERS = {
    "get-learning-moment-state": function () {
      const result = success({ state: learningSnapshot() });
      showToolResult("get-learning-moment-state", result);
      return result;
    },

    "record-student-attempt": function (input) {
      const checked = normalizeText(input, "attempt");
      if (!checked.ok) {
        showToolResult("record-student-attempt", checked);
        return checked;
      }
      state.attemptText = checked.value;
      state.phase = "try";
      render();
      const result = success({ state: learningSnapshot(), message: "Approach recorded. Continue by explaining how the steps fit the story." });
      showToolResult("record-student-attempt", result);
      return result;
    },

    "request-scaffold-hint": function (input) {
      const focus = input && input.focus;
      if (!FOCI.includes(focus)) {
        const result = failure("INVALID_FOCUS", "focus must be quantities, operation, or explanation.");
        showToolResult("request-scaffold-hint", result);
        return result;
      }
      if (state.hintCount >= MAX_HINTS) {
        const result = failure("HINT_LIMIT_REACHED", "Two scaffold hints have already been used for this learning moment.");
        showToolResult("request-scaffold-hint", result);
        return result;
      }
      const focusIndex = state.hintFocusCounts[focus];
      const hint = scaffoldHints[focus][Math.min(focusIndex, scaffoldHints[focus].length - 1)];
      state.hintFocusCounts[focus] += 1;
      state.hintCount += 1;
      render();
      const result = success({ focus: focus, hint: hint, state: learningSnapshot() });
      showToolResult("request-scaffold-hint", result);
      return result;
    },

    "advance-learning-phase": function (input) {
      const requested = input && input.phase;
      const currentIndex = PHASES.indexOf(state.phase);
      const expected = PHASES[currentIndex + 1];
      if (!PHASES.includes(requested)) {
        const result = failure("INVALID_PHASE", "phase must be notice, plan, try, or explain.");
        showToolResult("advance-learning-phase", result);
        return result;
      }
      if (!expected || requested !== expected) {
        const result = failure("NON_ADJACENT_TRANSITION", expected ? "Only the next adjacent phase can be entered: " + expected + "." : "The learning moment is already in its final phase.");
        showToolResult("advance-learning-phase", result);
        return result;
      }
      state.phase = requested;
      render();
      const result = success({ state: learningSnapshot(), message: "Learning phase advanced by one step." });
      showToolResult("advance-learning-phase", result);
      return result;
    },

    "check-understanding": function (input) {
      const checked = normalizeText(input, "explanation");
      if (!checked.ok) {
        showToolResult("check-understanding", checked);
        return checked;
      }
      state.reflectionText = checked.value;
      state.phase = "explain";
      render();
      const result = success({
        state: learningSnapshot(),
        reflectionQuestion: REFLECTION_QUESTION
      });
      showToolResult("check-understanding", result);
      return result;
    },

    "show-parent-summary": function () {
      state.parentSummaryOpen = true;
      render();
      const result = success({
        summary: {
          phase: state.phase,
          hintCount: state.hintCount,
          behaviorLabels: behaviorLabels()
        }
      });
      showToolResult("show-parent-summary", result);
      return result;
    }
  };

  const TOOL_DEFINITIONS = [
    { name: "get-learning-moment-state", description: "Read privacy-safe learning progress for the sticker-pack moment.", inputSchema: { type: "object", properties: {}, additionalProperties: false } },
    { name: "record-student-attempt", description: "Record a student approach without judging or computing its final numeric answer.", inputSchema: { type: "object", properties: { attempt: { type: "string", minLength: 1, maxLength: 280 } }, required: ["attempt"], additionalProperties: false } },
    { name: "request-scaffold-hint", description: "Offer one non-computing scaffold, with a maximum of two per learning moment.", inputSchema: { type: "object", properties: { focus: { type: "string", enum: FOCI.slice() } }, required: ["focus"], additionalProperties: false } },
    { name: "advance-learning-phase", description: "Move to the next adjacent learning phase.", inputSchema: { type: "object", properties: { phase: { type: "string", enum: PHASES.slice() } }, required: ["phase"], additionalProperties: false } },
    { name: "check-understanding", description: "Record an explanation and invite reflection without validating a numeric answer.", inputSchema: { type: "object", properties: { explanation: { type: "string", minLength: 1, maxLength: 280 } }, required: ["explanation"], additionalProperties: false } },
    { name: "show-parent-summary", description: "Show phase, hint count, and behavior labels without raw student text or correctness.", inputSchema: { type: "object", properties: {}, additionalProperties: false } }
  ];

  function byId(id) {
    return document.getElementById(id);
  }

  function setText(id, value) {
    const node = byId(id);
    if (node) node.textContent = value;
  }

  function render() {
    const snapshot = learningSnapshot();
    setText("phase-badge", snapshot.phase.charAt(0).toUpperCase() + snapshot.phase.slice(1));
    setText("journal-phase", snapshot.phase.charAt(0).toUpperCase() + snapshot.phase.slice(1));
    setText("journal-hints", snapshot.hintCount + " of " + snapshot.maxHints);
    setText("journal-attempt", snapshot.hasAttempt ? "Recorded" : "Waiting");
    setText("journal-reflection", snapshot.hasReflection ? "Recorded" : "Waiting");
    setText("progress-note", snapshot.hasAttempt ? (snapshot.hasReflection ? "Approach and reflection recorded" : "Approach recorded") : "No attempt recorded yet");
    setText("phase-prompt", phasePrompts[snapshot.phase]);
    setText("student-attempt-text", state.attemptText);
    setText("student-reflection-text", state.reflectionText);
    setText("reflection-question", REFLECTION_QUESTION);
    setText("parent-phase", snapshot.phase.charAt(0).toUpperCase() + snapshot.phase.slice(1));
    setText("parent-hints", String(snapshot.hintCount));
    setText("parent-behaviors", behaviorLabels().join(", "));

    const attemptEntry = byId("student-attempt-entry");
    if (attemptEntry) attemptEntry.hidden = !snapshot.hasAttempt;
    const reflectionEntry = byId("student-reflection-entry");
    if (reflectionEntry) reflectionEntry.hidden = !snapshot.hasReflection;
    const parentSummary = byId("parent-summary");
    if (parentSummary) parentSummary.hidden = !snapshot.parentSummaryOpen;

    const phaseItems = document.querySelectorAll ? document.querySelectorAll("[data-phase]") : [];
    for (let i = 0; i < phaseItems.length; i += 1) {
      const itemPhase = phaseItems[i].getAttribute("data-phase");
      const itemIndex = PHASES.indexOf(itemPhase);
      const currentIndex = PHASES.indexOf(snapshot.phase);
      phaseItems[i].classList.toggle("is-current", itemIndex === currentIndex);
      phaseItems[i].classList.toggle("is-complete", itemIndex < currentIndex);
    }

    const advanceButton = byId("advance-button");
    if (advanceButton) {
      advanceButton.disabled = !snapshot.nextPhase;
      advanceButton.textContent = snapshot.nextPhase ? "Advance to " + snapshot.nextPhase : "Final phase reached";
    }
  }

  function traceSummary(name, result) {
    const pieces = [name, result.ok ? "ok" : result.error.code];
    if (result.state) pieces.push("phase=" + result.state.phase, "hints=" + result.state.hintCount);
    if (result.summary) pieces.push("phase=" + result.summary.phase, "hints=" + result.summary.hintCount, "labels=" + result.summary.behaviorLabels.length);
    if (result.focus) pieces.push("focus=" + result.focus);
    return pieces.join(" · ");
  }

  function showToolResult(name, result) {
    const summary = traceSummary(name, result);
    let display = summary;
    if (result.ok && result.hint) display = result.hint;
    if (result.ok && result.reflectionQuestion) display = result.reflectionQuestion;
    if (result.ok && result.summary) {
      display = "Phase: " + result.summary.phase + "; scaffolds used: " + result.summary.hintCount + "; learning behaviors: " + result.summary.behaviorLabels.join(", ") + ".";
    }
    setText("tool-output", display);
    const trace = byId("tool-trace");
    if (trace && document.createElement) {
      const item = document.createElement("li");
      item.textContent = summary;
      trace.prepend(item);
    }
  }

  function invoke(name, input) {
    const handler = TOOL_HANDLERS[name];
    if (handler) return handler(input || {});
    const result = failure("UNKNOWN_TOOL", "No learning tool is registered with that name.");
    showToolResult(name, result);
    return result;
  }

  function bindManualControls() {
    const simpleButtons = document.querySelectorAll ? document.querySelectorAll("button[data-tool]") : [];
    for (let i = 0; i < simpleButtons.length; i += 1) {
      simpleButtons[i].addEventListener("click", function () {
        invoke(simpleButtons[i].getAttribute("data-tool"), {});
      });
    }

    const attemptForm = byId("attempt-form");
    if (attemptForm) attemptForm.addEventListener("submit", function (event) {
      event.preventDefault();
      invoke("record-student-attempt", { attempt: byId("attempt-text").value });
    });

    const hintForm = byId("hint-form");
    if (hintForm) hintForm.addEventListener("submit", function (event) {
      event.preventDefault();
      invoke("request-scaffold-hint", { focus: byId("hint-focus").value });
    });

    const advanceButton = byId("advance-button");
    if (advanceButton) advanceButton.addEventListener("click", function () {
      const snapshot = learningSnapshot();
      invoke("advance-learning-phase", { phase: snapshot.nextPhase });
    });

    const understandingForm = byId("understanding-form");
    if (understandingForm) understandingForm.addEventListener("submit", function (event) {
      event.preventDefault();
      invoke("check-understanding", { explanation: byId("understanding-text").value });
    });

    const clearButton = byId("clear-trace");
    if (clearButton) clearButton.addEventListener("click", function () {
      const trace = byId("tool-trace");
      while (trace && trace.firstChild) trace.removeChild(trace.firstChild);
      setText("tool-output", "No tools called yet.");
    });
  }

  async function registerWebMCPTools() {
    const modelContext = document.modelContext;
    if (!modelContext || typeof modelContext.registerTool !== "function") {
      setText("connection-status", "Preview mode");
      setText("connection-detail", "Browser agent tools are unavailable; use the manual tool bench.");
      return { mode: "preview", registeredCount: 0 };
    }

    setText("connection-status", "Preview mode");
    setText("connection-detail", "Checking all six WebMCP tool registrations…");

    const registrationPromises = TOOL_DEFINITIONS.map(function (definition) {
      try {
        return Promise.resolve(modelContext.registerTool({
            name: definition.name,
            description: definition.description,
            inputSchema: definition.inputSchema,
            execute: TOOL_HANDLERS[definition.name]
        }));
      } catch (error) {
        return Promise.reject(error);
      }
    });

    const outcomes = await Promise.allSettled(registrationPromises);
    const successful = outcomes.filter(function (outcome) { return outcome.status === "fulfilled"; }).length;

    if (successful === TOOL_DEFINITIONS.length) {
      setText("connection-status", "WebMCP connected");
      setText("connection-detail", "Six of six WebMCP tools registered");
      const dot = byId("connection-dot");
      if (dot) dot.classList.add("is-connected");
      return { mode: "connected", registeredCount: successful };
    }
    setText("connection-status", "Preview mode");
    setText("connection-detail", "Registration incomplete; use the manual tool bench.");
    const dot = byId("connection-dot");
    if (dot) dot.classList.toggle("is-connected", false);
    return { mode: "preview", registeredCount: successful };
  }

  function boot() {
    bindManualControls();
    render();
    const demo = {
      toolNames: TOOL_DEFINITIONS.map(function (definition) { return definition.name; }),
      tools: TOOL_HANDLERS,
      invoke: invoke,
      connection: { mode: "preview", registeredCount: 0, pending: true },
      ready: null
    };
    window.learningMomentCopilotDemo = demo;
    demo.ready = registerWebMCPTools().then(function (connection) {
      demo.connection = connection;
      return connection;
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
}());
