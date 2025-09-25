import React, { useEffect, useState } from 'react';
import { apiGet, apiPost } from '../../utils/apiClient';

export default function TasksCalendar({ teamId }) {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [due, setDue] = useState('');

  useEffect(() => {
    if (!teamId) return;
    apiGet(`/api/tasks/team/${teamId}`).then(setTasks).catch(() => {});
  }, [teamId]);

  const add = async () => {
    const t = await apiPost('/api/tasks', { team: teamId, title, dueDate: due });
    setTasks((prev) => [...prev, t]);
    setTitle(''); setDue('');
  };

  return (
    <div className="bg-white rounded-xl shadow p-4 w-full">
      <div className="font-semibold text-teal-700">Taken kalender</div>
      <div className="flex gap-2 mt-2">
        <input className="border rounded px-2 py-1 flex-1" placeholder="Taak" value={title} onChange={(e)=>setTitle(e.target.value)} />
        <input className="border rounded px-2 py-1" type="date" value={due} onChange={(e)=>setDue(e.target.value)} />
        <button className="bg-teal-700 text-white px-3 py-1 rounded" onClick={add}>Toevoegen</button>
      </div>
      <div className="mt-3 grid gap-2">
        {tasks.map((t) => (
          <div key={t._id} className="border rounded p-2 text-sm">
            <div className="font-semibold text-slate-800">{t.title}</div>
            <div className="text-slate-600">Deadline: {t.dueDate ? new Date(t.dueDate).toLocaleDateString() : '-'}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
