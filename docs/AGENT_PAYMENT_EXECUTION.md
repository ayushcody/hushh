# Agent Payment Execution - Complete

## Overview

Agents can now execute payments autonomously using the full AP2 (Agent Payment Protocol) workflow with cryptographically signed verifiable credentials at each step.

---

## 4-Step Payment Flow

### Step 1: Intent Mandate (VDC)
Agent creates intent with cryptographic proof:
```typescript
const { intent, mandate } = await ap2Service.createIntent({
  fromAgent: 'lifestyle_agent',
  amount: 5000,
  currency: 'INR',
  userId: 'user123'
});
// mandate.proof.jws = cryptographic signature
```

### Step 2: A2A Budget Approval
Agent requests CFO approval via A2A protocol:
```typescript
const cfoResponse = await agentRegistry.callAgent('cfo_agent', {
  query: `Can user afford ₹5000?`,
  paymentIntentId: intent.id
});
```

### Step 3: Cart Mandate (VDC)
After approval, create signed cart:
```typescript
const { cartMandate } = await ap2Service.createCartMandate({
  intentId: intent.id,
  userId: 'user123',
  items: [{ itemId: 'booking_001', price: 5000, quantity: 1 }],
  totalAmount: 5000
});
// cartMandate.proof.jws = cart signature
```

### Step 4: Payment Execution (VDC)
Execute with Payment Mandate:
```typescript
const { transaction, paymentMandate } = await ap2Service.executePayment({
  intentId: intent.id,
  cartId: cart.id,
  paymentMethod: 'upi',
  agentId: 'lifestyle_agent'
});
// paymentMandate.proof.jws = payment execution signature
```

---

## Testing Payment Execution

### Via Lifestyle Agent

```bash
curl -X POST http://localhost:5002/api/lifestyle/chat \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "user123",
    "messages": [
      {"role": "user", "content": "book hotel for 5000"}
    ]
  }'
```

**Expected Response:**
```json
{
  "role": "assistant",
  "content": "✅ **Booking Confirmed!**\n\nTransaction ID: txn_...\nAmount: ₹5000 INR\nStatus: COMPLETED\n\nAP2 Verifiable Credentials:\n1. Intent Mandate: did:web:hushh.ai\n2. Cart Mandate: did:web:hushh.ai\n3. Payment Mandate: did:web:hushh.ai"
}
```

### Via AP2 API

**1. Create Intent:**
```bash
curl -X POST http://localhost:5002/api/ap2/intent \
  -d '{"fromAgent":"test","toAgent":"merchant","amount":5000,"currency":"INR","userId":"user123"}'
```

**2. Create Cart:**
```bash
curl -X POST http://localhost:5002/api/ap2/cart \
  -d '{
    "intentId":"intent_...",
    "userId":"user123",
    "cartId":"cart_123",
    "items":[{"itemId":"1","name":"Hotel","price":5000,"quantity":1}],
    "totalAmount":5000
  }'
```

**3. Execute Payment:**
```bash
curl -X POST http://localhost:5002/api/ap2/execute \
  -d '{
    "intentId":"intent_...",
    "cartId":"cart_123",
    "userId":"user123",
    "paymentMethod":"upi",
    "agentId":"lifestyle_agent"
  }'
```

---

## Verifiable Credentials Chain

Each payment creates 3 W3C Verifiable Credentials:

```
Intent Mandate (VDC)
├─ Issuer: did:web:hushh.ai
├─ Subject: User purchase intent
├─ Proof: JWS signature
└─ Links to → Cart Mandate

Cart Mandate (VDC)
├─ Issuer: did:web:hushh.ai
├─ Subject: Cart items + total
├─ Proof: JWS signature
└─ Links to → Payment Mandate

Payment Mandate (VDC)
├─ Issuer: did:web:hushh.ai
├─ Subject: Payment execution
├─ Proof: JWS signature
└─ Result: Transaction ID
```

All signatures are cryptographically verifiable!

---

## Files Modified

1. **`packages/ap2/PaymentService.ts`** - Added `createCartMandate()` and `executePayment()`
2. **`apps/api/src/agent/lifestyle.agent.payment.ts`** - Complete 4-step payment flow
3. **`apps/api/src/routes/lifestyle.route.ts`** - Use payment-enabled agent
4. **`apps/api/src/routes/ap2.route.ts`** - Added `/cart` and `/execute` endpoints

---

## Payment Workflow Example

```typescript
// User: "book hotel for ₹5000"

// Agent automatically:
1. Creates Intent Mandate (VDC signed)
2. Calls CFO via A2A for approval
3. Creates Cart Mandate (VDC signed)
4. Executes Payment with Payment Mandate (VDC signed)
5. Returns transaction confirmation

// Result: Cryptographically proveable payment chain!
```

---

## Security Features

✅ **W3C Verifiable Credentials** - Industry standard  
✅ **Cryptographic Signatures** - Using did-jwt  
✅ **3-Step Consent** - Intent → Cart → Payment  
✅ **A2A Authorization** - CFO approval required  
✅ **Audit Trail** - All mandates logged  
✅ **Consent Enforcement** - MCP tools check permissions  

---

## Next: Production Integration

To connect real payment gateways:

1. Replace mock signer with real private keys
2. Integrate Stripe/Razorpay SDK in `executePayment()`
3. Add webhook handlers for payment confirmations
4. Implement refund/cancellation flows

Agents now have full autonomous payment capability! 🎉
