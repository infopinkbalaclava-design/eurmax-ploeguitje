import React, { useEffect, useState } from 'react';
import { apiGet, apiPost } from '../../utils/apiClient';
import { onChatMessage } from '../../utils/socket';

export default function ChatPanel({ teamId, currentUser }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');

  useEffect(() => {
    if (!teamId) return;
    apiGet(`/api/chat/team/${teamId}`).then(setMessages).catch(() => {});
    const off = onChatMessage((m) => {
      if (m.team === teamId) setMessages((prev) => [...prev, m]);
    });
    return off;
  }, [teamId]);

  const send = async () => {
    if (!text.trim()) return;
    const payload = { team: teamId, author: currentUser?._id, text };
    await apiPost('/api/chat', payload);
    setText('');
  };

  return (
    <div className="bg-white rounded-xl shadow p-4 w-full">
      <div className="font-semibold text-teal-700">Team chat</div>
      <div className="space-y-2 my-2 max-h-64 overflow-auto">
        {messages.map((m) => (
          <div key={m._id || m.createdAt} className="text-sm">
            <span className="font-semibold text-slate-700">{m.author?.name || 'Anon'}:</span> {m.text}
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <input className="border rounded px-2 py-1 flex-1" value={text} onChange={(e)=>setText(e.target.value)} placeholder="Typ een bericht…" />
        <button className="bg-teal-700 text-white px-3 py-1 rounded" onClick={send}>Verstuur</button>
      </div>
    </div>
  );
}
