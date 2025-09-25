import React, { useEffect, useState } from 'react';
import { ref, onValue } from 'firebase/database';
import { database } from '../firebase';

export default function TicketHistory({ team }) {
  const [tickets, setTickets] = useState([]);
  useEffect(()=>{
    if (!team) { setTickets([]); return; }
    const r = ref(database, `teamPings/${team}`);
    const unsub = onValue(r, snap => {
      const v = snap.val() || {};
      const arr = Object.keys(v).map(k=>({ id:k, ...v[k]})).filter(x=>x.status==='closed').sort((a,b)=> (b.closedAt||0)-(a.closedAt||0));
      setTickets(arr);
    });
    return ()=>unsub();
  },[team]);

  return (
    <div>
      <h3 style={{color:'#00826e'}}>Ticket History</h3>
      {tickets.length===0 ? <div style={{color:'#666'}}>No completed tickets.</div> : (
        <ul style={{listStyle:'none',padding:0}}>
          {tickets.map(t => (
            <li key={t.id} style={{padding:8,background:'#fff',border:'1px solid #eef6f3',borderRadius:8,marginBottom:8}}>
              <div style={{fontWeight:700}}>{t.message}</div>
              <div style={{fontSize:13,color:'#666'}}>Closed by: {t.closedBy || '—'} • {new Date(t.closedAt).toLocaleString()}</div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
