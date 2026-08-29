"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const APP_PATH = path.join(__dirname, "app.js");
const source = fs.readFileSync(APP_PATH, "utf8");
const RELEASE_FILES = ["LICENSE", "README.md", "DEVPOST_SUBMISSION.md", "DEMO_SCRIPT.md"];
const PUBLIC_FILES = ["README.md", "DEVPOST_SUBMISSION.md", "DEMO_SCRIPT.md"];
const RUNTIME_FILES = ["index.html", "styles.css", "app.js"];
const EXPECTED_NAMES = [
  "get-learning-moment-state",
  "record-student-attempt",
  "request-scaffold-hint",
  "advance-learning-phase",
  "check-understanding",
  "show-parent-summary"
];

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function read(relativePath) {
  return fs.readFileSync(path.join(__dirname, relativePath), "utf8");
}

function assertIncludes(sourceText, expected, message) {
  assert(sourceText.includes(expected), message || ("missing required text: " + expected));
}

function verifyReleaseFileCompleteness() {
  RELEASE_FILES.forEach(function (relativePath) {
    assert(fs.existsSync(path.join(__dirname, relativePath)), "missing release file: " + relativePath);
  });

  const license = read("LICENSE");
  assertIncludes(license, "MIT License", "LICENSE must use the standard MIT license");
  assertIncludes(license, "Copyright (c) 2026 Learning Moment Copilot contributors", "LICENSE copyright holder or year is incorrect");
  assertIncludes(license, "Permission is hereby granted, free of charge", "LICENSE is missing the MIT grant");
  assertIncludes(license, "THE SOFTWARE IS PROVIDED \"AS IS\"", "LICENSE is missing the MIT warranty disclaimer");

  const readme = read("README.md");
  [
    "## Problem",
    "## Audience",
    "ages 10–12",
    "## Why WebMCP",
    "## Six-tool workflow",
    "## Run locally",
    "node verify.js",
    "## Architecture",
    "shared handler",
    "## Privacy and learning boundary",
    "## Browser compatibility",
    "ChatGPT in-app browser",
    "Chrome 149+",
    "testing flag",
    "origin trial",
    "Preview mode",
    "## Limitations",
    "## Challenge-period provenance",
    "https://github.com/Tracker871/learning-moment-copilot-webmcp",
    "https://tracker871.github.io/learning-moment-copilot-webmcp/",
    "[DEMO VIDEO URL]"
  ].forEach(function (requiredText) {
    assertIncludes(readme, requiredText, "README is missing required release content: " + requiredText);
  });

  const devpost = read("DEVPOST_SUBMISSION.md");
  [
    "## Title",
    "## One-line pitch",
    "## Problem",
    "## Solution",
    "## How WebMCP is used",
    "## Impact",
    "## Technical implementation",
    "## Challenges and learning",
    "## Limitations",
    "https://github.com/Tracker871/learning-moment-copilot-webmcp",
    "https://tracker871.github.io/learning-moment-copilot-webmcp/",
    "[DEMO VIDEO URL]"
  ].forEach(function (requiredText) {
    assertIncludes(devpost, requiredText, "Devpost draft is missing required field: " + requiredText);
  });

  const demo = read("DEMO_SCRIPT.md");
  assertIncludes(demo, "Target runtime: 2:40", "demo target must be 2:40 within the 2:30–2:45 window");
  assertIncludes(demo, "Hard stop: before 3:00", "demo must declare a sub-three-minute hard stop");
  assertIncludes(demo, "Manual fallback", "demo must document an honest manual fallback");
  EXPECTED_NAMES.forEach(function (name) {
    assertIncludes(demo, "`" + name + "`", "demo is missing canonical tool call: " + name);
  });
  const timestamps = demo.match(/^### \d:\d{2}–\d:\d{2}/gm) || [];
  assert(timestamps.length >= 8, "demo must provide exact timestamps for each beat");
  assert(timestamps[timestamps.length - 1].includes("2:40"), "demo storyboard must end at 2:40");
}

function verifyHtmlAndReferences() {
  const html = read("index.html");
  assert(/^<!doctype html>/i.test(html), "index.html is missing a doctype");
  assert(/<html\s+lang="en">/i.test(html), "index.html must declare its language");
  assert(/<meta\s+name="viewport"/i.test(html), "index.html is missing its viewport declaration");
  assert(/<link\s+rel="stylesheet"\s+href="styles\.css">/i.test(html), "index.html must reference local styles.css");
  assert(/<script\s+src="app\.js"><\/script>/i.test(html), "index.html must reference local app.js");
  assertIncludes(html, "The child keeps the thinking. The agent keeps the learning moment moving.", "product promise is not visible in index.html");
  assert((html.match(/data-tool=/g) || []).length === 2, "simple manual tool buttons changed unexpectedly");
  ["attempt-form", "hint-form", "advance-button", "understanding-form", "parent-summary", "tool-output", "tool-trace"].forEach(function (id) {
    assert(html.includes("id=\"" + id + "\""), "index.html is missing required UI reference: " + id);
  });
}

function verifyExactlySixToolDefinitions() {
  const definitionBlock = source.match(/const TOOL_DEFINITIONS = \[([\s\S]*?)\n  \];/);
  assert(definitionBlock, "TOOL_DEFINITIONS block is missing");
  const names = [];
  const matcher = /\{ name: "([^"]+)"/g;
  let match = matcher.exec(definitionBlock[1]);
  while (match) {
    names.push(match[1]);
    match = matcher.exec(definitionBlock[1]);
  }
  assert(names.length === 6, "source must define exactly six WebMCP tools");
  assert(JSON.stringify(names) === JSON.stringify(EXPECTED_NAMES), "source tool names or order changed");
  assert((source.match(/modelContext\.registerTool\(/g) || []).length === 1, "WebMCP registration must use one shared registration loop");
}

function verifyForbiddenRuntimeAndDependencies() {
  const runtimeSource = RUNTIME_FILES.map(function (relativePath) { return read(relativePath); }).join("\n");
  const forbiddenRuntimeFragments = [
    "fetch" + "(",
    "XML" + "HttpRequest",
    "Web" + "Socket",
    "Event" + "Source",
    "send" + "Beacon",
    "local" + "Storage",
    "session" + "Storage",
    "indexed" + "DB",
    "service" + "Worker",
    "document." + "cookie",
    ".inner" + "HTML",
    "insertAdjacent" + "HTML",
    "eval" + "(",
    "new Function" + "(",
    "import" + "(",
    "http" + "://",
    "https" + "://",
    "//cdn" + ".",
    "@import"
  ];
  forbiddenRuntimeFragments.forEach(function (fragment) {
    assert(!runtimeSource.includes(fragment), "forbidden runtime API or external asset reference: " + fragment);
  });

  const forbiddenArtifacts = [
    "node_modules",
    "package.json",
    "package-lock.json",
    "pnpm-lock.yaml",
    "yarn.lock",
    "bun.lock",
    "bun.lockb"
  ];
  forbiddenArtifacts.forEach(function (relativePath) {
    assert(!fs.existsSync(path.join(__dirname, relativePath)), "forbidden dependency artifact: " + relativePath);
  });
}

function verifyPublicSafetyAndTruthfulness() {
  const releaseSource = RELEASE_FILES.concat(RUNTIME_FILES).map(function (relativePath) {
    return "\nFILE " + relativePath + "\n" + read(relativePath);
  }).join("\n");
  const publicSource = PUBLIC_FILES.map(function (relativePath) { return read(relativePath); }).join("\n");

  const forbiddenSensitivePatterns = [
    { pattern: /\/Users\//i, label: "local absolute path" },
    { pattern: /BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY/i, label: "private key" },
    { pattern: /(?:api[_-]?key|client[_-]?secret|access[_-]?token)\s*[:=]\s*["'][^"']+/i, label: "credential-like value" },
    { pattern: /Bearer\s+[A-Za-z0-9._~+\/-]{12,}/i, label: "bearer token" },
    { pattern: /(?:Bj[oö]rn|Bjoern|Greg)\b/i, label: "personal identifier" },
    { pattern: /\b(?:street address|home address|employer|family data|child data)\b/i, label: "private personal-data phrase" }
  ];
  forbiddenSensitivePatterns.forEach(function (entry) {
    assert(!entry.pattern.test(releaseSource), "release packet contains a " + entry.label);
  });

  const unsupportedClaimPatterns = [
    /\b(?:is|now) live\b/i,
    /\bdeployed (?:at|to|on)\b/i,
    /\bpublicly available\b/i,
    /\bsubmitted to Devpost\b/i,
    /\bpublished (?:repository|demo|video|app)\b/i,
    /\bverified (?:in|on|with) (?:live )?(?:Chrome|ChatGPT|WebMCP)\b/i
  ];
  unsupportedClaimPatterns.forEach(function (pattern) {
    assert(!pattern.test(publicSource), "public copy contains an unsupported live/public claim: " + pattern);
  });
  ["[DEMO VIDEO URL]"].forEach(function (placeholder) {
    assert((publicSource.match(new RegExp(placeholder.replace(/[\[\]]/g, "\\$&"), "g")) || []).length >= 2, "pending link placeholder is not consistently preserved: " + placeholder);
  });

  const answerLeakPatterns = [
    /(?:=|equals|is|gets?|receive[sd]?)\s*(?:six|6)\s*(?:stickers?|per pack|in each pack)/i,
    /(?:each|every) pack (?:gets?|has|contains|receives?)\s*(?:six|6)/i,
    /(?:final|numeric) answer\s*(?:is|:|=)\s*(?:six|6)/i
  ];
  answerLeakPatterns.forEach(function (pattern) {
    assert(!pattern.test(releaseSource), "release packet leaks the final numeric answer");
  });
}

function parseHexColor(value) {
  const hex = value.replace("#", "");
  const normalized = hex.length === 3 ? hex.split("").map(function (digit) { return digit + digit; }).join("") : hex;
  return [0, 2, 4].map(function (offset) { return parseInt(normalized.slice(offset, offset + 2), 16) / 255; });
}

function relativeLuminance(hex) {
  const channels = parseHexColor(hex).map(function (channel) {
    return channel <= 0.03928 ? channel / 12.92 : Math.pow((channel + 0.055) / 1.055, 2.4);
  });
  return (0.2126 * channels[0]) + (0.7152 * channels[1]) + (0.0722 * channels[2]);
}

function contrastRatio(foreground, background) {
  const lighter = Math.max(relativeLuminance(foreground), relativeLuminance(background));
  const darker = Math.min(relativeLuminance(foreground), relativeLuminance(background));
  return (lighter + 0.05) / (darker + 0.05);
}

function verifyContrastPairs() {
  const css = read("styles.css");
  const tokens = {};
  const matcher = /--([a-z-]+):\s*(#[0-9a-f]{3,6})\s*;/gi;
  let match = matcher.exec(css);
  while (match) {
    tokens[match[1]] = match[2];
    match = matcher.exec(css);
  }
  [
    ["ink", "paper"],
    ["ink", "white"],
    ["muted", "white"],
    ["sage-dark", "white"],
    ["coral", "white"]
  ].forEach(function (pair) {
    assert(tokens[pair[0]] && tokens[pair[1]], "missing contrast token pair: " + pair.join("/"));
    const ratio = contrastRatio(tokens[pair[0]], tokens[pair[1]]);
    assert(ratio >= 4.5, pair.join(" on ") + " contrast is below WCAG AA: " + ratio.toFixed(2));
  });
  assertIncludes(css, ":focus-visible", "visible keyboard focus styling is missing");
  assertIncludes(css, "prefers-reduced-motion: reduce", "reduced-motion rule is missing");
  assertIncludes(css, "overflow-wrap: anywhere", "long-text containment rule is missing");
  assertIncludes(css, "min-width: 0", "flex/grid text containment rule is missing");
}

function plain(value) {
  return JSON.parse(JSON.stringify(value));
}

function makeClassList() {
  const values = new Set();
  return {
    add: function (name) { values.add(name); },
    toggle: function (name, force) { if (force) values.add(name); else values.delete(name); },
    contains: function (name) { return values.has(name); }
  };
}

function makeNode(id) {
  const listeners = {};
  return {
    id: id,
    textContent: "",
    value: "",
    disabled: false,
    hidden: false,
    firstChild: null,
    children: [],
    classList: makeClassList(),
    addEventListener: function (name, fn) { listeners[name] = fn; },
    getAttribute: function () { return null; },
    prepend: function (child) { this.children.unshift(child); this.firstChild = this.children[0] || null; },
    removeChild: function (child) { this.children = this.children.filter(function (item) { return item !== child; }); this.firstChild = this.children[0] || null; }
  };
}

async function createRuntime(options) {
  const nodes = {};
  const registrations = [];
  const registrationAttempts = [];
  const document = {
    readyState: "complete",
    getElementById: function (id) {
      if (!nodes[id]) nodes[id] = makeNode(id);
      return nodes[id];
    },
    querySelectorAll: function () { return []; },
    createElement: function (tag) { return makeNode(tag); },
    addEventListener: function () {}
  };
  if (options && options.connected) {
    document.modelContext = {
      registerTool: function (definition) {
        registrationAttempts.push(definition);
        if (options.failName === definition.name) {
          if (options.rejectPromise) {
            const rejected = new Promise(function (resolve, reject) {
              setTimeout(function () { reject(new Error("simulated asynchronous registration rejection")); }, 5);
            });
            rejected.catch(function () {});
            return rejected;
          }
          throw new Error("simulated registration failure");
        }
        registrations.push(definition);
        return Promise.resolve({ registered: definition.name });
      }
    };
  }
  const window = {};
  const context = vm.createContext({ window: window, document: document, console: console });
  vm.runInContext(source, context, { filename: APP_PATH });
  const demo = window.learningMomentCopilotDemo;
  const pendingStatus = nodes["connection-status"].textContent;
  if (demo.ready && typeof demo.ready.then === "function") {
    await demo.ready;
  } else {
    await new Promise(function (resolve) { setTimeout(resolve, 15); });
  }
  return { demo: demo, registrations: registrations, registrationAttempts: registrationAttempts, nodes: nodes, pendingStatus: pendingStatus };
}

function snapshot(demo) {
  return plain(demo.tools["get-learning-moment-state"]({}));
}

async function verifyConnectedRegistration() {
  const runtime = await createRuntime({ connected: true });
  assert(runtime.registrations.length === 6, "expected exactly six registrations");
  assert(runtime.pendingStatus !== "WebMCP connected", "registration must remain in Preview mode until all promises settle");
  assert(JSON.stringify(runtime.registrations.map(function (item) { return item.name; })) === JSON.stringify(EXPECTED_NAMES), "registered names or order changed");
  runtime.registrations.forEach(function (definition) {
    assert(typeof definition.execute === "function", definition.name + " has no executable handler");
  });
  assert(runtime.demo.connection.mode === "connected", "six successful registrations must report connected");
  assert(runtime.nodes["connection-status"].textContent === "WebMCP connected", "connected label missing");
  runtime.registrations.forEach(function (definition) {
    assert(definition.execute === runtime.demo.tools[definition.name], definition.name + " does not share the public handler identity");
  });
  return runtime;
}

function verifyCanonicalSequence(runtime) {
  const tools = runtime.demo.tools;
  const initial = plain(tools["get-learning-moment-state"]({}));
  assert(initial.ok && initial.state.phase === "notice", "initial phase must be notice");
  assert(initial.state.task && initial.state.allowedNextActions.includes("advance-learning-phase:plan"), "public task or allowed next actions missing");
  assert(plain(tools["advance-learning-phase"]({ phase: "plan" })).ok, "notice to plan should work");
  const attempt = "I think I should subtract the saved stickers first.";
  assert(plain(tools["record-student-attempt"]({ attempt: attempt })).state.phase === "try", "recording must enter try");
  assert(runtime.nodes["student-attempt-text"].textContent === attempt && runtime.nodes["student-attempt-entry"].hidden === false, "student attempt is not visibly rendered");
  assert(plain(tools["request-scaffold-hint"]({ focus: "operation" })).ok, "operation scaffold should work");
  const explanation = "I remove the saved stickers, then share what remains equally.";
  const checked = plain(tools["check-understanding"]({ explanation: explanation }));
  assert(checked.ok && checked.state.phase === "explain", "check must enter explain");
  assert(typeof checked.reflectionQuestion === "string" && checked.reflectionQuestion.length > 0, "reflection question missing");
  assert(runtime.nodes["student-reflection-text"].textContent === explanation && runtime.nodes["student-reflection-entry"].hidden === false, "student explanation is not visibly rendered");
  const summary = plain(tools["show-parent-summary"]({}));
  assert(summary.ok && summary.summary.phase === "explain" && summary.summary.hintCount === 1, "canonical summary state mismatch");
  assert(runtime.nodes["parent-summary"].hidden === false, "parent summary did not open visibly");
  assert(runtime.nodes["parent-phase"].textContent === "Explain" && runtime.nodes["parent-hints"].textContent === "1", "visible parent summary fields are stale");
  assert(Array.isArray(summary.summary.behaviorLabels), "behavior labels missing");
  const serialized = JSON.stringify(summary);
  assert(!serialized.includes(attempt) && !serialized.includes(explanation), "parent summary leaked raw student text");
  assert(!/correct|incorrect|score|answer/i.test(serialized), "parent summary contains a correctness label");
}

async function verifyInvalidCallsDoNotMutate() {
  const runtime = await createRuntime({ connected: true });
  const tools = runtime.demo.tools;
  const before = snapshot(runtime.demo);
  const badText = plain(tools["record-student-attempt"]({ attempt: "   " }));
  assert(!badText.ok && badText.error.code === "INVALID_TEXT", "blank attempt must fail");
  assert(JSON.stringify(snapshot(runtime.demo)) === JSON.stringify(before), "blank attempt mutated state");
  const badTransition = plain(tools["advance-learning-phase"]({ phase: "explain" }));
  assert(!badTransition.ok && badTransition.error.code === "NON_ADJACENT_TRANSITION", "non-adjacent transition must fail");
  assert(JSON.stringify(snapshot(runtime.demo)) === JSON.stringify(before), "bad transition mutated state");
  const badFocus = plain(tools["request-scaffold-hint"]({ focus: "solve" }));
  assert(!badFocus.ok && badFocus.error.code === "INVALID_FOCUS", "unknown hint focus must fail");
  assert(JSON.stringify(snapshot(runtime.demo)) === JSON.stringify(before), "bad focus mutated state");
  const blankCheck = plain(tools["check-understanding"]({ explanation: "\n\t" }));
  assert(!blankCheck.ok && blankCheck.error.code === "INVALID_TEXT", "blank explanation must fail");
  assert(JSON.stringify(snapshot(runtime.demo)) === JSON.stringify(before), "blank explanation mutated state");
  const wrongType = plain(tools["record-student-attempt"]({ attempt: 42 }));
  assert(!wrongType.ok && wrongType.error.code === "INVALID_TEXT", "non-string attempt must fail");
  assert(JSON.stringify(snapshot(runtime.demo)) === JSON.stringify(before), "non-string attempt mutated state");

  const samePhase = plain(tools["advance-learning-phase"]({ phase: "notice" }));
  assert(!samePhase.ok && samePhase.error.code === "NON_ADJACENT_TRANSITION", "same-phase transition must fail");
  assert(JSON.stringify(snapshot(runtime.demo)) === JSON.stringify(before), "same-phase transition mutated state");

  const transitionRuntime = await createRuntime({ connected: true });
  const transitionTools = transitionRuntime.demo.tools;
  transitionTools["advance-learning-phase"]({ phase: "plan" });
  transitionTools["record-student-attempt"]({ attempt: "A process-only approach" });
  const beforeBackward = snapshot(transitionRuntime.demo);
  const backward = plain(transitionTools["advance-learning-phase"]({ phase: "plan" }));
  assert(!backward.ok && backward.error.code === "NON_ADJACENT_TRANSITION", "backward transition must fail");
  assert(JSON.stringify(snapshot(transitionRuntime.demo)) === JSON.stringify(beforeBackward), "backward transition mutated state");
}

async function verifyHintLimit() {
  const runtime = await createRuntime({ connected: true });
  const tools = runtime.demo.tools;
  assert(plain(tools["request-scaffold-hint"]({ focus: "operation" })).ok, "hint one failed");
  assert(plain(tools["request-scaffold-hint"]({ focus: "operation" })).ok, "hint two failed");
  const before = snapshot(runtime.demo);
  const third = plain(tools["request-scaffold-hint"]({ focus: "quantities" }));
  assert(!third.ok && third.error.code === "HINT_LIMIT_REACHED", "third hint must fail");
  assert(JSON.stringify(snapshot(runtime.demo)) === JSON.stringify(before), "third hint mutated state");
}

async function verifyHostileAndLongText() {
  const runtime = await createRuntime({ connected: true });
  const tools = runtime.demo.tools;
  const before = snapshot(runtime.demo);
  const longResult = plain(tools["record-student-attempt"]({ attempt: "x".repeat(281) }));
  assert(!longResult.ok && longResult.error.code === "INVALID_TEXT", "overlong input must fail");
  assert(JSON.stringify(snapshot(runtime.demo)) === JSON.stringify(before), "overlong input mutated state");
  const maximum = "x".repeat(280);
  assert(plain(tools["record-student-attempt"]({ attempt: maximum })).ok, "exactly 280 characters must be accepted");
  assert(runtime.nodes["student-attempt-text"].textContent === maximum, "280-character attempt was not rendered as text");
  const hostile = "<img src=x onerror=alert('student-text')> & <script>throw 1</script>";
  assert(plain(tools["record-student-attempt"]({ attempt: hostile })).ok, "XSS-like text should be treated as inert text");
  const summary = JSON.stringify(plain(tools["show-parent-summary"]({})));
  assert(!summary.includes(hostile) && !summary.includes("student-text"), "hostile raw text leaked into summary");
  const stateText = JSON.stringify(snapshot(runtime.demo));
  assert(!stateText.includes(hostile) && !stateText.includes("student-text"), "hostile raw text leaked into public state");
  const traceText = runtime.nodes["tool-trace"].children.map(function (node) { return node.textContent; }).join("\n");
  assert(!traceText.includes(hostile) && !traceText.includes("student-text"), "hostile raw text leaked into tool trace");
}

async function verifyPreview() {
  const runtime = await createRuntime({ connected: false });
  assert(runtime.registrations.length === 0, "preview must make zero registrations");
  assert(runtime.demo.connection.mode === "preview" && runtime.demo.connection.registeredCount === 0, "preview status mismatch");
  assert(runtime.nodes["connection-status"].textContent === "Preview mode", "preview label missing");
  assert(!Object.prototype.hasOwnProperty.call(runtime.demo, "modelContext"), "demo must not polyfill modelContext");

  const partial = await createRuntime({ connected: true, failName: "check-understanding" });
  assert(partial.registrations.length === 5, "partial runtime should have five successful registrations");
  assert(partial.demo.connection.mode === "preview" && partial.demo.connection.registeredCount === 5, "partial registration must stay in Preview mode");
  assert(partial.nodes["connection-status"].textContent === "Preview mode", "partial registration reported a false connection");

  const rejected = await createRuntime({ connected: true, failName: "check-understanding", rejectPromise: true });
  assert(rejected.registrationAttempts.length === 6, "all six registration outcomes must be awaited");
  assert(rejected.pendingStatus !== "WebMCP connected", "registration reported connected before promises settled");
  assert(rejected.demo.connection.mode === "preview" && rejected.demo.connection.registeredCount === 5, "a rejected registration promise must keep Preview mode");
  assert(rejected.nodes["connection-status"].textContent === "Preview mode", "rejected registration promise reported a false connection");
}

async function verifySerialization() {
  const runtime = await createRuntime({ connected: true });
  EXPECTED_NAMES.forEach(function (name) {
    let input = {};
    if (name === "record-student-attempt") input = { attempt: "An approach" };
    if (name === "request-scaffold-hint") input = { focus: "operation" };
    if (name === "advance-learning-phase") input = { phase: "explain" };
    if (name === "check-understanding") input = { explanation: "A story-based explanation" };
    const result = runtime.demo.tools[name](input);
    const encoded = JSON.stringify(result);
    assert(typeof encoded === "string", name + " result is not JSON serializable");
    const decoded = JSON.parse(encoded);
    assert(typeof decoded.ok === "boolean", name + " result lacks structured ok flag");
    if (!decoded.ok) assert(decoded.error && typeof decoded.error.code === "string" && typeof decoded.error.message === "string", name + " error shape is invalid");
  });
}

(async function () {
  verifyReleaseFileCompleteness();
  verifyHtmlAndReferences();
  verifyExactlySixToolDefinitions();
  verifyForbiddenRuntimeAndDependencies();
  verifyPublicSafetyAndTruthfulness();
  verifyContrastPairs();
  const connected = await verifyConnectedRegistration();
  verifyCanonicalSequence(connected);
  await verifyInvalidCallsDoNotMutate();
  await verifyHintLimit();
  await verifyHostileAndLongText();
  await verifyPreview();
  await verifySerialization();
  process.stdout.write("PASS: release files, public-copy safety, source/HTML sanity, WCAG contrast, exactly six tools, registration truthfulness, canonical flow, privacy, validation, hint limit, hostile text, preview mode, and JSON serialization verified.\n");
}()).catch(function (error) {
  process.stderr.write("FAIL: " + error.message + "\n");
  process.exitCode = 1;
});
