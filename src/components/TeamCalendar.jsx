import React, { useEffect, useState } from 'react';
import { ref, onValue, push, set, remove } from 'firebase/database';
import { database } from '../firebase';

// Simple calendar/tasks view backed by RTDB at teamTasks/{team}
export default function TeamCalendar({ team, user }) {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [due, setDue] = useState('');

  useEffect(() => {
    if (!team) { setTasks([]); return; }
    const r = ref(database, `teamTasks/${team}`);
    const unsub = onValue(r, snap => {
      const v = snap.val() || {};
      const arr = Object.keys(v).map(k => ({ id: k, ...v[k] }));
      arr.sort((a,b)=> (a.dueAt||'').localeCompare(b.dueAt||''));
      setTasks(arr);
    });
    return () => unsub();
  }, [team]);

  const addTask = async () => {
    if (!title || !team) return;
    const payload = { title, dueAt: due || null, assignedTo: user?.name || null, recurring: null, status: 'open', createdAt: Date.now() };
    const p = push(ref(database, `teamTasks/${team}`));
    await set(p, payload);
    setTitle(''); setDue('');
  };

  const toggleDone = async (t) => {
    await set(ref(database, `teamTasks/${team}/${t.id}/status`), t.status === 'done' ? 'open' : 'done');
  };

  const removeTask = async (t) => {
    if (!user?.isAdmin) return alert('Only admins can remove tasks');
    if (!confirm('Verwijder taak?')) return;
    await remove(ref(database, `teamTasks/${team}/${t.id}`));
  };

  return (
    <div>
      <h3 style={{color:'#00826e'}}>Calendar & Tasks</h3>
      <div style={{display:'flex',gap:8,marginBottom:8}}>
        <input className="input" placeholder="Taak titel" value={title} onChange={e=>setTitle(e.target.value)} />
        <input className="input" type="date" value={due} onChange={e=>setDue(e.target.value)} />
        <button className="btn btn-primary" onClick={addTask}>Add</button>
      </div>
      <div>
        {tasks.length===0 ? <div style={{color:'#666'}}>Geen taken.</div> : (
          <ul style={{listStyle:'none',padding:0}}>
            {tasks.map(t=> (
              <li key={t.id} style={{padding:8,background:'#fff',border:'1px solid #eef6f3',marginBottom:8,borderRadius:8,display:'flex',alignItems:'center',gap:8}}>
                <div style={{flex:1}}>
                  <div style={{fontWeight:700}}>{t.title}</div>
                  <div style={{fontSize:13,color:'#666'}}>{t.dueAt ? `Due: ${t.dueAt}` : 'No due date'} • Assigned: {t.assignedTo || '—'}</div>
                </div>
                <div style={{display:'flex',gap:8}}>
                  <button className="btn" onClick={()=>toggleDone(t)}>{t.status==='done' ? 'Reopen' : 'Done'}</button>
                  {user?.isAdmin && <button className="btn" onClick={()=>removeTask(t)}>Delete</button>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
