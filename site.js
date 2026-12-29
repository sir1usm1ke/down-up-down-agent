// Mounts the assistant and wires the manual controls.
// Load with: <script type="module" src="site.js"></script>
import { App } from "./app.js";

export class AssistantMount {
  static GREETING =
    "I re-evaluate whatever you point me at: first the top-down read of the target as you gave it, then the bottom-up rebuild from the facts you actually hold, then the top-down synthesis with the honest next steps. What should I take apart?";

  static DIALOGS = {
    reset_session: {
      title: "Clear this session?",
      sentence: "This clears the goal, every ground fact and every step. It cannot be undone.",
      confirm: "Clear the session",
      decline: "Keep everything",
    },
  };

  static async start() {
    const status = document.querySelector("#assistant-status");
    const siteBase = new URL("./", import.meta.url).href;
    try {
      const { boot } = await import("./runtime/index.js");
      const booted = await boot("#agent-app", {
        originUrl: siteBase,
        sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", siteBase).href,
      });
      AssistantMount.engine = booted.engine;
      AssistantMount.defaultReview = booted.engine.onActionConfirm;
      booted.engine.onActionConfirm = AssistantMount.review;
      const needsKey = AssistantMount.needsKey(booted.engine);
      status.textContent = needsKey
        ? "Assistant needs your AI provider key. Add it in AI model settings below."
        : "Assistant connected to this page.";
      if (!needsKey) {
        AssistantMount.greet();
      }
      return booted.engine;
    } catch (error) {
      status.textContent = "The assistant could not load. You can still use the page and the manual controls.";
      console.error("Assistant startup failed", error);
      return null;
    }
  }

  static needsKey(engine) {
    return !engine.mockLLM && !engine.publisherFundedLLM && (!engine.byokKey || engine.byokKey === "demo");
  }

  static greet() {
    const first = document.querySelector("#ns-msgs .ns-msg.bot");
    if (first) {
      first.textContent = AssistantMount.GREETING;
    }
  }

  static async review(items) {
    for (const item of items) {
      if (Object.hasOwn(AssistantMount.DIALOGS, item.action)) {
        const d = AssistantMount.DIALOGS[item.action];
        return window.confirm(d.title + " " + d.sentence + " (" + d.confirm + " / " + d.decline + ")");
      }
    }
    return true;
  }
}

App.init();
AssistantMount.start();
