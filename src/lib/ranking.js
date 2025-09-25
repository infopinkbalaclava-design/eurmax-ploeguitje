import dayjs from 'dayjs';

/**
 * Build ranked grouped submissions by date with leader detection.
 * Pure function: no side effects, depends only on arguments.
 */
export function buildRankedGroups(submissions, likesMap, users, team, roundId = null) {
  const disabledSet = new Set((Array.isArray(users) ? users : [])
    .filter(u => u?.disabled)
    .map(u => (u.name || '').toLowerCase()));

  const base = Object.values(submissions || {})
    .filter(s => s && !s.hidden)
    .filter(s => !disabledSet.has((s.user || '').toLowerCase()))
    .filter(s => s.team === team && s.date && (!roundId || s.roundId === roundId));

  const list = [];
  for (const s of base) {
    const dates = [s.date, ...(Array.isArray(s.additionalDates) ? s.additionalDates : [])].filter(Boolean);
    for (const dt of dates) list.push({ ...s, date: dt });
  }

  const groups = new Map();
  for (const s of list) {
    const d = dayjs(s.date);
    if (!d.isValid()) continue;
    const dateKey = d.format('YYYY-MM-DD');
    const display = d.locale('nl').format('DD MMM YYYY');
    const key = `${s.user}__${dateKey}`;
    const ld = likesMap[key] || { like: 0, dislike: 0 };
    const item = {
      key,
      user: s.user,
      dateKey,
      dateDisplay: display,
      score: (ld.like || 0) - (ld.dislike || 0),
      likes: ld.like || 0,
      dislikes: ld.dislike || 0,
      submission: s,
      ts: s.timestamp || d.valueOf()
    };
    if (!groups.has(dateKey)) groups.set(dateKey, { dateKey, dateDisplay: display, items: [] });
    groups.get(dateKey).items.push(item);
  }

  const grouped = Array.from(groups.values()).map(g => ({
    ...g,
    items: g.items.sort((a, b) => (b.score - a.score) || (b.likes - a.likes) || (b.ts - a.ts))
  }));

  let leader = null;
  for (const g of grouped) {
    for (const it of g.items) {
      if (!leader) leader = it; else if ((it.score > leader.score) || (it.score === leader.score && it.likes > leader.likes) || (it.score === leader.score && it.likes === leader.likes && it.ts > leader.ts)) leader = it;
    }
  }
  const leaderKey = leader?.key || null;

  const sortedGroups = grouped.sort((a, b) => {
    const aHas = a.items.some(i => i.key === leaderKey) ? 1 : 0;
    const bHas = b.items.some(i => i.key === leaderKey) ? 1 : 0;
    if (aHas !== bHas) return bHas - aHas;
    if (a.items.length !== b.items.length) return b.items.length - a.items.length;
    return dayjs(b.dateKey).valueOf() - dayjs(a.dateKey).valueOf();
  });

  return { groups: sortedGroups, leaderKey };
}

/** Compute winner for a round (mirrors previous inline logic) */
export function computeRoundWinner(submissions, likesMap, users, team, roundId) {
  if (!team || !roundId) return null;
  const disabledSet = new Set((Array.isArray(users) ? users : [])
    .filter(u => u?.disabled)
    .map(u => (u.name || '').toLowerCase()));
  const base = Object.values(submissions || {})
    .filter(s => s && !s.hidden)
    .filter(s => !disabledSet.has((s.user || '').toLowerCase()))
    .filter(s => s.team === team && s.date && s.roundId === roundId);
  const expanded = [];
  for (const s of base) {
    const dates = [s.date, ...(Array.isArray(s.additionalDates) ? s.additionalDates : [])].filter(Boolean);
    for (const dt of dates) expanded.push({ ...s, date: dt });
  }
  if (!expanded.length) return null;
  let winner = null;
  for (const s of expanded) {
    const d = dayjs(s.date);
    if (!d.isValid()) continue;
    const dateKey = d.format('YYYY-MM-DD');
    const key = `${s.user}__${dateKey}`;
    const ld = likesMap[key] || { like: 0, dislike: 0 };
    const score = (ld.like || 0) - (ld.dislike || 0);
    const likes = ld.like || 0;
    const ts = s.timestamp || d.valueOf();
    const candidate = { s, score, likes, ts };
    if (!winner) winner = candidate; else if ((candidate.score > winner.score) || (candidate.score === winner.score && candidate.likes > winner.likes) || (candidate.score === winner.score && candidate.likes === winner.likes && candidate.ts > winner.ts)) winner = candidate;
  }
  return winner ? winner.s : null;
}
