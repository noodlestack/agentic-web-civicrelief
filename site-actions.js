import { App } from "./script.js";

class SiteActions {
  static registerActions(actions) {
    actions.register({
      name: "get_relief_state",
      description:
        "Read live shelters (bed capacity, accessibility, medical station, pet policy, addresses), available relief supply kits (stock and limits), current request cart, latest submission, and emergency hotline. Call before answering any factual question.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getState()
    });

    actions.register({
      name: "add_kit_to_request",
      description:
        "Add a quantity of one relief supply kit to the visitor's request list using a kit id from website_get_relief_state.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["id", "quantity"],
        properties: {
          id: { type: "string", enum: App.page.kitIds() },
          quantity: { type: "integer", minimum: 1, maximum: 4 }
        }
      },
      execute: (args) => App.page.addKit(args.id, args.quantity)
    });

    actions.register({
      name: "set_kit_quantities",
      description:
        "Set exact quantities for one or more relief kits (0 removes a kit).",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["items"],
        properties: {
          items: {
            type: "array",
            minItems: 1,
            maxItems: App.KITS.length,
            items: {
              type: "object",
              additionalProperties: false,
              required: ["id", "quantity"],
              properties: {
                id: { type: "string", enum: App.page.kitIds() },
                quantity: { type: "integer", minimum: 0, maximum: 4 }
              }
            }
          }
        }
      },
      execute: (args) => App.page.setKitQuantities(args.items)
    });

    actions.register({
      name: "submit_relief_request",
      description:
        "Submit the simulated community relief kit pickup request after the visitor confirms.",
      effect: "irreversible",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["recipientName", "shelterId"],
        properties: {
          recipientName: { type: "string", minLength: 1 },
          shelterId: { type: "string", enum: App.page.shelterIds() }
        }
      },
      execute: (args) => App.page.submitRequest(args.recipientName, args.shelterId)
    });
  }
}

export function registerActions(actions) {
  SiteActions.registerActions(actions);
}
