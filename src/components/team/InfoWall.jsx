import React, { useEffect, useState } from 'react';
import { apiGet, apiPost } from '../../utils/apiClient';

export default function InfoWall({ teamId, currentUser }) {
  const [posts, setPosts] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [comment, setComment] = useState('');

  useEffect(() => {
    if (!teamId) return;
    apiGet(`/api/posts/team/${teamId}`).then(setPosts).catch(() => {});
  }, [teamId]);

  const addPost = async () => {
    const p = await apiPost('/api/posts', { team: teamId, author: currentUser?._id, title, content });
    setPosts((prev) => [p, ...prev]);
    setTitle(''); setContent('');
  };

  const addComment = async (postId) => {
    const p = await apiPost(`/api/posts/${postId}/comments`, { author: currentUser?._id, text: comment });
    setPosts((prev) => prev.map((x) => (x._id === p._id ? p : x)));
    setComment('');
  };

  return (
    <div className="bg-white rounded-xl shadow p-4 w-full">
      <div className="font-semibold text-teal-700">Info Wall</div>
      {currentUser?.role === 'admin' && (
        <div className="flex gap-2 mt-2">
          <input className="border rounded px-2 py-1 flex-1" placeholder="Titel" value={title} onChange={(e)=>setTitle(e.target.value)} />
          <input className="border rounded px-2 py-1 flex-1" placeholder="Bericht" value={content} onChange={(e)=>setContent(e.target.value)} />
          <button className="bg-teal-700 text-white px-3 py-1 rounded" onClick={addPost}>Post</button>
        </div>
      )}
      <div className="divide-y mt-3">
        {posts.map((p) => (
          <div key={p._id} className="py-3">
            <div className="font-semibold text-slate-800">{p.title}</div>
            <div className="text-sm text-slate-700">{p.content}</div>
            <div className="mt-2 space-y-1">
              {(p.comments || []).map((c, idx) => (
                <div key={idx} className="text-xs text-slate-600">
                  <span className="font-medium">{c.author?.name || 'Anon'}:</span> {c.text}
                </div>
              ))}
            </div>
            <div className="flex gap-2 mt-2">
              <input className="border rounded px-2 py-1 flex-1" placeholder="Reactie…" value={comment} onChange={(e)=>setComment(e.target.value)} />
              <button className="bg-slate-700 text-white px-3 py-1 rounded" onClick={() => addComment(p._id)}>Plaats</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
