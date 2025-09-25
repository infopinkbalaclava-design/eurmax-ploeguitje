import React, { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { sfxDeal, sfxBet, sfxWin, sfxLose, sfxClick } from '../utils/audio';
import './Casino.css'; // Extracted styles

function shuffle(array) {
  const a = array.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Build a single deck and a multi-deck shoe
function buildDeck() {
  const suits = ['♠', '♥', '♦', '♣'];
  const ranks = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
  const values = (r) => (r === 'A' ? 11 : (r === 'J' || r === 'Q' || r === 'K') ? 10 : parseInt(r, 10));
  const deck = [];
  for (const s of suits) {
    for (const r of ranks) deck.push({ rank: r, suit: s, value: values(r) });
  }
  return shuffle(deck);
}

function buildShoe(decks = 6) {
  let shoe = [];
  for (let i = 0; i < decks; i++) {
    shoe = shoe.concat(buildDeck());
  }
  return shuffle(shoe);
}

function handValue(cards) {
  let total = 0;
  let aces = 0;
  for (const c of cards) { total += c.value; if (c.rank === 'A') aces++; }
  while (total > 21 && aces > 0) { total -= 10; aces--; }
  return total;
}

function Card({ c, hidden=false }) {
  const [entered, setEntered] = useState(false);
  useEffect(() => { const t = setTimeout(() => setEntered(true), 10); return () => clearTimeout(t); }, []);
  const isRed = c?.suit === '♥' || c?.suit === '♦';
  return (
    <div
      style={{
        width: 48,
        height: 68,
        borderRadius: 8,
        border: '1px solid #cfd8dc',
        background: hidden ? '#90a4ae' : '#fff',
        color: hidden ? '#fff' : (isRed ? '#d32f2f' : '#263238'),
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 700,
        boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
        transform: entered ? 'translateY(0) scale(1)' : 'translateY(-12px) scale(0.96)',
        opacity: entered ? 1 : 0,
        transition: 'transform .18s ease, opacity .18s ease'
      }}
      aria-label={hidden ? 'Hidden card' : `${c.rank} ${c.suit}`}
    >
      {hidden ? '🂠' : `${c.rank}${c.suit}`}
    </div>
  );
}

export default function Casino({ onExit }) {
  const [authed, setAuthed] = useState(false);
  const [pwd, setPwd] = useState('');

  useEffect(() => {
    try {
      const ok = sessionStorage.getItem('casinoAuth') === '1';
      if (ok) setAuthed(true);
    } catch {/* ignore */}
  }, []);

  // Use a 6-deck shoe like many casinos
  const [deck, setDeck] = useState(() => buildShoe(6));
  const [player, setPlayer] = useState([]);
  const [dealer, setDealer] = useState([]);
  const [phase, setPhase] = useState('betting'); // betting | countdown | initial | insurance | player | dealer | done
  const [bettingTimer, setBettingTimer] = useState(30);
  const [msg, setMsg] = useState('');
  const [scores, setScores] = useState({ win: 0, lose: 0, push: 0 });
  const [balance, setBalance] = useState(1000);
  const [bet, setBet] = useState(0);
  const [prevBet, setPrevBet] = useState(0);
  const [countdown, setCountdown] = useState(0);
  const [splitHands, setSplitHands] = useState(null); // { hands: [cards[], cards[]], active: 0, bets: [n,n] }
  const [resultModal, setResultModal] = useState({ open: false, type: 'push', message: '', delta: 0 });
  const [dealerQuip, setDealerQuip] = useState('');
  const [playerTimer, setPlayerTimer] = useState(0);
  const [canSurrender, setCanSurrender] = useState(false); // late surrender available before first action
  const [hasActed, setHasActed] = useState(false);
  const [spectatorMode, setSpectatorMode] = useState(false);
  const botTickRef = useRef(false);
  // Insurance flow (offered when dealer shows Ace)
  const [insuranceTaken, setInsuranceTaken] = useState(false);
  const [insuranceBet, setInsuranceBet] = useState(0);
  // Track if split was of Aces to restrict hits
  const [splitAces, setSplitAces] = useState(false);
  // track wagers if needed later; omitted to avoid unused warnings
  const chips = useMemo(() => [1, 2, 5, 10, 25, 50, 100], []);

  const quip = useCallback((kind) => {
    const lines = {
      lose: [
        'De dealer bedankt je voor de donatie. 💸',
        'Altijd leuk, mijn favoriete klant! 😏',
        'Volgende keer meer geluk… of niet. 😉',
        'De bank wint. Zoals het hoort. 🏦',
      ],
      win: [
        'Oei… beginner’s luck? 🎉',
        'Niet slecht! Maar de bank krijgt het wel terug. 😎',
        'Geniet ervan zolang het duurt. 🃏',
      ],
      push: [
        'Gelijkspel. Niemand huilt, niemand lacht. 😐',
        'Dat was close. Nog een keer? 🔁',
      ],
      time: [
        'Tijd is op! Slaap je of speel je? ⏰',
        'Zandloper leeg—de dealer staat niet te wachten. ⏳',
      ]
    };
    const arr = lines[kind] || [];
    if (!arr.length) return '';
    return arr[Math.floor(Math.random() * arr.length)];
  }, []);

  // track deal timers so we can cancel animated deals when needed
  const dealTimersRef = useRef([]);

  const startRound = useCallback(() => {
    // clear any pending deal timers
    dealTimersRef.current.forEach(t => clearTimeout(t));
    dealTimersRef.current = [];

    let d = deck;
    // If shoe is thin, reshuffle fresh 6-deck shoe
    if (d.length < 30) d = buildShoe(6);
    // draw four cards from the shoe
    const p1 = d.shift();
    const d1 = d.shift();
    const p2 = d.shift();
    const d2 = d.shift();

    // prepare state for an animated deal
    setSplitHands(null);
    setDeck(d);
    setPlayer([]);
    setDealer([]);
    setMsg('');
    setDealerQuip('');
    setHasActed(false);
    setCanSurrender(true);
    setInsuranceTaken(false);
    setInsuranceBet(0);
    setSplitAces(false);

    // enter dealing phase and stagger the four-card deal
    setPhase('dealing');

  // schedule staggered deals
  dealTimersRef.current.push(setTimeout(() => { setPlayer([p1]); sfxDeal(); }, 120));
  dealTimersRef.current.push(setTimeout(() => { setDealer([d1]); sfxDeal(); }, 300));
  dealTimersRef.current.push(setTimeout(() => { setPlayer([p1, p2]); sfxDeal(); }, 540));
  dealTimersRef.current.push(setTimeout(() => { setDealer([d1, d2]); sfxDeal(); }, 720));

    // finalize after cards are placed visually
    dealTimersRef.current.push(setTimeout(() => {
      const newPlayer = [p1, p2];
      const newDealer = [d1, d2];
      const pv = handValue(newPlayer);
      const dv = handValue(newDealer);
      const up = newDealer[0];

      // Handle immediate checks with dealer peek logic
      if (pv === 21 && dv === 21) {
        setPhase('done');
        setMsg('Beiden blackjack — Push.');
        setScores(s => ({ ...s, push: s.push + 1 }));
        setBalance(b => b + bet);
        setPrevBet(bet);
        setBet(0);
        setResultModal({ open: true, type: 'push', message: 'Beiden blackjack — Push.', delta: 0 });
        setDealerQuip(quip('push'));
        return;
      }
      // If dealer shows 10, peek and resolve dealer blackjack immediately
      if ((up?.value === 10) && dv === 21) {
        setPhase('done');
        if (pv === 21) {
          setMsg('Beiden blackjack — Push.');
          setScores(s => ({ ...s, push: s.push + 1 }));
          setBalance(b => b + bet);
          setResultModal({ open: true, type: 'push', message: 'Beiden blackjack — Push.', delta: 0 });
          setDealerQuip(quip('push'));
        } else {
          setMsg('Dealer blackjack. Jij verliest.');
          setScores(s => ({ ...s, lose: s.lose + 1 }));
          setResultModal({ open: true, type: 'lose', message: 'Dealer heeft blackjack.', delta: -bet });
          setDealerQuip(quip('lose'));
          sfxLose();
        }
        setPrevBet(bet);
        setBet(0);
        return;
      }
      // If dealer shows Ace, offer insurance before revealing
      if (up?.rank === 'A') {
        setPhase('insurance');
        setPlayerTimer(0);
        return;
      }
      // Player blackjack (dealer not showing Ace/10 blackjack)
      if (pv === 21) {
        setPhase('done');
        setMsg('Blackjack! Jij wint (3:2).');
        setScores(s => ({ ...s, win: s.win + 1 }));
        const payout = Math.floor(bet * 1.5);
        setBalance(b => b + bet + payout);
        setPrevBet(bet);
        setBet(0);
  setResultModal({ open: true, type: 'win', message: 'Blackjack! Uitbetaling 3:2.', delta: payout });
        setDealerQuip(quip('win'));
  sfxWin();
        return;
      }
      // Otherwise proceed to player
      setPhase('player');
      setPlayerTimer(30);
    }, 900));
  }, [deck, bet, quip]);

  const hit = useCallback(() => {
    if (phase !== 'player') return;
    setPlayerTimer(30);
    const d = deck.slice();
    const c = d.shift();
    if (splitHands) {
      const next = { ...splitHands };
      next.hands[next.active] = [...next.hands[next.active], c];
      setDeck(d);
      setSplitHands(next);
      const v = handValue(next.hands[next.active]);
      if (v > 21) {
        // auto-stand for busted hand and move to next or dealer
        if (next.active === 0) {
          next.active = 1;
          setSplitHands({ ...next });
        } else {
          // proceed to dealer
          setSplitHands(next);
          setPhase('dealer');
        }
      }
      return;
    }
    const p = [...player, c];
    setDeck(d);
    setPlayer(p);
    const v = handValue(p);
    if (v > 21) {
      setPhase('done');
      setMsg('BUST! Jij verliest.');
      setScores(s => ({ ...s, lose: s.lose + 1 }));
      setResultModal({ open: true, type: 'lose', message: 'BUST — meer dan 21.', delta: -(splitHands ? splitHands.bets.reduce((a,b)=>a+b,0) : bet) });
      setDealerQuip(quip('lose'));
    }
  }, [deck, phase, player, splitHands, bet, quip]);

  const settle = useCallback((pv, dv, wager) => {
    if (dv > 21) { setMsg(m => m || 'Dealer bust! Jij wint.'); setScores(s => ({ ...s, win: s.win + 1 })); setBalance(b => b + wager * 2); }
    else if (pv > dv) { setMsg(m => m || 'Jij wint.'); setScores(s => ({ ...s, win: s.win + 1 })); setBalance(b => b + wager * 2); }
    else if (pv < dv) { setMsg(m => m || 'Jij verliest.'); setScores(s => ({ ...s, lose: s.lose + 1 })); }
    else { setMsg(m => m || 'Gelijkspel (push).'); setScores(s => ({ ...s, push: s.push + 1 })); setBalance(b => b + wager); }
  }, []);

  // Define beginCountdown before any effect that references it to avoid TDZ issues
  const beginCountdown = useCallback(() => {
    if (bet <= 0 || bet > balance) return;
    setPhase('countdown');
    setCountdown(3);
    // lock bet by subtracting now
  setBalance(b => b - bet);
  sfxBet();
  }, [bet, balance]);

  const stand = useCallback(() => {
    if (phase !== 'player') return;
    setPlayerTimer(0);
    setCanSurrender(false);
    setHasActed(true);
    // If split and on first hand, switch to second hand
    if (splitHands && splitHands.active === 0) {
      setSplitHands(s => s ? { ...s, active: 1 } : s);
      return;
    }
    setPhase('dealer');
    let d = deck.slice();
    let dlr = dealer.slice();
    // Dealer stands on all 17 (including soft 17)
    while (handValue(dlr) < 17) {
      dlr = [...dlr, d.shift()];
    }
    setDeck(d);
    setDealer(dlr);
    const dv = handValue(dlr);
    let netDelta = 0;
    if (splitHands) {
      const p0 = handValue(splitHands.hands[0]);
      const p1 = handValue(splitHands.hands[1]);
      const w0 = splitHands.bets[0];
      const w1 = splitHands.bets[1];
      settle(p0, dv, w0);
      settle(p1, dv, w1);
      // derive net by comparing new balance after two settles minus before
      // but setBalance is async; compute net logically:
      const delta0 = dv > 21 ? w0 : (p0 > dv ? w0 : (p0 < dv ? -w0 : 0));
      const delta1 = dv > 21 ? w1 : (p1 > dv ? w1 : (p1 < dv ? -w1 : 0));
      netDelta = delta0 + delta1;
      // could record wagers here if needed
    } else {
      const pv = handValue(player);
      const w = bet;
      settle(pv, dv, w);
      const delta = dv > 21 ? w : (pv > dv ? w : (pv < dv ? -w : 0));
      netDelta = delta;
      // could record wagers here if needed
    }
    setPhase('done');
    setPrevBet(splitHands ? splitHands.bets[0] + splitHands.bets[1] : bet);
    setBet(0);
    setSplitHands(null);
    // Open result modal
    if (netDelta > 0) {
      setResultModal({ open: true, type: 'win', message: 'Je hebt gewonnen!', delta: netDelta });
      setDealerQuip(quip('win'));
    } else if (netDelta < 0) {
      setResultModal({ open: true, type: 'lose', message: 'Je hebt verloren.', delta: netDelta });
      setDealerQuip(quip('lose'));
    } else {
      setResultModal({ open: true, type: 'push', message: 'Gelijkspel (push).', delta: 0 });
      setDealerQuip(quip('push'));
    }
  }, [deck, dealer, player, phase, bet, settle, splitHands, quip]);

  useEffect(() => {
    const onKey = (e) => {
      if (!authed) return;
      if (e.key.toLowerCase() === 'h') hit();
      if (e.key.toLowerCase() === 's') stand();
      if (e.key.toLowerCase() === 'n') {
        if (phase === 'betting' && bet > 0) beginCountdown();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [authed, hit, stand, phase, bet, beginCountdown]);

  useEffect(() => {
    if (phase !== 'countdown' || countdown <= 0) return;
    const t = setTimeout(() => {
      setCountdown(c => {
        if (c <= 1) {
          // deal
          clearTimeout(t);
          startRound();
          return 0;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearTimeout(t);
  }, [phase, countdown, startRound]);

  // cleanup deal timers on unmount or when a new round/phase starts
  useEffect(() => {
    return () => {
      if (dealTimersRef.current && dealTimersRef.current.length) {
        dealTimersRef.current.forEach(t => clearTimeout(t));
        dealTimersRef.current = [];
      }
    };
  }, []);

  // Betting countdown: 30s to place bet; otherwise spectator bot round starts
  useEffect(() => {
    if (phase !== 'betting') return;
    setBettingTimer(30);
  }, [phase]);
  useEffect(() => {
    if (phase !== 'betting') return;
    if (bettingTimer <= 0 && bet === 0) {
      // Start spectator bot round automatically
      setSpectatorMode(true);
      beginCountdown();
      return;
    }
    if (bettingTimer <= 0) return;
    const t = setTimeout(() => setBettingTimer(ti => ti - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, bettingTimer, bet, beginCountdown]);

  // Player move timer (30s)
  useEffect(() => {
    if (phase !== 'player') return;
    if (playerTimer <= 0) {
      // Auto-stand due to time
      if (player.length || splitHands) {
        setDealerQuip(quip('time'));
        stand();
      }
      return;
    }
    const t = setTimeout(() => setPlayerTimer(t => t - 1), 1000);
    return () => clearTimeout(t);
  }, [phase, playerTimer, player.length, splitHands, stand, quip]);

  const canHit = phase === 'player' && (!splitHands || !splitAces || splitHands.active === 0 && splitHands.hands[0].length < 2 || splitHands.active === 1 && splitHands.hands[1].length < 2);
  const canStand = phase === 'player';
  const canDouble = phase === 'player' && !splitHands && player.length === 2 && bet > 0 && bet <= balance && !hasActed;
  const canSplit = phase === 'player' && !splitHands && player.length === 2 && player[0]?.rank === player[1]?.rank && bet > 0 && bet <= balance && !hasActed;
  const canLateSurrender = phase === 'player' && canSurrender && !splitHands && player.length === 2 && !hasActed;

  const dealerUpcard = dealer[0];
  const isPair = (hand) => hand.length === 2 && hand[0]?.rank === hand[1]?.rank;
  const isSoft = (hand) => hand.some(c => c.rank === 'A') && handValue(hand) !== (hand.reduce((a,c)=>a+(c.rank==='A'?11:c.value),0));
  const basicTip = useMemo(() => {
    if (phase !== 'player') return '';
    const hand = splitHands ? splitHands.hands[splitHands.active] : player;
    const up = dealerUpcard?.rank;
    if (!up) return '';
    const upVal = dealerUpcard.value; // 2..11(A)
    const val = handValue(hand);
    const soft = isSoft(hand);
    // Pair strategy
    if (isPair(hand)) {
      const r = hand[0].rank;
      if (r === 'A') return 'Tip: Altijd Split A-A';
      if (r === '8') return 'Tip: Altijd Split 8-8';
      if (r === '10' || r === 'J' || r === 'Q' || r === 'K') return 'Tip: Niet splitten 10-10 (Stand)';
      if (r === '9') return (upVal === 7 || upVal >= 10) ? 'Tip: Stand met 9-9 vs 7,10,A' : 'Tip: Split 9-9';
      if (r === '7') return upVal <= 7 ? 'Tip: Split 7-7 vs 2-7' : 'Tip: Hit';
      if (r === '6') return upVal <= 6 ? 'Tip: Split 6-6 vs 2-6' : 'Tip: Hit';
      if (r === '5') return upVal <= 9 ? 'Tip: Double 10 (5-5) vs 2-9' : 'Tip: Hit';
      if (r === '4') return (upVal === 5 || upVal === 6) ? 'Tip: Split 4-4 vs 5-6' : 'Tip: Hit';
      if (r === '3' || r === '2') return upVal >= 2 && upVal <= 7 ? 'Tip: Split ' + r + '-' + r + ' vs 2-7' : 'Tip: Hit';
    }
    // Soft totals
    if (soft) {
      if (val <= 17) return (upVal >= 3 && upVal <= 6) ? 'Tip: Double soft ' + val + ' vs 3-6' : 'Tip: Hit (soft ' + val + ')';
      if (val === 18) {
        if (upVal >= 3 && upVal <= 6) return 'Tip: Double soft 18 vs 3-6';
        if (upVal === 2 || upVal === 7 || upVal === 8) return 'Tip: Stand (soft 18)';
        return 'Tip: Hit (soft 18)';
      }
      if (val >= 19) return 'Tip: Stand (soft ' + val + ')';
    }
    // Hard totals
    if (val <= 8) return 'Tip: Hit (<=8)';
    if (val === 9) return upVal >= 3 && upVal <= 6 ? 'Tip: Double (9 vs 3-6), anders Hit' : 'Tip: Hit';
    if (val === 10) return upVal <= 9 ? 'Tip: Double (10 vs 2-9)' : 'Tip: Hit';
    if (val === 11) return upVal === 11 ? 'Tip: Hit (11 vs A)' : 'Tip: Double (11)';
    if (val === 12) return upVal >= 4 && upVal <= 6 ? 'Tip: Stand (12 vs 4-6), anders Hit' : 'Tip: Hit';
    if (val >= 13 && val <= 16) return upVal <= 6 ? 'Tip: Stand (13-16 vs 2-6)' : 'Tip: Hit (vs 7-A)';
    return 'Tip: Stand (>=17)';
  }, [phase, player, splitHands, dealerUpcard]);

  // Auto-decisions for spectator bot
  const botWantsHit = useCallback(() => {
    const hand = splitHands ? splitHands.hands[splitHands.active] : player;
    const val = handValue(hand);
    const upVal = dealerUpcard?.value || 0;
    // Simple basic strategy
    if (val <= 11) return true;
    if (val === 12) return !(upVal >= 4 && upVal <= 6);
    if (val >= 13 && val <= 16) return !(upVal >= 2 && upVal <= 6);
    return false; // 17+ stands
  }, [player, splitHands, dealerUpcard]);

  useEffect(() => {
    if (!spectatorMode) return;
    if (phase === 'insurance') {
      // auto decline insurance after a brief moment
      const t = setTimeout(() => {
        const dv = handValue(dealer);
        const pvNow = handValue(player);
        if (dv === 21) {
          setPhase('done');
          setMsg(pvNow === 21 ? 'Beiden blackjack — Push.' : 'Dealer blackjack.');
          if (pvNow === 21) setScores(s => ({ ...s, push: s.push + 1 })); else setScores(s => ({ ...s, lose: s.lose + 1 }));
          setPrevBet(bet);
          setBet(0);
        } else if (pvNow === 21) {
          setPhase('done');
          setScores(s => ({ ...s, win: s.win + 1 }));
          setPrevBet(bet);
          setBet(0);
        } else {
          setPhase('player');
          setPlayerTimer(0); // bot has no timer UI
        }
      }, 500);
      return () => clearTimeout(t);
    }
    if (phase !== 'player') return;
    if (botTickRef.current) return;
    botTickRef.current = true;
    const t = setTimeout(() => {
      botTickRef.current = false;
      if (botWantsHit()) {
        hit();
      } else {
        stand();
      }
    }, 700);
    return () => clearTimeout(t);
  }, [spectatorMode, phase, hit, stand, botWantsHit, bet, dealer, player]);

  if (!authed) {
    return (
  <div className="card" style={{ maxWidth: 420, margin: '3rem auto', padding: 16 }}>
        <h2 style={{ color: '#00826e', fontWeight: 700, marginTop: 0 }}>Casino toegang</h2>
        <p style={{ color: '#444' }}>Voer wachtwoord in om binnen te komen.</p>
        <input className="input" type="password" placeholder="Wachtwoord" value={pwd} onChange={e => setPwd(e.target.value)} style={{ marginBottom: 12 }} />
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            className="btn btn-primary"
            onClick={() => {
              sfxClick();
              if (pwd === '123') {
                setAuthed(true);
                try { sessionStorage.setItem('casinoAuth', '1'); } catch { /* ignore */ }
              } else {
                alert('Onjuist wachtwoord.');
              }
            }}
          >
            Binnen
          </button>
          <button className="btn" onClick={() => { sfxClick(); onExit ? onExit() : (window.location.href = '/') }}>Terug</button>
        </div>
      </div>
    );
  }

  const pv = handValue(player);
  const dv = handValue(dealer);

  return (
    <div className="casino-container">
      <div className="card" style={{ maxWidth: 980, margin: '2rem auto', padding: 16 }}>
      {/* Header / status */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
        <h2 style={{ color: '#00826e', fontWeight: 700, margin: 0 }}>🎰 Casino · Blackjack</h2>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="badge" style={{ background: '#e6f0ee', color: '#006f5e', padding: '4px 8px', borderRadius: 10, fontWeight: 700 }}>W: {scores.win}</span>
          <span className="badge" style={{ background: '#fff3cd', color: '#856404', padding: '4px 8px', borderRadius: 10, fontWeight: 700 }}>P: {scores.push}</span>
          <span className="badge" style={{ background: '#fdecea', color: '#b71c1c', padding: '4px 8px', borderRadius: 10, fontWeight: 700 }}>L: {scores.lose}</span>
          <span className="badge" style={{ background: '#e3f2fd', color: '#0d47a1', padding: '4px 8px', borderRadius: 10, fontWeight: 700 }}>Saldo: €{balance}</span>
          <button className="btn" onClick={() => { sfxClick(); try { sessionStorage.removeItem('casinoAuth'); } catch { /* ignore */ } onExit ? onExit() : (window.location.href = '/'); }}>Uitgang</button>
        </div>
      </div>

  {/* TABLE AREA (top) */}
  <div style={{ position: 'relative', marginTop: 12, background: 'radial-gradient(circle at 50% -20%, #1b8d79 0%, #0b5d49 60%, #084d3d 100%)', borderRadius: 24, padding: 16, boxShadow: 'inset 0 10px 30px rgba(0,0,0,0.35)' }}>
        {/* Dealer row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#fff' }}>
          <strong>Dealer</strong>
          <span>{phase === 'done' ? dv : '??'}</span>
        </div>
        <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
          {dealer.map((c, i) => (
            <Card key={i} c={c} hidden={i === 1 && phase !== 'done' && phase !== 'dealer'} />
          ))}
        </div>

        {/* Divider arc */}
        <div style={{ height: 10, margin: '10px 0', borderBottom: '2px dashed rgba(255,255,255,0.2)' }} />

        {/* Player rows */}
  {!splitHands ? (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#fff' }}>
              <strong>Jij</strong>
              <span>{pv}</span>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
              {player.map((c, i) => (
                <Card key={i} c={c} />
              ))}
            </div>
            {/* Bet badge */}
            {(bet > 0 || prevBet > 0) && (
              <div style={{ marginTop: 6, display: 'inline-flex', alignItems: 'center', gap: 6, background: 'rgba(0,0,0,0.25)', color: '#fff', padding: '4px 8px', borderRadius: 14, fontWeight: 700 }}>
                <span>Inzet:</span>
                <span>€{phase === 'betting' ? bet : (bet || prevBet)}</span>
              </div>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            {[0,1].map(i => (
              <div key={i} style={{ padding: 8, border: '1px solid rgba(255,255,255,0.25)', borderRadius: 8, background: splitHands.active === i ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)', minWidth: 180, color: '#fff' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>Hand {i+1}</strong>
                  <span>{handValue(splitHands.hands[i])}</span>
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                  {splitHands.hands[i].map((c, idx) => (
                    <Card key={idx} c={c} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Timer + Tip */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, color: '#fff', flexWrap: 'wrap', gap: 8 }}>
          {basicTip && <div style={{ fontWeight: 700 }}>📋 {basicTip}</div>}
          {phase === 'player' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 120, height: 10, background: 'rgba(255,255,255,0.2)', borderRadius: 6, overflow: 'hidden' }} aria-label="Timer">
                <div style={{ width: `${Math.max(0, Math.min(30, playerTimer)) / 30 * 100}%`, height: '100%', background: playerTimer <= 5 ? '#ff6b6b' : '#ffd166' }} />
              </div>
              <span style={{ minWidth: 24, textAlign: 'right' }}>{playerTimer}s</span>
            </div>
          )}
        </div>
      </div>

  {/* MENU / CONTROLS (bottom) */}
      {phase === 'countdown' && (
        <div style={{ marginTop: 12, padding: 12, background: '#0b5d49', borderRadius: 12, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', height: 120 }}>
          <div style={{ fontSize: 48, fontWeight: 900 }}>Dealt in… {countdown}</div>
        </div>
      )}

      {phase === 'insurance' && (
        <div style={{ marginTop: 12, padding: 12, background: '#0b5d49', borderRadius: 12, color: '#fff', boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.25)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <strong>Dealer toont A — verzekering aanbieden</strong>
            <span>Inzet: €{bet}</span>
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
            <button
              className="btn btn-primary"
              disabled={insuranceTaken || balance < bet/2}
              onClick={() => {
                if (insuranceTaken) return;
                const half = Math.floor(bet/2);
                setInsuranceTaken(true);
                setInsuranceBet(half);
                setBalance(b => b - half);
              }}
            >Neem verzekering (½ inzet)</button>
            <button className="btn" onClick={() => {
              // Peek for dealer blackjack now
              const dv = handValue(dealer);
              const pvNow = handValue(player);
              if (dv === 21) {
                setPhase('done');
                let delta = -bet;
                if (insuranceTaken) {
                  // Insurance pays 2:1 on half bet => +bet
                  setBalance(b => b + insuranceBet * 3); // we already subtracted half; payback is 3x half (original half + 2x profit)
                  delta = insuranceBet * 2 - bet; // net relative to locked main bet
                }
                if (pvNow === 21) {
                  // Push main, insurance pays
                  setMsg('Dealer blackjack. Jouw blackjack: push.');
                  setScores(s => ({ ...s, push: s.push + 1 }));
                  setBalance(b => b + bet); // return main bet (push)
                  setResultModal({ open: true, type: 'push', message: 'Push op hoofdinzet; verzekering uitbetaald.', delta });
                  setDealerQuip(quip(delta >= 0 ? 'win' : 'lose'));
                } else {
                  setMsg('Dealer blackjack.');
                  setScores(s => ({ ...s, lose: s.lose + 1 }));
                  setResultModal({ open: true, type: delta >= 0 ? 'win' : 'lose', message: 'Verzekering uitbetaald bij dealer blackjack.', delta });
                  setDealerQuip(quip(delta >= 0 ? 'win' : 'lose'));
                }
                setPrevBet(bet);
                setBet(0);
                return;
              }
              // No dealer blackjack
              if (handValue(player) === 21) {
                // Payout 3:2 for player blackjack
                setPhase('done');
                setMsg('Blackjack! Jij wint (3:2).');
                setScores(s => ({ ...s, win: s.win + 1 }));
                const payout = Math.floor(bet * 1.5);
                setBalance(b => b + bet + payout);
                setPrevBet(bet);
                setBet(0);
                setResultModal({ open: true, type: 'win', message: 'Blackjack! Uitbetaling 3:2.', delta: payout });
                setDealerQuip(quip('win'));
              } else {
                setPhase('player');
                setPlayerTimer(30);
              }
              // no-op
            }}>Geen verzekering</button>
          </div>
          {insuranceTaken && <div style={{ marginTop: 8, color: '#fff' }}>Verzekering geplaatst: €{insuranceBet} (uitbetaling 2:1 als dealer blackjack heeft)</div>}
        </div>
      )}

      {phase === 'betting' && (
        <div style={{ marginTop: 12, padding: 12, background: '#0b5d49', borderRadius: 12, color: '#fff', boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.25)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <strong>Virtuele tafel — Plaats je inzet</strong>
            <span>Inzet: €{bet}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
            <div style={{ width: 220, height: 10, background: 'rgba(255,255,255,0.2)', borderRadius: 6, overflow: 'hidden' }} aria-label="Betting timer">
              <div style={{ width: `${Math.max(0, Math.min(30, bettingTimer)) / 30 * 100}%`, height: '100%', background: bettingTimer <= 5 ? '#ff6b6b' : '#ffd166', transition: 'width .3s' }} />
            </div>
            <span style={{ minWidth: 24, textAlign: 'right' }}>{bettingTimer}s</span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 10 }}>
            {chips.map(v => (
              <button
                key={v}
                type="button"
                onClick={() => { sfxBet(); setBet(b => Math.min(balance, b + v)); }}
                disabled={bet + v > balance}
                className="w-14 h-14 rounded-full border-2 border-white bg-neutral-200 text-[#0b5d49] font-extrabold shadow hover:-translate-y-1 active:translate-y-0 transition-transform"
                aria-label={`Chip €${v}`}
              >
                €{v}
              </button>
            ))}
            <button className="btn ml-auto" onClick={() => { sfxClick(); setBet(0); }} disabled={bet === 0}>Clear</button>
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
            <button className="btn btn-primary" disabled={bet <= 0 || bet > balance} onClick={() => { sfxClick(); beginCountdown(); }}>Deal</button>
            <button className="btn" disabled={!prevBet || prevBet > balance} onClick={() => { sfxClick(); setBet(prevBet); }}>Zelfde inzet</button>
            <button className="btn" disabled={!prevBet || prevBet * 2 > balance} onClick={() => { sfxClick(); setBet(prevBet * 2); }}>x2 vorige</button>
          </div>
        </div>
      )}

      {phase === 'player' && (
        <div style={{ marginTop: 12, display: 'flex', justifyContent: 'center' }}>
          <div style={{ display: 'flex', gap: 12, background: '#0b5d49', padding: 8, borderRadius: 40, boxShadow: '0 4px 14px rgba(0,0,0,0.25)' }}>
            <button title="Hit" className="btn rounded-full w-14 h-14 font-extrabold" disabled={!canHit || spectatorMode} onClick={() => { sfxClick(); setPlayerTimer(30); hit(); }}>Hit</button>
            <button title="Stand" className="btn rounded-full w-14 h-14 font-extrabold" disabled={!canStand || spectatorMode} onClick={() => { sfxClick(); stand(); }}>Stand</button>
            <button title="Double" className="btn rounded-full w-14 h-14 font-extrabold" disabled={!canDouble || spectatorMode} onClick={() => {
              if (!canDouble) return;
              setPlayerTimer(30);
              sfxBet();
              setBalance(b => b - bet);
              const d = deck.slice();
              const c = d.shift();
              setDeck(d);
              setPlayer(p => [...p, c]);
              setTimeout(() => stand(), 50);
            }}>2x</button>
            <button title="Split" className="btn rounded-full w-14 h-14 font-extrabold" disabled={!canSplit || spectatorMode} onClick={() => {
              if (!canSplit) return;
              setPlayerTimer(30);
              sfxBet();
              setBalance(b => b - bet);
              const d = deck.slice();
              const h0 = [player[0], d.shift()];
              const h1 = [player[1], d.shift()];
              setDeck(d);
              setSplitHands({ hands: [h0, h1], active: 0, bets: [bet, bet] });
              if (player[0].rank === 'A' && player[1].rank === 'A') {
                setSplitAces(true);
              }
              setPlayer([]);
            }}>Split</button>
            <button title="Surrender" className="btn rounded-full w-14 h-14 font-extrabold" disabled={!canLateSurrender || spectatorMode} onClick={() => {
              if (!canLateSurrender) return;
              setCanSurrender(false);
              setHasActed(true);
              setPhase('done');
              const loss = Math.floor(bet / 2);
              setMsg('Surrender — je verliest de helft van je inzet.');
              setScores(s => ({ ...s, lose: s.lose + 1 }));
              setResultModal({ open: true, type: 'lose', message: 'Surrender: helft inzet verloren.', delta: -loss });
              // Return half the bet (we already locked full bet earlier)
              setBalance(b => b + (bet - loss));
              setPrevBet(bet);
              setBet(0);
              sfxLose();
            }}>S</button>
          </div>
        </div>
      )}

      {phase === 'done' && (
        <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={() => { sfxClick(); setSpectatorMode(false); setPlayer([]); setDealer([]); setMsg(''); setDealerQuip(''); setPhase('betting'); }}>Nog een ronde</button>
          <button className="btn" disabled={!prevBet || prevBet > balance} onClick={() => { sfxClick(); setSpectatorMode(false); setPlayer([]); setDealer([]); setMsg(''); setDealerQuip(''); setBet(prevBet); setPhase('betting'); }}>Zelfde inzet</button>
          <button className="btn" disabled={!prevBet || prevBet*2 > balance} onClick={() => { sfxClick(); setSpectatorMode(false); setPlayer([]); setDealer([]); setMsg(''); setDealerQuip(''); setBet(prevBet*2); setPhase('betting'); }}>x2 vorige</button>
          <button className="btn" onClick={() => { sfxClick(); onExit ? onExit() : (window.location.href = '/'); }}>Verlaat tafel</button>
        </div>
      )}

      {/* Dealer quip / status */}
      {(msg || dealerQuip) && (
        <div style={{ marginTop: 8, color: '#333' }}>
          {msg && <div>{msg}</div>}
          {dealerQuip && <div style={{ color: '#6b7280' }}>Dealer: “{dealerQuip}”</div>}
        </div>
      )}

      {/* Result modal */}
      {resultModal.open && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000 }}>
          <div className="card" role="dialog" aria-modal="true" style={{ background: '#fff', borderRadius: 12, padding: 16, width: 'min(420px, 92vw)', boxShadow: '0 8px 24px rgba(0,0,0,0.25)' }}>
            <h3 style={{ marginTop: 0, color: resultModal.type === 'win' ? '#2e7d32' : resultModal.type === 'lose' ? '#b71c1c' : '#00826e' }}>
              {resultModal.type === 'win' ? 'Gewonnen!' : resultModal.type === 'lose' ? 'Verloren' : 'Push'}
            </h3>
            <div style={{ color: '#444' }}>{resultModal.message}</div>
            <div style={{ marginTop: 6, fontWeight: 700 }}>Netto: €{resultModal.delta}</div>
            {dealerQuip && <div style={{ marginTop: 6, color: '#6b7280' }}>Dealer: “{dealerQuip}”</div>}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
              <button className="btn btn-primary" onClick={() => { sfxClick(); setResultModal(r => ({ ...r, open: false })); }}>OK</button>
            </div>
          </div>
        </div>
      )}
    </div>
  </div>
);
}
