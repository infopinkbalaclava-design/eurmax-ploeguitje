import React, { useEffect, useState } from 'react';
import { ref, onValue, push, set, update } from 'firebase/database';
import { database } from '../firebase';

// PingSystem creates temporary chats (tickets) under teamPings/{team}
export default function PingSystem({ team, user }) {
  const [pings, setPings] = useState([]);
  const [message, setMessage] = useState('');
  const [selected, setSelected] = useState(null);

  useEffect(()=>{
    if (!team) { setPings([]); return; }
    const r = ref(database, `teamPings/${team}`);
    const unsub = onValue(r, snap => {
      const v = snap.val() || {};
      const arr = Object.keys(v).map(k=>({ id:k, ...v[k]})).sort((a,b)=> (b.ts||0)-(a.ts||0));
      setPings(arr);
    });
    return ()=>unsub();
  },[team]);

  const sendPing = async (targets = 'all') => {
    if (!message) return;
    const p = push(ref(database, `teamPings/${team}`));
    await set(p, { message, targets, from: user?.name || 'Anon', ts: Date.now(), status: 'open', chat: {} });
    setMessage('');
  };

  const openChat = (ping) => {
    setSelected(ping);
  };

  const closeTicket = async (ping) => {
    if (!user?.isAdmin && ping.from !== user?.name) return alert('Only sender or admin can close');
    await update(ref(database, `teamPings/${team}/${ping.id}`), { status: 'closed', closedAt: Date.now(), closedBy: user?.name || null });
    setSelected(null);
  };

  return (
    <div>
      <h3 style={{color:'#00826e'}}>Ping System</h3>
      <div style={{display:'flex',gap:8,marginBottom:8}}>
        <input className="input" placeholder="Message" value={message} onChange={e=>setMessage(e.target.value)} />
        <button className="btn btn-primary" onClick={()=>sendPing('all')}>Ping All</button>
      </div>
      <div>
        {pings.length===0 ? <div style={{color:'#666'}}>No pings.</div> : (
          <ul style={{listStyle:'none',padding:0}}>
            {pings.map(p=> (
              <li key={p.id} style={{padding:8,background:'#fff',border:'1px solid #eef6f3',borderRadius:8,display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:8}}>
                <div>
                  <div style={{fontWeight:700}}>{p.message}</div>
                  <div style={{fontSize:13,color:'#666'}}>From: {p.from} • {new Date(p.ts).toLocaleString()}</div>
                </div>
                <div style={{display:'flex',gap:8}}>
                  <button className="btn" onClick={()=>openChat(p)}>Open</button>
                  <div style={{fontSize:13,color:p.status==='open' ? '#2e7d32' : '#666'}}>{p.status}</div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {selected && (
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.4)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:1200}}>
          <div style={{width:'min(720px,96vw)',background:'#fff',padding:16,borderRadius:12}}>
            <h4 style={{marginTop:0}}>{selected.message}</h4>
            <ChatPanel team={team} pingId={selected.id} user={user} />
            <div style={{display:'flex',justifyContent:'flex-end',gap:8,marginTop:8}}>
              <button className="btn" onClick={()=>setSelected(null)}>Close</button>
              <button className="btn btn-primary" onClick={()=>closeTicket(selected)}>Mark Completed</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ChatPanel({ team, pingId, user }) {
  const [msgs, setMsgs] = useState([]);
  const [txt, setTxt] = useState('');

  useEffect(()=>{
    const r = ref(database, `teamPings/${team}/${pingId}/chat`);
    const unsub = onValue(r, snap => {
      const v = snap.val() || {};
      const arr = Object.keys(v).map(k=>({ id:k, ...v[k]})).sort((a,b)=> (a.ts||0)-(b.ts||0));
      setMsgs(arr);
    });
    return ()=>unsub();
  },[team,pingId]);

  const send = async () => {
    if (!txt) return;
    const p = push(ref(database, `teamPings/${team}/${pingId}/chat`));
    await set(p, { text: txt, author: user?.name || 'Anon', ts: Date.now() });
    setTxt('');
  };

  return (
    <div>
      <div style={{maxHeight:300,overflow:'auto',background:'#f6f9f8',padding:8,borderRadius:8}}>
        {msgs.map(m => (
          <div key={m.id} style={{marginBottom:8}}>
            <div style={{fontSize:13,fontWeight:700}}>{m.author} • <span style={{fontWeight:400,fontSize:12,color:'#666'}}>{new Date(m.ts).toLocaleString()}</span></div>
            <div>{m.text}</div>
          </div>
        ))}
      </div>
      <div style={{display:'flex',gap:8,marginTop:8}}>
        <input className="input" placeholder="Type..." value={txt} onChange={e=>setTxt(e.target.value)} />
        <button className="btn btn-primary" onClick={send}>Send</button>
      </div>
    </div>
  );
}
