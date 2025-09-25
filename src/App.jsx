import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { database } from './firebase';
import { ref, onValue, set, onDisconnect, remove, get, update } from 'firebase/database';
import Login from './components/Login';
import AdminPanel from './components/AdminPanel_Simple';
import Container from './components/layout/Container'; // Updated to use custom Container
import Grid from './components/layout/Grid'; // Importing custom Grid
import Logo from './components/Logo';
import PloeguitjeForm from './components/PloeguitjeForm';
import EmailLogin from './components/EmailLogin';
import EmailUserDashboard from './components/EmailUserDashboard';
import ResponsiveHomepage from './components/ResponsiveHomepage';
import ResponsiveUserDashboard from './components/ResponsiveUserDashboard';
import { TrackedPageWrapper } from './components/SmartNavigation';
import dayjs from 'dayjs';
import 'dayjs/locale/nl';
import { buildRankedGroups, computeRoundWinner as computeRoundWinnerExternal } from './lib/ranking';
import { saveLikeDislike, getAllLikesDislikes } from './likesDislikes';
import { addUser, updateUser } from './users';
import AvatarUploader from './components/AvatarUploader';
import Casino from './components/Casino';
import TeamPage from './components/TeamPage';
import { ToastProvider } from './components/ToastContext.jsx';
import LoadingScreen from './components/LoadingScreen';
import FirebaseConnectionTest from './components/FirebaseConnectionTest';
import { useNavigationTracker } from './utils/navigationTracker';
import { buildPathToView, mapViewToPath, mapPathToView, deriveInitialView } from './utils/viewRouting';

const VIEW_METADATA = {
  home: { pageName: 'Homepage', pageUrl: '/' },
  casino: { pageName: 'Casino', pageUrl: '/casino' },
  teamPage: { pageName: 'Team Page', pageUrl: '/team' },
  emailLoggedIn: { pageName: 'Email Dashboard', pageUrl: '/login/email/dashboard' },
  emailLogin: { pageName: 'Email Login', pageUrl: '/login/email' },
  login: { pageName: 'Team Login', pageUrl: '/login' },
  ploeguitje: { pageName: 'Team Planner', pageUrl: '/team-overview' },
  dashboard: { pageName: 'User Dashboard', pageUrl: '/dashboard' },
  firebaseTest: { pageName: 'Firebase Connection Test', pageUrl: '/firebase-test' }
};

// Build reusable path->view lookup (kept outside component to stay stable across renders)
const PATH_TO_VIEW = buildPathToView(VIEW_METADATA);

function App() {
  // All hooks at the top
  const [users, setUsers] = useState([]);
  const [user, setUser] = useState(null);
  const [submissions, setSubmissions] = useState(() => {
    try {
      const saved = localStorage.getItem('ploeguitje_submissions');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [chosenTeam, setChosenTeam] = useState(() => {
    try {
      return localStorage.getItem('ploeguitje_chosenTeam') || null;
    } catch {
      return null;
    }
  });
  const [selectedUser, setSelectedUser] = useState(() => {
    try {
      const saved = localStorage.getItem('ploeguitje_selectedUser');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [inviteCode, setInviteCode] = useState('');
  const [inviteError, setInviteError] = useState('');
  const [view, setView] = useState(() => deriveInitialView(VIEW_METADATA, PATH_TO_VIEW)); // 'home', 'login', 'ploeguitje', 'dashboard', 'emailLogin', 'emailLoggedIn'
  // Track where to navigate after a successful email login (e.g., 'teamPage')
  const [postLoginTarget, setPostLoginTarget] = useState(null);
  const [emailUser, setEmailUser] = useState(null);
  const [likesMap, setLikesMap] = useState(() => {
    try { return getAllLikesDislikes(); } catch { return {}; }
  });
  // If a logged-out user clicks a submission to edit, remember it until login
  const [pendingEditSubmission, setPendingEditSubmission] = useState(null);
  // Invitation banner
  const [inviteBannerTeam, setInviteBannerTeam] = useState('');
  // Shared invite-selected team so multiple clients coming via same invite see same team
  const [sharedInviteKey, setSharedInviteKey] = useState(null);
  // Focused user in submission lists (filters others and shows details)
  const [focusUser, setFocusUser] = useState(null);
  // Admin login state for ploeguitje picker
  const [adminPassword, setAdminPassword] = useState('');
  const [adminError, setAdminError] = useState('');
  // Selected team shift (from invite code)
  const [selectedTeamShift, setSelectedTeamShift] = useState(null);
  // Per-device client id for session syncing
  const [clientId, setClientId] = useState(() => {
    try { return localStorage.getItem('ploeguitje_clientId') || null; } catch { return null; }
  });
  // Post-submit account creation modal state
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [acctEmail, setAcctEmail] = useState('');
  const [acctPassword, setAcctPassword] = useState('');
  const [acctMessage, setAcctMessage] = useState('');
  const [acctError, setAcctError] = useState('');
  // Invite link name capture removed (admins add users)
  // Ploeguitje rounds per team
  const [currentRoundId, setCurrentRoundId] = useState(null);
  const [currentRound, setCurrentRound] = useState(null);
  // UI filter: focus a specific date group in team submissions
  const [filterDate, setFilterDate] = useState(null);
  const [loading, setLoading] = useState(true);

  const {
    trackNavigationAction,
    getPreviousPage,
    getHomePage,
    updateUserState
  } = useNavigationTracker();

  const currentViewMeta = useMemo(() => {
    if (VIEW_METADATA[view]) return VIEW_METADATA[view];
    return { pageName: view, pageUrl: `/app/${view}` };
  }, [view]);

  const resolveViewFromPath = useCallback((path) => mapPathToView(VIEW_METADATA, PATH_TO_VIEW, path), []);

  const navigateToView = useCallback((nextView, options = {}) => {
    if (!nextView) return;
    const targetMeta = VIEW_METADATA[nextView] || { pageUrl: `/app/${nextView}` };
    // Avoid redundant state updates
    if (nextView === view) {
      // Still ensure URL consistency if path differs
      if (!options.suppressPush) {
        try {
          if (window.location.pathname !== targetMeta.pageUrl) {
            window.history.replaceState({ view: nextView }, '', targetMeta.pageUrl);
          }
        } catch { /* ignore */ }
      }
      return;
    }
    trackNavigationAction(
      options.action || 'navigate',
      currentViewMeta.pageUrl,
      targetMeta.pageUrl,
      options.method || 'programmatic'
    );
    setView(nextView);
    if (!options.suppressPush) {
      try {
        if (window.location.pathname !== targetMeta.pageUrl) {
          window.history.pushState({ view: nextView }, '', targetMeta.pageUrl);
        }
      } catch { /* ignore */ }
    }
  }, [trackNavigationAction, currentViewMeta.pageUrl, view]);

  const handleSmartGoHome = useCallback(() => {
    const homePage = getHomePage();
    const targetView = resolveViewFromPath(homePage?.pageUrl) || (user ? 'dashboard' : 'home');
    navigateToView(targetView, { action: 'go_home', method: 'smart-nav' });
  }, [getHomePage, resolveViewFromPath, user, navigateToView]);

  const handleSmartGoBack = useCallback((previousPage) => {
    const candidate = previousPage && previousPage.pageUrl ? previousPage : getPreviousPage();
    const targetView = resolveViewFromPath(candidate?.pageUrl);
    if (targetView) {
      navigateToView(targetView, { action: 'go_back', method: 'smart-nav' });
    } else {
      handleSmartGoHome();
    }
  }, [getPreviousPage, resolveViewFromPath, handleSmartGoHome, navigateToView]);

  const navigationOverrides = useMemo(() => ({
    currentPath: currentViewMeta.pageUrl,
    pageUrl: currentViewMeta.pageUrl,
    onGoBack: handleSmartGoBack,
    onGoHome: handleSmartGoHome
  }), [currentViewMeta.pageUrl, handleSmartGoBack, handleSmartGoHome]);

  const lastTrackedPath = useRef(currentViewMeta.pageUrl);

  const derivedDashboardStats = useMemo(() => {
    const total = Object.keys(submissions || {}).length;
    return {
      totalActivities: total,
      completedEvents: total ? Math.max(1, Math.round(total * 0.6)) : 0,
      teamRank: user?.team ? 2 : 1,
      engagementScore: Math.min(95, 30 + total * 5)
    };
  }, [submissions, user]);

  useEffect(() => {
    if (user) {
      updateUserState({
        isAuthenticated: true,
        userId: user.name || user.id || null,
        teamId: user.team || null
      });
    } else {
      updateUserState({
        isAuthenticated: false,
        userId: null,
        teamId: null
      });
    }
  }, [user, updateUserState]);

  // Ensure authenticated users landing on root home view are taken to dashboard automatically
  useEffect(() => {
    if (user && view === 'home') {
      navigateToView('dashboard', { method: 'auth', action: 'auto_redirect_home', suppressPush: false });
    }
  }, [user, view, navigateToView]);

  // Gate protected dashboard route if user not authenticated (refresh / direct URL input)
  useEffect(() => {
    if (!user && view === 'dashboard') {
      navigateToView('home', { method: 'auth', action: 'unauthorized_dashboard', suppressPush: false });
    }
  }, [user, view, navigateToView]);

  useEffect(() => {
    const previousPath = lastTrackedPath.current;
    if (previousPath !== currentViewMeta.pageUrl) {
      trackNavigationAction('navigate', previousPath, currentViewMeta.pageUrl, 'state_change');
      lastTrackedPath.current = currentViewMeta.pageUrl;
    }
  }, [currentViewMeta.pageUrl, trackNavigationAction]);

  // Listen to browser back/forward navigation and test hooks
  useEffect(() => {
    const onPop = () => {
      try {
        const path = window.location.pathname;
        const v = resolveViewFromPath(path);
        if (v && v !== view) {
          // Suppress push to avoid infinite loop
            navigateToView(v, { method: 'history', action: 'popstate', suppressPush: true });
        }
      } catch { /* ignore */ }
    };
    // Add test hook for programmatic navigation in Playwright tests
    const onTest = (e) => {
      if (e.type === 'testNavigateEmailLogin') {
        navigateToView('emailLogin', { method: 'test', action: 'test_navigate' });
      }
    };
    window.addEventListener('popstate', onPop);
    window.addEventListener('testNavigateEmailLogin', onTest);
    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('testNavigateEmailLogin', onTest);
    };
  }, [resolveViewFromPath, navigateToView, view]);

  // Simple cookie-based session persistence
  const setSessionCookie = useCallback((payload) => {
    try {
      const data = { name: payload?.name, team: payload?.team || null, isAdmin: !!payload?.isAdmin, email: payload?.email || null };
      const val = encodeURIComponent(JSON.stringify(data));
      const expires = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toUTCString();
      document.cookie = `sessionUser=${val}; expires=${expires}; path=/`;
      // Also mirror lastLoginAt to users DB if possible
      if (data?.name) {
        updateUser(data.name, { lastLoginAt: Date.now() }).catch(() => {});
      }
    } catch { /* ignore */ }
  }, []);
  const getSessionCookie = useCallback(() => {
    try {
      const m = document.cookie.match(/(?:^|; )sessionUser=([^;]+)/);
      if (!m) return null;
      const parsed = JSON.parse(decodeURIComponent(m[1]));
      return parsed && parsed.name ? parsed : null;
    } catch { return null; }
  }, []);
  const clearSessionCookie = useCallback(() => {
    try { document.cookie = 'sessionUser=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/'; } catch { /* ignore */ }
  }, []);

  // Hydrate user/session from cookie
  useEffect(() => {
    const sess = getSessionCookie();
    if (!sess) return;
    // If users list already loaded, reconcile to full record
    const apply = (u) => {
      if (u) setUser(u); else setUser({ name: sess.name, team: sess.team || null, isAdmin: !!sess.isAdmin, email: sess.email || null });
      if (sess.team) setChosenTeam(sess.team);
      setSelectedUser(u || { name: sess.name, team: sess.team || null, isAdmin: !!sess.isAdmin });
      if (view === 'home') setView('dashboard');
    };
    if (Array.isArray(users) && users.length) {
      const u = users.find(uu => (uu.name || '').toLowerCase() === sess.name.toLowerCase());
      apply(u || null);
    }
    // Also re-apply when users list updates
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [users.length]);

  const handleLogout = useCallback((opts = {}) => {
    const { preserveTeamOverview = false } = opts;
    const sure = typeof window !== 'undefined' ? window.confirm('Weet je zeker dat je wilt uitloggen?') : true;
    if (!sure) return;
    clearSessionCookie();
    setUser(null);
    setSelectedUser(null);
    if (preserveTeamOverview && chosenTeam) {
      setView('ploeguitje');
    } else {
      setView('home');
    }
  }, [clearSessionCookie, chosenTeam]);

  // Ensure a clientId exists
  useEffect(() => {
    if (!clientId) {
      const id = (typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : Math.random().toString(36).slice(2);
      setClientId(id);
      try { localStorage.setItem('ploeguitje_clientId', id); } catch (e) { void e; }
    }
  }, [clientId]);

  // Hydrate email-based login from localStorage for convenience
  useEffect(() => {
    try {
      const saved = localStorage.getItem('ploeguitje_emailUser');
      if (saved && !emailUser) {
        setEmailUser(saved);
        setView('emailLoggedIn');
      }
  } catch { /* ignore */ }
    // run once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist email user to localStorage
  useEffect(() => {
    try {
      if (emailUser) localStorage.setItem('ploeguitje_emailUser', emailUser);
      else localStorage.removeItem('ploeguitje_emailUser');
  } catch { /* ignore */ }
  }, [emailUser]);

  // Ensure likes state stays in sync with localStorage changes from other tabs
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === 'likesDislikes') {
        try { setLikesMap(JSON.parse(e.newValue || '{}') || {}); } catch { setLikesMap({}); }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const handleVote = useCallback((key, type) => {
    saveLikeDislike(key, type);
    setLikesMap(getAllLikesDislikes());
  }, []);

  // Sync focusUser globally via Realtime Database so everyone sees the same view
  useEffect(() => {
    const r = ref(database, 'uiState/global/focusUser');
    const unsub = onValue(r, (snap) => {
      const v = snap.val() || null;
      setFocusUser(v);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    // Write current focusUser to RTDB
    try {
      set(ref(database, 'uiState/global/focusUser'), focusUser || null);
    } catch (e) {
      void e;
    }
  }, [focusUser]);

  // Sync filterDate globally via RTDB (shared date focus)
  useEffect(() => {
    const r = ref(database, 'uiState/global/filterDate');
    const unsub = onValue(r, (snap) => {
      const v = snap.val() || null;
      setFilterDate(v);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    try {
      set(ref(database, 'uiState/global/filterDate'), filterDate || null);
    } catch (e) {
      void e;
    }
  }, [filterDate]);

  const buildRankedGroups = useCallback((team, roundId) => buildRankedGroups(submissions, likesMap, users, team, roundId), [submissions, likesMap, users]);

  const renderTeamSubmissions = useCallback((team) => {
  const { groups, leaderKey } = buildRankedGroups(team, null); // Show all submissions, not just current round
    // Apply date filter then user focus if set
    let filtered = groups;
    if (filterDate) filtered = filtered.filter(g => g.dateKey === filterDate);
    const visibleGroups = focusUser
      ? filtered
          .map(g => ({
            ...g,
            items: g.items.filter(it => it.user === focusUser)
          }))
          .filter(g => g.items.length > 0)
      : filtered;
    const total = visibleGroups.reduce((acc, g) => acc + g.items.length, 0);
    if (!total) return null;
    return (
      <div className="card-muted" style={{ marginBottom: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <strong style={{ color: '#00826e' }}>Inzendingen in dit team ({total}):</strong>
          {focusUser && (
            <button
              className="btn"
              style={{ padding: '2px 8px', fontSize: 12 }}
              onClick={() => setFocusUser(null)}
              title="Toon alle gebruikers"
            >
              Alles tonen
            </button>
          )}
        </div>
        <div className="date-filter-row" role="toolbar" aria-label="Datumfilters">
          <button
            key="all-dates"
            className="chip-btn"
            data-active={filterDate ? 'false' : 'true'}
            onClick={() => setFilterDate(null)}
            title="Toon alle datums"
            aria-pressed={!filterDate}
          >
            Alle datums
          </button>
          {groups.map(g => (
            <button
              key={g.dateKey}
              className="chip-btn"
              data-active={filterDate === g.dateKey}
              onClick={() => { setFocusUser(null); setFilterDate(prev => prev === g.dateKey ? null : g.dateKey); }}
              title={`${g.items.length} gebruikers`}
              aria-pressed={filterDate === g.dateKey}
            >
              {g.dateDisplay}
              <span style={{ marginLeft: 6, padding: '0 6px', borderRadius: 10, background: '#e6f0ee', color: '#006f5e', fontWeight: 800 }}>{g.items.length}</span>
            </button>
          ))}
        </div>
        <div style={{ marginTop: 8 }}>
          {visibleGroups.map((g) => (
            <div key={g.dateKey} className="submission-group">
              <div className="submission-group-header">
                <b>{g.dateDisplay}</b>
                <span style={{ padding: '2px 6px', borderRadius: 10, background: '#e6f0ee', color: '#006f5e', fontWeight: 700, fontSize: 12 }} title="Aantal gebruikers voor deze datum">
                  {g.items.length}
                </span>
              </div>
              {!focusUser && (
                <div style={{ fontSize: 13, color: '#777', marginBottom: 6 }}>Klik op een gebruiker hieronder om details te tonen.</div>
              )}
              <ul className="submission-list">
                {g.items
                  .filter(it => !focusUser || it.user === focusUser)
                  .map((it, idx) => {
                  const isLeader = it.key === leaderKey;
                  const rank = idx + 1;
                  const badgeStyle = rank === 1
                    ? { background: '#d4af37', color: '#fff', border: 'none' }
                    : rank === 2
                      ? { background: '#c0c0c0', color: '#fff', border: 'none' }
                      : rank === 3
                        ? { background: '#cd7f32', color: '#fff', border: 'none' }
                        : { background: 'transparent', color: '#666', border: '1px solid #ddd' };
                  const details = (() => {
                    const s = it.submission || {};
                    const parts = [];
                    const dates = [s.date, ...(Array.isArray(s.additionalDates) ? s.additionalDates : [])].filter(Boolean);
                    if (dates.length) parts.push('Data: ' + dates.map(dt => dayjs(dt).locale('nl').format('DD MMM')).join(', '));
                    if (s.eet) parts.push(`Eten: ${s.eet}${s.eetWhere ? ' @ ' + s.eetWhere : ''}`);
                    if (s.drink) parts.push(`Drinken: ${s.drink}${s.drinkWhere ? ' @ ' + s.drinkWhere : ''}`);
                    if (s.fun) parts.push(`Fun: ${s.fun}${s.funWhere ? ' @ ' + s.funWhere : ''}`);
                    return parts.join(' | ');
                  })();
          const userRecord = Array.isArray(users) ? users.find(u => (u.name || '').toLowerCase() === (it.user || '').toLowerCase()) : null;
          const avatarUrl = userRecord?.avatarUrl || null;
          return (
                    <li key={it.key} className="submission-item">
            <div className="submission-item-row">
                        <span
                          aria-label={`Rang ${rank}`}
                          title={`Rang ${rank}`}
                          className="submission-item-rank"
                          style={badgeStyle}
                        >
                          {rank}
                        </span>
            <span aria-hidden className="submission-item-avatar">
                          {avatarUrl ? (
                            <img src={avatarUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
              <span style={{ fontSize: 18 }} aria-hidden>👤</span>
                          )}
                        </span>
      <button
                          onClick={() => {
                            if (!user) {
                              const uRec = (Array.isArray(users) ? users : []).find(uu => (uu.name || '').toLowerCase() === (it.user || '').toLowerCase());
                              const hasPersonal = !!(uRec && (uRec.email || uRec.password));
                              const promptMsg = hasPersonal
                                ? `Persoonlijk account gevonden voor ${it.user}. Wil je inloggen?`
                                : `Geen persoonlijk account gevonden voor ${it.user}. Account aanmaken?`;
                              const wantLoginOrCreate = window.confirm(promptMsg);
                              if (wantLoginOrCreate) {
        setPendingEditSubmission(it.submission || null);
                                setView('emailLogin');
                                return;
                              }
                              const sess = getSessionCookie();
                              if (sess && (sess.name || '').toLowerCase() === (it.user || '').toLowerCase()) {
                                setPendingEditSubmission(it.submission || null);
                                setSelectedUser({ name: it.user, team: chosenTeam });
                                setView('ploeguitje');
                              } else {
                                alert('Alleen de oorspronkelijke indiener op dit apparaat (cookie) kan zonder account wijzigen.');
                              }
                              return;
                            }
                            setFocusUser(focusUser === it.user ? null : it.user);
                          }}
                          className="btn"
                          style={{ padding: '2px 8px', fontSize: 14, background: 'transparent', border: '1px solid #e6f0ee', color: '#00826e' }}
                          aria-expanded={focusUser === it.user}
                          aria-label={`Toon details voor ${it.user}`}
                          title="Klik om details te tonen en andere gebruikers te verbergen"
                        >
                          {isLeader && <span title="Leader" style={{ marginRight: 6 }}>🥇</span>}
                          {it.user}
                          {isLeader && <span style={{ marginLeft: 6, fontSize: 12, color: '#d19700', fontWeight: 700 }}>Leader</span>}
                        </button>
                        <span className="votes">
                          <button className="vote-btn" onClick={() => handleVote(it.key, 'like')} title="Vind ik leuk" aria-label={`Vind ik leuk (${it.likes})`}>
                            <span aria-hidden>👍</span>
                            <span className="vote-count" aria-hidden>{it.likes}</span>
                          </button>
                          <button className="vote-btn" onClick={() => handleVote(it.key, 'dislike')} title="Vind ik niet leuk" aria-label={`Vind ik niet leuk (${it.dislikes})`}>
                            <span aria-hidden>👎</span>
                            <span className="vote-count" aria-hidden>{it.dislikes}</span>
                          </button>
                        </span>
                      </div>
                      {focusUser === it.user && (
                        <div className="submission-item-details">
                          <div style={{ fontSize: 13, color: '#444', marginBottom: 4 }}><b>Datum:</b> {it.dateDisplay}</div>
                          {details ? (
                            <div style={{ fontSize: 13, color: '#444' }}>{details}</div>
                          ) : (
                            <div style={{ fontSize: 13, color: '#777' }}>Geen details opgegeven.</div>
                          )}
                        </div>
                      )}
                      {!focusUser && filterDate && (
                        <div className="submission-item-details">
                          <div style={{ fontSize: 13, color: '#444', marginBottom: 4 }}><b>Datum:</b> {it.dateDisplay}</div>
                          {details ? (
                            <div style={{ fontSize: 13, color: '#444' }}>{details}</div>
                          ) : (
                            <div style={{ fontSize: 13, color: '#777' }}>Geen details opgegeven.</div>
                          )}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    );
  }, [buildRankedGroups, handleVote, focusUser, users, filterDate, user, chosenTeam, getSessionCookie]);

  useEffect(() => {
    const usersRef = ref(database, 'users');
    onValue(usersRef, (snapshot) => {
      const data = snapshot.val();
      const userList = data ? Object.keys(data).map(key => ({ id: key, ...data[key] })) : [];
      setUsers(userList);
    });

    const submissionsRef = ref(database, 'submissions');
    onValue(submissionsRef, (snapshot) => {
      // Use the server as the single source of truth.
      // This ensures ngrok/dev/any client all see the same data.
      const remote = snapshot.val() || {};
      setSubmissions(remote);
    });
  }, []);

  // Subscribe to shift of the chosen team (invite code)
  useEffect(() => {
    if (!chosenTeam) { setSelectedTeamShift(null); return; }
    const r = ref(database, `teamShifts/${chosenTeam}`);
    const unsub = onValue(r, (snap) => setSelectedTeamShift(snap.val() || null));
    return () => unsub();
  }, [chosenTeam]);

  // Subscribe to current active round for the chosen team
  useEffect(() => {
    if (!chosenTeam) { setCurrentRoundId(null); setCurrentRound(null); return; }
    const r = ref(database, `roundsCurrent/${chosenTeam}`);
    const unsub = onValue(r, (snap) => {
      const v = snap.val();
      const id = v && v.id ? String(v.id) : null;
      setCurrentRoundId(id);
    });
    return () => unsub();
  }, [chosenTeam]);

  // Subscribe to the details of the current round
  useEffect(() => {
    if (!chosenTeam || !currentRoundId) { setCurrentRound(null); return; }
    const r = ref(database, `rounds/${chosenTeam}/${currentRoundId}`);
    const unsub = onValue(r, (snap) => setCurrentRound(snap.val() || null));
    return () => unsub();
  }, [chosenTeam, currentRoundId]);

  // Ensure an open round exists for a team (used by admins)
  const ensureOpenRoundForTeam = useCallback(async (team) => {
    try {
      if (!team) return;
      if (currentRoundId && currentRound && currentRound.status === 'open') return;
      const now = Date.now();
      const newId = String(now);
      await set(ref(database, `rounds/${team}/${newId}`), { id: newId, team, status: 'open', createdAt: now });
      await set(ref(database, `roundsCurrent/${team}`), { id: newId });
      setCurrentRoundId(newId);
      setCurrentRound({ id: newId, team, status: 'open', createdAt: now });
    } catch { /* ignore */ }
  }, [currentRoundId, currentRound]);

  // Compute winner for current round of a team based on likes/dislikes and recency
  const computeRoundWinner = useCallback((team, roundId) => computeRoundWinnerExternal(submissions, likesMap, users, team, roundId), [submissions, likesMap, users]);

  const closeCurrentRound = useCallback(async () => {
    if (!chosenTeam || !currentRoundId) return;
    try {
      const w = computeRoundWinner(chosenTeam, currentRoundId);
      const payload = { status: 'closed', closedAt: Date.now() };
      if (w) {
        payload.winner = {
          user: w.user,
          date: w.date,
          eet: w.eet, eetWhere: w.eetWhere,
          drink: w.drink, drinkWhere: w.drinkWhere,
          fun: w.fun, funWhere: w.funWhere,
        };
      }
      await set(ref(database, `rounds/${chosenTeam}/${currentRoundId}/status`), 'closed');
      await set(ref(database, `rounds/${chosenTeam}/${currentRoundId}/closedAt`), payload.closedAt);
      if (payload.winner) {
        await set(ref(database, `rounds/${chosenTeam}/${currentRoundId}/winner`), payload.winner);
      }
    } catch { /* ignore */ }
  }, [chosenTeam, currentRoundId, computeRoundWinner]);

  // Persist session to RTDB per client in real-time
  useEffect(() => {
    if (!clientId) return;
    const payload = {
      chosenTeam: chosenTeam || null,
      selectedUser: selectedUser ? selectedUser.name : null,
      view,
      updatedAt: Date.now(),
    };
    set(ref(database, `sessions/${clientId}`), payload).catch(() => {});
  }, [clientId, chosenTeam, selectedUser, view]);

  // Also mirror live session under the selected user's namespace
  useEffect(() => {
    if (!clientId || !selectedUser) return;
    const payload = {
      team: chosenTeam || null,
      view,
      updatedAt: Date.now(),
    };
    set(ref(database, `userSessions/${selectedUser.name}/${clientId}`), payload).catch(() => {});
  }, [clientId, selectedUser, chosenTeam, view]);

  // Also mirror a simple session under email identity when using email login
  useEffect(() => {
    if (!clientId || !emailUser) return;
    const payload = { email: emailUser, view, updatedAt: Date.now() };
    set(ref(database, `emailSessions/${clientId}`), payload).catch(() => {});
  }, [clientId, emailUser, view]);

  // Hydrate from RTDB once available (only fills missing pieces)
  useEffect(() => {
    if (!clientId) return;
    const r = ref(database, `sessions/${clientId}`);
    const unsub = onValue(r, (snap) => {
      const s = snap.val();
      if (!s) return;
      if (!chosenTeam && s.chosenTeam) setChosenTeam(s.chosenTeam);
      if (!selectedUser && s.selectedUser && Array.isArray(users) && users.length) {
        const u = users.find(uu => uu.name === s.selectedUser);
        if (u) setSelectedUser(u);
      }
    });
    return () => unsub();
  }, [clientId, users, chosenTeam, selectedUser]);

  // Deduplicate submissions: keep the earliest per user, delete the rest (once per session)
  const dedupRan = useRef(false);
  useEffect(() => {
    if (dedupRan.current) return;
    const entries = Object.entries(submissions || {});
    if (!entries.length) return;
    const byUser = new Map();
    for (const [key, s] of entries) {
      if (!s || !s.user) continue;
      const uname = String(s.user).toLowerCase();
      if (!byUser.has(uname)) byUser.set(uname, []);
      byUser.get(uname).push({ key, ts: s.timestamp || 0 });
    }
    const toDelete = [];
    for (const arr of byUser.values()) {
      if (arr.length <= 1) continue;
      arr.sort((a, b) => (a.ts || 0) - (b.ts || 0)); // earliest first
      // keep first, delete the rest
      const extras = arr.slice(1);
      for (const ex of extras) toDelete.push(ex.key);
    }
    if (toDelete.length) {
      // remove from RTDB and local state
      for (const k of toDelete) {
        remove(ref(database, `submissions/${k}`)).catch(() => {});
      }
      setSubmissions(prev => {
        const copy = { ...prev };
        for (const k of toDelete) delete copy[k];
        return copy;
      });
    }
    dedupRan.current = true;
  }, [submissions]);

  useEffect(() => {
    try {
      localStorage.setItem('ploeguitje_submissions', JSON.stringify(submissions));
    } catch (e) {
      console.warn('Failed to save submissions:', e);
    }
  }, [submissions]);

  useEffect(() => {
    try {
      localStorage.setItem('ploeguitje_chosenTeam', chosenTeam || '');
    } catch (e) {
      console.warn('Failed to save chosenTeam:', e);
    }
  }, [chosenTeam]);

  useEffect(() => {
    try {
      localStorage.setItem('ploeguitje_selectedUser', selectedUser ? JSON.stringify(selectedUser) : '');
    } catch (e) {
      console.warn('Failed to save selectedUser:', e);
    }
  }, [selectedUser]);

  // Hydrate chosenTeam from invites/{clientId} if not already set
  useEffect(() => {
    if (!clientId) return;
    const r = ref(database, `invites/${clientId}`);
    const unsub = onValue(r, (snap) => {
      const v = snap.val();
      if (!chosenTeam && v && v.team) {
        setChosenTeam(v.team);
      }
    });
    return () => unsub();
  }, [clientId, chosenTeam]);

  // Presence for selected user per device
  useEffect(() => {
    if (!clientId || !selectedUser) return;
    const presRef = ref(database, `presence/${selectedUser.name}/${clientId}`);
    const write = () => set(presRef, { team: chosenTeam || null, view, online: true, updatedAt: Date.now() }).catch(() => {});
    write();
    const disc = onDisconnect(presRef);
    disc.remove().catch(() => {});
    const interval = setInterval(write, 45000);
    return () => {
      clearInterval(interval);
      remove(presRef).catch(() => {});
    };
  }, [clientId, selectedUser, chosenTeam, view]);

  // Presence for email-based identity
  useEffect(() => {
    if (!clientId || !emailUser) return;
    const local = (emailUser || '').split('@')[0];
    const presRef = ref(database, `presence/${local}/${clientId}`);
    const write = () => set(presRef, { team: null, view, online: true, updatedAt: Date.now(), email: emailUser }).catch(() => {});
    write();
    const disc = onDisconnect(presRef);
    disc.remove().catch(() => {});
    const interval = setInterval(write, 45000);
    return () => {
      clearInterval(interval);
      remove(presRef).catch(() => {});
    };
  }, [clientId, emailUser, view]);

  // If user arrived via email login, auto-authorize matching selectedUser for ploeguitje flow
  useEffect(() => {
    if (view !== 'ploeguitje') return;
    if (!emailUser || !selectedUser || user) return;
    const local = (emailUser || '').split('@')[0].toLowerCase();
    if ((selectedUser.name || '').toLowerCase() === local) {
      setUser(selectedUser);
    }
  }, [view, emailUser, selectedUser, user]);

  // Helper: get valid team names from users
  const validTeams = useMemo(() => Array.isArray(users)
    ? [...new Set(users.filter(u => u.team).map(u => u.team))]
    : [], [users]);

  // Find canonical team name by input code (case-insensitive match only)
  const findTeamByCode = useCallback((code) => {
    const lc = (code || '').toString().trim().toLowerCase();
    for (const t of validTeams) {
      if ((t || '').toString().toLowerCase() === lc) return t;
    }
    return null;
  }, [validTeams]);

  // Handle invitation links like ?team= or ?invitation= or ?invitationcode= and per-user impersonation token
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
    const raw = params.get('team') || params.get('invitation') || params.get('invitationcode');
    const sharedKey = params.get('invitation') || params.get('invitationcode') || params.get('team') || null;
      if (sharedKey) setSharedInviteKey(sharedKey);
      if (raw && !chosenTeam) {
        const matched = findTeamByCode(raw);
        if (matched) {
          setChosenTeam(matched);
          setView('ploeguitje');
          setInviteBannerTeam(matched);
          // Publish to a shared RTDB node so anyone with the same invite code sees this team
      if (sharedKey) {
            set(ref(database, `sharedInvites/${sharedKey}`), { team: matched, updatedAt: Date.now() }).catch(() => {});
          }
        }
      }
      const impersonate = params.get('impersonate');
      if (impersonate && (!selectedUser || !chosenTeam)) {
        (async () => {
          try {
            const snap = await get(ref(database, `invites/users/${impersonate}`));
            const tok = snap.val();
            if (tok && tok.user) {
              const u = Array.isArray(users) ? users.find(uu => (uu.name||'').toLowerCase() === String(tok.user).toLowerCase()) : null;
              if (u) {
                const team = tok.team || u.team || null;
                if (team) setChosenTeam(team);
                setSelectedUser(u);
                setUser(u);
                setView('ploeguitje');
                try { await update(ref(database, `invites/users/${impersonate}`), { used: true, usedAt: Date.now() }); } catch { /* ignore */ }
              }
            }
          } catch { /* ignore */ }
        })();
      }
    } catch { /* ignore */ }
  }, [chosenTeam, findTeamByCode, users, selectedUser]);

  // Subscribe to shared invite key state and reflect chosenTeam
  useEffect(() => {
    if (!sharedInviteKey) return;
    const r = ref(database, `sharedInvites/${sharedInviteKey}`);
    const unsub = onValue(r, (snap) => {
      const v = snap.val();
      if (v && v.team) {
        setChosenTeam(prev => prev || v.team);
        setView('ploeguitje');
        setInviteBannerTeam(v.team);
      }
    });
    return () => unsub();
  }, [sharedInviteKey]);

  // Removed self-signup; admins manage users

  // Main view logic
  // Small account pill in top-right when a session exists
  const session = getSessionCookie();
  const AccountPill = () => {
    const [open, setOpen] = React.useState(false);
    const [email, setEmail] = React.useState('');
    const [password, setPassword] = React.useState('');
    const [avatarUrl, setAvatarUrl] = React.useState('');
    const [msg, setMsg] = React.useState('');
    const [err, setErr] = React.useState('');
    const current = Array.isArray(users) && session ? users.find(u => (u.name || '').toLowerCase() === (session.name || '').toLowerCase()) : null;
    const sessName = session ? session.name : '';
    const sessEmail = session ? session.email : '';
    const currEmail = current ? current.email : '';
    const currAvatar = current ? current.avatarUrl : '';
  React.useEffect(() => {
      if (!session) return;
      setEmail(currEmail || sessEmail || '');
      setAvatarUrl(currAvatar || '');
  }, [sessName, sessEmail, currEmail, currAvatar]);
    if (!session) return null;
    const saveProfile = async () => {
      try {
        setErr(''); setMsg('');
        const name = session.name;
        const exists = !!current;
        const payload = { email: email || null, avatarUrl: avatarUrl || null };
        if (password) payload.password = password;
        if (exists) {
          await updateUser(name, payload);
        } else {
          await addUser({ name, team: session.team || null, isAdmin: !!session.isAdmin, ...payload });
        }
        // refresh cookie with latest email
        setSessionCookie({ name, team: session.team || null, isAdmin: !!session.isAdmin, email: email || null });
        // reflect into local user state if this is the same logged-in user
        setUser(prev => prev && (prev.name || '').toLowerCase() === name.toLowerCase() ? { ...prev, ...payload } : prev);
        setMsg('Account bijgewerkt.');
        setPassword('');
        setTimeout(() => { setOpen(false); }, 700);
      } catch {
        setErr('Opslaan mislukt. Probeer opnieuw.');
      }
    };
    return (
      <div style={{ position: 'fixed', top: 8, right: 8, zIndex: 1100 }}>
        <div className="card-muted" style={{ padding: '6px 10px', borderRadius: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ color: '#006f5e', fontWeight: 700 }}>{session.name}</span>
          {session.team && <span style={{ color: '#00826e', fontSize: 12, background: '#e6f0ee', padding: '2px 6px', borderRadius: 10 }}>{session.team}</span>}
          <button className="btn" style={{ padding: '2px 6px', fontSize: 12 }} onClick={() => setOpen(true)}>Account</button>
          {session.isAdmin && (
            <button className="btn" style={{ padding: '2px 6px', fontSize: 12 }} onClick={() => { setUser(prev => prev || { name: session.name, team: session.team, isAdmin: true }); setView('dashboard'); setShowAdminPanel(true); }}>Admin</button>
          )}
          <button
            className="btn"
            style={{ padding: '2px 6px', fontSize: 12 }}
            onClick={() => handleLogout({ preserveTeamOverview: view === 'ploeguitje' && !selectedUser && !!chosenTeam })}
          >
            Uitloggen
          </button>
        </div>
        {open && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1200 }}>
            <div className="card" style={{ background: '#fff', padding: 16, borderRadius: 12, width: 'min(440px, 92vw)', boxShadow: '0 8px 24px rgba(0,0,0,0.15)' }}>
              <h3 style={{ marginTop: 0, color: '#00826e' }}>Mijn account</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div>
                  <div style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>Gebruiker</div>
                  <div style={{ fontWeight: 700, color: '#006f5e' }}>{session.name}</div>
                </div>
                <input className="input" type="email" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input className="input" type="url" placeholder="Avatar URL (optioneel)" value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} />
        <div style={{ fontSize: 12, color: '#666' }}>Upload avatar (optioneel):</div>
        <AvatarUploader userName={session.name} onUploaded={(url) => setAvatarUrl(url)} />
                <input className="input" type="password" placeholder="Nieuw wachtwoord (optioneel)" value={password} onChange={(e) => setPassword(e.target.value)} />
                {current && current.isAdmin && current.team && (
                  <div className="card-muted" style={{ marginTop: 6, padding: 8 }}>
                    <div style={{ fontSize: 12, color: '#006f5e', fontWeight: 700, marginBottom: 4 }}>Teamleden ({users.filter(u => u.team === current.team).length})</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {users.filter(u => u.team === current.team)
                        .sort((a,b)=>a.name.localeCompare(b.name))
                        .map(u => (
                          <span key={u.name} className="badge" style={{ background: '#e6f0ee', color: '#006f5e', borderRadius: 10, padding: '2px 6px', fontSize: 12 }}>
                            {u.name}{u.isAdmin ? ' (Admin)' : ''}
                          </span>
                        ))}
                    </div>
                  </div>
                )}
                {err && <div style={{ color: '#d32f2f', fontSize: 13 }}>{err}</div>}
                {msg && <div style={{ color: '#2e7d32', fontSize: 13 }}>{msg}</div>}
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
                <button className="btn" onClick={() => setOpen(false)}>Sluiten</button>
                <button className="btn btn-primary" onClick={saveProfile}>Opslaan</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 500);

    // Simulate data loading completion
    const fetchData = async () => {
      try {
        // Example: Simulate data fetching
        await new Promise(resolve => setTimeout(resolve, 300));
        setLoading(false);
      } catch (error) {
        console.error('Error loading data:', error);
      }
    };

    fetchData();

    return () => clearTimeout(timer);
  }, []);

  // Firebase connection test (temporary)
  if (window.location.search.includes('test=firebase')) {
    return <FirebaseConnectionTest />;
  }

  if (view === 'home') {
    return (
      <>
      <ResponsiveHomepage
        user={user}
        onEmailLogin={async () => {
          setPostLoginTarget(null);
          navigateToView('emailLogin', { method: 'cta', action: 'email_login_start' });
        }}
        onPloeguitje={() => {
          setChosenTeam(null);
          setSelectedUser(null);
          setInviteCode('');
          setInviteError('');
          navigateToView('ploeguitje', { method: 'cta', action: 'start_activity' });
        }}
        onTeamPage={() => {
          if (user) {
            navigateToView('teamPage', { method: 'cta', action: 'team_page' });
          } else {
            setPostLoginTarget('teamPage');
            navigateToView('emailLogin', { method: 'cta', action: 'team_page_login' });
          }
        }}
        navigationOverrides={navigationOverrides}
      />
        <AccountPill />
      </>
    );
  }

  if (view === 'casino') {
    return (
      <TrackedPageWrapper
        pageName="Casino"
        pageUrl="/casino"
        showNavigation={true}
        navigationOverrides={navigationOverrides}
        navigationProps={{
          customHomeText: user ? 'Dashboard' : 'Home'
        }}
      >
        <Casino
          onExit={() => {
            try {
              const url = new URL(window.location.href);
              url.pathname = '/';
              window.history.replaceState({}, '', url.toString());
            } catch { /* ignore */ }
            navigateToView('home', { method: 'cta', action: 'casino_exit' });
          }}
        />
      </TrackedPageWrapper>
    );
  }

  if (view === 'teamPage') {
    return (
      <>
        <TrackedPageWrapper
          pageName="Team Page"
          pageUrl="/team"
          navigationOverrides={navigationOverrides}
          navigationProps={{
            customHomeText: user ? 'Dashboard' : 'Home'
          }}
        >
          <TeamPage
            user={user}
            users={users}
            onBack={() => navigateToView('home', { method: 'cta', action: 'team_page_back' })}
          />
        </TrackedPageWrapper>
        <AccountPill />
      </>
    );
  }

  if (view === 'emailLoggedIn' && emailUser) {
  return (
      <>
      <TrackedPageWrapper
        pageName="Email Dashboard"
        pageUrl="/login/email/dashboard"
        navigationOverrides={navigationOverrides}
        navigationProps={{
          customHomeText: 'Home'
        }}
      >
        <EmailUserDashboard
          email={emailUser}
          users={users}
          onPlanOuting={(matchedUser, team) => {
          // Switch into the existing flow using selectedUser + ploeguitje form
          setChosenTeam(team);
          setSelectedUser(matchedUser);
          // If admin, ensure a round exists
          if (matchedUser && matchedUser.isAdmin) {
            ensureOpenRoundForTeam(team);
          }
          navigateToView('ploeguitje', { method: 'email', action: 'email_dashboard_plan' });
        }}
        onAdmin={() => {
          const u = users.find(u => u && u.name && emailUser && u.name.toLowerCase() === emailUser.split('@')[0].toLowerCase());
          if (u && u.isAdmin) {
            setUser(u);
            navigateToView('dashboard', { method: 'email', action: 'email_dashboard_admin' });
            setShowAdminPanel(true);
          }
        }}
        onLogout={() => {
          if (window.confirm('Weet je zeker dat je wilt uitloggen?')) {
            setEmailUser(null);
            navigateToView('home', { method: 'cta', action: 'email_dashboard_logout' });
          }
        }}
        onHome={() => navigateToView('home', { method: 'cta', action: 'email_dashboard_home' })}
        />
      </TrackedPageWrapper>
  <AccountPill />
  </>
    );
  }

  if (view === 'emailLogin') {
    return (
      <>
        <TrackedPageWrapper
          pageName="Email Login"
          pageUrl="/login/email"
          navigationOverrides={navigationOverrides}
          navigationProps={{
            customHomeText: 'Home'
          }}
        >
          <EmailLogin
            users={users}
            onLogin={(email) => {
              setEmailUser(email);
              const local = (email || '').split('@')[0].toLowerCase();
              const matchedUser = Array.isArray(users) ? users.find(x => (x.name || '').toLowerCase() === local) : null;
              // If there was a pending edit, route straight to that user's team for editing
              if (pendingEditSubmission && matchedUser) {
                setChosenTeam(matchedUser.team || pendingEditSubmission.team || null);
                setSelectedUser(matchedUser);
                setPendingEditSubmission(null);
                navigateToView('ploeguitje', { method: 'email', action: 'email_login_pending_edit' });
                return;
              }
              // If login was initiated for Team Page, go there when possible
              if (postLoginTarget === 'teamPage' && matchedUser && matchedUser.team) {
                setUser(matchedUser);
                setChosenTeam(matchedUser.team);
                setPostLoginTarget(null);
                navigateToView('teamPage', { method: 'email', action: 'email_login_team_page' });
                return;
              }
              // Default: if a matched user exists, go to dashboard; otherwise fallback to email dashboard
              if (matchedUser) {
                setUser(matchedUser);
                navigateToView('dashboard', { method: 'email', action: 'email_login_dashboard' });
              } else {
                navigateToView('emailLoggedIn', { method: 'email', action: 'email_login_dashboard_guest' });
              }
            }}
            onBack={() => { setPostLoginTarget(null); navigateToView('home', { method: 'cta', action: 'email_login_back' }); }}
          />
        </TrackedPageWrapper>
        <AccountPill />
      </>
    );
  }

  if (view === 'login') {
    // Invitation code input
    if (!chosenTeam) {
    return (
      <TrackedPageWrapper
        pageName="Team Login"
        pageUrl="/login"
        navigationOverrides={navigationOverrides}
        navigationProps={{
          showBack: true,
          customBackText: 'Terug',
          customHomeText: 'Home'
        }}
      >
        <div className="card card-responsive max-w-sm sm:max-w-md lg:max-w-lg xl:max-w-xl mx-auto">
          <h2 style={{ color: '#00826e', fontWeight: 600 }}>Voer uitnodigingscode (teamnaam) in</h2>
          <input
            type="text"
            value={inviteCode}
            onChange={e => { setInviteCode(e.target.value); setInviteError(''); }}
            placeholder="Teamnaam..."
      className="input"
      style={{ marginBottom: 12 }}
          />
          <button
            className="btn btn-primary"
            onClick={() => {
              const code = inviteCode.trim();
              if (!code) { setInviteError('Ongeldige uitnodigingscode.'); return; }
              // Ensure clientId exists
              let id = clientId;
              if (!id) {
                id = (typeof crypto !== 'undefined' && crypto.randomUUID) ? crypto.randomUUID() : Math.random().toString(36).slice(2);
                setClientId(id);
                try { localStorage.setItem('ploeguitje_clientId', id); } catch (e) { void e; }
              }
              // Match code against existing team names (case-insensitive)
              const matched = findTeamByCode(code);
              if (!matched) { setInviteError('Ongeldige uitnodigingscode.'); return; }
              // Persist invite submission in RTDB with canonical team name
              set(ref(database, `invites/${id}`), { team: matched, submittedAt: Date.now() }).catch(() => {});
              setChosenTeam(matched);
              try {
                const url = new URL(window.location.href);
                url.searchParams.set('team', matched);
                window.history.replaceState({}, '', url.toString());
              } catch (e) { void e; }
            }}
          >
            Join Team
          </button>
          {inviteError && <p style={{ color: 'red', marginTop: 8 }}>{inviteError}</p>}
          <div style={{ marginTop: 16, color: '#666', fontSize: 14 }}>
            Als je geen code hebt, vraag je supervisor om de uitnodigingslink of code.
          </div>
          <button className="btn" style={{ marginTop: 24 }} onClick={() => {
  if (window.history.length > 1) {
    window.history.go(-2); // Navigate to the page before the previous one
  } else {
    navigateToView('home', { method: 'cta', action: 'team_login_back_home' });
  }
}}>Terug naar homepage</button>
        </div>
      </TrackedPageWrapper>
      );
    }
    // User selection
    if (!selectedUser) {
  const teamUsers = users.filter(u => u.team === chosenTeam && !u.disabled);
  const adminUsers = teamUsers.filter(u => u.isAdmin);
      const memberUsers = teamUsers.filter(u => !u.isAdmin);
  const SHIFT_LABELS = { morning: 'Ochtend (06:00-14:00)', mid: 'Middag (14:00-22:00)', night: 'Nacht (22:00-06:00)' };
  return (
  <div className="card card-responsive max-w-sm sm:max-w-md lg:max-w-2xl xl:max-w-4xl mx-auto">
          <h2 style={{ color: '#00826e', fontWeight: 600 }}>Team: {chosenTeam}</h2>
      <div className="card-muted" style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ color: '#00826e' }}>Overzicht</strong>
              <span style={{ fontSize: 12, color: '#666' }}>Shift: {SHIFT_LABELS[selectedTeamShift] || 'Nog niet ingesteld'}</span>
            </div>
            <div style={{ marginTop: 8, fontSize: 14, color: '#333' }}>
              <div><strong>Leden:</strong> {teamUsers.length}</div>
              {adminUsers.length > 0 && (
                <div style={{ marginTop: 6 }}>
                  <strong>Admins:</strong> {adminUsers.map(u => u.name).join(', ')}
                </div>
              )}
              {memberUsers.length > 0 && (
                <div style={{ marginTop: 4 }}>
                  <strong>Gebruikers:</strong> {memberUsers.map(u => u.name).join(', ')}
                </div>
              )}
            </div>
          </div>

          {currentRound && currentRound.status === 'closed' && (
            <div className="card-muted" style={{ marginBottom: 12 }}>
              <strong style={{ color: '#00826e' }}>Ploeguitje is gesloten</strong>
              <div style={{ marginTop: 6, fontSize: 14, color: '#333' }}>
                {currentRound.winner ? (
                  <>
                    Winnaar: <b>{dayjs(currentRound.winner.date).locale('nl').format('DD MMM YYYY')}</b><br />
                    {currentRound.winner.eet && (<div>Eten: {currentRound.winner.eet}{currentRound.winner.eetWhere ? ` @ ${currentRound.winner.eetWhere}` : ''}</div>)}
                    {currentRound.winner.drink && (<div>Drinken: {currentRound.winner.drink}{currentRound.winner.drinkWhere ? ` @ ${currentRound.winner.drinkWhere}` : ''}</div>)}
                    {currentRound.winner.fun && (<div>Fun: {currentRound.winner.fun}{currentRound.winner.funWhere ? ` @ ${currentRound.winner.funWhere}` : ''}</div>)}
                  </>
                ) : (
                  <div>Gesloten zonder winnaar.</div>
                )}
              </div>
            </div>
          )}
          {!!inviteBannerTeam && (
            <div className="card-muted" style={{ marginBottom: 12 }}>
              Je bent uitgenodigd om een ploeguitje in te dienen voor team: <b>{inviteBannerTeam}</b>.
            </div>
          )}
          <p style={{ marginBottom: 12 }}>Kies een gebruiker om in te loggen:</p>
          {renderTeamSubmissions(chosenTeam)}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {teamUsers.map(u => {
              const hasSubmittedThisRound = Object.values(submissions || {}).some(s => s && s.team === chosenTeam && s.user === u.name && (!currentRoundId || s.roundId === currentRoundId));
              return (
                <button
                  key={u.name}
                  className="btn text-left"
                  disabled={hasSubmittedThisRound && !u.isAdmin}
                  onClick={() => { if (!(hasSubmittedThisRound && !u.isAdmin)) { setSelectedUser(u); if (!u.isAdmin) setUser(u); } }}
                  title={hasSubmittedThisRound && !u.isAdmin ? 'Al ingediend' : ''}
                  style={hasSubmittedThisRound && !u.isAdmin ? { opacity: 0.6, cursor: 'not-allowed', display: 'flex', alignItems: 'center', gap: 8 } : { display: 'flex', alignItems: 'center', gap: 8 }}
                >
                  <span aria-hidden style={{ width: 28, height: 28, borderRadius: '50%', overflow: 'hidden', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: '#e6f0ee', color: '#006f5e', fontWeight: 700 }}>
                    {u.avatarUrl ? (
                      <img src={u.avatarUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <span style={{ fontSize: 14 }} aria-hidden>👤</span>
                    )}
                  </span>
                  <span>{u.name} {u.isAdmin ? '(Admin)' : ''}</span>
                  {hasSubmittedThisRound && !u.isAdmin && <span style={{ marginLeft: 8, color: '#2e7d32' }}>✅ Ingediend</span>}
                </button>
              );
            })}
          </div>
          {teamUsers.length === 0 && (
            <div className="card-muted" style={{ marginBottom: 12 }}>
              <strong style={{ color: '#00826e' }}>Geen gebruikers zichtbaar</strong>
              <div style={{ marginTop: 6, fontSize: 13, color: '#333' }}>Neem contact op met je team-admin om je account te laten toevoegen.</div>
            </div>
          )}
      <button className="btn" style={{ marginTop: 24 }} onClick={() => {
  if (window.history.length > 1) {
    window.history.go(-2); // Navigate to the page before the previous one
  } else {
    setView('home');
  }
}}>Terug naar homepage</button>
        </div>
      );
    }
  // Pin login for non-admin users (skipped if user was preselected)
  if (!user && selectedUser && !selectedUser.isAdmin) {
      return (
        <>
          <Login
            hideUsername={true}
            onLogin={({ password: enteredPin }) => {
              const activeUser = selectedUser;
              const pin = String(enteredPin || '').trim();
              if (!activeUser) {
                alert('Geen gebruiker geselecteerd.');
                return;
              }
              const expectedPin = String(activeUser.pin || activeUser.password || '').trim();
              if (!expectedPin) {
                alert('Deze gebruiker heeft nog geen PIN ingesteld. Vraag het aan een admin of maak eerst een persoonlijk account.');
                return;
              }
              if (expectedPin === pin) {
                setUser(activeUser);
                setSessionCookie({ name: activeUser.name, team: chosenTeam || activeUser.team, isAdmin: !!activeUser.isAdmin, email: activeUser.email || null });
                setView('dashboard');
              } else {
                alert('Verkeerde pincode');
              }
            }}
            isPinLogin={true}
          />
      <button className="btn" style={{ marginTop: 24 }} onClick={() => {
  if (window.history.length > 1) {
    window.history.go(-2); // Navigate to the page before the previous one
  } else {
    setView('home');
  }
}}>Terug naar homepage</button>
        </>
      );
    }
    // Admin choice: login to admin dashboard or continue to submit in ploeguitje
    if (!user && selectedUser && selectedUser.isAdmin) {
      return (
        <div className="card card-responsive max-w-sm sm:max-w-md lg:max-w-lg xl:max-w-xl mx-auto">
          <h2 style={{ color: '#00826e', fontWeight: 600 }}>Admin: {selectedUser.name}</h2>
          <p style={{ color: '#444' }}>Kies hoe je wilt doorgaan.</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <div className="flex-1 min-w-48">
              <h3 style={{ margin: '8px 0', color: '#006f5e' }}>Admin Panel</h3>
              <input
                type="password"
                value={adminPassword}
                onChange={e => { setAdminPassword(e.target.value); setAdminError(''); }}
                placeholder="Admin wachtwoord"
                className="input"
                style={{ marginBottom: 8 }}
              />
              <button
                className="btn btn-primary"
                onClick={() => {
                  if (selectedUser.password && adminPassword === selectedUser.password) {
                    setUser(selectedUser);
                    setSessionCookie({
                      name: selectedUser.name,
                      team: selectedUser.team,
                      isAdmin: !!selectedUser.isAdmin,
                      email: selectedUser.email || null,
                    });
                    setView('dashboard');
                    setShowAdminPanel(true);
                    setAdminPassword('');
                    setAdminError('');
                  } else {
                    setAdminError('Verkeerd wachtwoord voor admin.');
                  }
                }}
              >
                Login als admin
              </button>
              {adminError && (
                <p style={{ color: 'red', marginTop: 8 }}>{adminError}</p>
              )}
            </div>
            <div className="flex-1 min-w-48">
              <h3 style={{ margin: '8px 0', color: '#006f5e' }}>Ploeguitje</h3>
              <button
                className="btn"
                onClick={() => {
                  // Proceed as non-admin submitter (admin can also submit)
                  setUser(selectedUser);
                  setSessionCookie({ name: selectedUser.name, team: selectedUser.team, isAdmin: !!selectedUser.isAdmin, email: selectedUser.email || null });
                  setView('dashboard');
                }}
              >
                Ga naar Ploeguitje
              </button>
            </div>
          </div>
          <button className="btn" style={{ marginTop: 16 }} onClick={() => { setSelectedUser(null); setChosenTeam(null); setView('home'); setAdminPassword(''); setAdminError(''); }}>Terug naar homepage</button>
        </div>
      );
    }
  }

  if (view === 'ploeguitje') {
    // Invitation code input
    if (!chosenTeam) {
    return (
  <div className="card card-responsive max-w-sm sm:max-w-md lg:max-w-lg xl:max-w-xl mx-auto">
          <h2 style={{ color: '#00826e', fontWeight: 600 }}>Voer uitnodigingscode in</h2>
          <input
            type="text"
            value={inviteCode}
            onChange={e => { setInviteCode(e.target.value); setInviteError(''); }}
            placeholder="Invitation code"
      className="input"
      style={{ marginBottom: 12 }}
          />
      <button
      className="btn btn-primary"
            onClick={() => {
        const code = inviteCode.trim();
        const matched = findTeamByCode(code);
        if (matched) {
          setChosenTeam(matched);
          try {
            const url = new URL(window.location.href);
            url.searchParams.set('team', matched);
            window.history.replaceState({}, '', url.toString());
          } catch (e) { void e; }
        } else setInviteError('Ongeldige uitnodigingscode.');
            }}
          >
            Join Team
          </button>
          {inviteError && <p style={{ color: 'red', marginTop: 8 }}>{inviteError}</p>}
          <div style={{ marginTop: 16, color: '#666', fontSize: 14 }}>
            Als je geen code hebt, vraag je supervisor om de uitnodigingslink of code.
          </div>
  <button className="btn" style={{ marginTop: 24 }} onClick={() => {
  if (window.history.length > 1) {
    window.history.go(-2); // Navigate to the page before the previous one
  } else {
    setView('home');
  }
}}>Terug naar homepage</button>
        </div>
      );
    }
    // User selection
    if (!selectedUser) {
    const teamUsers = users.filter(u => u.team === chosenTeam && !u.disabled);
      const adminUsers = teamUsers.filter(u => u.isAdmin);
      const memberUsers = teamUsers.filter(u => !u.isAdmin);
      const SHIFT_LABELS = { morning: 'Ochtend (06:00-14:00)', mid: 'Middag (14:00-22:00)', night: 'Nacht (22:00-06:00)' };
      return (
  <div className="card card-responsive max-w-sm sm:max-w-md lg:max-w-2xl xl:max-w-4xl mx-auto">
          <h2 style={{ color: '#00826e', fontWeight: 600 }}>Team: {chosenTeam}</h2>
          <div className="card-muted" style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ color: '#00826e' }}>Overzicht</strong>
              <span style={{ fontSize: 12, color: '#666' }}>Shift: {SHIFT_LABELS[selectedTeamShift] || 'Nog niet ingesteld'}</span>
            </div>
            <div style={{ marginTop: 8, fontSize: 14, color: '#333' }}>
              <div><strong>Leden:</strong> {teamUsers.length}</div>
              {adminUsers.length > 0 && (
                <div style={{ marginTop: 6 }}>
                  <strong>Admins:</strong> {adminUsers.map(u => u.name).join(', ')}
                </div>
              )}
              {memberUsers.length > 0 && (
                <div style={{ marginTop: 4 }}>
                  <strong>Gebruikers:</strong> {memberUsers.map(u => u.name).join(', ')}
                </div>
              )}
            </div>
          </div>
          {!!inviteBannerTeam && (
            <div className="card-muted" style={{ marginBottom: 12 }}>
              Je bent uitgenodigd om een ploeguitje in te dienen voor team: <b>{inviteBannerTeam}</b>.
            </div>
          )}
          {currentRound && currentRound.status === 'closed' && (
            <div className="card-muted" style={{ marginBottom: 12 }}>
              <strong style={{ color: '#00826e' }}>Ploeguitje is gesloten</strong>
              <div style={{ marginTop: 6, fontSize: 14, color: '#333' }}>
                {currentRound.winner ? (
                  <>
                    Winnaar: <b>{dayjs(currentRound.winner.date).locale('nl').format('DD MMM YYYY')}</b><br />
                    {currentRound.winner.eet && (<div>Eten: {currentRound.winner.eet}{currentRound.winner.eetWhere ? ` @ ${currentRound.winner.eetWhere}` : ''}</div>)}
                    {currentRound.winner.drink && (<div>Drinken: {currentRound.winner.drink}{currentRound.winner.drinkWhere ? ` @ ${currentRound.winner.drinkWhere}` : ''}</div>)}
                    {currentRound.winner.fun && (<div>Fun: {currentRound.winner.fun}{currentRound.winner.funWhere ? ` @ ${currentRound.winner.funWhere}` : ''}</div>)}
                  </>
                ) : (
                  <div>Gesloten zonder winnaar.</div>
                )}
              </div>
            </div>
          )}
          <p>Kies een gebruiker om ploeguitje te plannen:</p>
  {renderTeamSubmissions(chosenTeam)}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {teamUsers.map(u => {
              const hasSubmittedThisRound = Object.values(submissions || {}).some(s => s && s.team === chosenTeam && s.user === u.name && (!currentRoundId || s.roundId === currentRoundId));
              return (
                <button
                  key={u.name}
                  className="btn text-left"
                  disabled={hasSubmittedThisRound && !u.isAdmin}
                  onClick={() => { if (!(hasSubmittedThisRound && !u.isAdmin)) { setSelectedUser(u); if (!u.isAdmin) setUser(u); } }}
                  title={hasSubmittedThisRound && !u.isAdmin ? 'Al ingediend' : ''}
                  style={hasSubmittedThisRound && !u.isAdmin ? { opacity: 0.6, cursor: 'not-allowed', display: 'flex', alignItems: 'center', gap: 8 } : { display: 'flex', alignItems: 'center', gap: 8 }}
                >
                  <span aria-hidden style={{ width: 28, height: 28, borderRadius: '50%', overflow: 'hidden', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', background: '#e6f0ee', color: '#006f5e', fontWeight: 700 }}>
                    {u.avatarUrl ? (
                      <img src={u.avatarUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <span style={{ fontSize: 14 }} aria-hidden>👤</span>
                    )}
                  </span>
                  <span>{u.name} {u.isAdmin ? '(Admin)' : ''}</span>
                  {hasSubmittedThisRound && !u.isAdmin && <span style={{ marginLeft: 8, color: '#2e7d32' }}>✅ Ingediend</span>}
                </button>
              );
            })}
          </div>
  <button className="btn" style={{ marginTop: 24 }} onClick={() => {
  if (window.history.length > 1) {
    window.history.go(-2); // Navigate to the page before the previous one
  } else {
    setView('home');
  }
}}>Terug naar homepage</button>
        </div>
      );
    }
  // Pin login for non-admin users
  if (!user && selectedUser && !selectedUser.isAdmin) {
      return (
        <>
          <Login
            hideUsername={true}
            onLogin={({ password: enteredPin }) => {
              const activeUser = selectedUser;
              const pin = String(enteredPin || '').trim();
              if (!activeUser) {
                alert('Geen gebruiker geselecteerd.');
                return;
              }
              const expectedPin = String(activeUser.pin || activeUser.password || '').trim();
              if (!expectedPin) {
                alert('Deze gebruiker heeft nog geen PIN ingesteld. Vraag het aan een admin of maak eerst een persoonlijk account.');
                return;
              }
              if (expectedPin === pin) {
                setUser(activeUser);
                setSessionCookie({ name: activeUser.name, team: chosenTeam || activeUser.team, isAdmin: !!activeUser.isAdmin, email: activeUser.email || null });
                setView('dashboard');
              } else {
                alert('Verkeerde pincode');
              }
            }}
            isPinLogin={true}
          />
          <button className="btn" style={{ marginTop:  24 }} onClick={() => {
  if (window.history.length > 1) {
    window.history.go(-2); // Navigate to the page before the previous one
  } else {
    setView('home');
  }
}}>Terug naar homepage</button>
        </>
      );
    }
    // Admin login for admin users
    if (!user && selectedUser && selectedUser.isAdmin) {
      return (
        <div className="card card-responsive" style={{ maxWidth: 400 }}>
          <h2 style={{ color: '#00826e', fontWeight: 600 }}>Admin login voor {selectedUser.name}</h2>
          <input
            type="password"
            value={adminPassword}
            onChange={e => { setAdminPassword(e.target.value); setAdminError(''); }}
            placeholder="Admin wachtwoord"
            className="input"
            style={{ marginBottom: 12 }}
          />
      <button
            className="btn btn-primary"
            onClick={() => {
              if (selectedUser.password && adminPassword === selectedUser.password) {
                setUser(selectedUser);
        setSessionCookie({ name: selectedUser.name, team: selectedUser.team, isAdmin: !!selectedUser.isAdmin, email: selectedUser.email || null });
                setView('dashboard');
                setShowAdminPanel(true);
                setAdminPassword('');
                setAdminError('');
              } else {
                setAdminError('Verkeerd wachtwoord voor admin.');
              }
            }}
          >
            Login als admin
          </button>
          {adminError && (
            <p style={{ color: 'red', marginTop: 8 }}>{adminError}</p>
          )}
          <button
            className="btn"
            style={{ marginTop: 24 }}
            onClick={() => {
              setSelectedUser(null);
              setView('home');
              setAdminPassword('');
              setAdminError('');
            }}
          >
            Terug naar homepage
          </button>
        </div>
      );
    }
    // After login, show ploeguitje form
    if (user && selectedUser) {
      const hasSubmitted = Object.values(submissions || {}).some(s => s && s.user === selectedUser.name);
      if (hasSubmitted) {
        const existing = Array.isArray(users) ? users.find(u => (u.name || '').toLowerCase() === (selectedUser.name || '').toLowerCase()) : null;
        const needsAccount = !existing || !existing.password;
        return (
          <>
            <div className="card card-responsive" style={{ maxWidth: 520 }}>
              {needsAccount ? (
                <>
                  <h2 style={{ color: '#00826e', fontWeight: 700 }}>Persoonlijk account aanmaken</h2>
                  <p style={{ color: '#444' }}>Je inzending is geregistreerd. Maak nu een persoonlijk account om later makkelijk in te loggen.</p>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-primary" onClick={() => {
                      setShowAccountModal(true);
                      setAcctEmail(''); setAcctPassword(''); setAcctMessage(''); setAcctError('');
                    }}>Account aanmaken</button>
                    <button className="btn" onClick={() => { setSelectedUser(null); setView('home'); }}>Terug naar homepage</button>
                  </div>
                </>
              ) : (
                <>
                  <h2 style={{ color: '#00826e', fontWeight: 700 }}>Ploeguitje ingediend</h2>
                  <p style={{ color: '#444' }}>Bedankt! Je kunt terugkeren naar de teamkeuze.</p>
                  <button className="btn" onClick={() => { setSelectedUser(null); setView('home'); }}>Terug naar homepage</button>
                </>
              )}
            </div>
            {showAccountModal && (
              <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                <div className="card" style={{ background: '#fff', padding: 16, borderRadius: 12, width: 'min(480px, 92vw)', boxShadow: '0 8px 24px rgba(0,0,0,0.15)' }}>
                  <h3 style={{ marginTop: 0, color: '#00826e' }}>Persoonlijk account aanmaken</h3>
                  <p style={{ color: '#444', fontSize: 14 }}>Vul je e-mail en een wachtwoord in om een persoonlijk account te maken. Je kunt daarna inloggen met als gebruikersnaam alleen het deel vóór @.</p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
                    <input
                      className="input"
                      type="email"
                      placeholder="E-mail"
                      value={acctEmail}
                      onChange={(e) => { setAcctEmail(e.target.value); setAcctError(''); setAcctMessage(''); }}
                    />
                    <input
                      className="input"
                      type="password"
                      placeholder="Wachtwoord"
                      value={acctPassword}
                      onChange={(e) => { setAcctPassword(e.target.value); setAcctError(''); setAcctMessage(''); }}
                    />
                    {acctError && <div style={{ color: '#d32f2f', fontSize: 13 }}>{acctError}</div>}
                    {acctMessage && <div style={{ color: '#2e7d32', fontSize: 13 }}>{acctMessage}</div>}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
                    <button
                      className="btn"
                      onClick={() => {
                        setShowAccountModal(false);
            setView('home');
            setSelectedUser(null);
                      }}
                    >
                      Overslaan
                    </button>
                    <button
                      className="btn btn-primary"
                      onClick={async () => {
                        try {
                          setAcctError('');
                          if (!acctEmail || !acctPassword) { setAcctError('Vul e-mail en wachtwoord in.'); return; }
                          if (!acctEmail.includes('@')) { setAcctError('Ongeldige e-mail.'); return; }
                          const local = acctEmail.split('@')[0].trim();
                          if (!local) { setAcctError('Kon gebruikersnaam niet afleiden van e-mail.'); return; }
                          const existing = Array.isArray(users) ? users.find(u => (u.name || '').toLowerCase() === local.toLowerCase()) : null;
                          if (existing) {
                            await updateUser(existing.name, { password: acctPassword, email: acctEmail });
                          } else {
                            await addUser({ name: local, password: acctPassword, email: acctEmail, isAdmin: false, team: selectedUser.team });
                          }
                          setAcctMessage('Account opgeslagen. Inloggen kan met als gebruikersnaam alleen het deel vóór @.');
                          // Persist login session
                          const nm = existing ? existing.name : local;
                          const tm = (existing ? existing.team : selectedUser.team) || chosenTeam || null;
                          setSessionCookie({ name: nm, team: tm, isAdmin: !!(existing ? existing.isAdmin : false), email: acctEmail });
                          setTimeout(() => {
                            setShowAccountModal(false);
                            setView('home');
                            setSelectedUser(null);
                          }, 800);
                        } catch {
                          setAcctError('Het opslaan van het account is mislukt. Probeer het opnieuw.');
                        }
                      }}
                    >
                      Account aanmaken
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        );
      }
      // If there is a closed round for this team, show info; admins can start a new one
      if (currentRound && currentRound.status === 'closed') {
        return (
          <div className="card card-responsive" style={{ maxWidth: 560 }}>
            <h2 style={{ color: '#00826e', fontWeight: 700 }}>Ploeguitje gesloten</h2>
            {currentRound.winner ? (
              <div className="card-muted" style={{ marginBottom: 12 }}>
                <div><b>Winnaar:</b> {dayjs(currentRound.winner.date).locale('nl').format('DD MMM YYYY')}</div>
                {currentRound.winner.eet && (<div>Eten: {currentRound.winner.eet}{currentRound.winner.eetWhere ? ` @ ${currentRound.winner.eetWhere}` : ''}</div>)}
                {currentRound.winner.drink && (<div>Drinken: {currentRound.winner.drink}{currentRound.winner.drinkWhere ? ` @ ${currentRound.winner.drinkWhere}` : ''}</div>)}
                {currentRound.winner.fun && (<div>Fun: {currentRound.winner.fun}{currentRound.winner.funWhere ? ` @ ${currentRound.winner.funWhere}` : ''}</div>)}
              </div>
            ) : (
              <div className="card-muted" style={{ marginBottom: 12 }}>Gesloten zonder winnaar.</div>
            )}
            {selectedUser && selectedUser.isAdmin && (
              <button className="btn btn-primary" onClick={() => ensureOpenRoundForTeam(selectedUser.team || chosenTeam)}>
                Nieuw ploeguitje starten
              </button>
            )}
            <button className="btn" style={{ marginTop: 16 }} onClick={() => { setSelectedUser(null); setChosenTeam(null); setView('home'); setUser(null); }}>Terug naar homepage</button>
          </div>
        );
      }

      return (
        <>
          {selectedUser && selectedUser.isAdmin && (
            <div className="card-muted" style={{ marginBottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span>Ronde: <b>geopend</b>{currentRound?.createdAt ? ` · sinds ${dayjs(currentRound.createdAt).locale('nl').format('DD MMM')}` : ''}</span>
              <button className="btn" onClick={() => closeCurrentRound()}>Sluit ploeguitje</button>
            </div>
          )}
          <PloeguitjeForm
            isAdmin={selectedUser.isAdmin}
            teamShift={null}
            setTeamShift={() => {}}
            team={selectedUser.team || chosenTeam}
            currentUserName={selectedUser?.name}
            onLogout={() => handleLogout()}
            initialSubmission={pendingEditSubmission && pendingEditSubmission.user === selectedUser.name ? pendingEditSubmission : null}
            onSubmit={data => {
              const { userPin, ...submissionPayload } = data || {};
              const isEditing = !!(pendingEditSubmission && pendingEditSubmission.user === selectedUser.name);
              // Prevent duplicate submit unless editing existing
              if (!isEditing) {
                const already = Object.values(submissions || {}).some(s => s && s.user === selectedUser.name);
                if (already) { alert('Je hebt al een inzending.'); return; }
              }
              if (currentRound && currentRound.status === 'closed') { alert('Ploeguitje is gesloten.'); return; }

              if (userPin) {
                const normalizedPin = String(userPin).trim();
                if (/^\d{4}$/.test(normalizedPin)) {
                  updateUser(selectedUser.name, { pin: normalizedPin }).catch(() => {});
                  setSelectedUser(prev => (prev && (prev.name || '').toLowerCase() === (selectedUser.name || '').toLowerCase() ? { ...prev, pin: normalizedPin } : prev));
                  setUsers(prev => Array.isArray(prev)
                    ? prev.map(u => ((u.name || '').toLowerCase() === (selectedUser.name || '').toLowerCase() ? { ...u, pin: normalizedPin } : u))
                    : prev);
                }
              }
              if (isEditing) {
                // Find existing key by matching user and original timestamp
                let existingKey = null;
                for (const [k, s] of Object.entries(submissions || {})) {
                  if (!s) continue;
                  if ((s.user || '').toLowerCase() === selectedUser.name.toLowerCase() && s.timestamp === pendingEditSubmission.timestamp) {
                    existingKey = k; break;
                  }
                }
                const updated = {
                  ...submissionPayload,
                  user: selectedUser.name,
                  team: selectedUser.team,
                  timestamp: Date.now(),
                  roundId: currentRoundId || null
                };
                const keyToUse = existingKey || String(Date.now());
                set(ref(database, `submissions/${keyToUse}`), updated).catch(() => {});
                setSubmissions(prev => ({ ...prev, [keyToUse]: updated }));
                setPendingEditSubmission(null);
              } else {
                const newSubmission = {
                  ...submissionPayload,
                  user: selectedUser.name,
                  team: selectedUser.team,
                  timestamp: Date.now(),
                  roundId: currentRoundId || null
                };
                const key = String(Date.now());
                // Write to RTDB so everyone sees it
                set(ref(database, `submissions/${key}`), newSubmission).catch(() => {});
                setSubmissions(prev => ({ ...prev, [key]: newSubmission }));
              }
              setPendingEditSubmission(null);
              // Open account creation modal only if the user doesn't have a password yet
              const existing = Array.isArray(users) ? users.find(u => (u.name || '').toLowerCase() === (selectedUser.name || '').toLowerCase()) : null;
              const needsAccount = !existing || !existing.password;
              // Always keep the user session and go back to team overview
              if (needsAccount) {
                setShowAccountModal(true);
                setAcctEmail('');
                setAcctPassword('');
                setAcctMessage('');
                setAcctError('');
              }
              // Navigate to the team overview within ploeguitje flow, keep user logged in
              setView('ploeguitje');
              // Do not set focusUser to show all submissions
            }}
          />
          {showAccountModal && (
            <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
              <div className="card" style={{ background: '#fff', padding: 16, borderRadius: 12, width: 'min(480px, 92vw)', boxShadow: '0 8px 24px rgba(0,0,0,0.15)' }}>
                <h3 style={{ marginTop: 0, color: '#00826e' }}>Persoonlijk account aanmaken</h3>
                <p style={{ color: '#444', fontSize: 14 }}>Vul je e-mail en een wachtwoord in om een persoonlijk account te maken. Je kunt daarna inloggen met als gebruikersnaam alleen het deel vóór @.</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
                  <input
                    className="input"
                    type="email"
                    placeholder="E-mail"
                    value={acctEmail}
                    onChange={(e) => { setAcctEmail(e.target.value); setAcctError(''); setAcctMessage(''); }}
                  />
                  <input
                    className="input"
                    type="password"
                    placeholder="Wachtwoord"
                    value={acctPassword}
                    onChange={(e) => { setAcctPassword(e.target.value); setAcctError(''); setAcctMessage(''); }}
                  />
                  {acctError && <div style={{ color: '#d32f2f', fontSize: 13 }}>{acctError}</div>}
                  {acctMessage && <div style={{ color: '#2e7d32', fontSize: 13 }}>{acctMessage}</div>}
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
                  <button
                    className="btn"
                    onClick={() => {
                      setShowAccountModal(false);
            setView('home');
            setSelectedUser(null);
                      }}
                  >
                    Overslaan
                  </button>
                  <button
                    className="btn btn-primary"
                    onClick={async () => {
                      try {
                        setAcctError('');
                        if (!acctEmail || !acctPassword) { setAcctError('Vul e-mail en wachtwoord in.'); return; }
                        if (!acctEmail.includes('@')) { setAcctError('Ongeldige e-mail.'); return; }
                        const localName2 = acctEmail.split('@')[0].trim();
                        if (!localName2) { setAcctError('Kon gebruikersnaam niet afleiden van e-mail.'); return; }
                        const existing2 = Array.isArray(users) ? users.find(u => (u.name || '').toLowerCase() === localName2.toLowerCase()) : null;
                        if (existing2) {
                          await updateUser(existing2.name, { password: acctPassword, email: acctEmail });
                        } else {
                          await addUser({ name: localName2, password: acctPassword, email: acctEmail, isAdmin: false, team: selectedUser.team });
                        }
                        setAcctMessage('Account opgeslagen. Inloggen kan met als gebruikersnaam alleen het deel vóór @.');
                        const nameForSession = localName2;
                        const ex = Array.isArray(users) ? users.find(u => (u.name || '').toLowerCase() === nameForSession.toLowerCase()) : null;
                        const tm = (ex ? ex.team : selectedUser.team) || chosenTeam || null;
                        setSessionCookie({ name: nameForSession, team: tm, isAdmin: !!(ex ? ex.isAdmin : false), email: acctEmail });
                        // After short delay, finish
                        setTimeout(() => {
                          setShowAccountModal(false);
                          setView('home');
                          setSelectedUser(null);
                        }, 800);
                      } catch {
                        setAcctError('Het opslaan van het account is mislukt. Probeer het opnieuw.');
                      }
                    }}
                  >
                    Account aanmaken
                  </button>
                </div>
              </div>
            </div>
          )}
          {/* Sticky bottom notice for personal account creation */}
          {selectedUser && (!Array.isArray(users) || !users.find(u => (u.name||'').toLowerCase() === selectedUser.name.toLowerCase())?.password) && (
            <div style={{
              position: 'fixed',
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 999,
              background: '#f6f9f8',
              borderTop: '1px solid #e2efec',
              padding: '10px 12px'
            }}>
              <div style={{ maxWidth: 920, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ color: '#006f5e' }}>Ingelogd als <b>{selectedUser.name}</b>. Maak een persoonlijk account aan voor extra functies.</span>
                <span style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-primary" onClick={() => setShowAccountModal(true)}>Account aanmaken</button>
                  <button className="btn" onClick={() => handleLogout()}>Uitloggen</button>
                </span>
              </div>
            </div>
          )}
          <button className="btn" style={{ marginTop: 24 }} onClick={() => { setSelectedUser(null); setChosenTeam(null); setView('home'); setUser(null); }}>Terug naar homepage</button>
        </>
      );
    }
  }

  if (view === 'dashboard') {
  return (
      <>
        <Container style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '2rem' }}>
          <Logo onClick={() => { setChosenTeam(null); setSelectedUser(null); navigateToView('home', { method: 'logo', action: 'go_home' }); }} />
          {showAdminPanel ? (
            <AdminPanel
              users={users}
              submissions={submissions}
              currentUser={user}
              onBack={() => {
                // Return to team overview within ploeguitje flow
                setShowAdminPanel(false);
                if (user?.team) {
                  setChosenTeam(user.team);
                  setSelectedUser(null);
                  navigateToView('ploeguitje', { method: 'admin', action: 'admin_back_to_team' });
                } else {
                  // keep user session; just go home if no team context
                  setChosenTeam(null);
                  navigateToView('home', { method: 'admin', action: 'admin_back_home' });
                }
              }}
              onDevToggle={() => {}}
              isDev={false}
            />
          ) : (
            <ResponsiveUserDashboard
              user={user}
              onLogout={() => handleLogout()}
              onAdminClick={user && user.isAdmin ? () => setShowAdminPanel(true) : null}
              users={users}
              onGoToTeam={(teamName) => {
                if (!teamName) return;
                setChosenTeam(teamName);
                setSelectedUser(null);
                navigateToView('ploeguitje', { method: 'dashboard', action: 'open_team' });
              }}
              onGoToTeamPage={() => {
                if (!user?.team) return;
                navigateToView('teamPage', { method: 'dashboard', action: 'open_team_page' });
              }}
              stats={derivedDashboardStats}
              recentActivities={[]}
              navigationOverrides={navigationOverrides}
            />
          )}
        </Container>
        <AccountPill />
      </>
    );
  }

  if (loading) {
    return <LoadingScreen isVisible={loading} />;
  }
}

function AppWithToast() {
  return (
    <ToastProvider>
      <div className="app-shell">
        <App />
      </div>
    </ToastProvider>
  );
}

export default AppWithToast;
