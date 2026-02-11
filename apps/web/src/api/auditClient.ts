export async function fetchAuditTimeline(userId: string) {
    const res = await fetch(`/api/audit/timeline?userId=${userId}`);
    return res.json();
}
