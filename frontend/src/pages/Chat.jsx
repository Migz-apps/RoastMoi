import React, { useMemo, useState } from 'react';

const Chat = () => {
  const [draft, setDraft] = useState('');
  const [messages, setMessages] = useState([
    { id: 1, from: 'Alex_Code', text: 'Yo, that roast was wild.' },
    { id: 2, from: 'You', text: 'Had to cook. No mercy.' },
  ]);

  const contacts = useMemo(() => ['Alex_Code', 'S_Lila', 'Miguel'], []);

  const send = () => {
    if (!draft.trim()) return;
    setMessages((prev) => [...prev, { id: Date.now(), from: 'You', text: draft.trim() }]);
    setDraft('');
  };

  return (
    <div className="max-w-4xl mx-auto py-10 px-6 grid md:grid-cols-[220px_1fr] gap-4">
      <aside className="bg-[var(--card)] rounded-2xl p-4 h-fit">
        <h2 className="font-black mb-3">Chats</h2>
        <div className="space-y-2">
          {contacts.map((name) => (
            <button key={name} className="w-full text-left px-3 py-2 rounded-xl hover:bg-white/5">
              @{name}
            </button>
          ))}
        </div>
      </aside>

      <section className="bg-[var(--card)] rounded-2xl p-4">
        <h1 className="text-3xl font-black italic tracking-tighter text-[var(--accent)] mb-4">Chat</h1>
        <div className="space-y-2 h-96 overflow-y-auto pr-2 mb-4">
          {messages.map((m) => (
            <div key={m.id} className={`p-3 rounded-xl ${m.from === 'You' ? 'bg-[var(--accent)] text-white ml-12' : 'bg-white/5 mr-12'}`}>
              <p className="text-xs opacity-70 mb-1">{m.from}</p>
              <p>{m.text}</p>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Type a message..."
            className="flex-1 p-3 rounded-xl bg-black/20 border border-white/10 outline-none"
          />
          <button onClick={send} className="px-5 rounded-xl bg-[var(--accent)] text-white font-black">
            Send
          </button>
        </div>
      </section>
    </div>
  );
};

export default Chat;
