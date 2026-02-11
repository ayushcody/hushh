# Testing MCP Server

This guide demonstrates how to test the MCP (Model Context Protocol) JSON-RPC server.

## Quick Test via cURL

### 1. List All Available Tools

```bash
curl -X POST http://localhost:5002/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "listTools"
  }'
```

Expected result:
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "tools": [...],
    "count": 8
  }
}
```

### 2. Fetch Stock Price (Financial Tool)

```bash
curl -X POST http://localhost:5002/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 2,
    "method": "fetchFinancialData",
    "params": {"ticker": "AAPL"}
  }'
```

Expected result:
```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "result": {
    "ticker": "AAPL",
    "price": 178.50,
    "currency": "USD",
    "timestamp": "2026-01-24T..."
  }
}
```

### 3. Get User Portfolio

```bash
curl -X POST http://localhost:5002/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 3,
    "method": "getPortfolio",
    "params": {"userId": "user123"}
  }'
```

### 4. Check User Consent

```bash
curl -X POST http://localhost:5002/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 4,
    "method": "checkConsent",
    "params": {
      "userId": "user123",
      "dataType": "financial_data"
    }
  }'
```

### 5. Salesforce Query

```bash
curl -X POST http://localhost:5002/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 5,
    "method": "salesforceFetch",
    "params": {
      "objectType": "Account",
      "query": "Acme"
    }
  }'
```

### 6. Get Stripe Balance

```bash
curl -X POST http://localhost:5002/mcp \
  -H "Content-Type": application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 6,
    "method": "getStripeBalance",
    "params": {}
  }'
```

## Available Tools

| Tool Name | Description | Parameters |
|-----------|-------------|------------|
| `fetchFinancialData` | Get stock price | `ticker` (string) |
| `getPortfolio` | Get user holdings | `userId` (string) |
| `analyzePortfolio` | Portfolio analytics | `userId` (string) |
| `checkConsent` | Check data consent | `userId`, `dataType` |
| `updateConsent` | Update consent | `userId`, `dataType`, `granted` |
| `salesforceFetch` | Query CRM data | `objectType`, `query` |
| `getStripeBalance` | Get account balance | `accountId` (optional) |
| `getRevenueMetrics` | Calculate revenue | `accountId`, `period` |

## Running Jest Tests

```bash
cd apps/api
npm test tests/mcp.test.ts
```

## Integration with Agents

Agents can now call these tools via the MCP server instead of implementing custom APIs:

```typescript
// Instead of calling custom APIs:
const response = await fetch('/api/stocks/AAPL');

// Agents POST to MCP:
const response = await fetch('/mcp', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    jsonrpc: '2.0',
    id: 1,
    method: 'fetchFinancialData',
    params: { ticker: 'AAPL' }
  })
});
```

This standardizes tool calling across all agents!
