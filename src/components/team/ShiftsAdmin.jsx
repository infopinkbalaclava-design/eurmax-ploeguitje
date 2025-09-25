import React, { useEffect, useState } from 'react';
import { apiGet, apiPost, apiPut } from '../../utils/apiClient';

export default function ShiftsAdmin({ teamId }) {
  const [shifts, setShifts] = useState([]);
  const [worker, setWorker] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');

  useEffect(() => {
    if (!teamId) return;
    apiGet(`/api/shifts/team/${teamId}`).then(setShifts).catch(() => {});
  }, [teamId]);

  const add = async () => {
    const s = await apiPost('/api/shifts', { team: teamId, worker, start, end });
    setShifts((prev) => [...prev, s]);
    setWorker(''); setStart(''); setEnd('');
  };

  return (
    <div className="bg-white rounded-xl shadow p-4 w-full">
      <div className="font-semibold text-teal-700">Beheer shifts</div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-2 mt-2">
        <input className="border rounded px-2 py-1" placeholder="Werker ID" value={worker} onChange={(e)=>setWorker(e.target.value)} />
        <input className="border rounded px-2 py-1" type="datetime-local" value={start} onChange={(e)=>setStart(e.target.value)} />
        <input className="border rounded px-2 py-1" type="datetime-local" value={end} onChange={(e)=>setEnd(e.target.value)} />
        <button className="bg-teal-700 text-white px-3 py-1 rounded" onClick={add}>Toevoegen</button>
      </div>
      <div className="mt-3">
        {shifts.map((s) => (
          <div key={s._id} className="text-sm text-slate-700 flex justify-between border-b py-1">
            <div>
              <span className="font-semibold">{s.worker?.name || s.worker}</span> — {new Date(s.start).toLocaleString()} → {new Date(s.end).toLocaleString()}
            </div>
            <button className="text-teal-700" onClick={()=>apiPut(`/api/shifts/${s._id}`, { ...s })}>Opslaan</button>
          </div>
        ))}
      </div>
    </div>
  );
}
