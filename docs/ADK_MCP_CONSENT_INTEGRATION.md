# ADK + MCP Integration & Consent Enforcement

## Implementation Complete ✅

### 1. Consent Enforcement Layer

**File:** [`apps/api/src/mcp/ConsentMiddleware.ts`](file:///Users/ayushchougula/Desktop/Ayush/Projects/hushh/apps/api/src/mcp/ConsentMiddleware.ts)

**Features:**
- Tool-to-consent mapping for all MCP tools
- Pre-execution consent checks
- Custom error codes for consent denial
- User ID extraction from requests

**Tool Consent Map:**
```typescript
const TOOL_CONSENT_MAP = {
    fetchFinancialData: 'financial_data',
    getPortfolio: 'financial_data',
    analyzePortfolio: 'financial_data',
    getStripeBalance: 'financial_data',
    salesforceFetch: 'shopping_data',
    // Consent tools themselves don't require consent
};
```

**Enforcement Flow:**
```
User Request → Extract userId → Check Consent
    ↓                              ↓
Consent Granted            Consent Denied
    ↓                              ↓
Execute Tool             Return Error -32001
```

---

### 2. MCP Client for Agents

**File:** [`apps/api/src/mcp/client.ts`](file:///Users/ayushchougula/Desktop/Ayush/Projects/hushh/apps/api/src/mcp/client.ts)

**Usage:**
```typescript
import { callMCPTool } from '../mcp/client';

// Call MCP tool with automatic consent enforcement
const portfolio = await callMCPTool(
  'getPortfolio', 
  { userId: 'user123' },
  'user123' // userId for consent check
);
```

**Benefits:**
- Agents don't need direct service imports
- Centralized tool calling
- Automatic consent enforcement
- JSON-RPC error handling

---

### 3. CFO Agent with MCP Integration

**File:** [`apps/api/src/agent/cfo.agent.mcp.ts`](file:///Users/ayushchougula/Desktop/Ayush/Projects/hushh/apps/api/src/agent/cfo.agent.mcp.ts)

**Before (Direct Functions):**
```typescript
// Old approach - direct service calls
import { getPortfolio } from '../services/portfolio';
const portfolio = await getPortfolio(userId);
```

**After (MCP Tools):**
```typescript
// New approach - MCP tool calls
import { callMCPTool } from '../mcp/client';
const portfolio = await callMCPTool('getPortfolio', { userId }, userId);
```

**Handlers:**
1. `chatWithCFO()` - Main chat interface using MCP tools
2. `handleBudgetCheck()` - A2A budget approval with MCP

**Consent Handling:**
```typescript
try {
  const data = await callMCPTool('analyzePortfolio', { userId });
} catch (error) {
  if (error.message.includes('Consent required')) {
    return "🔒 Please grant financial data consent";
  }
}
```

---

### 4. Server Integration

**Modified:** [`apps/api/src/server.ts`](file:///Users/ayushchougula/Desktop/Ayush/Projects/hushh/apps/api/src/server.ts#L47-L66)

```typescript
// Extract userId and enforce consent
app.post('/mcp', async (req, res) => {
  const userId = extractUserId(req.body);
  const response = await mcpServer.handleRequest(req.body, userId);
  res.json(response);
});
```

**Modified:** [`apps/api/src/mcp/mcpServer.ts`](file:///Users/ayushchougula/Desktop/Ayush/Projects/hushh/apps/api/src/mcp/mcpServer.ts)

```typescript
// Singleton with consent enabled
export const mcpServer = new MCPServer({
  enableLogging: true,
  requireConsent: true
});
```

---

### 5. CFO Route Updates

**Modified:** [`apps/api/src/routes/cfo.route.ts`](file:///Users/ayushchougula/Desktop/Ayush/Projects/hushh/apps/api/src/routes/cfo.route.ts)

**Changes:**
- Import MCP-integrated agent functions
- Pass `userId` to all agent calls
- A2A handlers now use `handleBudgetCheck()` with MCP

**Example:**
```typescript
// Chat endpoint
router.post('/chat', async (req, res) => {
  const { messages, userId = 'default_user' } = req.body;
  const response = await chatWithCFO(messages, userId);
  res.json({ role: 'assistant', content: response });
});

// A2A endpoint
router.post('/a2a/interact', async (req, res) => {
  const result = await handleBudgetCheck(amount, 'default_user');
  res.json({ approved: result.approved, response: result.reason });
});
```

---

## Testing the Integration

### Test Consent Enforcement

```bash
# Call MCP tool without consent (should fail)
curl -X POST http://localhost:5002/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "analyzePortfolio",
    "params": {"userId": "user123"}
  }'

# Expected response:
{
  "jsonrpc": "2.0",
  "id": 1,
  "error": {
    "code": -32001,
    "message": "Consent required",
    "data": {
      "reason": "User has not granted consent for financial_data",
      "requiredConsent": "financial_data",
      "userId": "user123"
    }
  }
}
```

### Grant Consent

```bash
# Update consent via API
curl -X POST http://localhost:5002/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 2,
    "method": "updateConsent",
    "params": {
      "userId": "user123",
      "dataType": "financial_data",
      "granted": true
    }
  }'
```

### Test CFO Agent with MCP

```bash
# Ask CFO to analyze portfolio (uses MCP tool)
curl -X POST http://localhost:5002/api/cfo/chat \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user123",
    "messages": [
      {"role": "user", "content": "Analyze my portfolio"}
    ]
  }'
```

---

## Architecture Improvements

### Before:
```
Agent → Direct Service Call → Database
  (No consent check)
  (Tight coupling)
```

### After:
```
Agent → MCP Client → MCP Server → Consent Check → Tool → Service → Database
  (Consent enforced)
  (Loose coupling)
  (Standardized protocol)
```

---

## Files Created/Modified

### Created (2):
1. `apps/api/src/mcp/ConsentMiddleware.ts` - Consent enforcement logic
2. `apps/api/src/mcp/client.ts` - MCP client helper
3. `apps/api/src/agent/cfo.agent.mcp.ts` - MCP-integrated CFO agent

### Modified (3):
1. `apps/api/src/mcp/mcpServer.ts` - Added consent parameter to `handleRequest()`
2. `apps/api/src/server.ts` - Extract userId and pass to MCP server
3. `apps/api/src/routes/cfo.route.ts` - Use MCP-integrated agent

---

## Next Steps

With ADK + MCP integration and consent enforcement complete, the remaining P0 task is:

**Implement VDC Signing for AP2** - Add cryptographic signatures to payment mandates using `did-jwt`

This will complete all P0 priority fixes from the audit report!
