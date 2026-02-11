interface StateCardProps {
    title: string;
    children: React.ReactNode;
}

export function StateCard({ title, children }: StateCardProps) {
    return (
        <div className="bg-[#0F172A] border border-slate-800 rounded-xl p-4 animate-fade-in">
            <h4 className="text-sm font-semibold mb-2 text-slate-300 uppercase tracking-wide">
                {title}
            </h4>
            <div className="text-sm text-slate-400">
                {children}
            </div>
        </div>
    );
}
