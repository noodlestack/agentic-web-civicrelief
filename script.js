export class CivicReliefApp {
  static SHELTERS = [
    {
      id: "shelter-north",
      name: "Northside Civic Gymnasium",
      district: "North District",
      bedsAvailable: 42,
      capacity: 120,
      accessible: true,
      medicalStation: true,
      petFriendly: false,
      hours: "24/7 Emergency Operations",
      address: "140 Rizal Avenue, North District"
    },
    {
      id: "shelter-harbor",
      name: "Harborview Elementary Hall",
      district: "Coastal Zone",
      bedsAvailable: 19,
      capacity: 80,
      accessible: true,
      medicalStation: false,
      petFriendly: true,
      hours: "24/7 Emergency Operations",
      address: "88 Baywalk Road, Coastal Zone"
    },
    {
      id: "shelter-east",
      name: "East Ridge Community Center",
      district: "East Highlands",
      bedsAvailable: 65,
      capacity: 150,
      accessible: true,
      medicalStation: true,
      petFriendly: true,
      hours: "24/7 Emergency Operations",
      address: "220 Highland Terrace, East Highlands"
    }
  ];

  static KITS = [
    {
      id: "kit-water",
      name: "72-Hour Water & Purification Kit",
      category: "Hydration",
      stock: 85,
      maxPerRequest: 4,
      contents: "12L potable water pouches, chlorine purification tablets, collapsible jerrycan"
    },
    {
      id: "kit-firstaid",
      name: "Solar First-Aid & Power Pack",
      category: "Medical & Power",
      stock: 48,
      maxPerRequest: 2,
      contents: "Trauma bandage set, antiseptic wipes, solar hand-crank radio + USB powerbank"
    },
    {
      id: "kit-infant",
      name: "Infant & Family Care Bundle",
      category: "Family",
      stock: 30,
      maxPerRequest: 2,
      contents: "Diapers, sterilized wipes, thermal blankets, hygiene essentials"
    },
    {
      id: "kit-mobility",
      name: "Senior & Mobility Assistance Kit",
      category: "Accessibility",
      stock: 22,
      maxPerRequest: 2,
      contents: "Reflective safety vest, whistle, thermal poncho, medication cooler pouch"
    }
  ];

  constructor() {
    this.requestCart = new Map();
    this.cartVersion = 1;
    this.latestSubmission = null;
  }

  kitIds() {
    return CivicReliefApp.KITS.map((k) => k.id);
  }

  shelterIds() {
    return CivicReliefApp.SHELTERS.map((s) => s.id);
  }

  getState() {
    const items = [];
    for (const [id, quantity] of this.requestCart.entries()) {
      const kit = CivicReliefApp.KITS.find((k) => k.id === id);
      if (kit && quantity > 0) {
        items.push({ id, name: kit.name, quantity });
      }
    }
    return {
      siteName: "CivicRelief Hub",
      simulationNotice: "Simulated community relief coordination portal for demonstration; no real dispatch occurs.",
      hotline: "+63-2-8911-0000 (Demo)",
      shelters: CivicReliefApp.SHELTERS,
      kits: CivicReliefApp.KITS,
      requestCart: {
        version: this.cartVersion,
        totalItems: items.reduce((acc, i) => acc + i.quantity, 0),
        items
      },
      latestSubmission: this.latestSubmission,
      timestamp: new Date().toISOString()
    };
  }

  addKit(id, quantity) {
    const kit = CivicReliefApp.KITS.find((k) => k.id === id);
    if (!kit) return { ok: false, reason: `Unknown kit id: ${id}`, field: "id" };
    if (!Number.isInteger(quantity) || quantity < 1) {
      return { ok: false, reason: "Quantity must be a positive integer.", field: "quantity" };
    }
    const current = this.requestCart.get(id) ?? 0;
    const next = current + quantity;
    if (next > kit.maxPerRequest) {
      return {
        ok: false,
        reason: `Maximum ${kit.maxPerRequest} per request for ${kit.name}.`,
        field: "quantity"
      };
    }
    this.requestCart.set(id, next);
    this.cartVersion += 1;
    this.render();
    return { ok: true, requestCart: this.getState().requestCart };
  }

  setKitQuantities(lines) {
    if (!Array.isArray(lines) || lines.length === 0) {
      return { ok: false, reason: "Provide at least one kit line.", field: "items" };
    }
    for (const line of lines) {
      const kit = CivicReliefApp.KITS.find((k) => k.id === line.id);
      if (!kit) return { ok: false, reason: `Unknown kit id: ${line.id}`, field: "items" };
      if (!Number.isInteger(line.quantity) || line.quantity < 0 || line.quantity > kit.maxPerRequest) {
        return {
          ok: false,
          reason: `Quantity for ${kit.name} must be between 0 and ${kit.maxPerRequest}.`,
          field: "items"
        };
      }
    }
    for (const line of lines) {
      if (line.quantity === 0) this.requestCart.delete(line.id);
      else this.requestCart.set(line.id, line.quantity);
    }
    this.cartVersion += 1;
    this.render();
    return { ok: true, requestCart: this.getState().requestCart };
  }

  submitRequest(recipientName, shelterId) {
    const name = String(recipientName ?? "").trim();
    if (!name) return { ok: false, reason: "Recipient name is required.", field: "recipientName" };
    const shelter = CivicReliefApp.SHELTERS.find((s) => s.id === shelterId);
    if (!shelter) return { ok: false, reason: `Unknown shelter id: ${shelterId}`, field: "shelterId" };
    const state = this.getState();
    if (state.requestCart.items.length === 0) {
      return { ok: false, reason: "Add at least one relief kit before submitting.", field: "items" };
    }
    const confirmationCode = `CR-${Math.floor(100000 + Math.random() * 900000)}`;
    this.latestSubmission = {
      confirmationCode,
      recipientName: name,
      shelterId: shelter.id,
      shelterName: shelter.name,
      items: state.requestCart.items,
      submittedAt: new Date().toISOString()
    };
    this.requestCart.clear();
    this.cartVersion += 1;
    this.render();
    return { ok: true, submission: this.latestSubmission };
  }

  render() {
    if (typeof document === "undefined") return;

    const shelterList = document.getElementById("shelter-list");
    if (shelterList) {
      shelterList.innerHTML = CivicReliefApp.SHELTERS.map(
        (s) => `
        <article class="item-box">
          <h3>${s.name}</h3>
          <div class="muted">${s.address}</div>
          <div><strong>${s.bedsAvailable}</strong> / ${s.capacity} beds open</div>
          <div class="tag-row">
            ${s.accessible ? '<span class="tag">Wheelchair Accessible</span>' : ""}
            ${s.medicalStation ? '<span class="tag">Medical Station</span>' : ""}
            ${s.petFriendly ? '<span class="tag">Pet Friendly</span>' : ""}
          </div>
        </article>`
      ).join("");
    }

    const kitList = document.getElementById("kit-list");
    if (kitList) {
      kitList.innerHTML = CivicReliefApp.KITS.map(
        (k) => `
        <article class="item-box">
          <h3>${k.name}</h3>
          <div class="muted">${k.contents}</div>
          <div class="tag-row">
            <span class="tag">${k.category}</span>
            <span class="tag">Stock: ${k.stock}</span>
            <span class="tag">Limit: ${k.maxPerRequest}</span>
          </div>
          <button type="button" class="btn-secondary" data-add-kit="${k.id}">Add 1 Kit</button>
        </article>`
      ).join("");
      kitList.querySelectorAll("[data-add-kit]").forEach((btn) => {
        btn.addEventListener("click", () => this.addKit(btn.getAttribute("data-add-kit"), 1));
      });
    }

    const select = document.getElementById("req-shelter");
    if (select && select.options.length === 0) {
      CivicReliefApp.SHELTERS.forEach((s) => {
        const opt = document.createElement("option");
        opt.value = s.id;
        opt.textContent = `${s.name} (${s.bedsAvailable} beds)`;
        select.appendChild(opt);
      });
    }

    const state = this.getState();
    const countEl = document.getElementById("req-count");
    if (countEl) countEl.textContent = String(state.requestCart.totalItems);

    const reqItems = document.getElementById("request-items");
    if (reqItems) {
      reqItems.innerHTML =
        state.requestCart.items.length === 0
          ? '<p class="muted">No kits selected yet. Add kits above or ask the assistant below.</p>'
          : state.requestCart.items
              .map(
                (i) =>
                  `<div class="req-line"><span>${i.name} × ${i.quantity}</span><button type="button" class="btn-secondary" data-rm-kit="${i.id}">Remove</button></div>`
              )
              .join("");
      reqItems.querySelectorAll("[data-rm-kit]").forEach((btn) => {
        btn.addEventListener("click", () =>
          this.setKitQuantities([{ id: btn.getAttribute("data-rm-kit"), quantity: 0 }])
        );
      });
    }

    const conf = document.getElementById("req-confirmation");
    if (conf && this.latestSubmission) {
      conf.hidden = false;
      conf.textContent = `Simulated Pickup Request ${this.latestSubmission.confirmationCode} confirmed for ${this.latestSubmission.recipientName} at ${this.latestSubmission.shelterName}.`;
    }
  }
}

export const App = {
  page: new CivicReliefApp(),
  KITS: CivicReliefApp.KITS,
  SHELTERS: CivicReliefApp.SHELTERS
};

if (typeof document !== "undefined") {
  App.page.render();
  const form = document.getElementById("request-form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("req-name")?.value ?? "";
      const shelterId = document.getElementById("req-shelter")?.value ?? "";
      App.page.submitRequest(name, shelterId);
    });
  }
}
