type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

interface RiskBadgeProps {
    level: RiskLevel;
}

const riskStyles: Record<RiskLevel, string> = {
    LOW: 'bg-green-500 text-black',
    MEDIUM: 'bg-amber-500 text-black',
    HIGH: 'bg-amber-500 text-black',
    CRITICAL: 'bg-red-500 text-white',
};

export function RiskBadge({ level }: RiskBadgeProps) {
    return (
        <span className={`px-2 py-1 rounded text-xs font-semibold uppercase ${riskStyles[level] || riskStyles.LOW}`}>
            Risk Level: {level}
        </span>
    );
}
