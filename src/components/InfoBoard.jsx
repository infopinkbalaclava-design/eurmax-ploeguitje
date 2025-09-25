import React, { useEffect, useState } from 'react';
import { ref, onValue, push, set } from 'firebase/database';
import { database } from '../firebase';

export default function InfoBoard({ team, user }) {
  const [posts, setPosts] = useState([]);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  useEffect(()=>{
    if (!team) { setPosts([]); return; }
    const r = ref(database, `teamInfo/${team}`);
    const unsub = onValue(r, snap => {
      const v = snap.val() || {};
      const arr = Object.keys(v).map(k=>({ id:k, ...v[k]})).sort((a,b)=> (b.ts||0)-(a.ts||0));
      setPosts(arr);
    });
    return ()=>unsub();
  },[team]);

  const addPost = async () => {
    if (!user?.isAdmin) return alert('Only admins can add announcements');
    if (!title || !body) return;
    const p = push(ref(database, `teamInfo/${team}`));
    await set(p, { title, body, author: user.name, ts: Date.now() });
    setTitle(''); setBody('');
  };

  const addComment = async (postId, text, parentId = null) => {
    if (!text) return;
    const p = push(ref(database, `teamInfo/${team}/${postId}/comments`));
    await set(p, { text, author: user?.name || 'Anon', ts: Date.now(), parent: parentId || null });
  };

  return (
    <div>
      <h3 style={{color:'#00826e'}}>Info Board</h3>
      {user?.isAdmin && (
        <div style={{marginBottom:12}}>
          <input className="input" placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} />
          <textarea className="input" placeholder="Announcement" value={body} onChange={e=>setBody(e.target.value)} style={{height:80}} />
          <button className="btn btn-primary" onClick={addPost}>Post</button>
        </div>
      )}
      <div>
        {posts.length===0 ? <div style={{color:'#666'}}>Geen aankondigingen.</div> : (
          posts.map(p => (
            <div key={p.id} className="card" style={{marginBottom:12}}>
              <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
                <div>
                  <div style={{fontWeight:700}}>{p.title}</div>
                  <div style={{fontSize:13,color:'#666'}}>by {p.author} • {new Date(p.ts).toLocaleString()}</div>
                </div>
              </div>
              <div style={{marginTop:8}}>{p.body}</div>
              <div style={{marginTop:8}}>
                <CommentList team={team} postId={p.id} comments={p.comments || {}} user={user} onReply={addComment} />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function CommentList({ postId, comments = {}, onReply }) {
  const arr = Object.keys(comments || {}).map(k=>({ id:k, ...comments[k]})).sort((a,b)=> (a.ts||0)-(b.ts||0));

  const nested = [];
  const map = {};
  arr.forEach(c => { map[c.id]=c; c.children=[]; });
  arr.forEach(c => { if (c.parent && map[c.parent]) map[c.parent].children.push(c); else nested.push(c); });

  return (
    <div>
      {nested.map(c => (
        <div key={c.id} style={{marginTop:8}}>
          <div style={{fontSize:13}}><b>{c.author}</b> • {new Date(c.ts).toLocaleString()}</div>
          <div style={{marginTop:4}}>{c.text}</div>
          <ReplyBox onSend={(txt)=>onReply(postId, txt, c.id)} />
          {c.children && c.children.map(ch => (
            <div key={ch.id} style={{marginLeft:16,marginTop:6}}>
              <div style={{fontSize:13}}><b>{ch.author}</b> • {new Date(ch.ts).toLocaleString()}</div>
              <div style={{marginTop:4}}>{ch.text}</div>
              <ReplyBox onSend={(txt)=>onReply(postId, txt, ch.id)} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

function ReplyBox({ onSend }) {
  const [v, setV] = useState('');
  return (
    <div style={{display:'flex',gap:8,marginTop:6}}>
      <input className="input" placeholder="Write a reply..." value={v} onChange={e=>setV(e.target.value)} />
      <button className="btn" onClick={()=>{ if(!v) return; onSend(v); setV(''); }}>Reply</button>
    </div>
  );
}
