import React, { useMemo } from 'react';

function getAllowedDates() {
  const today = new Date();
  const year = today.getFullYear();
  const nowWeek = getWeek(today);
  const weeks = [];
  for (let w = nowWeek; w <= 53; w++) {
    weeks.push(w);
  }
  const allowed = [];
  for (let week of weeks) {
    for (let d = 5; d <= 7; d++) { // 5=Friday, 6=Saturday, 7=Sunday
      // Next week (week+1): disallow Friday
      if (week === nowWeek + 1 && d === 5) continue;
      const date = getDateOfISOWeekDay(year, week, d);
      if (date >= today) allowed.push(date);
    }
  }
  return allowed;
}

function getWeek(date) {
  date = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(),0,1));
  return Math.ceil((((date - yearStart) / 86400000) + 1)/7);
}

function getDateOfISOWeekDay(year, week, day) {
  const simple = new Date(year, 0, 1 + (week - 1) * 7);
  const dow = simple.getDay();
  let ISOweekStart = simple;
  if (dow <= 4)
    ISOweekStart.setDate(simple.getDate() - simple.getDay() + 1);
  else
    ISOweekStart.setDate(simple.getDate() + 8 - simple.getDay());
  ISOweekStart.setDate(ISOweekStart.getDate() + (day - 1));
  return ISOweekStart;
}

export default function DatePickerNL({ value, onChange, submissions }) {
  const allowedDates = useMemo(() => getAllowedDates(), []);
  const allowedStrs = allowedDates.map(d => d.toISOString().slice(0,10));

  // Count users per date
  const dateUserCounts = useMemo(() => {
    const counts = {};
    if (submissions) {
      Object.values(submissions).forEach(data => {
        if (data && data.date) {
          counts[data.date] = (counts[data.date] || 0) + 1;
        }
      });
    }
    return counts;
  }, [submissions]);

  // Get color based on user count
  const getDateColor = (date) => {
    const count = dateUserCounts[date] || 0;
    if (count > 3) return '#4caf50'; // Green for many users
    if (count > 1) return '#ff9800'; // Orange for some users
    if (count === 1) return '#f44336'; // Red for one user
    return '#00826e'; // Default color
  };

  // Get tooltip text
  const getDateTitle = (date) => {
    const count = dateUserCounts[date] || 0;
    if (count > 0) {
      return `${count} ${count === 1 ? 'persoon heeft' : 'personen hebben'} deze datum gekozen`;
    }
    return '';
  };

  return (
    <div style={{ marginBottom: 16 }}>
  <label style={{ fontWeight: 500, color: '#00826e' }}>Datum kiezen:</label>
      <div style={{ position: 'relative' }}>
        <input
          type="date"
          value={value || ''}
          onChange={e => onChange(e.target.value)}
          min={allowedStrs[0]}
          max={allowedStrs[allowedStrs.length-1]}
          style={{
            width: '100%',
            padding: '10px',
            border: `2px solid ${value ? getDateColor(value) : '#00826e'}`,
            borderRadius: '8px',
            marginTop: '6px',
            marginBottom: '10px',
            fontSize: '1rem',
            background: '#f6f6f6',
            color: '#00826e',
            cursor: 'pointer'
          }}
          title={value ? getDateTitle(value) : ''}
        />
        {value && dateUserCounts[value] > 0 && (
          <div style={{
            position: 'absolute',
            right: -25,
            top: '50%',
            transform: 'translateY(-50%)',
            background: getDateColor(value),
            color: 'white',
            borderRadius: '50%',
            width: 20,
            height: 20,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '12px',
            marginTop: -5
          }}>
            {dateUserCounts[value]}
          </div>
        )}
        <small style={{ color: '#005f4e', display: 'block', marginTop: -5 }}>
          Toegestane dagen: vrijdag, zaterdag en soms zondag (volgende week geen vrijdag)
          <br />
          <span style={{ fontSize: '0.9em', marginTop: 4, display: 'block' }}>
            🟢 {'>'} 3 personen | 🟡 2–3 personen | 🔴 1 persoon
          </span>
        </small>
      </div>
    </div>
  );
}
