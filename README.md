# CivicRelief Hub — Open Agentic Web Challenge

A browser-native, spec-compliant **Open Agentic Website** for community disaster preparedness and emergency supply coordination, built for the **Cognizant Open Agentic Web Challenge** (Devpost).

## Open Agentic Web Compliance
- **Public Agent Network JSON:** `civic_relief_hub.network.json` (compiled and validated from `civic_relief_hub.hocon` via Cognizant's official `build_network.mjs --check`).
- **Browser Runtime:** Unmodified Open Agentic Web browser runtime in `runtime/`.
- **BYOK Architecture:** Visitors supply their own LLM provider key (Otari, OpenRouter, or any browser-CORS OpenAI-compatible provider); the site host pays $0 for inference.
- **Exposed Website Actions (`site-actions.js`):**
  - `get_relief_state` (`read`)
  - `add_kit_to_request` (`write`)
  - `set_kit_quantities` (`write`)
  - `submit_relief_request` (`irreversible` with native browser confirmation modal)
- **Cross-Site Interoperability:** Includes `.well-known/nsdeploy-agent.json`, `.well-known/nsdeploy.json`, `agent-mcp.json`, and `bridge/action-bridge.html`.

## Run Locally
```bash
npx serve .
# Or with Cognizant's CORS-enabled static server:
node ../references/agentic-web/skills/agentify-website/scripts/serve_site.mjs . --port 8085
```
