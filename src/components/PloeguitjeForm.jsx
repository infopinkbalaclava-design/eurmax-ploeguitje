import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Paper, Text, Button, Stack, TextInput, Select, Group, Tooltip, Autocomplete } from '@mantine/core';
// Using plain text chevrons for maximum compatibility/visibility
import { ref, onValue, set } from 'firebase/database';
import { database } from '../firebase';
// Removed MantineButton for month nav; using custom buttons with inline SVG to avoid clipping/overflow issues
import dayjs from 'dayjs';
import 'dayjs/locale/nl';

const SHIFTS = [
  { label: 'Nacht (22:00-06:00)', value: 'night' },
  { label: 'Middag (14:00-22:00)', value: 'mid' },
  { label: 'Ochtend (06:00-14:00)', value: 'morning' },
];


function getNextShift(current) {
  if (current === 'night') return 'mid';
  if (current === 'mid') return 'morning';
  if (current === 'morning') return 'night';
  return null;
}

function rotateShift(base, offset = 0) {
  if (!base) return null;
  const order = ['night', 'mid', 'morning'];
  const idx = order.indexOf(base);
  if (idx === -1) return null;
  const newIdx = (idx + (offset % 3) + 3) % 3;
  return order[newIdx];
}

export default function PloeguitjeForm({ isAdmin, teamShift, setTeamShift, onSubmit, team, currentUserName, onLogout, initialSubmission = null }) {
  const [dates, setDates] = useState([]);
  const [eet, setEet] = useState('');
  const [eetWhere, setEetWhere] = useState('');
  const [drink, setDrink] = useState('');
  const [drinkChoices, setDrinkChoices] = useState([]); // multi-select drink categories
  // Removed "Drinken: waar?" step per request
  const [fun, setFun] = useState('');
  const [error, setError] = useState('');
  const [step, setStep] = useState(0);
  // Live counts of how many team members selected each date
  const [dateCounts, setDateCounts] = useState({});

  // Suggestion datasets
  const foodOptions = useMemo(() => [
    'Steak', 'Steakhouse', 'Ribeye', 'Entrecote', 'T-bone', 'Bavette',
    'Burger', 'Sushi', 'Pizza', 'Pasta', 'Tapas', 'Grill', 'BBQ',
    'Vega', 'Vegan', 'Spareribs', 'Hotpot', 'Korean BBQ', 'Dim Sum',
  ], []);
  // Places are context-aware: depend on Eten (wat)
  const placeOptionsByFood = useMemo(() => ({
    pizza: [
      'L’Etna Pizzeria — Roermond',
      'Ristorante Da Roberto — Roermond',
      'Pizzeria La Trattoria — Roermond',
      'Il Forno — Roermond',
      'New York Pizza — Roermond',
      'Bistro Two — Roermond',
      'Roerkade restaurants — Roermond',
    ],
    sushi: [
      'Akito Sushi & Grill — Roermond',
      'SushiPoint — Roermond',
      'MOOD Sushi — Weert',
      'Sushi & Grill Itoshii — Venlo',
      'Roerkade restaurants — Roermond',
    ],
    burger: [
      'Burger Club — Roermond',
      'Brasserie De Lobby — Roermond',
      'Ellis Gourmet Burger — Roermond',
      'Hans & Franz — Roermond',
      'Roerkade restaurants — Roermond',
    ],
    steak: [
      'RMRD Steakhouse — Roermond',
      'Brasserie De Lobby — Roermond',
      'Zinc — Roermond',
      'Bistro Two — Roermond',
      'Beegderhei — Beegden',
      'Roerkade restaurants — Roermond',
    ],
    grill: [
      'RMRD Steakhouse — Roermond',
      'Zinc — Roermond',
      'Bistro Two — Roermond',
      'The Grill Company — Horn',
      'Roerkade restaurants — Roermond',
    ],
    pasta: [
      'Ristorante Da Roberto — Roermond',
      'L’Etna — Roermond',
      'La Trattoria — Roermond',
      'Viva Italia — Roermond',
      'Roerkade restaurants — Roermond',
    ],
    tapas: [
      'Tapa Tapa — Roermond',
      'La Cubanita — Roermond',
      'Tapasbar Valencia — Weert',
      'Roerkade restaurants — Roermond',
    ],
    bbq: [
      'De Turfhoeve — Sevenum',
      'The Grill Company — Horn',
      'Ribs Factory — Roermond',
      'Roerkade restaurants — Roermond',
    ],
    vega: [
      'Restaurant ONE — Roermond',
      'Zinc — Roermond',
      'Bagel & Beans — Roermond',
      'Roerkade restaurants — Roermond',
    ],
    vegan: [
      'Zinc — Roermond',
      'Bagel & Beans — Roermond',
      'Poke House — Roermond',
      'Roerkade restaurants — Roermond',
    ],
    default: [
      'RMRD Steakhouse — Roermond',
      'Brasserie De Lobby — Roermond',
      'Bistro Two — Roermond',
      'Restaurant ONE — Roermond',
      'Zinc — Roermond',
      'De Pastorie — Roermond',
      'Beegderhei — Beegden',
      'De Turfhoeve — Sevenum',
      'Eetkamer — Horn',
      'Roerkade restaurants — Roermond',
    ],
  }), []);

  // Fun places suggestions by keyword
  const placeOptionsByFun = useMemo(() => ({
    bowling: [
      'Bowling Roermond',
      'Pins & Pints — Weert',
    ],
    karten: [
      'Worldkarts — Echt',
      'Kartcentrum — Swalmen',
    ],
    escape: [
      'Escape Room — Roermond',
      'Escape Room — Weert',
    ],
    paintball: [
      'Paintball — Venlo',
      'Outdoor Roermond',
    ],
    bios: [
      'Foroxity Cinema — Roermond',
    ],
    default: [
      'Escape Room — Roermond',
      'Bowling Roermond',
      'Foroxity Cinema — Roermond',
      'Worldkarts — Echt',
    ],
  }), []);

  const getPlaceOptionsForEet = useCallback((wat) => {
    const k = (wat || '').toString().trim().toLowerCase();
    if (!k) return placeOptionsByFood.default;
    if (k.includes('pizza')) return placeOptionsByFood.pizza;
    if (k.includes('sushi')) return placeOptionsByFood.sushi;
    if (k.includes('burger')) return placeOptionsByFood.burger;
    if (k.includes('steak') || k.includes('ribeye') || k.includes('entrecote') || k.includes('t-bone') || k.includes('bavette') || k.includes('spareribs')) return placeOptionsByFood.steak;
    if (k.includes('grill') || k.includes('bbq')) return placeOptionsByFood.grill;
    if (k.includes('pasta')) return placeOptionsByFood.pasta;
    if (k.includes('tapas')) return placeOptionsByFood.tapas;
    if (k.includes('vega')) return placeOptionsByFood.vega;
    if (k.includes('vegan')) return placeOptionsByFood.vegan;
    return placeOptionsByFood.default;
  }, [placeOptionsByFood]);

  // Removed drink places helper (we now use category multi-select)

  const getPlaceOptionsForFun = useCallback((wat) => {
    const k = (wat || '').toString().trim().toLowerCase();
  // Block sexual/erotic suggestions entirely
  if (/sex|erot|escort|porno|bordeel|strip/i.test(k)) return [];
    if (!k) return placeOptionsByFun.default;
    if (k.includes('bowl')) return placeOptionsByFun.bowling;
    if (k.includes('kart')) return placeOptionsByFun.karten;
    if (k.includes('escape')) return placeOptionsByFun.escape;
    if (k.includes('paint')) return placeOptionsByFun.paintball;
    if (k.includes('bios') || k.includes('cinema') || k.includes('film')) return placeOptionsByFun.bios;
    return placeOptionsByFun.default;
  }, [placeOptionsByFun]);

  // Optional API-backed search for places
  const [apiPlacesWat, setApiPlacesWat] = useState([]);
  const [apiPlacesWhere, setApiPlacesWhere] = useState([]);
  const searchPlacesApi = useCallback(async (query, setList) => {
    try {
      const q = (query || '').trim();
      if (!q) { setList([]); return; }
      // Stub: replace URL with a real endpoint or Google Places proxy later
      const resp = await fetch(`/api/places?q=${encodeURIComponent(q)}&near=Roermond`);
      if (!resp.ok) throw new Error('HTTP');
      const data = await resp.json();
      const names = Array.isArray(data?.results) ? data.results.map(r => r.name).slice(0, 10) : [];
      setList(names);
    } catch {
      setList([]);
    }
  }, []);

  // Live-search places for Eten: wat?
  useEffect(() => {
    if (!eet) { setApiPlacesWat([]); return; }
    searchPlacesApi(eet, setApiPlacesWat);
  }, [eet, searchPlacesApi]);

  const filterSuggest = useCallback((query, list) => {
    const q = (query || '').toLowerCase();
    if (!q) return list;
    return list.filter(x => x.toLowerCase().includes(q)).slice(0, 10);
  }, []);

  // Get team shift from Firebase if not admin
  const [teamShiftState, setTeamShiftState] = useState(isAdmin ? teamShift : null);

  useEffect(() => {
    if (isAdmin) return;
    if (!team) return;
    const shiftsRef = ref(database, `teamShifts/${team}`);
    const unsub = onValue(shiftsRef, (snapshot) => {
      setTeamShiftState(snapshot.val() || null);
    });
    return () => unsub();
  }, [team, isAdmin]);

  // Subscribe to submissions to compute per-date counters (for this team)
  useEffect(() => {
    if (!team) { setDateCounts({}); return; }
    const subsRef = ref(database, 'submissions');
    const unsub = onValue(subsRef, (snap) => {
      const data = snap.val() || {};
      const counts = {};
      for (const key of Object.keys(data)) {
        const s = data[key];
        if (!s || s.team !== team || s.hidden) continue;
        const ds = [s.date, ...(Array.isArray(s.additionalDates) ? s.additionalDates : [])].filter(Boolean);
        for (const dt of ds) {
          const k = dayjs(dt).format('YYYY-MM-DD');
          counts[k] = (counts[k] || 0) + 1;
        }
      }
      setDateCounts(counts);
    });
    return () => unsub();
  }, [team]);

  // Keep local state in sync when admin changes the shift via the Select
  useEffect(() => {
    if (isAdmin) {
      setTeamShiftState(teamShift || null);
    }
  }, [isAdmin, teamShift]);

  // Calculate allowed dates
  const allowedDates = useMemo(() => {
    if (!teamShiftState) return [];
    const today = dayjs();
    const end = dayjs().endOf('year');
    const dates = [];
    let d = today.startOf('week');
    let weekIndex = 0;
    while (d.isBefore(end)) {
      // Determine rotating shift for this week based on the selected team shift as the base
      const shiftThisWeek = rotateShift(teamShiftState, weekIndex);
      const shiftNextWeek = rotateShift(teamShiftState, weekIndex + 1);
      // Friday (allowed only for morning shift)
      const friday = d.day(5);
      if (friday.isAfter(today) && friday.isBefore(end)) {
        if (shiftThisWeek === 'morning') {
          dates.push(friday.toDate());
        }
      }
      // Saturday (always allowed)
      const saturday = d.day(6);
      if (saturday.isAfter(today) && saturday.isBefore(end)) {
        dates.push(saturday.toDate());
      }
      // Sunday (allowed only if next week's shift is mid or night)
      const sunday = d.day(0);
      if (sunday.isAfter(today) && sunday.isBefore(end)) {
        if (shiftNextWeek === 'mid' || shiftNextWeek === 'night') {
          dates.push(sunday.toDate());
        }
      }
      d = d.add(1, 'week');
      weekIndex++;
    }
    return dates;
  }, [teamShiftState]);

  const nextShift = useMemo(() => getNextShift(teamShiftState), [teamShiftState]);

  const disabledReason = (d) => {
    const today = dayjs();
    if (d.isSame(today, 'day') || d.isBefore(today, 'day')) return 'Datum ligt in het verleden.';
    const dow = d.day(); // 0=Sun .. 6=Sat
    if (dow === 5) {
      return teamShiftState === 'morning' ? '' : 'Vrijdag alleen bij ochtenddienst (06:00-14:00).';
    }
    if (dow === 6) return '';
    if (dow === 0) {
      return (nextShift === 'mid' || nextShift === 'night')
        ? ''
        : 'Zondag alleen toegestaan als volgende week middag- of nachtdienst is.';
    }
    return 'Alleen vrijdag en zaterdag (en soms zondag) zijn beschikbaar.';
  };

  // Helper text explaining which days are selectable for the current shift
  const allowedInfo = useMemo(() => {
    if (!teamShiftState) return 'Beschikbare dagen worden getoond zodra de teamshift is ingesteld.';
    if (teamShiftState === 'morning') return 'Vrijdag en zaterdag zijn beschikbaar voor ochtenddienst (06:00-14:00).';
    if (teamShiftState === 'mid') return 'Alleen zaterdag is beschikbaar voor middagdienst (14:00-22:00).';
    if (teamShiftState === 'night') return 'Alleen zaterdag is beschikbaar voor nachtdienst (22:00-06:00).';
    return 'Alleen vrijdag en/of zaterdag zijn beschikbaar, afhankelijk van het teamrooster.';
  }, [teamShiftState]);

  const handleNext = e => {
    e.preventDefault();
    setError('');
    if (step === 0 && (!Array.isArray(dates) || dates.length === 0)) return setError('Kies minstens één geldige datum.');
    if (step === 1 && !eet.trim()) return setError('Vul in wat je wilt eten.');
    if (step === 2 && !eetWhere.trim()) return setError('Vul in waar je wilt eten.');
    if (step === 3 && (!drinkChoices.length && !drink.trim())) return setError('Kies minstens één drankje.');
    // Removed step for "Drinken: waar?"
    if (step === 4 && !fun.trim()) return setError('Vul in wat je wilt doen.');
    setStep(step + 1);
  };

  const handleSubmit = e => {
    e.preventDefault();
    // Block submission if team shift is not set (non-admin)
    if (!isAdmin && !teamShiftState) {
      setError('De team shift is nog niet ingesteld door de admin. Neem contact op met je admin om ploeguitje te plannen.');
      return;
    }
  // Block striptiz/sex services
  const forbidden = /strip|sex|escort|prostitute|hoer|bordeel|erot|porno/i;
  if (forbidden.test(fun)) {
      setError('Striptiz en sex services zijn niet toegestaan.');
      return;
    }
    if (!Array.isArray(dates) || dates.length === 0) {
      setError('Kies minstens één geldige datum.');
      return;
    }
    setError('');
  const sorted = [...dates].sort((a,b)=>new Date(a)-new Date(b));
    const primary = sorted[0];
    const rest = sorted.slice(1);
  const drinkCombined = drinkChoices.length ? drinkChoices.join(', ') : drink;
  onSubmit({ date: primary, additionalDates: rest, eet, eetWhere, drink: drinkCombined, fun, funWhere: null });
  };

  const [visibleMonth, setVisibleMonth] = useState(dayjs().startOf('month').toDate());
  const [prefilled, setPrefilled] = useState(false);

  // Prefill when editing an existing submission
  useEffect(() => {
    if (!initialSubmission || prefilled) return;
    try {
      const dts = [initialSubmission.date, ...(Array.isArray(initialSubmission.additionalDates) ? initialSubmission.additionalDates : [])].filter(Boolean).map(dt => new Date(dt));
      if (dts.length) setDates(dts);
      if (initialSubmission.eet) setEet(String(initialSubmission.eet));
      if (initialSubmission.eetWhere) setEetWhere(String(initialSubmission.eetWhere));
      if (initialSubmission.drink) {
        // Split lists like "A, B" into badges when possible
        const list = String(initialSubmission.drink).split(',').map(s => s.trim()).filter(Boolean);
        setDrinkChoices(list);
        // Keep raw field too in case it wasn't a list
        setDrink(initialSubmission.drink);
      }
      if (initialSubmission.fun) setFun(String(initialSubmission.fun));
    } catch { /* ignore prefill errors */ }
    setPrefilled(true);
  }, [initialSubmission, prefilled]);

  const ArrowButton = ({ dir, label, onClick, disabled }) => {
    const isLeft = dir === 'left';
    const commonStyle = {
      width: 40,
      height: 40,
      borderRadius: 12,
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#00826e',
      border: 'none',
      color: '#ffffff',
      boxShadow: '0 2px 6px rgba(0,130,110,0.18)',
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? 0.45 : 1,
      overflow: 'visible',
      textTransform: 'none',
    };
  return (
      <button
        type="button"
        aria-label={label}
        title={label}
        onClick={disabled ? undefined : onClick}
        disabled={disabled}
        style={commonStyle}
      >
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
          {isLeft ? (
      <polyline points="14,4 8,12 14,20" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          ) : (
      <polyline points="10,4 16,12 10,20" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          )}
        </svg>
      </button>
    );
  };

  return (
  <Paper style={{ width: '100%', maxWidth: 480, margin: '2rem auto', background: '#fff', borderRadius: 18, padding: { xs: 12, sm: 16 }, paddingBottom: 72, boxShadow: '0 2px 8px rgba(0,130,110,0.08)', overflowY: 'auto', maxHeight: '90vh' }}>
      <Stack gap="lg">
        {/* Go back button when there is history */}
        {(() => {
          const canGoBack = typeof window !== 'undefined' && (window.history.length > 1 || document.referrer);
          return canGoBack ? (
            <Button
              variant="subtle"
              onClick={() => {
                try {
                  if (document.referrer) window.history.back(); else window.history.go(-1);
                } catch {/* ignore */}
              }}
              style={{ alignSelf: 'flex-start', color: '#006f5e' }}
            >
              ← Terug
            </Button>
          ) : null;
        })()}
        {/* Running summary */}
        {/*
        {( (Array.isArray(dates) && dates.length) || eet || eetWhere || drink || fun) && (
          <Paper withBorder style={{ background: '#f6f9f8', border: '1px solid #e2efec', borderRadius: 12, padding: 10 }}>
            <Text size="sm" style={{ color: '#00826e', fontWeight: 700, marginBottom: 4 }}>Jouw keuze tot nu toe</Text>
            <div style={{ fontSize: 13, color: '#333' }}>
              {Array.isArray(dates) && dates.length > 0 && (
                <div>
                  <b>Datum{dates.length > 1 ? 'men' : ''}:</b>
                  <ul style={{ margin: '6px 0', paddingLeft: 16 }}>
                    {dates
                      .slice()
                      .sort((a,b)=>new Date(a)-new Date(b))
                      .map((dt, i) => (
                        <li key={i}>{dayjs(dt).locale('nl').format('DD MMM YYYY')}</li>
                      ))}
                  </ul>
                </div>
              )}
              {eet && (<div><b>Eten:</b> {eet}{eetWhere ? ` @ ${eetWhere}` : ''}</div>)}
              {drink && (<div><b>Drinken:</b> {drink}</div>)}
              {fun && (<div><b>Fun:</b> {fun}{funWhere ? ` @ ${funWhere}` : ''}</div>)}
            </div>
          </Paper>
        )}
        */}
        {currentUserName && (
          <Group justify="space-between" align="center">
            <Text size="sm" style={{ color: '#00826e', fontWeight: 600 }}>Ingelogd als: {currentUserName}</Text>
            {onLogout && (
              <Button variant="outline" color="teal" size="xs" onClick={onLogout} style={{ borderColor: '#00826e', color: '#00826e' }}>
                Uitloggen
              </Button>
            )}
          </Group>
        )}
        <Text size="xl" style={{ color: '#00826e', fontWeight: 600 }}>Ploeguitje plannen</Text>
        {isAdmin && (
          <Select
            label="Team shift deze week"
            data={SHIFTS}
            value={teamShiftState || ''}
            onChange={(value) => {
              // Update local calendar state immediately
              setTeamShiftState(value || null);
              // Bubble up to parent if provided
              if (typeof setTeamShift === 'function') setTeamShift(value);
              // Persist to Firebase for this team so everyone sees it
              if (team) {
                set(ref(database, `teamShifts/${team}`), value || null).catch(() => {});
              }
            }}
            placeholder="Kies een shift"
            styles={{
              input: { borderColor: '#00826e', backgroundColor: '#f6f6f6' },
              label: { color: '#00826e', fontWeight: 600 }
            }}
          />
        )}
        {step === 0 && (
            <form onSubmit={handleNext}>
              <div style={{ marginBottom: 16 }}>
                <Text style={{ color: '#00826e', fontWeight: 600, marginBottom: 4 }}>Datum</Text>
                <div style={{ position: 'relative' }}>
                  <Paper withBorder style={{ padding: 0, boxShadow: 'none', background: 'transparent' }}>
                    <Group gap={10} style={{ justifyContent: 'center', alignItems: 'center' }}>
                      <Tooltip label="Vorige maand" withArrow>
                        <ArrowButton
                          dir="left"
                          label="Vorige maand"
                          disabled={!dayjs(visibleMonth).isAfter(dayjs().startOf('month'), 'month')}
                          onClick={() => {
                            const prev = dayjs(visibleMonth).subtract(1, 'month');
                            if (prev.isBefore(dayjs().startOf('month'))) return;
                            setVisibleMonth(prev.toDate());
                          }}
                        />
                      </Tooltip>
                      <Text style={{ color: '#00826e', fontWeight: 700, textTransform: 'capitalize' }}>
                        {dayjs(visibleMonth).locale('nl').format('MMMM YYYY')}
                      </Text>
                      <Tooltip label="Volgende maand" withArrow>
                        <ArrowButton
                          dir="right"
                          label="Volgende maand"
                          disabled={dayjs(visibleMonth).isSame(dayjs().endOf('year'), 'month') || dayjs(visibleMonth).isAfter(dayjs().endOf('year'), 'month')}
                          onClick={() => {
                            const next = dayjs(visibleMonth).add(1, 'month');
                            if (next.isAfter(dayjs().endOf('year'))) return;
                            setVisibleMonth(next.toDate());
                          }}
                        />
                      </Tooltip>
                    </Group>
                    <Group gap={0} style={{ justifyContent: 'center', marginTop: 8, flexWrap: 'wrap' }}>
                      {[...Array(dayjs(visibleMonth).daysInMonth())].map((_, dayIdx) => {
                        const d = dayjs(visibleMonth).date(dayIdx + 1);
                        const isAllowed = allowedDates.some(ad => dayjs(ad).isSame(d, 'day'));
                        const dateKey = d.format('YYYY-MM-DD');
                        const selectedCount = dateCounts[dateKey] || 0;
                        const isSunday = d.day() === 0;
                        // Determine warning based on the next week's shift that corresponds to this date's week
                        const baseWeekStart = dayjs().startOf('week');
                        const thisWeekStart = d.startOf('week');
                        const weekOffset = Math.max(0, thisWeekStart.diff(baseWeekStart, 'week'));
                        const shiftNextForThisWeek = rotateShift(teamShiftState || nextShift, weekOffset + 1);
                        const isWarningSunday = isAllowed && isSunday && (shiftNextForThisWeek === 'mid' || shiftNextForThisWeek === 'night');
                        const isSelected = Array.isArray(dates) && dates.some(dt => dayjs(dt).isSame(d, 'day'));
                        const reason = disabledReason(d);
                        const tooltipLabel = !isAllowed ? reason : (isWarningSunday ? (shiftNextForThisWeek === 'mid' 
                          ? 'Let op: Maandag werk je 14:00–22:00. Beter niet te veel drinken.'
                          : 'Let op: Maandag werk je 22:00–06:00. Beter niet te veel drinken.') : null);
                        return (
                          <Tooltip key={dayIdx} disabled={!tooltipLabel} withArrow color={isWarningSunday ? 'orange' : 'gray'} label={tooltipLabel}>
                            <Button
                              variant={isSelected ? 'filled' : 'subtle'}
                              color={isWarningSunday ? 'orange' : (isAllowed ? 'teal' : 'gray')}
                              size="xs"
                              disabled={!isAllowed}
                              style={{ margin: '2px', borderRadius: 6, minWidth: 40, padding: '2px 4px', fontWeight: 600, fontSize: 12, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                              onClick={() => {
                                if (!isAllowed) return;
                                const dt = d.toDate();
                                setDates(prev => {
                                  const has = Array.isArray(prev) && prev.some(x => dayjs(x).isSame(dt, 'day'));
                                  if (has) return prev.filter(x => !dayjs(x).isSame(dt, 'day'));
                                  return [...(prev || []), dt];
                                });
                              }}
                            >
                              <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1, alignItems: 'center' }}>
                                <span style={{ fontSize: 10, opacity: 0.8 }}>{d.locale('nl').format('ddd')}</span>
                                <span style={{ fontSize: 14 }}>{d.date()}</span>
                              </div>
                              {isAllowed && selectedCount > 0 && (
                                <span
                                  title={`${selectedCount} geselecteerd`}
                                  style={{
                                    position: 'absolute',
                                    right: 2,
                                    bottom: 2,
                                    minWidth: 18,
                                    height: 18,
                                    padding: '0 4px',
                                    borderRadius: 10,
                                    background: '#00826e',
                                    color: '#fff',
                                    fontSize: 11,
                                    fontWeight: 700,
                                    lineHeight: '18px',
                                    textAlign: 'center'
                                  }}
                                >
                                  {selectedCount}
                                </span>
                              )}
                            </Button>
                          </Tooltip>
                        );
                      })}
                    </Group>
                  </Paper>
                </div>
                <Text size="xs" style={{ color: '#666', marginTop: 4 }}>{allowedInfo}</Text>
              </div>
              {error && <Text style={{ color: 'red' }}>{error}</Text>}
              <Button type="submit" style={{ background: '#00826e', color: '#fff', fontWeight: 600 }}>Volgende</Button>
            </form>
        )}
  {step === 1 && (
          <form onSubmit={handleNext}>
            <Autocomplete
              label="Eten: wat?"
              value={eet}
              onChange={setEet}
              data={filterSuggest(eet, foodOptions)}
              placeholder="Bijv. Steak, Sushi, Pizza..."
              required
              autoFocus
            />
            {/* Live result panel */}
            {!!eet && (
              <div className="card-muted" style={{ marginTop: 6 }}>
                <Text size="sm" style={{ fontWeight: 600, color: '#00826e' }}>Zoekresultaten voor "{eet}"</Text>
                <ul style={{ margin: '6px 0 0', padding: 0, listStyle: 'none' }}>
                  {filterSuggest(eet, foodOptions).map((opt) => (
                    <li key={opt}>
          <button type="button" className="btn" onClick={() => { setEet(opt); setStep(2); }} style={{ padding: '6px 8px', marginTop: 4 }}>
                        {opt}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {/* Places suggestions directly under Eten: wat? */}
            {!!eet && (
              <div className="card-muted" style={{ marginTop: 8 }}>
                <Text size="sm" style={{ fontWeight: 600, color: '#00826e' }}>Locaties voor "{eet}" in regio Roermond</Text>
                <ul style={{ margin: '6px 0 0', padding: 0, listStyle: 'none' }}>
                  {(apiPlacesWat && apiPlacesWat.length ? apiPlacesWat : getPlaceOptionsForEet(eet)).map((opt) => (
                    <li key={opt}>
          <button type="button" className="btn" onClick={() => { setEetWhere(opt); setStep(3); }} style={{ padding: '6px 8px', marginTop: 4 }}>
                        {opt}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {error && <Text style={{ color: 'red' }}>{error}</Text>}
            <Button type="submit" style={{ marginTop: 12, background: '#00826e', color: '#fff', fontWeight: 600 }}>Volgende</Button>
          </form>
        )}
        {step === 2 && (
          <form onSubmit={handleNext}>
            {eet && (
              <Text size="sm" style={{ color: '#00826e', marginBottom: 6 }}>
                Eten (wat): <b>{eet}</b>
              </Text>
            )}
            <Autocomplete
              label="Eten: waar?"
              value={eetWhere}
              onChange={(v) => { setEetWhere(v); searchPlacesApi(v, setApiPlacesWhere); }}
              data={(apiPlacesWhere && apiPlacesWhere.length ? apiPlacesWhere : filterSuggest(eetWhere, getPlaceOptionsForEet(eet)))}
              placeholder="Bijv. Roermond centrum, Bistro Two..."
              required
              autoFocus
            />
            {/* Live places result panel */}
            {!!eetWhere && (
              <div className="card-muted" style={{ marginTop: 6 }}>
                <Text size="sm" style={{ fontWeight: 600, color: '#00826e' }}>Locaties bij "{eetWhere}"</Text>
                <ul style={{ margin: '6px 0 0', padding: 0, listStyle: 'none' }}>
                  {filterSuggest(eetWhere, getPlaceOptionsForEet(eet)).map((opt) => (
                    <li key={opt}>
                      <button type="button" className="btn" onClick={() => { setEetWhere(opt); setStep(3); }} style={{ padding: '6px 8px', marginTop: 4 }}>
                        {opt}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {error && <Text style={{ color: 'red' }}>{error}</Text>}
            <Button type="submit" style={{ marginTop: 12, background: '#00826e', color: '#fff', fontWeight: 600 }}>Volgende</Button>
          </form>
        )}
        {step === 3 && (
          <form onSubmit={handleNext}>
            <Text size="sm" style={{ color: '#00826e', marginBottom: 6, fontWeight: 600 }}>Drinken: kies één of meer</Text>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {['Bier','Wijn','Cocktails','Sterke drank','Frisdrank','Thee','Koffie','Mocktails'].map(cat => {
                const active = drinkChoices.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    className="btn"
                    onClick={() => setDrinkChoices(prev => active ? prev.filter(x => x!==cat) : [...prev, cat])}
                    style={{ padding: '6px 10px', borderRadius: 16, fontWeight: 700, background: active ? '#00826e' : '#f6f9f8', color: active ? '#fff' : '#006f5e', border: '1px solid #e2efec' }}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
            <TextInput label="Anders (optioneel)" value={drink} onChange={e => setDrink(e.target.value)} placeholder="Bijv. speciaalbier, chai tea..." autoFocus style={{ marginTop: 10 }} />
            {error && <Text style={{ color: 'red' }}>{error}</Text>}
            <Button type="submit" style={{ marginTop: 12, background: '#00826e', color: '#fff', fontWeight: 600 }}>Volgende</Button>
          </form>
        )}
  {step === 4 && (
          <form onSubmit={handleNext}>
            <TextInput label="Fun: wat?" value={fun} onChange={e => { setFun(e.target.value); }} required autoFocus />
            {!!fun && (
              <div className="card-muted" style={{ marginTop: 6 }}>
        <Text size="sm" style={{ fontWeight: 600, color: '#00826e' }}>Activiteiten voor "{fun}"</Text>
                <ul style={{ margin: '6px 0 0', padding: 0, listStyle: 'none' }}>
                  {getPlaceOptionsForFun(fun).map((opt) => (
                    <li key={opt}>
          <button type="button" className="btn" onClick={() => { setFun(opt); setStep(5); }} style={{ padding: '6px 8px', marginTop: 4 }}>
                        {opt}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {error && <Text style={{ color: 'red' }}>{error}</Text>}
            <Button type="submit" style={{ marginTop: 12, background: '#00826e', color: '#fff', fontWeight: 600 }}>Volgende</Button>
          </form>
  )}
  {step === 5 && (
          <form onSubmit={handleSubmit}>
            <Paper withBorder style={{ background: '#f6f9f8', border: '1px solid #e2efec', borderRadius: 12, padding: 12, marginBottom: 12 }}>
              <Text size="sm" style={{ color: '#00826e', fontWeight: 700, marginBottom: 6 }}>Controleer je antwoorden</Text>
              <Stack gap={4}>
                <Text size="sm"><b>Datum(en):</b> {Array.isArray(dates) && dates.length ? dates.slice().sort((a,b)=>new Date(a)-new Date(b)).map(dt => dayjs(dt).locale('nl').format('DD MMM YYYY')).join(', ') : '—'}</Text>
                <Text size="sm"><b>Eten:</b> {eet || '—'}{eetWhere ? ` @ ${eetWhere}` : ''}</Text>
    <Text size="sm"><b>Drinken:</b> {(drinkChoices.length ? drinkChoices.join(', ') : drink) || '—'}</Text>
    <Text size="sm"><b>Fun:</b> {fun || '—'}</Text>
              </Stack>
            </Paper>
            {error && <Text style={{ color: 'red' }}>{error}</Text>}
            <Button type="submit" style={{ background: '#00826e', color: '#fff', fontWeight: 600 }}>Versturen</Button>
          </form>
        )}
      </Stack>
    </Paper>
  );
}
