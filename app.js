// The page object for the Down-Up-Down Re-evaluator.
// One shared state for the manual controls on the page and the assistant's
// website_* actions, so the page and the chat never disagree.
export class App {
  static page = {
    goal: "",
    findings: [],
    steps: [],
    log: [],
  };

  static ok(note) {
    return { ok: true, note: note, state: App.snapshot() };
  }

  static snapshot() {
    return {
      goal: App.page.goal,
      findings: App.page.findings.slice(),
      steps: App.page.steps.slice(),
      finding_count: App.page.findings.length,
      step_count: App.page.steps.length,
    };
  }

  static set_goal(text) {
    const t = String(text).trim();
    if (!t) {
      return { ok: false, reason: "The goal text was empty, so nothing changed. Give the target a short plain sentence." };
    }
    App.page.goal = t;
    App.page.log.push({ at: new Date().toISOString(), what: "goal set" });
    return App.ok('Goal recorded: "' + t + '".');
  }

  static add_finding(label, detail, source) {
    const l = String(label).trim();
    const d = String(detail).trim();
    if (!l || !d) {
      return { ok: false, reason: "A ground fact needs both a short label and its detail; nothing was recorded." };
    }
    App.page.findings.push({ label: l, detail: d, source: source ? String(source).trim() : "visitor" });
    App.page.log.push({ at: new Date().toISOString(), what: "finding: " + l });
    return App.ok('Recorded the fact "' + l + '". ' + App.page.findings.length + " on the ground now.");
  }

  static add_step(step, tool) {
    const s = String(step).trim();
    if (!s) {
      return { ok: false, reason: "A step needs its text; nothing was recorded." };
    }
    App.page.steps.push({ step: s, tool: tool ? String(tool).trim() : "" });
    App.page.log.push({ at: new Date().toISOString(), what: "step: " + s });
    return App.ok("Recorded step " + App.page.steps.length + ': "' + s + '".');
  }

  static reset() {
    App.page.goal = "";
    App.page.findings = [];
    App.page.steps = [];
    App.page.log = [];
    return App.ok("Session cleared.");
  }

  static get_state() {
    return App.ok("Current session state.");
  }

  // The manual controls call the same methods the website_* actions call.
  static init() {
    const wire = (id, fn) => {
      const el = document.querySelector(id);
      if (el) {
        el.addEventListener("click", fn);
      }
    };
    wire("#dud-set-goal", () => {
      App.renderResult(App.set_goal(document.querySelector("#dud-goal").value), "goal");
    });
    wire("#dud-add-finding", () => {
      App.renderResult(
        App.add_finding(
          document.querySelector("#dud-finding-label").value,
          document.querySelector("#dud-finding-detail").value
        ),
        "fact"
      );
    });
    wire("#dud-add-step", () => {
      App.renderResult(App.add_step(document.querySelector("#dud-step").value), "step");
    });
    wire("#dud-reset", () => {
      if (window.confirm("Clear this session? This cannot be undone.")) {
        App.renderResult(App.reset(), "reset");
      }
    });
    App.render();
  }

  static renderResult(result, what) {
    const note = document.querySelector("#dud-note");
    if (note) {
      note.textContent = result.ok ? what + ": " + result.note : "Refused: " + result.reason;
    }
    App.render();
  }

  static render() {
    const goal = document.querySelector("#dud-goal-view");
    if (goal) {
      goal.textContent = App.page.goal || "(no goal set yet)";
    }
    const findings = document.querySelector("#dud-findings-view");
    if (findings) {
      findings.textContent = App.page.findings.length
        ? App.page.findings.map((f) => f.label + ": " + f.detail).join(" | ")
        : "(no ground facts yet)";
    }
    const steps = document.querySelector("#dud-steps-view");
    if (steps) {
      steps.textContent = App.page.steps.length
        ? App.page.steps.map((s, i) => i + 1 + ". " + s.step).join(" | ")
        : "(no steps yet)";
    }
  }
}
