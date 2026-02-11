# 🤫 Hushh — Trust-First Personal AI Agent (PoC)

This project is a **finance-safe, protocol-aligned AI agent system** designed to
demonstrate how personal AI agents can operate **without hallucinations, hidden autonomy, or unsafe execution**.

---

## Core Principles

- ❌ LLMs do not execute tools
- ❌ No inferred financial intent
- ✅ Explicit user consent
- ✅ Deterministic state machine
- ✅ Full audit trail
- ✅ Agent-to-Agent interoperability

---

## Architecture Overview

### Layers
- **Agent Core** — deterministic state machine
- **LLM (LangChain + Gemini)** — intent parsing & response only
- **MCP** — grounded tool execution
- **A2A** — merchant agent interoperability
- **AP2-aligned Mandates** — explicit financial authorization
- **Audit Layer** — append-only event trail

---

## Key Protocols Used

| Protocol | Purpose |
|--------|--------|
| MCP | Safe tool exposure |
| A2A | Agent-to-agent communication |
| AP2 | Verifiable financial intent |

---

## What Is Real vs Simulated

### ✅ Real
- Intent extraction
- Permission enforcement
- Risk assessment
- Agent discovery
- Audit logging
- Human approval flow

### 🟡 Simulated
- Cryptographic signatures
- Wallet provider
- Payment processor
- Banking networks

_No real money moves in this PoC._

---

## Safety Guarantees

- EXECUTE state is impossible without:
  - permission
  - valid mandate
  - acceptable risk score
- All actions are auditable
- Merchant owns carts, not the agent
- User intent is explicit and signed

---

## Status

✔ Architecture complete  
✔ Finance-safe  
✔ Protocol-aligned  
✔ Demo-ready  

This PoC intentionally stops here.

---

## Next Steps (Not Implemented)

- Real cryptographic signing
- Persistent audit storage
- OAuth / credential scopes
- Production payment rails

These are intentionally excluded.
