// Registers this website's operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
// Every action calls the same methods the page's manual controls use, so the page and
// the chat share one state. Operations return {ok: false, reason} when they refuse
// input, before changing anything. A throw is reported as "unknown".
import { App } from "./app.js";

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.readStateAction());
    actions.register(SiteActions.setGoalAction());
    actions.register(SiteActions.recordFindingAction());
    actions.register(SiteActions.recordStepAction());
    actions.register(SiteActions.resetSessionAction());
  }

  static readStateAction() {
    return {
      name: "get_session_state",
      description:
        "Reads the current re-evaluation session: the goal the visitor pointed at, every ground fact recorded, and every step proposed so far.",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      effect: "read",
      execute: async () => App.get_state(),
    };
  }

  static setGoalAction() {
    return {
      name: "set_goal",
      description:
        "Points the re-evaluator at a target: the goal, task, plan or purchase the visitor wants re-evaluated. Writes one short plain sentence.",
      inputSchema: {
        type: "object",
        properties: {
          goal: {
            type: "string",
            maxLength: 400,
            description: "The target in one short plain sentence, as the visitor gave it.",
          },
        },
        required: ["goal"],
      },
      effect: "write",
      execute: async (args) => App.set_goal(args.goal),
    };
  }

  static recordFindingAction() {
    return {
      name: "record_finding",
      description:
        "Records one ground fact the bottom-up rebuild found: something the visitor actually knows, has, wants or can do.",
      inputSchema: {
        type: "object",
        properties: {
          label: {
            type: "string",
            maxLength: 80,
            description: 'A short label for the fact, such as "budget" or "existing skill".',
          },
          detail: {
            type: "string",
            maxLength: 600,
            description: "The fact itself, exactly as the visitor gave it.",
          },
          source: {
            type: "string",
            maxLength: 120,
            description: 'Where the fact came from, such as "visitor" or a page the visitor named. Leave out for "visitor".',
          },
        },
        required: ["label", "detail"],
      },
      effect: "write",
      execute: async (args) => App.add_finding(args.label, args.detail, args.source),
    };
  }

  static recordStepAction() {
    return {
      name: "record_step",
      description:
        "Records one step of the top-down synthesis: the honest next move after the ground facts reshaped the target.",
      inputSchema: {
        type: "object",
        properties: {
          step: {
            type: "string",
            maxLength: 600,
            description: "The step in plain language.",
          },
          tool: {
            type: "string",
            maxLength: 120,
            description: "The right tool or method for this step, when the step has one. Leave out when it does not.",
          },
        },
        required: ["step"],
      },
      effect: "write",
      execute: async (args) => App.add_step(args.step, args.tool),
    };
  }

  static resetSessionAction() {
    return {
      name: "reset_session",
      description:
        "Clears the whole session: the goal, every ground fact and every step. Cannot be undone, so the visitor confirms it first.",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      effect: "irreversible",
      execute: async () => App.reset(),
    };
  }
}

// The runtime calls the module's registerActions export.
export const registerActions = SiteActions.registerActions;
