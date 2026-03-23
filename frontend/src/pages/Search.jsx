import React, { useEffect, useMemo, useState } from 'react';
import api from '../api/axiosConfig';

const CATEGORIES = ['all', 'accounts', 'posts', 'videos'];

const Search = () => {
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('all');
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/roasts/feed');
        setPosts(res.data || []);
      } catch (error) {
        console.error('Search load failed', error);
      }
    };
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return posts.filter((item) => {
      const matchesKeyword =
        !q ||
        item.username?.toLowerCase().includes(q) ||
        item.caption?.toLowerCase().includes(q) ||
        item.roast_text?.toLowerCase().includes(q);

      if (!matchesKeyword) return false;
      if (category === 'all') return true;
      if (category === 'accounts') return !!item.username?.toLowerCase().includes(q);
      if (category === 'videos') return item.media_type === 'video';
      if (category === 'posts') return item.media_type !== 'video';
      return true;
    });
  }, [posts, keyword, category]);

  return (
    <div className="max-w-3xl mx-auto py-10 px-6">
      <h1 className="text-4xl font-black italic tracking-tighter text-[var(--accent)] mb-6">Search</h1>
      <input
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)}
        placeholder="Search by keyword..."
        className="w-full p-4 rounded-2xl bg-[var(--card)] border border-white/10 outline-none focus:border-[var(--accent)] mb-4"
      />

      <div className="flex gap-2 flex-wrap mb-6">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-4 py-2 rounded-full text-xs font-black uppercase tracking-wider transition-all ${
              category === cat ? 'bg-[var(--accent)] text-white' : 'bg-[var(--card)] border border-white/10'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((item) => (
          <div key={item.id} className="p-4 rounded-2xl bg-[var(--card)] border border-white/5">
            <p className="text-sm font-black">@{item.username}</p>
            <p className="text-xs opacity-70 mt-1">{item.caption || item.roast_text}</p>
            <p className="text-[10px] uppercase opacity-40 mt-2">{item.media_type === 'video' ? 'video' : 'post'}</p>
          </div>
        ))}
        {filtered.length === 0 && <p className="opacity-50 font-bold text-sm">No results found.</p>}
      </div>
    </div>
  );
};

export default Search;
