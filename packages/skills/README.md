# Skills Layer (Deferred)

This project intentionally does not implement a skills layer in the PoC.

Rationale:
- Business logic complexity is low
- MCP tools remain readable and deterministic
- Avoids premature abstraction

Skills will be introduced only when:
- Rules become multi-step
- Logic is shared across tools
- Versioned policy logic is required
