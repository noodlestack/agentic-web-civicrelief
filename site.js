import { App } from "./script.js";

async function confirmIrreversible(items) {
  const dialog = document.getElementById("confirm-dialog");
  if (!dialog || items.length !== 1 || items[0].action !== "submit_relief_request") {
    return window.confirm("Confirm this relief request action?");
  }
  const { recipientName, shelterId } = items[0].arguments ?? {};
  const shelter = App.SHELTERS.find((s) => s.id === shelterId);
  const cart = App.page.getState().requestCart;

  document.getElementById("confirm-title").textContent = "Submit Simulated Relief Request?";
  document.getElementById("confirm-body").textContent =
    "This submits a simulated community supply pickup request in browser memory only.";
  document.getElementById("confirm-details").textContent =
    `Recipient: ${recipientName} | Shelter: ${shelter ? shelter.name : shelterId} | Items: ${cart.items.map((i) => `${i.name} x${i.quantity}`).join(", ") || "None"}`;

  return new Promise((resolve) => {
    const accept = document.getElementById("confirm-accept");
    const decline = document.getElementById("confirm-decline");
    const done = (val) => {
      accept.onclick = null;
      decline.onclick = null;
      dialog.close();
      resolve(val);
    };
    accept.onclick = () => done(true);
    decline.onclick = () => done(false);
    dialog.showModal();
  });
}

async function startAssistant() {
  const status = document.getElementById("assistant-status");
  const siteBase = new URL("./", import.meta.url).href;
  try {
    const { boot } = await import("./runtime/index.js");
    const booted = await boot("#agent-app", {
      originUrl: siteBase,
      sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", siteBase).href
    });
    booted.engine.onActionConfirm = confirmIrreversible;
    const needsKey =
      !booted.engine.mockLLM && (!booted.engine.byokKey || booted.engine.byokKey === "demo");
    status.textContent = needsKey
      ? "Browser agent ready. Add your own LLM provider key in AI model settings below to chat."
      : "CivicRelief Agent connected in browser.";
  } catch (err) {
    status.textContent = "Assistant could not boot; manual directory and request form remain active.";
    console.error("CivicRelief boot error:", err);
  }
}

startAssistant();
