// A vacancy takes applications while it is open and its closing date (if any) has not passed.
// Closing dates are stored as midnight UTC, so the closing day itself still counts.
function startOfToday(now) {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

export function liveVacancyFilter(now = new Date()) {
  return { status: 'open', $or: [{ closingDate: null }, { closingDate: { $gte: startOfToday(now) } }] };
}

export function isAcceptingApplications(vacancy, now = new Date()) {
  if (!vacancy || vacancy.status !== 'open') return false;
  return !vacancy.closingDate || vacancy.closingDate >= startOfToday(now);
}
