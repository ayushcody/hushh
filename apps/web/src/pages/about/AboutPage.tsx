export default function AboutPage() {
    return (
        <div className="space-y-6 max-w-3xl">

            <h2 className="text-2xl font-semibold">
                Design Intent
            </h2>

            <p className="text-slate-400">
                This proof-of-concept demonstrates how AI agents can operate
                in financial contexts without hidden autonomy.
            </p>

            <div className="space-y-4">
                <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-6">
                    <h3 className="text-green-400 font-semibold mb-3">✓ What is Real</h3>
                    <ul className="list-disc pl-6 text-slate-400 space-y-2">
                        <li>Agent state machine with deterministic transitions</li>
                        <li>AP2 Protocol for cryptographic cart signing</li>
                        <li>Every decision and action is recorded in an append-only audit log</li>
                        <li>Human-in-the-loop approval for all financial actions</li>
                        <li>Risk evaluation before action execution</li>
                    </ul>
                </div>

                <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-6">
                    <h3 className="text-amber-400 font-semibold mb-3">⚠ What is Simulated</h3>
                    <ul className="list-disc pl-6 text-slate-400 space-y-2">
                        <li>Wallet signing (uses mock signatures)</li>
                        <li>Merchant API (in-memory product catalog)</li>
                        <li>Payment processing (no real transactions)</li>
                        <li>Blockchain attestation (placeholder hashes)</li>
                    </ul>
                </div>

                <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-6">
                    <h3 className="text-blue-400 font-semibold mb-3">◆ Core Principles</h3>
                    <ul className="list-disc pl-6 text-slate-400 space-y-2">
                        <li>Language models are restricted to interpretation and explanation</li>
                        <li>All sensitive actions require explicit user consent</li>
                        <li>Merchants operate as independent agents and control their own data</li>
                        <li>Every decision and action is recorded in an append-only audit log</li>
                    </ul>
                </div>
            </div>

        </div>
    );
}
