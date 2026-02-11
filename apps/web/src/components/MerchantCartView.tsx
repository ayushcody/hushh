import { ApproveButton } from './ui';

interface MerchantCartViewProps {
    cart: any;
    onApprove?: () => void;
}

export function MerchantCartView({ cart, onApprove }: MerchantCartViewProps) {
    if (!cart) return null;

    return (
        <div className="bg-[#0F172A] border border-green-500/50 rounded-xl p-4 space-y-4 animate-fade-in">
            <div className="flex justify-between items-start">
                <h4 className="text-sm font-semibold text-green-400 uppercase tracking-wide">
                    Prepared by Merchant
                </h4>
            </div>

            <div className="text-sm space-y-2">
                <div>
                    <span className="text-slate-500">Merchant:</span>{' '}
                    <code className="bg-slate-800 px-1 rounded text-xs">{cart.merchantId}</code>
                </div>

                <div>
                    <span className="text-slate-500">Items:</span>
                    <ul className="mt-1 pl-4 space-y-1">
                        {cart.items?.map((item: any) => (
                            <li key={item.productId} className="text-slate-300">
                                {item.name} — <span className="text-slate-400">₹{item.price?.toLocaleString()}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="pt-2 border-t border-slate-700">
                    <span className="text-slate-500">Total:</span>{' '}
                    <span className="text-lg font-semibold text-slate-200">
                        ₹{cart.totalAmount?.toLocaleString()}
                    </span>
                </div>
            </div>

            <p className="text-xs text-slate-500 italic">
                Cart details provided and signed by merchant agent
            </p>

            {onApprove && (
                <ApproveButton onClick={onApprove} className="w-full">
                    Approve for This Request Only
                </ApproveButton>
            )}
        </div>
    );
}
