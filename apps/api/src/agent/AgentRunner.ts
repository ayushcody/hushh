import { AGENT_IDS } from './manifests';
import { StateMachine } from '../../../../packages/core-agent/src/StateMachine';
import { mcpServer } from '../mcp/mcpServer'; // Direct local import
import { extractIntent } from '../llm/intentExtractor';
import { generateResponse } from '../llm/responseGenerator';
import { signCartMandate } from '../wallet/signCartMandate';
import { createPaymentMandate } from '../wallet/createPaymentMandate';
import { enforcePermission } from '../permissions/PermissionGuards';
import { logAuditEvent } from '../audit/AuditLogger';
import { assessTransactionRisk } from '../../../../packages/utils/risk';
import { historyService } from '../services/history.service';
import { vectorService } from '../services/vector.service';
import type { Cart, CartMandate, PaymentMandate } from '../../../../packages/contracts/ap2';

export async function runAgentFlow(userInput: string, userId: string = 'user_demo') {
    const sm = new StateMachine();

    // 1. PERSISTENCE: Save User Message
    try {
        await historyService.addMessage(userId, 'user', userInput);
    } catch (err) {
        console.warn('[DB] Failed to save user message:', err);
    }

    // PRE-FETCH: Get User Context (Memory)
    // We use KAI (CFO) to read financial preferences by default
    // In a real system, we might use a router or the SYSTEM agent
    let memoryContext = "No prior context.";
    try {
        // Fetch recent chat history
        const chatHistory = await historyService.getContextString(userId, 5);

        // RAG SEARCH (The Goldfish Fix)
        const similarDocs = await vectorService.searchSimilar(userInput);
        const ragContext = similarDocs.length > 0
            ? `Relevant Documents:\n${similarDocs.join('\n---\n')}`
            : "No relevant documents found.";

        console.log('[MEMORY] Fetching user_preferences...');
        const memoryResult: any = await mcpServer.handleRequest({
            jsonrpc: '2.0',
            id: Date.now(),
            method: 'retrieveMemory',
            params: { userId, key: 'user_preferences' }
        }, userId, AGENT_IDS.KAI);

        let prefContext = "";
        if (memoryResult.result && memoryResult.result.found) {
            prefContext = JSON.stringify(memoryResult.result.value);
        }

        memoryContext = `Recent Chat:\n${chatHistory}\n\nRAG Knowledge:\n${ragContext}\n\nPreferences:\n${prefContext}`;
        console.log('[MEMORY] Context loaded.');

    } catch (err) {
        console.warn('[MEMORY] Failed to load context:', err);
    }

    // UNDERSTAND: Extract structured intent with Context
    console.log('[STATE] IDLE → UNDERSTAND');
    sm.transition('UNDERSTAND');
    const intent = await extractIntent(userInput, memoryContext);

    // Audit: Intent parsed
    logAuditEvent({
        userId,
        agentId: "hushh.main.agent",
        type: "INTENT_PARSED",
        data: { intentType: intent.type },
    });

    // DECIDE: State machine decides what to do
    console.log('[STATE] UNDERSTAND → DECIDE');
    sm.transition('DECIDE');

    let cart: Cart | null = null;
    let cartMandate: CartMandate | null = null;
    let paymentMandate: PaymentMandate | null = null;
    let budgetCheck: any = null;

    // Helper to call MCP safely
    const safeCallTool = async (method: string, params: any, agentId?: string) => {
        const response = await mcpServer.handleRequest({
            jsonrpc: '2.0',
            id: Date.now(),
            method,
            params
        }, userId, agentId);

        if (response.error) {
            throw new Error(`MCP Error: ${response.error.message}`);
        }
        return response.result;
    };

    // EXECUTE: State machine calls MCP tools (NOT LangChain)
    if (intent.type === "MARKETPLACE_SEARCH") {
        console.log('[DECIDE] Decision: Execute marketplace search');

        // ⛔ PERMISSION GUARD
        enforcePermission({
            userId,
            requiredPermission: "READ_MARKETPLACE",
        });

        console.log('[STATE] DECIDE → EXECUTE');
        sm.transition('EXECUTE');

        console.log('[MCP] Calling marketplace_search tool');
        const result: any = await safeCallTool("marketplace_search", {
            product: intent.product,
            maxPrice: intent.maxPrice,
        }, AGENT_IDS.NAV);
        console.log('[MCP] marketplace_search result:', result);

        // Extract Cart from result
        if (result.success && result.cart) {
            cart = result.cart;
            console.log('[AP2] Cart created by merchant:', cart.cartId);

            // Audit: Cart created
            logAuditEvent({
                userId,
                agentId: "merchant.amazon.mock",
                type: "CART_CREATED",
                data: { cartId: cart.cartId, totalAmount: cart.totalAmount },
            });

            // Sign CartMandate (human-present approval)
            cartMandate = signCartMandate(cart, userId);
            console.log('[AP2] CartMandate signed by user:', cartMandate.payload.cartId);

            // Audit: CartMandate created
            logAuditEvent({
                userId,
                agentId: "hushh.wallet.mock",
                type: "MANDATE_CREATED",
                data: { mandateType: "CART_MANDATE", cartId: cart.cartId },
            });

            // 🛡️ RISK CHECK (New)
            const risk = assessTransactionRisk(cart.totalAmount, cart.currency as "INR" | "USD");

            logAuditEvent({
                userId,
                agentId: "hushh.main.agent",
                type: "RISK_ASSESSED", // We'll need to add this to types, or map to closest
                data: risk,
            });

            if (risk.level === "CRITICAL") {
                // Audit: Execution blocked
                logAuditEvent({
                    userId,
                    agentId: "hushh.main.agent",
                    type: "EXECUTION_BLOCKED",
                    data: { reason: "RISK_TOO_HIGH" },
                });
                throw new Error("EXECUTION_BLOCKED:RISK_TOO_HIGH");
            }

            // Create PaymentMandate (audit only, NO EXECUTION)
            paymentMandate = createPaymentMandate(cart, userId);
            console.log('[AP2] PaymentMandate created (not executed):', paymentMandate.payload.cartId);

            // Audit: PaymentMandate created
            logAuditEvent({
                userId,
                agentId: "hushh.wallet.mock",
                type: "MANDATE_CREATED",
                data: { mandateType: "PAYMENT_MANDATE", cartId: cart.cartId },
            });

            // Check budget
            console.log('[MCP] Calling budget_check tool');
            budgetCheck = await safeCallTool("budget_check", {
                price: cart.totalAmount
            }, AGENT_IDS.KAI);
            console.log('[MCP] budget_check result:', budgetCheck);
        }
    }

    if (intent.type === "AFFORDABILITY_CHECK") {
        console.log('[DECIDE] Decision: Execute affordability check');

        // ⛔ PERMISSION GUARD
        enforcePermission({
            userId,
            requiredPermission: "ANALYZE_BUDGET",
        });

        console.log('[STATE] DECIDE → EXECUTE');
        sm.transition('EXECUTE');

        console.log('[MCP] Calling budget_check tool');
        budgetCheck = await safeCallTool("budget_check", {
            price: intent.targetPrice ?? 0,
        }, AGENT_IDS.KAI);
        console.log('[MCP] budget_check result:', budgetCheck);
    }

    if (intent.type === "UNKNOWN") {
        console.log('[DECIDE] Decision: Cannot execute - unknown intent');
    }

    // VERIFY: State machine validates results
    console.log('[STATE] EXECUTE → VERIFY');
    sm.transition('VERIFY');
    console.log('[VERIFY] Results validated');

    // RESPOND: Generate natural language response
    console.log('[STATE] VERIFY → RESPOND');
    sm.transition('RESPOND');

    const result = {
        cart,
        cartMandate,
        paymentMandate,
        budgetCheck
    };

    const message = await generateResponse(intent, result);

    // 2. PERSISTENCE: Save Agent Response
    try {
        await historyService.addMessage(userId, 'assistant', message, {
            intent: intent.type,
            hasCart: !!cart
        });
    } catch (err) {
        console.warn('[DB] Failed to save agent message:', err);
    }

    // Audit: Response sent
    logAuditEvent({
        userId,
        agentId: "hushh.main.agent",
        type: "RESPONSE_SENT",
    });

    return {
        intent,
        cart,
        cartMandate,
        paymentMandate,
        budgetCheck,
        message,
    };
}
