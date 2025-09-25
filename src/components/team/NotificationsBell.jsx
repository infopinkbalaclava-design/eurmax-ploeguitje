import React, { useEffect, useState } from 'react';
import { apiGet } from '../../utils/apiClient';
import { onNotify } from '../../utils/socket';

export default function NotificationsBell({ teamId, userId }) {
  const [notifications, setNotifications] = useState([]);
  const unread = notifications.filter(n => !n.read).length;

  useEffect(() => {
    if (!teamId && !userId) return;
    const load = async () => {
      const teamList = teamId ? await apiGet(`/api/notifications/team/${teamId}`) : [];
      const userList = userId ? await apiGet(`/api/notifications/user/${userId}`) : [];
      setNotifications([...
        (Array.isArray(teamList) ? teamList : []),
        (Array.isArray(userList) ? userList : [])
      ]);
    };
    load();
    const off = onNotify((n) => {
      if ((teamId && n.team === teamId) || (userId && n.recipient === userId)) {
        setNotifications((prev) => [n, ...prev]);
      }
    });
    return off;
  }, [teamId, userId]);

  return (
    <div className="relative">
      <div className="w-9 h-9 rounded-full bg-teal-700 text-white grid place-items-center">
        🔔
      </div>
      {unread > 0 && (
        <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs rounded-full px-1">{unread}</span>
      )}
      {/* Simple dropdown */}
      <div className="absolute right-0 mt-2 w-72 bg-white rounded shadow p-2 max-h-64 overflow-auto">
        {notifications.map((n) => (
          <div key={n._id} className="text-sm border-b py-1">
            <div className="font-semibold text-slate-800">{n.title}</div>
            <div className="text-slate-600">{n.body}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
