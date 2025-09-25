import React, { useEffect, useState } from 'react';
import { ref, onValue, push, set, update } from 'firebase/database';
import { database } from '../firebase';

const CATEGORIES = ['Filters','Pumps','Paper','Tools','Misc'];

export default function Warehouse({ team, user }) {
  const [items, setItems] = useState([]);
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(()=>{
    if (!team) { setItems([]); return; }
    const r = ref(database, `teamWarehouse/${team}`);
    const unsub = onValue(r, snap => {
      const v = snap.val() || {};
      const arr = Object.keys(v).map(k=>({ id:k, ...v[k]}));
      setItems(arr);
    });
    return ()=>unsub();
  },[team]);

  const request = async () => {
    if (!name) return;
    const p = push(ref(database, `teamWarehouse/${team}`));
    await set(p, { name, category, quantity: Number(quantity), requestedBy: user?.name || null, status: 'requested', ts: Date.now() });
    setName(''); setQuantity(1);
  };

  const fulfill = async (it) => {
    if (!user?.isAdmin) return alert('Only admins can fulfill requests');
    await update(ref(database, `teamWarehouse/${team}/${it.id}`), { status: 'fulfilled', fulfilledBy: user.name, fulfilledAt: Date.now() });
  };

  return (
    <div>
      <h3 style={{color:'#00826e'}}>Warehouse Requests</h3>
      <div style={{display:'flex',gap:8,marginBottom:8}}>
        <select className="input" value={category} onChange={e=>setCategory(e.target.value)} style={{width:160}}>
          {CATEGORIES.map(c=> <option key={c} value={c}>{c}</option>)}
        </select>
        <input className="input" placeholder="Item name" value={name} onChange={e=>setName(e.target.value)} />
        <input className="input" type="number" value={quantity} onChange={e=>setQuantity(e.target.value)} style={{width:80}} />
        <button className="btn btn-primary" onClick={request}>Request</button>
      </div>
      <div>
        {items.length===0 ? <div style={{color:'#666'}}>No requests yet.</div> : (
          <ul style={{listStyle:'none',padding:0}}>
            {items.map(it => (
              <li key={it.id} style={{padding:8,background:'#fff',border:'1px solid #eef6f3',borderRadius:8,display:'flex',gap:8,alignItems:'center',marginBottom:8}}>
                <div style={{flex:1}}>
                  <div style={{fontWeight:700}}>{it.name} <span style={{fontSize:12,color:'#666'}}>({it.category})</span></div>
                  <div style={{fontSize:13,color:'#666'}}>Qty: {it.quantity} • By: {it.requestedBy || '—'}</div>
                </div>
                <div style={{display:'flex',gap:8}}>
                  {user?.isAdmin && it.status!=='fulfilled' && <button className="btn" onClick={()=>fulfill(it)}>Fulfill</button>}
                  <div style={{fontSize:13,color:'#666'}}>{it.status}</div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
