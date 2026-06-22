import React, { useState, useEffect, useRef } from 'react';
import { getNotifications, markAllRead } from '../services/notificationService';

export default function NotificationDropdown() {
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen]                   = useState(false);
  const ref = useRef(null);

  const fetch_ = async () => {
    try { const r = await getNotifications(); setNotifications(r.data); } catch {}
  };

  useEffect(() => {
    fetch_();
    const t = setInterval(fetch_, 30_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const unread = notifications.filter(n => !n.read).length;

  const toggle = async () => {
    const next = !open;
    setOpen(next);
    if (next && unread > 0) {
      try {
        await markAllRead();
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      } catch {}
    }
  };

  const fmt = (d) => {
    const diff = (Date.now() - new Date(d)) / 1000;
    if (diff < 60)   return 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return new Date(d).toLocaleDateString();
  };

  return (
    <div className="notif-wrapper" ref={ref}>
      <button className="notif-btn" onClick={toggle} title="Notifications">
        🔔
        {unread > 0 && (
          <span className="notif-badge">{unread > 9 ? '9+' : unread}</span>
        )}
      </button>

      {open && (
        <div className="notif-dropdown">
          <div className="notif-header">
            <span>Notifications</span>
            {unread > 0 && <span style={{color:'var(--primary)',fontSize:12}}>{unread} new</span>}
          </div>

          <div className="notif-scroll">
            {notifications.length === 0 ? (
              <div className="notif-empty">
                <div style={{fontSize:32,marginBottom:8}}>🔔</div>
                All caught up!
              </div>
            ) : (
              notifications.map(n => (
                <div
                  key={n._id}
                  className={`notif-item ${n.read ? 'notif-item-read' : 'notif-item-unread'}`}
                >
                  <p className="notif-msg">{n.message}</p>
                  <p className="notif-time">{fmt(n.createdAt)}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
