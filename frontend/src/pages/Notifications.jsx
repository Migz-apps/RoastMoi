import React, { useMemo } from 'react';

const Notifications = () => {
  const notifications = useMemo(
    () => [
      { id: 1, type: 'follow', text: 'Alex_Code started following you.', time: '2m ago' },
      { id: 2, type: 'comment', text: 'S_Lila commented on your post.', time: '9m ago' },
      { id: 3, type: 'like', text: 'Miguel liked your roast.', time: '23m ago' },
    ],
    []
  );

  return (
    <div className="max-w-3xl mx-auto py-10 px-6">
      <h1 className="text-4xl font-black italic tracking-tighter text-[var(--accent)] mb-8">Notifications</h1>
      <div className="space-y-3">
        {notifications.map((n) => (
          <div key={n.id} className="p-4 rounded-2xl bg-[var(--card)] border border-white/5">
            <p className="font-bold">{n.text}</p>
            <p className="text-xs opacity-50 mt-1">{n.time}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Notifications;
