import type { Cart, CartMandate } from '../../../../packages/contracts/ap2';

interface ApprovalPanelProps {
    cart: Cart;
    cartMandate?: CartMandate;
    onApprove: () => void;
}

export function ApprovalPanel({ cart, cartMandate, onApprove }: ApprovalPanelProps) {
    const isApproved = !!cartMandate;

    return (
        <div style={{
            border: '2px solid #f59e0b',
            borderRadius: '8px',
            padding: '16px',
            backgroundColor: '#fffbeb',
            marginTop: '16px'
        }}>
            <h3 style={{ margin: '0 0 12px 0', color: '#92400e' }}>
                {isApproved ? '✅ Cart Approved (AP2)' : '⚠️ Approval Required (AP2)'}
            </h3>

            {/* Cart Details */}
            <div style={{
                backgroundColor: 'white',
                padding: '12px',
                borderRadius: '6px',
                marginBottom: '12px'
            }}>
                <h4 style={{ margin: '0 0 8px 0', fontSize: '14px' }}>Cart Details:</h4>
                <div style={{ fontSize: '13px', color: '#374151' }}>
                    <div><strong>Merchant:</strong> {cart.merchantId}</div>
                    <div><strong>Cart ID:</strong> <code>{cart.cartId}</code></div>
                    <div><strong>Total:</strong> ₹{cart.totalAmount.toLocaleString()}</div>
                    <div><strong>Expires:</strong> {new Date(cart.expiresAt).toLocaleString()}</div>
                </div>

                <div style={{ marginTop: '8px' }}>
                    <strong style={{ fontSize: '13px' }}>Items:</strong>
                    <ul style={{ margin: '4px 0', paddingLeft: '20px', fontSize: '13px' }}>
                        {cart.items.map((item, idx) => (
                            <li key={idx}>
                                {item.name} - ₹{item.price.toLocaleString()}
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            {/* AP2 Metadata */}
            <div style={{
                backgroundColor: '#fef3c7',
                padding: '8px 12px',
                borderRadius: '6px',
                fontSize: '12px',
                marginBottom: '12px'
            }}>
                <div>🔒 <strong>AP2 Protocol:</strong> Cart is merchant-signed (read-only)</div>
                <div>👤 <strong>Human Present:</strong> Yes</div>
                <div>🤖 <strong>Agent Involved:</strong> Yes (Hushh Agent)</div>
            </div>

            {/* CartMandate Details (if approved) */}
            {cartMandate && (
                <div style={{
                    backgroundColor: '#d1fae5',
                    padding: '12px',
                    borderRadius: '6px',
                    marginBottom: '12px'
                }}>
                    <h4 style={{ margin: '0 0 8px 0', fontSize: '14px', color: '#065f46' }}>
                        ✓ CartMandate Signed
                    </h4>
                    <div style={{ fontSize: '12px', color: '#047857' }}>
                        <div><strong>Signer:</strong> <code>{cartMandate.signer}</code></div>
                        <div><strong>Signed At:</strong> {new Date(cartMandate.signedAt).toLocaleString()}</div>
                        <div><strong>Signature:</strong> <code style={{ fontSize: '10px' }}>{cartMandate.signature.substring(0, 32)}...</code></div>
                    </div>
                </div>
            )}

            {/* Approval Button */}
            {!isApproved && (
                <button
                    onClick={onApprove}
                    style={{
                        backgroundColor: '#10b981',
                        color: 'white',
                        border: 'none',
                        padding: '10px 20px',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontWeight: 'bold',
                        fontSize: '14px',
                        width: '100%'
                    }}
                >
                    ✓ Approve Cart & Sign Mandate
                </button>
            )}
        </div>
    );
}
