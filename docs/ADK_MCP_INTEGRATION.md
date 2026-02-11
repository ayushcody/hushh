# Google ADK & MCP SDK Integration Guide

## Overview
This project now uses official Google and Anthropic SDKs for enhanced agent capabilities:
- `@google/adk` - Google's Agent Development Kit for TypeScript
- `@modelcontextprotocol/sdk` - Model Context Protocol for tool/resource exposure

## Package Installation
```bash
npm install @google/adk @modelcontextprotocol/sdk
```

## Google ADK Integration

### What is ADK?
Google's Agent Development Kit provides:
- **Type-safe tool definitions** - Define agent tools with full TypeScript support
- **Automatic state management** - Session and conversation state handled for you
- **Multi-agent orchestration** - Compose agents into hierarchies
- **Built-in best practices** - Production-ready patterns out of the box

### Example: ADK-Powered Agent
See [`cfo.agent.adk.ts`](file:///Users/ayushchougula/Desktop/Ayush/Projects/hushh/apps/api/src/agent/cfo.agent.adk.ts) for a complete example of using ADK primitives.

**Key Benefits:**
- Tools are defined with JSON Schema validation
- Conversation state persists automatically via `sessionId`
- Error handling and retries built-in
- Works with Gemini 2.0+ models

## MCP (Model Context Protocol) Integration

### What is MCP?
Anthropic's Model Context Protocol allows agents to expose tools and resources that ANY LLM can use via a standard protocol.

### MCP Server for Consent
See [`mcp/consent-server.ts`](file:///Users/ayushchougula/Desktop/Ayush/Projects/hushh/apps/api/src/mcp/consent-server.ts) - exposes consent management as MCP tools.

**Usage:**
```bash
# Run MCP server
npx tsx apps/api/src/mcp/consent-server.ts

# Connect from Claude Desktop or any MCP client
# Add to claude_desktop_config.json:
{
  "mcpServers": {
    "hushh-consent": {
      "command": "npx",
      "args": ["tsx", "/path/to/consent-server.ts"]
    }
  }
}
```

## Migration Path

### Current Architecture
- Custom agent implementations in `apps/api/src/agent/*.agent.ts`
- Manual tool calling and state management
- Custom A2A protocol implementation

### Recommended Migration
1. **Phase 1** (Current): Both systems coexist
   - Keep existing agents for stability
   - Add ADK examples as `.adk.ts` files
   
2. **Phase 2**: Gradual migration
   - Refactor one agent at a time to ADK
   - Replace manual tool definitions with ADK Tools
   
3. **Phase 3**: Full ADK adoption
   - All agents use ADK's Agent class
   - Leverage ADK's multi-agent coordination
   - Use MCP for inter-system communication

## Best Practices

### ADK Tools
- Keep tool handlers pure functions
- Use TypeScript types for parameters
- Return JSON strings for complex objects

### MCP Servers
- Run as separate processes
- Use stdio transport for local development
- Implement proper error handling

### A2A with ADK
- Use ADK's built-in agent-to-agent calling
- Leverage type-safe tool invocations
- Combine with MCP for cross-platform compatibility

## Next Steps
1. Test ADK agent examples
2. Expose more services via MCP
3. Migrate existing agents incrementally
4. Add ADK dev UI for debugging
