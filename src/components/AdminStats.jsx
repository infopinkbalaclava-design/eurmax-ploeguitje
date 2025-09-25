import React from 'react';
import { Paper, Text, Group, Stack, Button } from '@mantine/core';
import { database } from '../firebase';
import { ref, onValue, set } from 'firebase/database';
import dayjs from 'dayjs';
import 'dayjs/locale/nl';
import { getAllLikesDislikes } from '../likesDislikes';

export default function AdminStats({ submissions }) {
  const [likesMap, setLikesMap] = React.useState(() => {
    try { return getAllLikesDislikes(); } catch { return {}; }
  });
  const [focusUser, setFocusUser] = React.useState(null);

  // React to likes changing in other tabs/components
  React.useEffect(() => {
    const onStorage = (e) => {
      if (e.key === 'likesDislikes') {
        try { setLikesMap(JSON.parse(e.newValue || '{}') || {}); } catch { setLikesMap({}); }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // Sync focusUser with RTDB to make view global across clients
  React.useEffect(() => {
    const r = ref(database, 'uiState/global/focusUser');
    const unsub = onValue(r, (snap) => setFocusUser(snap.val() || null));
    return () => unsub();
  }, []);

  React.useEffect(() => {
    try { set(ref(database, 'uiState/global/focusUser'), focusUser || null); } catch { /* ignore */ }
  }, [focusUser]);

  const stats = React.useMemo(() => {
    const dateCounts = {};
    let totalSubmissions = 0;
    let leader = null; // { user, dateDisplay, key, likes, dislikes, score }
  const allItems = [];
    const groupsMap = new Map();

    const list = Object.values(submissions || {});
    for (const s of list) {
      if (!s) continue;
      totalSubmissions++;

      const d = dayjs(s.date);
      if (!d.isValid()) continue;
      const dateKey = d.format('YYYY-MM-DD');
      const dateDisplay = d.locale('nl').format('DD MMM YYYY');
      dateCounts[dateKey] = (dateCounts[dateKey] || 0) + 1;

      // Determine leader by likes/dislikes
      const key = `${s.user}__${dateKey}`;
      const ld = likesMap[key] || { like: 0, dislike: 0 };
      const score = (ld.like || 0) - (ld.dislike || 0);
  const candidate = { user: s.user, dateDisplay, key, likes: ld.like || 0, dislikes: ld.dislike || 0, score, ts: s.timestamp || d.valueOf(), submission: s, dateKey };
      if (!leader) leader = candidate;
      else if (
        candidate.score > leader.score ||
        (candidate.score === leader.score && candidate.likes > leader.likes) ||
        (candidate.score === leader.score && candidate.likes === leader.likes && candidate.ts > leader.ts)
      ) leader = candidate;
  allItems.push(candidate);

  // group by date
  if (!groupsMap.has(dateKey)) groupsMap.set(dateKey, { dateKey, dateDisplay, items: [] });
  groupsMap.get(dateKey).items.push(candidate);
    }

    const mostPopular = Object.entries(dateCounts)
      .sort(([, a], [, b]) => b - a)[0];

    const mostPopularDate = mostPopular
      ? {
          date: dayjs(mostPopular[0]).locale('nl').format('DD MMMM YYYY'),
          count: mostPopular[1],
        }
      : null;

    // Build global top list (dedup by key and sort)
    const byKey = new Map();
    for (const it of allItems) {
      const existing = byKey.get(it.key);
      if (!existing || it.ts > existing.ts) byKey.set(it.key, it); // keep most recent if duplicates
    }
  let top = Array.from(byKey.values()).sort((a,b) => (b.score - a.score) || (b.likes - a.likes) || (b.ts - a.ts)).slice(0, 5);

    // Build grouped list sorted by date desc; items sorted by score desc, likes desc, recency
    let groups = Array.from(groupsMap.values()).map(g => ({
      ...g,
      items: g.items.sort((a,b) => (b.score - a.score) || (b.likes - a.likes) || (b.ts - a.ts))
    })).sort((a,b) => dayjs(b.dateKey).valueOf() - dayjs(a.dateKey).valueOf());

    // Apply focus filter when set
    if (focusUser) {
      top = top.filter(it => it.user === focusUser);
      groups = groups.map(g => ({ ...g, items: g.items.filter(it => it.user === focusUser) })).filter(g => g.items.length > 0);
    }

    return { totalSubmissions, mostPopularDate, leader, top, groups };
  }, [submissions, likesMap, focusUser]);

  return (
    <Stack gap="md" className="container-responsive" style={{ marginBottom: '1.5rem' }}>
      <Paper className="card" style={{ padding: '1.5rem' }}>
        <Text size="lg" style={{ marginBottom: '1rem', color: '#00826e', fontWeight: 600 }}>
          Statistieken
        </Text>
        <Group gap="xl" align="flex-start" justify="space-between">
          <Stack gap="xs">
            <Text size="sm" style={{ color: '#666' }}>
              Totaal aantal inzendingen
            </Text>
            <Text size="xl" style={{ color: '#00826e', fontWeight: 600 }}>
              {stats.totalSubmissions}
            </Text>
          </Stack>
          <div style={{ marginLeft: 'auto' }}>
            {focusUser && (
              <Button variant="light" color="teal" size="xs" onClick={() => setFocusUser(null)}>
                Alles tonen
              </Button>
            )}
          </div>
          {stats.mostPopularDate && (
            <Stack gap="xs">
              <Text size="sm" style={{ color: '#666' }}>
                Meest gekozen datum
              </Text>
              <Text size="xl" style={{ color: '#00826e', fontWeight: 600 }}>
                {stats.mostPopularDate.date}
                <Text size="sm" component="span" style={{ marginLeft: '0.5rem', color: '#666' }}>
                  ({stats.mostPopularDate.count} personen)
                </Text>
              </Text>
            </Stack>
          )}
          {stats.leader && (
            <Stack gap="xs">
              <Text size="sm" style={{ color: '#666' }}>
                Huidige leider
              </Text>
              <Text size="xl" style={{ color: '#00826e', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                <span title="Leader">🥇</span>
                {stats.leader.user}
                <Text size="sm" component="span" style={{ marginLeft: '0.5rem', color: '#666' }}>
                  · {stats.leader.dateDisplay} · score {stats.leader.score} (👍 {stats.leader.likes} / 👎 {stats.leader.dislikes})
                </Text>
              </Text>
            </Stack>
          )}
        </Group>
      </Paper>
      {stats.top && stats.top.length > 0 && (
        <Paper className="card" style={{ padding: '1.5rem' }}>
          <Text size="lg" style={{ marginBottom: '0.75rem', color: '#00826e', fontWeight: 600 }}>
            Leaderboard (Top {stats.top.length})
          </Text>
          <Stack gap="xs" style={{ marginTop: 4 }}>
            {stats.top.map((it, idx) => {
              const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : '🏅';
              const s = it.submission || {};
              const details = [
                s.eet ? `Eten: ${s.eet}${s.eetWhere ? ' @ ' + s.eetWhere : ''}` : null,
                s.drink ? `Drinken: ${s.drink}${s.drinkWhere ? ' @ ' + s.drinkWhere : ''}` : null,
                s.fun ? `Fun: ${s.fun}${s.funWhere ? ' @ ' + s.funWhere : ''}` : null,
              ].filter(Boolean).join(' | ');
              return (
                <div key={it.key} style={{ background: '#fff', borderRadius: 10, border: '1px solid #e6f0ee' }}>
                  <Group justify="space-between" align="center" title={details} style={{ padding: '8px 12px' }}>
                    <Group align="center" gap={8}>
                      <span style={{ fontSize: 18 }} title={`Rang #${idx + 1}`}>{medal}</span>
                      <Button
                        variant="subtle"
                        color="teal"
                        size="compact-sm"
                        onClick={() => setFocusUser(focusUser === it.user ? null : it.user)}
                        aria-expanded={focusUser === it.user}
                      >
                        {it.user}
                      </Button>
                      <Text size="sm" style={{ color: '#666' }}>· {it.dateDisplay}</Text>
                    </Group>
                    <Text size="sm" style={{ color: '#444' }}>score {it.score} (👍 {it.likes} / 👎 {it.dislikes})</Text>
                  </Group>
                  {focusUser === it.user && (
                    <div style={{ padding: '0 12px 10px 40px', fontSize: 13, color: '#444' }}>
                      {details || 'Geen details opgegeven.'}
                    </div>
                  )}
                </div>
              );
            })}
          </Stack>
  </Paper>
      )}
      {stats.groups && stats.groups.length > 0 && (
  <Paper className="card" style={{ padding: '1.5rem' }}>
          <Text size="lg" style={{ marginBottom: '0.75rem', color: '#00826e', fontWeight: 600 }}>
            Per datum overzicht
          </Text>
          <Stack gap="sm">
            {stats.groups.map(group => (
              <div key={group.dateKey} style={{ background: '#fff', borderRadius: 10, border: '1px solid #e6f0ee' }}>
                <Group justify="space-between" align="center" style={{ padding: '8px 12px', borderBottom: '1px solid #eef6f4' }}>
                  <Text style={{ color: '#00826e', fontWeight: 700 }}>{group.dateDisplay}</Text>
                  <Text size="sm" style={{ color: '#666' }}>{group.items.length} gebruiker{group.items.length !== 1 ? 's' : ''}</Text>
                </Group>
                <Stack gap={6} style={{ padding: '8px 12px' }}>
                  {group.items.map((it, idx) => {
                    const isLeader = stats.leader && it.key === stats.leader.key;
                    const s = it.submission || {};
                    const details = [
                      s.eet ? `Eten: ${s.eet}${s.eetWhere ? ' @ ' + s.eetWhere : ''}` : null,
                      s.drink ? `Drinken: ${s.drink}${s.drinkWhere ? ' @ ' + s.drinkWhere : ''}` : null,
                      s.fun ? `Fun: ${s.fun}${s.funWhere ? ' @ ' + s.funWhere : ''}` : null,
                    ].filter(Boolean).join(' | ');
                    return (
                      <div key={it.key} style={{ background: '#fff', borderRadius: 8, border: '1px dashed #e6f0ee' }}>
                        <Group justify="space-between" align="center" title={details} style={{ padding: '6px 10px' }}>
                          <Group align="center" gap={8}>
                            {isLeader ? <span title="Leader">🥇</span> : (idx === 0 ? <span title="Top 1">🏆</span> : <span style={{ width: 18 }} />)}
                            <Button
                              variant="subtle"
                              color="teal"
                              size="compact-sm"
                              onClick={() => setFocusUser(focusUser === it.user ? null : it.user)}
                              aria-expanded={focusUser === it.user}
                            >
                              {it.user}
                            </Button>
                            <Text size="sm" style={{ color: '#777' }}>· {idx === 0 ? 'Top 1' : `#${idx + 1}`}</Text>
                          </Group>
                          <Text size="sm" style={{ color: '#444' }}>score {it.score} (👍 {it.likes} / 👎 {it.dislikes})</Text>
                        </Group>
                        {focusUser === it.user && (
                          <div style={{ padding: '0 10px 8px 36px', fontSize: 13, color: '#444' }}>
                            {details || 'Geen details opgegeven.'}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </Stack>
              </div>
            ))}
          </Stack>
  </Paper>
      )}
    </Stack>
  );
}
