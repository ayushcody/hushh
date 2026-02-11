# AP2 (Agent Payment Protocol) Implementation

## Overview
AP2 is the payment authorization layer built on top of A2A (Agent-to-Agent) protocol. It enables agents to request, authorize, and execute financial transactions with full audit trails.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    AP2 Payment Flow                          │
└─────────────────────────────────────────────────────────────┘

1. Lifestyle Agent → Creates Payment Intent (₹5000 spa booking)
                   ↓
2. AP2 Service    → Logs intent, generates ID
                   ↓
3. A2A Protocol   → Calls CFO Agent for budget check
                   ↓
4. CFO Agent      → Analyzes portfolio, returns APPROVED/DENIED
                   ↓
5. AP2 Service    → Processes authorization, executes transaction
                   ↓
6. Transaction    → Persisted to ap2_transactions.json
```

## Components

### 1. AP2 Types (`packages/ap2/types.ts`)
- `PaymentIntent` - Request for payment
- `PaymentAuthorization` - Approval/denial record
- `Transaction` - Completed payment record

### 2. Payment Service (`packages/ap2/PaymentService.ts`)
Core singleton service managing the entire payment lifecycle:
- Creates payment intents
- Handles authorization workflow
- Executes transactions
- Persists audit trail

### 3. REST API (`apps/api/src/routes/ap2.route.ts`)
HTTP endpoints for payment management:
- `POST /api/ap2/intent` - Create payment intent
- `POST /api/ap2/authorize` - Authorize payment
- `GET /api/ap2/status/:intentId` - Check status
- `GET /api/ap2/transactions` - Transaction history

## Integration with Existing Agents

### Lifestyle Agent Enhancement
The Lifestyle agent now:
1. Detects booking requests over ₹1000
2. Creates AP2 payment intent
3. Uses A2A to call CFO for approval
4. Processes authorization
5. Confirms or denies booking based on payment status

### CFO Agent Role
The CFO agent acts as the **payment gatekeeper**:
- Receives payment authorization requests via A2A
- Analyzes user portfolio
- Returns APPROVED/DENIED with reasoning
- AP2 automatically creates transaction record if approved

## Usage Example

### User Flow
```
User: "Book a massage for ₹5000"
  ↓
Lifestyle Agent:
  - Creates payment intent (intent_abc123)
  - Calls CFO via A2A
  ↓
CFO Agent:
  - Checks portfolio (₹15,000 cash, ₹5,200/mo expenses)
  - Buffer: ₹15,600 (3 months)
  - Available: -₹600
  - Returns: "DENIED. Only ₹0 available after buffer."
  ↓
AP2 Service:
  - Records denial
  - No transaction created
  ↓
Lifestyle Agent:
  - "I checked with your CFO, and unfortunately the ₹5,000 booking 
     exceeds your current discretionary budget..."
```

### API Usage
```typescript
// Create intent
const intent = ap2Service.createIntent({
  fromAgent: 'lifestyle_agent',
  toAgent: 'spa_service',
  amount: 5000,
  currency: 'INR',
  description: 'Spa booking'
});

// Authorize (typically done by CFO)
const auth = await ap2Service.authorizePayment({
  intentId: intent.id,
  approvedBy: 'cfo_agent',
  approved: true,
  reason: 'User has sufficient funds'
});

// Check status
const status = ap2Service.getPaymentStatus(intent.id);

// Get history
const transactions = ap2Service.getTransactionHistory('lifestyle_agent');
```

## Transaction Persistence
All transactions are logged to:
```
apps/api/data/ap2_transactions.json
```

Format:
```json
{
  "intents": [[id, PaymentIntent]],
  "authorizations": [[id, PaymentAuthorization]],
  "transactions": [[id, Transaction]]
}
```

## Security Considerations

1. **Authorization Required**: All payments > ₹1000 require CFO approval
2. **Audit Trail**: Immutable transaction log
3. **Agent Authentication**: Only registered A2A agents can create intents
4. **Budget Enforcement**: CFO validates against real portfolio data

## Future Enhancements

- [ ] Integration with real payment gateways (Stripe, Razorpay)
- [ ] Multi-signature approvals for large amounts
- [ ] Scheduled/recurring payments
- [ ] Refund workflow
- [ ] Payment notifications via webhooks
- [ ] Support for multiple currencies with exchange rates

## Testing

Test the AP2 flow:
1. Navigate to `/lifestyle` in the web UI
2. Type: "Book a massage for ₹5000"
3. Watch console logs for AP2 + A2A interaction
4. CFO will approve/deny based on mock portfolio
5. Check `apps/api/data/ap2_transactions.json` for records
